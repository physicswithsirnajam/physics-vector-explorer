"""Exact no-scope-change successor of Run 13; existing owner and transport gates."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from compose import CUMULATIVE_EXPANSION_LIMIT, decode
from compose_unit6_inner import clean_b64, exact
from content_repository import verified_manifest
from signin_shell_gate import verify_html
from unit6_stage import list_records

SCHEMA="psn-lab-signin-shell-retained-v1"
PARENT="bce0c3332d903198c3c7ce99a6386de4e63fd155"
REVIEW="b194e59171af3fedc76d2892db785ccd1fb381d5"
PARENT_CONTENT="f18eef2cbe822a6caf8d8d846693d28176e7b3d4"
PARENT_MANIFEST="12e38a8f94d46a5ff31d1f8c2cb70ca4f22e23f5f8ae83ceef9a8afa84477437"
INVENTORY="b55ad3bbecbef45791286fa9f855e7ba7fe64d4e7efa7bf4ae2df06b13abf8ae"
ARCHIVE="dbb561f6fc7a41946350852fe845e910dbc2688764e56c4dcb83417c73a48a4c"
CANDIDATE="0897c414e38fc6c9c1a048c603ec4a99b4c3550c9af68b7107e6389c78894693"
RAW_MAP="4ca2323591d341451546cd8b8fe9102b746ce3f2328bc8ee8195652a94f08b54"
RUNTIME="numerical-laboratory/interface/approved-activities.js"
CHANGES={
    "portal/index.html":"d2039a870284c13fa005bb19da66c99baa969cc1462a73ad27889b3436effe25",
    "portal/app.js":"17c9b46ae135265f1640b6fc94336014d525f2a634ce1d11affedb8d08bc7b3e",
    "shared/navigation.css":"4e49800e458373b343aec01f2ac0ebf6a02790f36c8f22b3acc9888c4607902e",
}

def sha(raw): return hashlib.sha256(raw).hexdigest()
def dump(x): return json.dumps(x,sort_keys=True,separators=(",",":"),ensure_ascii=False).encode()
def need(ok,msg):
    if not ok:raise ValueError(msg)
def b64(value,limit):
    raw=clean_b64(value)
    need(0<len(raw)<=limit,"Missing or oversized retained input")
    return raw
def read_at(repo,source,name):
    return subprocess.check_output(["git","-C",str(repo),"show",source+":docs/numerical-laboratory/pages-deployment/"+name],timeout=10)

def authenticate_parent(repo,source,parent):
    exact(parent,{"inventory","manifest","signature","contentCommit"})
    raw=b64(parent["inventory"],512*1024)
    need(sha(raw)==INVENTORY,"Wrong independently verified Run 13 inventory")
    inv=decode(raw)
    need(inv["commit"]==PARENT and inv["archive"]["sha256"]==ARCHIVE and len(inv["files"])==459,
         "Wrong exact Run 13 scope")
    manifest=b64(parent["manifest"],4096);sig=b64(parent["signature"],64)
    key=read_at(repo,source,"cumulative-trusted.pem")
    policy=decode(read_at(repo,source,"cumulative-policy.json"))
    commit=parent["contentCommit"]
    need(commit==PARENT_CONTENT and sha(manifest)==PARENT_MANIFEST and
         commit not in policy["revoked_commits"] and sha(manifest) not in policy["revoked_manifests"] and
         sha(key)==policy["trusted_key_sha256"],"Historical transport key or proof is revoked or invalid")
    with TemporaryDirectory() as td:
        work=Path(td); pub=work/"trusted.pem";pub.write_bytes(key)
        m=verified_manifest(lambda n,_: {"release.json":manifest,"release.sig":sig}[n],work,pub,PARENT)
    need(m["inventory_sha256"]==INVENTORY and m["inputs"]=={
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run 13 transport does not bind the expected inputs and inventory")
    return inv["files"],sha(manifest)

def render_shell(old_composed, old_git, new_git):
    need(sha(old_git)=="979330775b69aa3acbb824231db6c2024e579a73242e967594210dcc0d1c2b64" and
         sha(new_git)=="e28866084aeffa45e38debccab392d3014513c45bd8f9ab1b42f51daad3a4686",
         "Wrong reviewed raw Git shell")
    revised,n=re.subn(rb'<section data-psn-lab-discovery="public-dashboard"[^>]*>[^\n]+?</section>',b'',old_composed)
    need(n==1,"Expected exactly one signed-out historical overlay")
    with TemporaryDirectory() as td:
        files=[Path(td)/str(i) for i in range(3)]
        for p,raw in zip(files,(revised,old_git,new_git)):p.write_bytes(raw)
        result=subprocess.check_output(["git","merge-file","--stdout",*map(str,files)],timeout=10)
    tags=re.findall(rb'data-psn-lab-unit="(\d+)"',result)
    need(len(tags)==10 and set(tags)=={str(n).encode() for n in range(1,11)},"Enrolled Lab shortcuts differ")
    return result

def derive(site, final_paths, old, retained, historical):
    need(set(final_paths)<=set(old) and len(old)==459 and set(CHANGES)<=set(final_paths),
         "Successor changes publication scope")
    exact(historical,{"raw","signedStaged"})
    old_composed=b64(historical["signedStaged"],256*1024)
    need(sha(old_composed)==old["portal/index.html"],"Wrong signed historical staged shell")
    shell=render_shell(old_composed,b64(historical["raw"],256*1024),(site/"portal/index.html").read_bytes())
    output={"portal/index.html":shell,**{p:(site/p).read_bytes() for p in CHANGES if p!="portal/index.html"}}
    need(all(sha(v)==CHANGES[p] and old[p]!=CHANGES[p] for p,v in output.items()),
         "The three reviewed replacements differ")
    wanted={}
    for p in old:
        if p in CHANGES:continue
        if p not in final_paths or sha((site/p).read_bytes())!=old[p]:wanted[p]=old[p]
    exact(retained,wanted)
    for p,expected in wanted.items():
        raw=b64(retained[p],1024*1024)
        need(sha(raw)==expected,"Wrong exact retained bytes: "+p)
        output[p]=raw
    verify_html(shell)
    return output,set(old)-set(final_paths)

def owner_statement(source,unit1_pin,manifest_pin,old):
    return dict(schema="psn-owner-exact-release-decision-v1",decision="approve_exact_release",
        repository="physicswithsirnajam/physics-vector-explorer",profile=SCHEMA,reviewSource=REVIEW,
        releaseSource=source,parentReleaseSource=PARENT,parentInventorySha256=INVENTORY,
        parentTransportManifestSha256=manifest_pin,parentPrivateContentCommit=PARENT_CONTENT,
        unit1ProjectionSha256=unit1_pin,intent="signin_shell_only_no_academic_or_rights_scope_change",
        approvedChangedAssets=CHANGES,assetSha256={**old,**CHANGES},expectedPublicArchiveSha256=CANDIDATE)

def approved_overlay(*,repo,source_tree,site,source,packet,transport_pin,staged_unit1,
                     unit1_pin,register,final_paths,included):
    need(type(packet) is bytes and 0<len(packet)<=CUMULATIVE_EXPANSION_LIMIT and sha(packet)==transport_pin,
         "Wrong exact signed transport expansion")
    data=decode(packet)
    exact(data,{"schema","revision","predecessor","retained","historicalPortal","proof"})
    need(data["schema"]==SCHEMA and data["revision"]==source and
         sha(dump(included))==RAW_MAP,"Wrong exact successor revision or public Git map")
    old,manifest_pin=authenticate_parent(repo,source,data["predecessor"])
    output,add=derive(site,final_paths,old,data["retained"],data["historicalPortal"])
    runtime=output.get(RUNTIME) or (site/RUNTIME).read_bytes()
    records=list_records(runtime)
    need(len(records)==len({r["id"] for r in records})==112,"Wrong retained activity set")
    script="""const fs=require('node:fs'),[reader,input,rev,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),rev,pin)));"""
    raw=subprocess.check_output(["node","-e",script,str(source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"),
          str(staged_unit1),source,unit1_pin],timeout=10)
    need(len(decode(raw))==15 and decode(raw)==records[:15],"Changed authorized Unit 1 projection")
    statement=owner_statement(source,unit1_pin,manifest_pin,old)
    code="""const fs=require('node:fs'),a=require(process.argv[1]),x=JSON.parse(fs.readFileSync(0,'utf8'));
require('node:assert/strict').deepEqual(x.proof?.statement,x.expected);
a.requireProductionOwnerProof(x.proof,x.expected.releaseSource);"""
    verifier=source_tree/"local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    result=subprocess.run(["node","-e",code,str(verifier)],input=dump({"expected":statement,"proof":data["proof"]}),
                         capture_output=True,timeout=20)
    need(result.returncode==0,"Fresh exact owner approval required for these successor bytes")
    return output,add
