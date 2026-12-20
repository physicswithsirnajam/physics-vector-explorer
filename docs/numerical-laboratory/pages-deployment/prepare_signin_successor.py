"""Prepare an UNSIGNED owner-review packet from the seven owner-local Run 13 members."""
import argparse
import base64
import hashlib
import json
import shutil
from pathlib import Path
import subprocess
import tarfile
from tempfile import TemporaryDirectory

from compose import CUMULATIVE_EXPANSION_LIMIT, unit5
from content_repository import INPUT_LIMITS, backup_reader
from package_pages import pack
from signin_shell_gate import verify_archive
from signin_successor_stage import (
    ARCHIVE, CANDIDATE, CHANGES, PARENT, PARENT_CONTENT, RAW_MAP, SCHEMA,
    authenticate_parent, derive, dump, need, owner_statement, sha,
)
from stage import select

def enc(x):return base64.b64encode(x).decode()
def git(repo,*args):return subprocess.check_output(["git","-C",str(repo),*args],timeout=30)
def put(where,name,raw):
    p=where/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
def prepare(repo,cache,out):
    source=git(repo,"rev-parse","HEAD").decode().strip()
    need(not git(repo,"status","--porcelain","--untracked-files=all"),"Use a clean exact reviewed checkout")
    need(not out.exists() and not out.resolve().is_relative_to(repo.resolve()),"Use a new private output outside Git")
    read=backup_reader(cache)
    predecessor={k:enc(read(n,limit)) for k,n,limit in [
        ("inventory","inventory.json",512*1024),("manifest","release.json",4096),("signature","release.sig",64)]}
    predecessor["contentCommit"]=PARENT_CONTENT
    old,parent_manifest=authenticate_parent(repo,source,predecessor)
    archive=cache/"artifact.tar"
    need(archive.is_file() and not archive.is_symlink(),"Missing exact locally recovered Run 13 TAR")
    with archive.open("rb") as f: need(hashlib.file_digest(f,"sha256").hexdigest()==ARCHIVE,"Wrong Run 13 TAR")
    expected=json.loads(base64.b64decode(predecessor["manifest"]))["inputs"]
    prior={}
    for n,limit in INPUT_LIMITS.items():
        raw=read(n,limit)
        need(sha(raw)==expected[n] and json.loads(raw).get("revision")==PARENT,"Wrong historical signed input")
        prior[n]=raw
    with tarfile.open(archive,"r:") as tar:
        originals={}
        for item in tar:
            if item.isdir():continue
            p=item.name.removeprefix("./")
            need(item.isfile() and p in old and p not in originals,"Unexpected retained archive file")
            raw=tar.extractfile(item).read()
            need(sha(raw)==old[p],"Retained archive differs")
            originals[p]=raw
        need(originals.keys()==old.keys(),"Incomplete historical archive")
    policy=repo/"docs/numerical-laboratory/pages-deployment/exclude.txt"
    exclusions,included,omitted=select(repo,source,policy)
    need(sha(dump(included))==RAW_MAP,"Changed public Git map")
    rebind={n:dump({**json.loads(prior[n]),"revision":source})+b"\n" for n in ("unit1.json","unit5.json")}
    with TemporaryDirectory() as td:
        work=Path(td); site=work/"site";site.mkdir()
        # Git is the reviewed source for ordinary published files, not the packet.
        for p in included:put(site,p,git(repo,"show",source+":"+p))
        feedback=unit5(site,rebind["unit5.json"],source)
        for p,raw in feedback.items():put(site,p,raw)
        final=set(included)|set(feedback)
        inherited={p:enc(originals[p]) for p in old if p not in CHANGES and
                      (p not in final or sha((site/p).read_bytes())!=old[p])}
        historic={"raw":enc(git(repo,"show",PARENT+":portal/index.html")),
                  "signedStaged":enc(originals["portal/index.html"])}
        changes,added=derive(site,final,old,inherited,historic)
        for p,raw in changes.items():put(site,p,raw)
        files,candidate=pack(site,work/"artifact.tar",final|added)
        need(candidate["sha256"]==CANDIDATE,"Wrong exact successor TAR")
        verify_archive(work/"artifact.tar")
        pending=dump({"schema":SCHEMA,"revision":source,"predecessor":predecessor,
                      "historicalPortal":historic,"retained":inherited,"proof":None})+b"\n"
        statement=owner_statement(source,sha(rebind["unit1.json"]),parent_manifest,old)
        need(len(pending)+len(dump(statement))+256<CUMULATIVE_EXPANSION_LIMIT,"Transport limit would be exceeded")
        verifier=repo/"local-dev/math-foundation/unit5-successor/owner-proof.cjs"
        preimage=subprocess.run(["node","-e",
            "const fs=require('node:fs'),a=require(process.argv[1]);process.stdout.write(a.decisionBytes(JSON.parse(fs.readFileSync(0,'utf8'))));",
            str(verifier)],input=dump(statement),capture_output=True,check=True,timeout=10).stdout
        need(len(preimage)==93,"Unexpected exact owner signing preimage")
        inventory=json.dumps({"commit":source,"exclusions":exclusions,"omitted":sorted(omitted),
             "content_pins":{"unit5_feedback_sha256":sha(rebind["unit5.json"]),
                             "unit1_projection_sha256":sha(rebind["unit1.json"]),
                             "laboratory_expansion_sha256":"PENDING_OWNER_SIGNATURE"},
             "archive":candidate,"files":files},sort_keys=True,indent=2).encode()+b"\n"
        out.mkdir(mode=0o700)
        with (out/"artifact.tar").open("xb") as dst,(work/"artifact.tar").open("rb") as src:
            shutil.copyfileobj(src,dst)
        for name,raw in {**rebind,"unsigned-expansion.json":pending,"owner-decision.json":dump(statement)+b"\n","owner-preimage.bin":preimage,"inventory-template.json":inventory}.items():
            with (out/name).open("xb") as f:f.write(raw)
    print("Unsigned exact owner-review packet only. No signing or deployment performed.")

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("repo","cache","out"):p.add_argument("--"+name,type=Path,required=True)
    a=p.parse_args()
    prepare(a.repo.resolve(),a.cache.resolve(),a.out.resolve())
