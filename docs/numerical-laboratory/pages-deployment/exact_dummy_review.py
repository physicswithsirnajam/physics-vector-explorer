"""Synthetic approval binding only. No signing, credentials discovery, or publish."""
import hashlib
import json
import os
import sys
from cloud_signing_gate_probe import (
    ENVIRONMENT, OWNER_ID, REPO, REPO_ID, api, require,
    verify_approval, verify_context, verify_environment,
)


BOT_ID = 41898282
BOT_LOGIN = "github-actions[bot]"


def verify_distinct_dispatch(context, run):
    actors = (run.get("actor"), run.get("triggering_actor"))
    require(BOT_ID != OWNER_ID and context.get("GITHUB_ACTOR_ID") == str(BOT_ID)
            and all(isinstance(a,dict) and (a.get("id"),a.get("login"),a.get("type")) ==
                    (BOT_ID,BOT_LOGIN,"Bot") for a in actors),
            "GitHub did not independently attribute dispatch to the expected non-owner bot")
    require(context.get("SYNTHETIC_ONLY") == "exact-dummy-owner-gate-v1" and
            context.get("LAUNCHER_SOURCE") == context.get("GITHUB_SHA"),
            "Synthetic launcher request must match the exact protected source")


def binding(context, environment_id):
    fields = [REPO, REPO_ID, context["GITHUB_RUN_ID"], context["GITHUB_RUN_ATTEMPT"],
              context["GITHUB_REF"], context["GITHUB_SHA"], str(environment_id), str(OWNER_ID), str(BOT_ID)]
    receipt = hashlib.sha256(json.dumps(["PSN synthetic only", *fields],
                           separators=(",", ":")).encode("ascii")).hexdigest()
    return "PSN dummy approval v1 | " + " | ".join([*fields, receipt])


def exact_review(history, environment_id, expected):
    verify_approval(history, environment_id)
    relevant = next(r for r in history if any(e.get("id") == environment_id
                    for e in r.get("environments", [])))
    require(relevant.get("comment") == expected, "Owner approval does not bind the exact dummy receipt")


def main(phase):
    base = f"/repos/{REPO}"
    ctx = os.environ
    verify_context(ctx, api(base + "/git/ref/heads/main")["object"]["sha"])
    run = api(base + "/actions/runs/" + ctx["GITHUB_RUN_ID"])
    require(str(run.get("id")) == ctx["GITHUB_RUN_ID"] and run.get("run_attempt") == 1 and
            run.get("head_branch") == "main" and run.get("event") == "workflow_dispatch" and
            run.get("head_sha") == ctx["GITHUB_SHA"] and
            str(run.get("repository", {}).get("id")) == REPO_ID,
            "Provider run metadata differs")
    verify_distinct_dispatch(ctx,run)
    identity = verify_environment(api(base+"/environments/"+ENVIRONMENT),
              api(base+"/environments/"+ENVIRONMENT+"/deployment-branch-policies?per_page=100"))
    expected = binding(ctx,identity)
    if phase == "prepare":
        with open(ctx["GITHUB_OUTPUT"],"a",encoding="utf-8") as f:
            print("environment_id="+str(identity),file=f)
        with open(ctx["GITHUB_STEP_SUMMARY"],"a",encoding="utf-8") as f:
            print("### Dummy only: paste this exact approval comment\n\n```text\n"+expected+"\n```",file=f)
    elif phase == "verify":
        require(str(identity) == ctx["PILOT_ENVIRONMENT_ID"], "Environment changed")
        exact_review(api(base+"/actions/runs/"+ctx["GITHUB_RUN_ID"]+"/approvals"),identity,expected)
        verify_context(ctx, api(base+"/git/ref/heads/main")["object"]["sha"])
        print("PASS provider recorded exact dummy owner approval; no publication.")
    else:
        raise ValueError("Unknown phase")


if __name__ == "__main__":
    main(sys.argv[1])
