"""Review-only protected-workbench candidate and decision preparation; does not sign."""
import argparse
import json
import subprocess
from pathlib import Path

from compose import CUMULATIVE_EXPANSION_LIMIT
from unit10_stage import dump, enc, sha
from combined_catalogue_pilot import SCOPE as COMBINED, PINS, EXISTING, HISTORICAL, CATALOGUE_MERGE, verify_catalogue_ancestry
from workbench_pilot_anchors import BASE
from workbench_pilot_stage import SCHEMA, PREDECESSOR_OVERLAYS, PARENT_INVENTORY, derive

def prepare(repo, source, prior, projection_pin, output, scope="workbench-only"):
    repo, prior, output = repo.resolve(), prior.resolve(), output.resolve()
    if output.exists() or output.is_relative_to(repo):
        raise ValueError("Choose fresh private output outside the review checkout")
    git = lambda *cmd: subprocess.check_output(["git","-C",str(repo),*cmd],timeout=15)
    if git("rev-parse","HEAD").decode().strip() != source or git("status","--porcelain","--untracked-files=all"):
        raise ValueError("Use a clean checkout at the exact proposed source")
    raw_inventory = (prior/"inventory.json").read_bytes()
    if sha(raw_inventory) != PARENT_INVENTORY:
        raise ValueError("Expected independently verified signed predecessor inventory")
    pins = json.loads(raw_inventory)["files"]
    baseline = {p:(prior/"site"/p).read_bytes() for p in pins}
    combined = scope == COMBINED
    if combined:
        verify_catalogue_ancestry(repo,source)
    historical = {p:git("show",BASE+":"+p) for p in HISTORICAL} if combined else None
    current = {p:git("show",source+":"+p) for p in PINS} if combined else None
    changed, _, statement = derive(repo,source,projection_pin,baseline,scope,current=current,historical=historical)
    old_overlays = set(PREDECESSOR_OVERLAYS) | (EXISTING if combined else set())
    envelope={"schema":SCHEMA,"revision":source,"baseFiles":pins,"reviewScope":scope,
              "retained":{p:enc(baseline[p]) for p in old_overlays},"proof":None}
    if combined:
        envelope["catalogueMergeRevision"] = CATALOGUE_MERGE
        envelope["catalogueHistorical"] = {p:enc(b) for p,b in historical.items()}
    packet = dump(envelope) + b"\n"
    if len(packet) > CUMULATIVE_EXPANSION_LIMIT - 131072:
        raise ValueError("Need room in existing protected transport for actual exact proof")
    output.mkdir()
    for p,b in {**baseline,**changed}.items():
        dst=output/"site"/p
        dst.parent.mkdir(parents=True,exist_ok=True)
        dst.write_bytes(b)
    (output/"unsigned-expansion.json").write_bytes(packet)
    (output/"unsigned-owner-decision.json").write_bytes(dump(statement)+b"\n")
    script=r"""const fs=require('node:fs'),a=require(process.argv[1]);process.stdout.write(a.decisionBytes(JSON.parse(fs.readFileSync(0,'utf8'))));"""
    verifier=repo/"local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    preimage=subprocess.check_output(["node","-e",script,str(verifier)],input=dump(statement),timeout=10)
    (output/"unsigned-owner-preimage.bin").write_bytes(preimage)
    return {"verification_only":True,"source":source,"retained_records":112,"files":len({**baseline,**changed}),
            "unsigned_expansion_sha256":sha(packet),"unsigned_decision_preimage_sha256":sha(preimage)}

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("repo","prior","output"):p.add_argument("--"+k,type=Path,required=True)
    for k in ("source","projection-pin"):p.add_argument("--"+k,required=True)
    p.add_argument("--scope",choices=("workbench-only","r1-and-workbench",COMBINED),default="workbench-only")
    print(json.dumps(prepare(**vars(p.parse_args())), sort_keys=True))
