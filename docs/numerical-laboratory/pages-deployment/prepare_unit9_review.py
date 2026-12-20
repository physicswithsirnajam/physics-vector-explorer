"""Prepare private, unsigned Unit 9 rehearsal from the exact verified public parent.

Use only in a private workspace. Never place its generated site, TAR or packet
in a public PR or artifact. This tool cannot sign, authorize or deploy.
"""
import argparse
from pathlib import Path
import json
import html
import re
import subprocess
import tempfile

from package_pages import pack
from lab_discovery import INPUT_PATHS as DISCOVERY_INPUTS
from unit9_stage import (ALLOWED_ROUTES, LANDING, SCHEMA, TOUCHED, derive_overlay,
                         digest_map, dump, enc, load_anchors, require_raw_retained, sha)


LABELS = {
    "air-column.html": (("Unit 9 private review ·", "Unit 9 Waves ·"),
                        ("Private, ungraded original preview", "Independent original · Ungraded Learn and Explore")),
    "beats-and-analyzer.html": (("Private practice preview", "Ungraded Learn and Explore"),
                               ("Private review</p>", "Independent original · Ungraded Learn and Explore</p>")),
    "radial-doppler.html": (("Unit 9 private draft", "Unit 9 Waves"),),
    "string-and-timing.html": (("Unit 9 private review ·", "Unit 9 Waves ·"),),
    "wave-receiver.html": (("Private review</p>", "Independent original · Ungraded Learn and Explore</p>"),),
}


def student_view(name, raw):
    """Only exact approved page-title/banner strings and early navigation change."""
    text=raw.decode()
    for old, new in LABELS[name]:
        if text.count(old)!=1:
            raise ValueError("Unexpected approved presentation label: "+name)
        text=text.replace(old,new,1)
    nav='<nav aria-label="Unit 9 navigation"><a href="unit-09-numerical-laboratory.html">Unit 9 Laboratory</a> · <a href="unit-09-learning-desk-v387.html">Unit 9 Learning Desk</a></nav>'
    if len(re.findall(r"<h1[ >]",text)) != 1:
        raise ValueError("Unexpected approved heading: "+name)
    text=re.sub(r"(?=<h1[ >])", lambda _: nav, text, count=1)
    out=text.encode()
    blocks=rb"<(?:script|style)\b[^>]*>.*?</(?:script|style)\s*>"
    if not re.findall(blocks, raw, re.I|re.S) or re.findall(blocks, raw, re.I|re.S)!=re.findall(blocks,out,re.I|re.S):
        raise ValueError("Approved embedded scripts or styles changed: "+name)
    return out


def hub_bytes(cards):
    return ('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Unit 9 Numerical Laboratory</title><main><h1>Unit 9 Numerical Laboratory: Waves</h1><p>Original ungraded Learn and Explore activities.</p><ul>' +
            ''.join('<li><a href="' + html.escape(c['href'].removeprefix('portal/'), quote=True) + '">' + html.escape(c['title']) + '</a></li>' for c in cards) +
            '</ul><a href="unit-09-learning-desk-v387.html">Back to Unit 9 learning desk</a></main></html>\n').encode()


