"""Non-production owner-gate proof. No production inputs or signing secrets."""
import argparse
import copy
import json
import os
import re
import subprocess
import unittest

REPO = "physicswithsirnajam/physics-vector-explorer"
REPO_ID = "1424232964"
OWNER_ID = 344280070
ENVIRONMENT = "cloud-signing-pilot"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify_context(context, main):
    require(context.get("GITHUB_REPOSITORY") == REPO and
            context.get("GITHUB_REPOSITORY_ID") == REPO_ID,
            "Unexpected repository")
    require(context.get("GITHUB_EVENT_NAME") == "workflow_dispatch" and
            context.get("GITHUB_REF") == "refs/heads/main" and
            context.get("GITHUB_RUN_ATTEMPT") == "1",
            "Only fresh manual main dispatch is allowed")
    sha = context.get("GITHUB_SHA", "")
    require(re.fullmatch(r"[a-f0-9]{40}", sha) and sha == main,
            "Current main changed or source revision is invalid")
    require(re.fullmatch(r"[0-9]+", context.get("GITHUB_RUN_ID", "")),
            "Missing run identity")


def verify_environment(environment, policies):
    require(environment.get("name") == ENVIRONMENT and
            type(environment.get("id")) is int and environment["id"] > 0,
            "Pilot environment must already exist")
    reviewers = [x for x in environment.get("protection_rules", [])
                 if x.get("type") == "required_reviewers"]
    require(len(reviewers) == 1, "Required reviewer protection missing")
    users = reviewers[0].get("reviewers", [])
    require(len(users) == 1 and users[0].get("type") == "User" and
            users[0].get("reviewer", {}).get("id") == OWNER_ID,
            "Unexpected reviewer list")
    require(reviewers[0].get("prevent_self_review") is False,
            "Unexpected self-review policy for single owner")
    require(environment.get("deployment_branch_policy") ==
            {"protected_branches": False, "custom_branch_policies": True},
            "Custom branch restrictions required")
    entries = policies.get("branch_policies", [])
    require(policies.get("total_count") == 1 and len(entries) == 1 and
            entries[0].get("name") == "main" and
            entries[0].get("type") == "branch",
            "Only the main branch and no tags may be allowed")
    # Some API representations do not expose this UI setting.
    # Do not claim that the API proves it when the field is absent.
    require(environment.get("can_admins_bypass", False) is False,
            "Administrator bypass enabled")
    return environment["id"]


def verify_approval(history, environment_id):
    relevant = [entry for entry in history
                if any(env.get("id") == environment_id
                       for env in entry.get("environments", []))]
    require(len(relevant) == 1, "Missing or ambiguous pilot review history")
    review = relevant[0]
    require(review.get("state") == "approved" and
            review.get("user", {}).get("id") == OWNER_ID and
            len(review.get("environments", [])) == 1 and
            review["environments"][0].get("name") == ENVIRONMENT,
            "Explicit owner approval of the pilot gate is required")


def api(path):
    raw = subprocess.run(
        ["gh", "api", "--hostname", "github.com",
         "-H", "Accept: application/vnd.github+json",
         "-H", "X-GitHub-Api-Version: 2022-11-28", path],
        check=True, capture_output=True, timeout=30,
    )
    return json.loads(raw.stdout)


def check(approved):
    base = f"/repos/{REPO}"
    verify_context(os.environ, api(base + "/git/ref/heads/main")["object"]["sha"])
    env = api(base + "/environments/" + ENVIRONMENT)
    policies = api(base + "/environments/" + ENVIRONMENT +
                   "/deployment-branch-policies?per_page=100")
    identity = verify_environment(env, policies)
    if approved:
        require(str(identity) == os.environ.get("PILOT_ENVIRONMENT_ID"),
                "Pilot environment replaced since preflight")
        history = api(base + "/actions/runs/" +
                      os.environ["GITHUB_RUN_ID"] + "/approvals")
        verify_approval(history, identity)
        verify_context(os.environ, api(base + "/git/ref/heads/main")["object"]["sha"])
        print("PASS synthetic-only explicit owner review and exact current main")
    else:
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
            out.write(f"environment_id={identity}\n")
        print("PASS existing pilot environment and exact current main")


class GateTests(unittest.TestCase):
    def setUp(self):
        self.sha = "a" * 40
        self.context = dict(GITHUB_REPOSITORY=REPO, GITHUB_REPOSITORY_ID=REPO_ID,
                            GITHUB_EVENT_NAME="workflow_dispatch",
                            GITHUB_REF="refs/heads/main", GITHUB_RUN_ATTEMPT="1",
                            GITHUB_SHA=self.sha, GITHUB_RUN_ID="123")
        self.environment = dict(name=ENVIRONMENT, id=99,
            protection_rules=[dict(type="required_reviewers",
                prevent_self_review=False, reviewers=[dict(type="User",
                    reviewer=dict(id=OWNER_ID))])],
            deployment_branch_policy=dict(protected_branches=False,
                                          custom_branch_policies=True),
            can_admins_bypass=False)
        self.policies = dict(total_count=1, branch_policies=[dict(name="main", type="branch")])
        self.approvals = [dict(state="approved", user=dict(id=OWNER_ID),
                           environments=[dict(id=99, name=ENVIRONMENT)])]

    def test_exact_owner_gate(self):
        verify_context(self.context, self.sha)
        self.assertEqual(verify_environment(self.environment, self.policies), 99)
        verify_approval(self.approvals, 99)

    def test_wrong_context(self):
        for key, value in (("GITHUB_REPOSITORY_ID", "1"),
                           ("GITHUB_REPOSITORY", "wrong/repo"),
                           ("GITHUB_EVENT_NAME", "pull_request"),
                           ("GITHUB_REF", "refs/tags/main"),
                           ("GITHUB_RUN_ATTEMPT", "2")):
            with self.subTest(key=key), self.assertRaises(ValueError):
                verify_context(dict(self.context, **{key: value}), self.sha)
        with self.assertRaises(ValueError):
            verify_context(self.context, "b" * 40)

    def test_unsafe_environment(self):
        for changes in (dict(protection_rules=[]),
                        dict(can_admins_bypass=True),
                        dict(deployment_branch_policy=None),
                        dict(name="github-pages")):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                verify_environment(dict(self.environment, **changes), self.policies)
        changed = copy.deepcopy(self.environment)
        changed["protection_rules"][0]["reviewers"].append(
            dict(type="User", reviewer=dict(id=1)))
        with self.assertRaises(ValueError):
            verify_environment(changed, self.policies)
        with self.assertRaises(ValueError):
            verify_environment(self.environment,
                               dict(total_count=1, branch_policies=[dict(name="main", type="tag")]))
        with self.assertRaises(ValueError):
            verify_environment(self.environment, dict(total_count=2, branch_policies=[]))

    def test_approval_is_not_inferred(self):
        for history in ([], self.approvals * 2,
                        [dict(self.approvals[0], state="rejected")],
                        [dict(self.approvals[0], user=dict(id=1))],
                        [dict(self.approvals[0], environments=[dict(id=100, name=ENVIRONMENT)])]):
            with self.subTest(history=history), self.assertRaises(ValueError):
                verify_approval(history, 99)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=("test", "preflight", "approved"))
    args = parser.parse_args()
    if args.mode == "test":
        unittest.main(argv=[__file__], verbosity=2)
    else:
        check(args.mode == "approved")
