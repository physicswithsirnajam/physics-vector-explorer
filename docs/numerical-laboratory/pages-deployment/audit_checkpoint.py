"""Isolated read-only progress/resume wrapper for the existing HTTPS audit.

The checkpoint is an operational record from a trusted operator, not an approval or signed
release credential. Do not import arbitrary receipts. Keep workflow inputs unchanged.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
import json
from pathlib import Path
import sys

VERSION=2
MAX_REUSE=dt.timedelta(hours=2)

def timestamp(value):
    when=dt.datetime.fromisoformat(value)
    if when.utcoffset()!=dt.timedelta(0):raise ValueError("Timestamp must be UTC")
    return when

def scope(source,inventory,archive,origin,run_id,deployed_at):
    if not isinstance(run_id,str) or not run_id.isdecimal() or not run_id.isascii() or int(run_id)<1:
        raise ValueError("Expected a provider run identifier")
    deployed=timestamp(deployed_at)
    if deployed>dt.datetime.now(dt.timezone.utc):raise ValueError("Deployment cannot be in the future")
    return dict(source=source,inventory=inventory,archive=archive,origin=origin,
                runId=run_id,deployedAt=deployed.isoformat())

def eligible(files,denied):
    return {**{p:[n,s] for p,(n,s) in files.items()},**{p:None for p in denied}}

def read_checkpoint(p,roots,targets):
    if p is None:return {}
    if p.stat().st_size>4*1024**2:raise ValueError("Checkpoint too large")
    raw=json.loads(p.read_bytes())
    if not isinstance(raw,dict) or raw.get("version")!=VERSION or raw.get("scope")!=roots:
        raise ValueError("Checkpoint does not match the exact verified release")
    rows=raw.get("passed")
    if not isinstance(rows,dict):raise ValueError("Invalid prior pass evidence")
    fresh={}
    now=dt.datetime.now(dt.timezone.utc)
    deployed=timestamp(roots["deployedAt"])
    for path,row in rows.items():
        if path not in targets or not isinstance(row,dict) or row.get("expected","missing")!=targets[path]:
            raise ValueError("Prior row is not from this verified inventory")
        if row.get("status")!=(404 if targets[path] is None else 200) or not row.get("checkedAt"):
            raise ValueError("Prior row is not exact pass evidence")
        checked=timestamp(row["checkedAt"])
        if checked<deployed or checked>now:raise ValueError("Audit predates deployment or is future-dated")
        if now-checked<=MAX_REUSE:fresh[path]=row
    return fresh

def run_batch(targets,previous,probe,workers):
    if type(workers) is not int or not 1<=workers<=12:raise ValueError("Use 1–12 workers")
    unresolved=sorted(set(targets)-set(previous))
    passed=dict(previous)
    failed=[]
    def work(path):
        expected=targets[path]
        try:
            ok=probe(path,expected)
        except (OSError,TimeoutError):ok=False
        if not ok:return path,None
        return path,dict(expected=expected,status=404 if expected is None else 200,
                         checkedAt=dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"))
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for path,row in pool.map(work,unresolved):
            if row:passed[path]=row
            else:failed.append(path)
    return passed,failed,len(unresolved)

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--verified-tools",type=Path,required=True,help="Reviewed repository directory with verify_published_pages.py")
    ap.add_argument("--bundle",type=Path,required=True)
    for k in ("source","inventory","archive"):ap.add_argument("--"+k,required=True)
    ap.add_argument("--run-id",required=True,help="Verified successful provider run ID")
    ap.add_argument("--deployed-at",required=True,help="Verified deployment completion timestamp in UTC")
    ap.add_argument("--deny",action="append",default=[])
    ap.add_argument("--prior",type=Path)
    ap.add_argument("--output",type=Path,required=True)
    ap.add_argument("--workers",type=int,default=8)
    a=ap.parse_args()
    if a.output.exists():ap.error("Refusing to overwrite an audit checkpoint")
    sys.path.insert(0,str(a.verified_tools.resolve(strict=True)))
    from verify_published_pages import LIVE_ROOT,archive_members,probe
    roots=scope(a.source,a.inventory,a.archive,LIVE_ROOT,a.run_id,a.deployed_at)
    f,d=archive_members(a.bundle,a.source,a.inventory,a.archive,a.deny)
    targets=eligible(f,d)
    prior=read_checkpoint(a.prior,roots,targets)
    passed,failed,attempted=run_batch(targets,prior,probe,a.workers)
    summary=dict(version=VERSION,scope=roots,passed=passed,unverified=failed,count={
        "public":sum(row["status"]==200 for row in passed.values()),
        "restricted":sum(row["status"]==404 for row in passed.values()),
        "attempted":attempted,"reused":len(prior)})
    with a.output.open("x",encoding="utf-8") as fp:json.dump(summary,fp,indent=2,sort_keys=True)
    print(json.dumps(summary["count"]))
    if failed:sys.exit(1)

if __name__=="__main__":main()