def prepare(repo, source, parent, additions, unit1_pin, output):
    repo, output = repo.resolve(), output.resolve()
    if output.exists() or output.is_relative_to(repo):
        raise ValueError("Use a fresh output directory outside the public checkout")
    a=load_anchors(repo,source)
    require_raw_retained(repo,source,a)
    if (sha((parent/"inventory.json").read_bytes()) != a["retainedInventorySha256"]
            or sha((parent/"artifact.tar").read_bytes()) != a["retainedArchiveSha256"]):
        raise ValueError("Wrong independently verified parent inventory or archive")
    site=parent/"site"
    before={}
    for p,h in a["retainedFiles"].items():
        f=site/p
        if not f.is_file() or f.is_symlink():
            raise ValueError("Expected retained regular file")
        data=f.read_bytes()
        if sha(data)!=h:
            raise ValueError("Wrong retained file: "+p)
        before[p]=data
    retained={p:before[p] for p in a["retainedOverlayPaths"]}
    selection=(additions/"REVIEW_SELECTION.json").read_bytes()
    if sha(selection)!=a["reviewSelectionSha256"]:
        raise ValueError("Wrong exact Unit 9 review selection")
    routes={card["id"]:card["href"].split("#",1)[0] for card in a["cards"]}
    pinned={}
    for card in json.loads(selection)["candidates"]:
        path=Path(card["path"].split("#",1)[0])
        if path.is_absolute() or ".." in path.parts:
            raise ValueError("Unexpected private review asset location")
        raw=(additions/path).read_bytes()
        if sha(raw)!=card["file_sha256"]:
            raise ValueError("Exact approved Unit 9 review bytes differ: "+path.name)
        dst=routes[card["id"]]
        rendered=enc(student_view(path.name,raw))
        if dst in pinned and pinned[dst]!=rendered:
            raise ValueError("Linked Unit 9 views disagree about their exact shared file")
        pinned[dst]=rendered
    pinned["portal/unit-09-numerical-laboratory.html"]=enc(hub_bytes(a["cards"]))
    assets=digest_map(pinned,a["assetDigests"])
    generated, statement=derive_overlay(a=a,retained=retained,assets=assets,landing=before[LANDING],
                                         discovery_inputs={p:before[p] for p in DISCOVERY_INPUTS}, release_source=source,unit1_pin=unit1_pin)
    files={**before,**generated}
    if ({p for p in before if before[p]!=files[p]} != TOUCHED or set(files)-set(before) != ALLOWED_ROUTES):
        raise ValueError("Review candidate would change paths outside the exact closed scope")
    with tempfile.TemporaryDirectory(prefix=".unit9-unsigned-",dir=output.parent) as temp:
        work=Path(temp)
        out=work/"candidate"
        out.mkdir()
        for p,v in files.items():
            path=out/"site"/p
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(v)
        pins,info=pack(out/"site",out/"artifact.tar",files)
        (out/"unsigned-expansion.json").write_bytes(dump(dict(schema=SCHEMA,revision=source,
                                retained={p:enc(v) for p,v in retained.items()},assets=pinned,proof=None))+b"\n")
        (out/"unsigned-owner-decision.json").write_bytes(dump(statement)+b"\n")
        # Exact preimage from the same established owner-proof module used by
        # production, not a new signer. The review bundle is unsigned.
        verifier = repo/"local-dev/math-foundation/unit5-successor/owner-proof.cjs"
        committed = subprocess.check_output(["git","-C",str(repo),"show",
                          source+":local-dev/math-foundation/unit5-successor/owner-proof.cjs"],timeout=10)
        if verifier.read_bytes()!=committed:
            raise ValueError("Owner proof implementation differs from reviewed commit")
        script = "const f=require('node:fs'),a=require(process.argv[1]);process.stdout.write(a.decisionBytes(JSON.parse(f.readFileSync(0,'utf8'))));"
        preimage = subprocess.check_output(["node","-e",script,str(verifier)],input=dump(statement),timeout=10)
        (out/"unsigned-owner-preimage.bin").write_bytes(preimage)
        (out/"rehearsal-proof.json").write_bytes(dump(dict(verification_only=True,approval=False,source=source,
                                    retained_activities=102,candidate_activities=108,files=len(pins),archive=info,
                                    owner_statement_sha256=sha(dump(statement))))+b"\n")
        out.rename(output)
    return json.loads((output/"rehearsal-proof.json").read_bytes())


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--source",required=True)
    p.add_argument("--unit1-pin",required=True)
    for name in ("repo","parent","additions","output"):
        p.add_argument("--"+name,type=Path,required=True)
    args=p.parse_args()
    try:
        print(json.dumps(prepare(**vars(args)),sort_keys=True))
    except (ValueError,OSError,subprocess.CalledProcessError) as e:
        p.exit(1,"No Unit 9 rehearsal produced: "+str(e)+"\n")


if __name__=="__main__":
    main()
