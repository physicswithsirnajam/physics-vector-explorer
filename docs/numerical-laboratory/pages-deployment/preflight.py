#!/usr/bin/env python3
"""Confirm the owner-approved GitHub controls before entering protected jobs."""

import json
import re
import sys
from urllib.error import URLError
from urllib.request import Request, urlopen

REPO = "physicswithsirnajam/physics-vector-explorer"
OWNER = REPO.split("/")[0]
SITE = "https://physicswithsirnajam.github.io/physics-vector-explorer/"
API = f"https://api.github.com/repos/{REPO}"


def read_json(path):
    request = Request(f"{API}/{path}", headers={
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "physics-vector-explorer-pages-preflight",
    })
    with urlopen(request, timeout=15) as response:
        result = json.load(response)
    if not isinstance(result, dict):
        raise ValueError("GitHub returned an unexpected response.")
    return result


def check_dispatch(expected, actual, repo, ref):
    if repo != REPO or ref != "refs/heads/main":
        raise ValueError("Run the workflow in the production repository on main.")
    if not re.fullmatch(r"[0-9a-f]{40}", expected) or expected != actual:
        raise ValueError("Dispatch must resolve to the exact reviewed commit.")


def check_settings(get=read_json):
    pages = get("pages")
    if (pages.get("build_type") != "workflow" or pages.get("public") is not True
            or pages.get("cname") is not None or pages.get("https_enforced") is not True
            or pages.get("html_url") != SITE):
        raise ValueError("Select GitHub Actions as the Pages source and retain the approved HTTPS URL.")

    for name in ("pages-content", "github-pages"):
        environment_path = f"environments/{name}"
        environment = get(environment_path)
        reviewer_rules = [
            rule for rule in environment.get("protection_rules", [])
            if rule.get("type") == "required_reviewers"
        ]
        if (len(reviewer_rules) != 1
                or reviewer_rules[0].get("prevent_self_review") is not False
                or not any(
                    item.get("type") == "User"
                    and item.get("reviewer", {}).get("login", "").casefold() == OWNER
                    for item in reviewer_rules[0].get("reviewers", [])
                )
                or environment.get("can_admins_bypass") is not False):
            raise ValueError(f"{name}: require the owner as reviewer, allow self-review and disable administrator bypass.")

        policy = environment.get("deployment_branch_policy") or {}
        if policy.get("custom_branch_policies") is not True or policy.get("protected_branches") is not False:
            raise ValueError(f"{name}: select a custom deployment branch policy.")
        branches = get(f"{environment_path}/deployment-branch-policies?per_page=100")
        entries = branches.get("branch_policies", [])
        if (branches.get("total_count") != 1 or len(entries) != 1
                or entries[0].get("name") != "main" or entries[0].get("type") != "branch"):
            raise ValueError(f"{name}: allow exactly the main branch and no tags.")


if __name__ == "__main__":
    try:
        check_dispatch(*sys.argv[1:])
        check_settings()
    except (ValueError, TypeError, URLError, OSError) as error:
        sys.exit(f"Pages preflight failed: {error}")
    print("Exact revision, Pages source, HTTPS, and both protected environments verified.")
