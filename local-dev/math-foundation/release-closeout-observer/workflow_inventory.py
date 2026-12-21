"""Fail-closed, read-only inventory of paginated pull-request workflow results.

Inputs are GitHub GET response bodies from one fresh collection, not an
authorization record. This module has no transport, secrets or write access.
"""
from collections import Counter
import json
import re
import sys


def inventory(head, pages, expected_skips):
    if not re.fullmatch(r"[a-f0-9]{40}", head):
        raise ValueError("Pin the complete reviewed commit SHA")
    total = {page["total_count"] for page in pages}
    if len(total) != 1:
        raise ValueError("Workflow registration changed between pages; recollect")
    count = total.pop()
    runs = {}
    for page in pages:
        for row in page["workflow_runs"]:
            run_id = row["id"]
            if row["head_sha"] != head or row["event"] != "pull_request":
                raise ValueError(f"Wrong head or event in workflow run {run_id}")
            if run_id in runs:
                raise ValueError(f"Duplicate run {run_id}; pages may have shifted")
            runs[run_id] = row
    if not runs or len(runs) != count:
        raise ValueError("Incomplete workflow inventory")
    states, exceptions = Counter(), []
    for row in sorted(runs.values(), key=lambda row: row["id"]):
        conclusion = row["conclusion"]
        if row["status"] != "completed":
            state = "pending"
        elif conclusion == "success":
            state = "success"
        elif conclusion == "skipped" and row["path"] in expected_skips:
            state = "expected_skip"
        else:
            state = "needs_review"
        states[state] += 1
        if state != "success":
            exceptions.append({key: row[key] for key in ("id", "path", "name",
                               "conclusion", "status")})
    return {"head": head, "count": count, "states": dict(states),
            "verification_complete": not (states["pending"] or states["needs_review"]),
            "exceptions": exceptions}


if __name__ == "__main__":
    try:
        data = json.load(sys.stdin)
        result = inventory(data["head"], data["pages"], set(data["expected_skip_paths"]))
        print(json.dumps(result, indent=2))
        sys.exit(0 if result["verification_complete"] else 1)
    except (ValueError, TypeError, KeyError) as exc:
        print(f"Inconclusive inventory: {exc}", file=sys.stderr)
        sys.exit(2)
