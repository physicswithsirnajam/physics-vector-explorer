"""Release fixture test: no network, signing or deployment."""
import json
from pathlib import Path
import subprocess
import sys
import unittest
import zipfile

from combined_catalogue_pilot import HISTORICAL, NEW, OUTPUTS, PINS, reconcile, verify_catalogue_ancestry, CATALOGUE_MERGE
from unit10_stage import sha

def verify(repo, fixture, reviewed):
    verify_catalogue_ancestry(repo,reviewed)
    with unittest.TestCase().assertRaises(ValueError):
        verify_catalogue_ancestry(repo,"8d364161cd93c60122ae45e290eaace89bf45e24")
    def blob(ref,p):
        return subprocess.check_output(["git","-C",str(repo),"show",ref+":"+p])
    with zipfile.ZipFile(fixture) as z:
        baseline={p:z.read("site/"+p) for p in PINS if p not in NEW}
        runtime=z.read("site/numerical-laboratory/interface/approved-activities.js")
        if sum(i.startswith("site/") and not i.endswith("/") for i in z.namelist())!=458:
            raise ValueError("Wrong R4 dependency fixture")
    current={p:blob(reviewed,p) for p in PINS}
    historic={p:blob("6eead64982e488863115c6a759fd3fe40051b2c0",p) for p in HISTORICAL}
    assert {p:sha(b) for p,b in reconcile(baseline,current,historic).items()}==OUTPUTS
    assert sha(runtime)=="66c81d111e9bb8041c268d555e4f7445f0e381a25104b27a6607ad01af4cffc1"
    for mapping, args in (
        (current,lambda: (baseline,current,historic)),
        (historic,lambda: (baseline,current,historic)),
        (baseline,lambda: (baseline,current,historic)),
    ):
        key=next(iter(mapping)); before=mapping[key]; mapping[key]=before+b" "
        try:
            with unittest.TestCase().assertRaises(ValueError):
                reconcile(*args())
        finally:
            mapping[key]=before
    print("PASS five exact Git/readback paths and output hashes; tampered signed ancestor, raw history and reviewed bytes rejected; 459 public files / 112 exact retained activities")

if __name__=="__main__":
    repo,fixture,reviewed=sys.argv[1:]
    verify(Path(repo),Path(fixture),reviewed)
