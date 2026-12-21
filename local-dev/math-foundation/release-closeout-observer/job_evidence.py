"""Evaluate provider GET snapshots of required job steps; no release authority."""
import json
import re
import sys


def check_steps(head, run, job_page, expected_steps):
    if not re.fullmatch(r"[0-9a-f]{40}", head):
        raise ValueError("Full revision required.")
    if run.get("head_sha")!=head or run.get("event")!="pull_request":
        raise ValueError("Expected the requested PR revision and event.")
    jobs=job_page["jobs"]
    if len(jobs)!=job_page["total_count"] or len({j["id"] for j in jobs})!=len(jobs):
        raise ValueError("Job inventory incomplete or repeated.")
    if not expected_steps or len(set(expected_steps))!=len(expected_steps):
        raise ValueError("Expected a nonempty unique step contract.")
    seen={}
    for job in jobs:
        if job.get("run_id")!=run["id"] or job.get("head_sha")!=head or job.get("run_attempt")!=run.get("run_attempt"):
            raise ValueError("Mixed job attempt, run or revision.")
        for step in job["steps"]:
            key=step["name"]
            if key in expected_steps:
                seen.setdefault(key,[]).append((job["id"],step["number"],step["conclusion"]))
    blockers={key:seen.get(key,[]) for key in expected_steps
              if len(seen.get(key,[]))!=1 or seen[key][0][2]!="success"}
    return {"head":head,"run":run["id"],"attempt":run["run_attempt"],
            "successful_required_steps":len(expected_steps)-len(blockers),
            "blockers":blockers,"step_contract_passed":not blockers and run["conclusion"]=="success",
            "deployment_authorized":False}


if __name__=="__main__":
    try:
        x=json.load(sys.stdin)
        result=check_steps(x["head"],x["run"],x["job_page"],x["expected_steps"])
        print(json.dumps(result,indent=2))
    except (KeyError,ValueError,TypeError) as e:
        sys.exit("Inconclusive job evidence: "+str(e))
    sys.exit(0 if result["step_contract_passed"] else 1)
