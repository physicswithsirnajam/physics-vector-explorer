"""Read-only planning for protected Pages switch closeout; performs no API calls."""
import argparse
import json
import re
from pathlib import Path

REPO = "physicswithsirnajam/physics-vector-explorer"
REPO_ID = 1424232964
WORKFLOW = 447829197
PAGES = frozenset({".github/workflows/deploy-cumulative-pages.yml", ".github/workflows/deploy-pages.yml"})
INVENTORY = "PAGES_CUMULATIVE_INVENTORY_SHA256"
RECOVERED = "PAGES_CUMULATIVE_RECOVERY_INVENTORY_SHA256"
SWITCH = "PAGES_CUMULATIVE_ENABLED"

def checked_hex(x, length):
    return isinstance(x, str) and bool(re.fullmatch(rf"[0-9a-f]{{{length}}}", x))

def plan(*, run_id, source, pin, run, variables, active_runs):
    """Require fresh provider readings; caller must repeat plan before performing any write."""
    if type(run_id) is not int or run_id <= 0 or not checked_hex(source, 40) or not checked_hex(pin, 64):
        raise ValueError("invalid exact release binding")
    if (
        run.get("id") != run_id
        or run.get("workflow_id") != WORKFLOW
        or run.get("repository", {}).get("id") != REPO_ID
        or run.get("repository", {}).get("full_name") != REPO
        or run.get("head_branch") != "main"
        or run.get("head_sha") != source
        or run.get("event") != "workflow_dispatch"
        or run.get("status") != "completed"
        or run.get("conclusion") not in {"success", "failure", "cancelled", "timed_out", "skipped", "action_required", "neutral", "stale", "startup_failure"}
    ):
        raise ValueError("expected exact terminal protected run")
    if variables.get(INVENTORY) != pin or variables.get(RECOVERED) != pin:
        raise ValueError("signed and recovered inventory pins changed")
    if variables.get(SWITCH) not in {"true", "false"}:
        raise ValueError("missing or undefined switch")
    if type(active_runs) is not list:
        raise ValueError("fresh list of active Pages runs is required")
    for entry in active_runs:
        path = entry.get("path")
        status = entry.get("status")
        if not isinstance(path, str) or not isinstance(status, str):
            raise ValueError("active-run listing is incomplete")
        if path.split("@",1)[0] in PAGES and status != "completed":
            raise ValueError("another protected Pages run is active")
    return None if variables[SWITCH] == "false" else {"name": SWITCH, "expected_value": "true", "value": "false"}

if __name__ == "__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("snapshot",type=Path)
    args=ap.parse_args()
    print(json.dumps(plan(**json.loads(args.snapshot.read_bytes())),sort_keys=True))
