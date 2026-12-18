#!/usr/bin/env python3
"""Unit 6 review-only overlay; no production wiring, credentials or publication."""
import argparse
import hashlib
import html
import io
import json
import math
import os
import posixpath
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import tarfile
import tempfile
from urllib.parse import unquote, urlsplit
import zipfile

HERE=Path(__file__).resolve().parent
PREFIX="/physics-vector-explorer/"
LAB="numerical-laboratory/"
FRONT=LAB+"interface/"
APPROVED=FRONT+"approved-activities.js"
REVIEW_DESK="portal/unit-06-private-review.html"
BASE={
    "source":"9c71a7eed75f58af03a404a249e719e9b49582b3",
    "stageZipSha256":"caec123c1bad534e2db71d4e17bdf1957b2819dadcd5fd29126a8d703d94eaf6",
    "archiveSha256":"a0011d4e7ac61250271e8cda3e2465097c7e78af714b6f9e2f7abe1448c084a9",
    "inventorySha256":"a7446a98dc865f49255abb5c7b11cc7e8aeb1f2ec9c65813e1642a697b9dcad8",
    "approvedActivitiesSha256":"e8d4760f2bd31c5f9362760738c02a15489c10eb9f743c1066f69dd54112f13c",
}
STAGE_PROOF_SHA="58b836050cddd20e0c548ab7b4bad61db97d803c9d4dd93dd7251a718c069fd6"
FIVE="unit6-five-originals-v1"
TWO="unit6-two-followups-v1"
CON="unit6-continuity-draft-v2"
HYD="unit6-hydrostatic-draft-v2"
POD="unit6-pod-pilot-d1"
STOKES="unit6-stokes-pilot-d1"
TAPS="unit6-bernoulli-pilot-d1"
MANIFOLD="unit6-manifold-pilot-d1"
OUTLET="unit6-torricelli-pilot-d1"
SUPPLEMENT="supplementary"
CORE="independent"
# Exact profiles, not a wildcard. Future follow-ups require their own external
# reviewed SHA and two actual model adapters; five remain an unchanged prefix.
SCOPES={
    FIVE:(
        ("pr01-v2",CON,CORE,2),("pr02-v2",HYD,SUPPLEMENT,2),("pr03-d1",POD,CORE,1),
        ("pr04-d1",STOKES,SUPPLEMENT,1),("pr05-d1",TAPS,CORE,1),
    ),
    TWO:(("pr06-d1",MANIFOLD,CORE,1),("pr07-d1",OUTLET,CORE,1)),
}
INPUT_SETS={
    CON:{"a1","a2","v1"},HYD:{"density","gravity","depth","surface"},POD:{"mass","density","area","height"},
    STOKES:{"radius","beadDensity","fluidDensity","viscosity","trialVelocity"},
    TAPS:{"boreA","boreB","speedA","rise","gaugeA"},
    MANIFOLD:{"totalFlow","targetSpeed","allocationMode","outlets","selectedShare"},
    OUTLET:{"depth","diameter","surfaceArea","freeCondition"},
}
READY_MODELS={CON,HYD,POD,STOKES,TAPS,MANIFOLD,OUTLET}
BADGE={CORE:"Independent practice",SUPPLEMENT:"Supplementary ungraded practice"}
RECORD_KEYS={"id","grade","subject","unit","kind","title","topic","model","modes","question","required","objective",
             "concept","assumptions","interpretation","hints","misconception","inputs","source","version","review","publication"}
SOURCE_KEYS={"id","type","label","kind","assessment","cognitiveDemand","frameworkCognitiveLevels","slo","wording",
             "printedPages","textbookNumber","priorRecord","priorRecordSha256","status","teacherReviewRequired",
             "academicSpecSha256","cognition","rights","strictSummativeEligible"}
RECORD_TEXT=("title","topic","question","required","objective","concept","assumptions","interpretation","misconception")
FEATURES={
    "heldLaterContinuity":"Q = A₁v₁ = A₂v₂",
    "reviewHydrostatic":"Δp = ρgh, p = p₀ + Δp",
    "pilotU6Pod":"ρgV_sub = mg; h = V_sub/A; freeboard = H − h",
    "pilotU6Stokes":"F_d = −6πμrv; v_t = 2r²g(ρ_b − ρ_f)/(9μ); Re = ρ_f(2r)|v|/μ",
    "pilotU6Taps":"Q = A_Av_A = A_Bv_B; p_B − p_A = ρ(v_A² − v_B²)/2 − ρg(z_B − z_A)",
    "pilotU6Manifold":"q_b = fQ; q_other = Q − q_b; A_b = q_b/v; d = 2√(A_b/π)",
    "pilotU6Outlet":"p_surface = p_exit; v = √(2gh); Q = (πd²/4)v (within the ideal model domain)",
}
PUBLISHED_REVIEW_BASIS={
    *[LAB+n for n in ("catalog.js","math.js","lab.css","motion-formulas.js","rotation-formulas.js","rotation-practice.js",
      "models.js","model-views.js","motion-review.js","uncertainty.js","unit1-methods.js","vectors.js")],
    *[FRONT+n for n in ("index.html","interface.js","interface.css","catalogue.js","approved-activities.js","completion-views.js",
      "stage-links.css","uncertainty-views.js")],
    "portal/unit-03-motion-engine.js","portal/unit-03-collision-engine.js",
    "portal/unit-05.html","portal/learning-catalog.json","portal/assets/physics-with-sir-najam-official-logo.png",
    "shared/navigation.js","shared/navigation.css","shared/print-watermark-v70.css",
    "shared/sitewide-science-print-v112.js","shared/sitewide-science-print-v112.css",
}
GENERATED={FRONT+"unit6-review-overlay.js",FRONT+"unit6-review-models.js",REVIEW_DESK}

def check(ok,why):
    if not ok:
        raise ValueError(why)

def digest(raw):
    return hashlib.sha256(raw).hexdigest()

def compact(value):
    return json.dumps(value,ensure_ascii=False,separators=(",",":"),allow_nan=False).replace("<","\\u003c")

def unique_fields(pairs):
    result=dict(pairs)
    check(len(result)==len(pairs),"Duplicate JSON field")
    return result

def load(raw):
    return json.loads(raw,object_pairs_hook=unique_fields,
                      parse_constant=lambda _: (_ for _ in ()).throw(ValueError("Non-finite JSON value")))

def sha(value):
    return isinstance(value,str) and re.fullmatch("[0-9a-f]{64}",value) is not None

def finite(x):
    return type(x) in (float,int) and math.isfinite(x)

def text(x):
    return isinstance(x,str) and bool(x.strip()) and len(x)<=3500

def admitted_record(entry,expected):
    short,model,scope,version=expected
    rid="lab-phys11-u06-"+short
    check(isinstance(entry,dict) and set(entry)=={"classification","record"} and entry["classification"]==scope,
          "Unexpected admission classification or entry")
    r=entry["record"]
    check(isinstance(r,dict) and set(r)==RECORD_KEYS,"Unexpected record fields")
    check((r["id"],r["model"],r["version"],r["unit"],r["grade"],r["subject"],r["kind"])==
          (rid,model,version,"Unit 6","XI","Physics","exercise"), "Exact admitted ID/version/model order required")
    check(type(r["version"]) is int and r["modes"]==["learn","explore"] and r["publication"]=="Held · Private review" and
          text(r["review"]) and "teacher review required" in r["review"].casefold(), "Pending private Learn/Explore only")
    check(all(text(r[k]) for k in RECORD_TEXT) and isinstance(r["hints"],list) and 1<=len(r["hints"])<=6
          and all(text(x) for x in r["hints"]),"Invalid required record text")
    source=r["source"]
    check(isinstance(source,dict) and set(source)<=SOURCE_KEYS,"Unexpected source fields")
    check(source.get("id")==rid.removeprefix("lab-") and
          source.get("type")=="synthetic_fixture" and
          source.get("status")=="teacher_review_required" and source.get("teacherReviewRequired") is True
          and source.get("strictSummativeEligible",False) is False,
          "Reject source-derived, non-review or assessment content")
    # The historical private renderer uses synthetic_fixture so it cannot be
    # mistaken for a published original. The independent provenance assertion
    # is explicit in the externally pinned, review-only envelope.
    check(source.get("printedPages") in (None,"","Not applicable") and
          source.get("textbookNumber") in (None,"","Not applicable"),"No textbook position is admitted")
    slos=source.get("slo")
    check(isinstance(slos,list) and len(slos)<=2 and
          all(isinstance(x,str) and re.fullmatch(r"P-11-B-[0-9]{2} \(candidate\)",x) for x in slos)
          and len(set(slos))==len(slos)
          and (scope!=SUPPLEMENT or not slos),"Only proposed, ungraded academic alignment")
    check(text(source.get("label")) and (source.get("priorRecordSha256") is None or sha(source["priorRecordSha256"])),
          "Missing or invalid provenance")
    check(isinstance(r["inputs"],list) and 1<=len(r["inputs"])<=9,"Invalid input count")
    ids=set()
    for field in r["inputs"]:
        check(isinstance(field,dict) and set(field) in ({"id","label","unit","original","min","max","step"},{"id","label","unit","original","min","max","step","discrete"})
              and isinstance(field["id"],str) and re.fullmatch("[a-z][a-zA-Z0-9-]{0,34}",field["id"])
              and field["id"] not in ids and text(field["label"]) and text(field["unit"]),"Invalid control schema")
        check(all(finite(field[k]) for k in ("original","min","max","step")) and
              field["min"]<=field["original"]<=field["max"] and field["min"]<field["max"] and field["step"]>0,
              "Invalid numeric range")
        discrete=field["id"] in {"allocationMode","outlets","freeCondition"}
        check(type(field.get("discrete",False)) is bool and field.get("discrete",False)==discrete,
              "Wrong discrete control contract")
        if discrete:
            check(field["step"]==1 and float(field["original"]).is_integer(),"Discrete controls require integral values")
        ids.add(field["id"])
    check(ids==INPUT_SETS[model], "Controls do not match the selected model")
    return r

def read_manifest(raw,expected_pin,profile):
    check(len(raw)<=192_000 and sha(expected_pin) and digest(raw)==expected_pin,
          "External manifest SHA-256 does not match")
    envelope=load(raw)
    keys={"schema","scope","base","provenance","status","records","waterCondition"}
    check(isinstance(envelope,dict) and set(envelope)==keys and
          envelope["schema"]=="psn-lab-unit6-private-review-v1" and envelope["scope"]==profile
          and envelope["provenance"]=="independently-authored-only" and envelope["status"]=="pending-private-review",
          "Expected the exact private independent-original manifest")
    check(envelope["base"]==BASE,"The reviewed exact approved release/source binding differs")
    expected=SCOPES[profile]
    check(isinstance(envelope["records"],list) and len(envelope["records"])==len(expected),
          "Unexpected record count (must be the exact chosen profile)")
    records=[admitted_record(r,e) for r,e in zip(envelope["records"],expected)]
    check(len(set(r["id"] for r in records))==len(records),"Duplicate record ID")
    water=envelope["waterCondition"]
    if profile==FIVE:
        ranges={"density":(900,1100),"roomAbsolute":(65,125),"vaporAbsolute":(.4,10),"temperatureC":(0,40)}
        check(isinstance(water,dict) and set(water)==set(ranges) and
              all(finite(water[k]) and lo<=water[k]<=hi for k,(lo,hi) in ranges.items()),"Missing or invalid private fluid-reference parameters")
    else:
        check(water is None,"The follow-up batch may not overwrite the first batch’s reference inputs")
    return records,water

def safe_leaf(name):
    p=PurePosixPath(name)
    return (isinstance(name,str) and bool(name) and p.as_posix()==name and name.isascii()
            and "\\" not in name and "%" not in name and ":" not in name
            and not p.is_absolute() and ".." not in p.parts and all(not q.startswith(".") for q in p.parts))

def stage_basis(path):
    names=("artifact.tar","inventory.json","stage-proof.json")
    check(not path.is_symlink(),"Pinned stage input may not be a symlink")
    if path.is_dir():
        check(tuple(sorted(p.name for p in path.iterdir()))==names,"Expected only the pinned regular-file stage trio")
        items=[path/n for n in names]
        check(all(p.is_file() and not p.is_symlink() and p.stat().st_size<bound
                  for p,bound in zip(items,(30_000_000,1_000_000,4096))),"Stage trio member is unsafe or oversized")
        t,inventory,proof=[p.read_bytes() for p in items]
    else:
        check(path.is_file() and path.stat().st_size<14_000_000,"Expected the reviewed 81-activity staging ZIP")
        stage=path.read_bytes()
        check(digest(stage)==BASE["stageZipSha256"],"Expected the reviewed 81-activity staging ZIP")
        with zipfile.ZipFile(io.BytesIO(stage)) as z:
            check(tuple(sorted(z.namelist()))==names,"Unexpected stage archive file set")
            t,inventory,proof=(z.read(n) for n in names)
    check(digest(t)==BASE["archiveSha256"] and digest(inventory)==BASE["inventorySha256"] and
          digest(proof)==STAGE_PROOF_SHA,"Approved inventory/TAR/stage-proof pins differ")
    inv=load(inventory)
    proof=load(proof)
    check(inv["commit"]==BASE["source"] and proof["source"]==BASE["source"] and
          proof["archive_sha256"]==BASE["archiveSha256"] and proof["inventory_sha256"]==BASE["inventorySha256"],
          "Stage source, inventory or archive binding differs")
    expected=inv["files"]
    retained={}
    seen=set()
    with tarfile.open(fileobj=io.BytesIO(t)) as tar:
        for entry in tar:
            if entry.isdir():
                continue
            name=entry.name.removeprefix("./")
            # .nojekyll was in the approved artifact, but is not served here.
            check(entry.isfile() and (name==".nojekyll" or safe_leaf(name)) and name not in seen,"Unexpected staged path")
            seen.add(name)
            raw=tar.extractfile(entry).read()
            check(expected.get(name)==digest(raw),"Approved staged file differs")
            if name in PUBLISHED_REVIEW_BASIS:
                retained[name]=raw
    check(len(seen)==416 and seen==expected.keys() and retained.keys()==PUBLISHED_REVIEW_BASIS,
          "Approved file list differs")
    approved=retained[APPROVED]
    check(digest(approved)==BASE["approvedActivitiesSha256"],"Exact approved activity asset differs")
    prefix="globalThis.PSNApprovedActivities = "
    check(approved.startswith(prefix.encode()),"Unknown approved runtime shape")
    originals=json.JSONDecoder().raw_decode(approved.decode()[len(prefix):])[0]
    check(len(originals)==81 and len(set(r["id"] for r in originals))==81,"Retained 81 identity invariant failed")
    return retained,originals

def replace_once(s,a,b):
    check(s.count(a)==1,"Frozen public template anchor not unique")
    return s.replace(a,b,1)

def validate_preview_runtime(files,count):
    # Use the actual pinned HTML script order and catalogue validation in an
    # isolated JS VM. This is a deterministic setup-contract check, not the
    # live browser, visual, accessibility or independent review gate.
    source=[src for src in re.findall(r'<script src="([^"]+)"',files[FRONT+"index.html"].decode())]
    scripts=[]
    for src in source:
        if src=="interface.js" or src.startswith("../../shared/navigation.js"):
            continue
        path=posixpath.normpath(FRONT+src)
        check(path in files,"Unexpected private runtime script path")
        scripts.append([path,files[path].decode()])
    node="""
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const [scripts,count]=JSON.parse(fs.readFileSync(0,'utf8')), ctx=vm.createContext({});
vm.runInContext('window=globalThis;',ctx);
for(const [name,raw] of scripts) vm.runInContext(raw,ctx,{filename:name,timeout:1500});
const [live,records,setupOK]=vm.runInContext('[PSNApprovedActivities,LabCatalogue.records,LabCatalogue.records.slice(81).every(r=>typeof LabCatalogue.extension(r.model)?.setup==="function")]',ctx);
assert.equal(live.length,81); assert.equal(records.length,81+count); assert.ok(setupOK);
for(let i=0;i<81;i++)assert.equal(live[i],records[i]);
"""
    try:
        result=subprocess.run(["node","-e",node],input=compact([scripts,count]),capture_output=True,text=True,timeout=20)
    except (OSError,subprocess.TimeoutExpired) as e:
        raise ValueError("Local Node runtime validation unavailable") from e
    check(result.returncode==0,"Held model setup or baseline is not valid in the pinned review runtime")

def compose(stage,manifest_inputs):
    check([k for k,_,_ in manifest_inputs] in ([FIVE],[FIVE,TWO]), "Ordered independently pinned review batches required")
    records=[]; labels={}; water=None
    for k,path,expected in manifest_inputs:
        record_set,setup=read_manifest(path.read_bytes(),expected,k)
        check(all(r["model"] in READY_MODELS for r in record_set),"Follow-up model adapter is not yet registered")
        if setup is not None:
            water=setup
        records.extend(record_set)
        labels.update({r["id"]:BADGE[definition[2]] for r,definition in zip(record_set,SCOPES[k])})
    check(len(records)==len(labels),"Duplicate review ID across batches")
    files,originals=stage_basis(stage)
    check(not set(labels).intersection(r["id"] for r in originals),"Held activity collides with an approved record")
    approved=files[APPROVED]
    files[FRONT+"unit6-review-overlay.js"]=(
        "'use strict';\nglobalThis.PSNU6IsolatedPreview = true;\n"
        "globalThis.PSNU6ReviewWaterCondition = Object.freeze("+compact(water)+");\n"
        "globalThis.PSNLabReviewUnits = ['Unit 6'];\n"
        "globalThis.PSNLabUnits = [...globalThis.PSNLabUnits,{number:6,label:'Unit 6',desk:'unit-06-private-review.html'}];\n"
        "globalThis.PSNPrivateActivities = [...globalThis.PSNApprovedActivities,"+
        ",".join(compact(r) for r in records)+"];\n"
    ).encode()
    files[FRONT+"unit6-review-models.js"]=(HERE/"review-models.js").read_bytes()
    index=files[FRONT+"index.html"].decode()
    anchor='  <script src="catalogue.js" defer></script>'
    index=replace_once(index,anchor,'  <script src="unit6-review-overlay.js" defer></script>\n'+
                       '  <script src="unit6-review-models.js" defer></script>\n'+anchor)
    files[FRONT+"index.html"]=replace_once(index,"<head>","<head><meta name='robots' content='noindex,nofollow'>").encode()
    catalogue=files[FRONT+"catalogue.js"].decode()
    anchor="  function extension(model) {\n"
    files[FRONT+"catalogue.js"]=replace_once(catalogue,anchor,anchor+
        "    if (globalThis.PSNU6IsolatedPreview && Object.hasOwn(LabUnit6PilotDrafts.models, model)) return LabUnit6PilotDrafts.models[model];\n").encode()
    cat=files[LAB+"catalog.js"].decode()
    lead="const formulaCatalog = "
    p,body=cat.split(lead)
    forms,pos=json.JSONDecoder().raw_decode(body)
    new={k:dict(revision=1,title=k,fallback=v,tree=["mrow",{},[["mtext",{},[v]]]],slots={}) for k,v in FEATURES.items()}
    check(not forms.keys() & new.keys() and body[pos-1]=="}","Conflicting formula registry")
    files[LAB+"catalog.js"]=(p+lead+body[:pos-1]+","+compact(new)[1:]+body[pos:]).encode()
    ui=files[FRONT+"interface.js"].decode()
    ui=replace_once(ui,"'use strict';\n","'use strict';\nconst scopedU6Labels = Object.freeze({..."+compact(labels)+"});\n")
    for label in ("(originalPractice ? 'Original practice' : LabCatalogue.kinds[item.kind])",
                  "(item.source.type === 'independent_original_practice' ? 'Original practice' : LabCatalogue.kinds[item.kind])"):
        ui=replace_once(ui,label,"(scopedU6Labels[item.id] ?? "+label+")")
    ui=replace_once(ui,"if (globalThis.PSNStudentRelease) byId('preview-scope').textContent =",
        "if (globalThis.PSNU6IsolatedPreview) byId('preview-scope').textContent = 'Private Unit 6 review · Not published';\n"
        "else if (globalThis.PSNStudentRelease) byId('preview-scope').textContent =")
    files[FRONT+"interface.js"]=ui.encode()
    sections=[]
    for category in BADGE.values():
        li="".join(f"<li><a href='../{FRONT}?unit=6#{r['id']}'>{html.escape(r['title'])}</a></li>"
                   for r in records if labels[r["id"]]==category)
        if li:
            sections.append(f"<nav aria-label='{category}'><h2>{category}</h2><ol>{li}</ol></nav>")
    files[REVIEW_DESK]=("<!doctype html><html lang='en'><meta charset='utf-8'>"
        "<meta name='viewport' content='width=device-width,initial-scale=1'><meta name='robots' content='noindex,nofollow'>"
        "<title>Private Unit 6 review</title><h1>Private Unit 6 review</h1>"
        "<p>Independently authored Learn/Explore drafts. No grading or publication. Teacher review required.</p>"+
        "".join(sections)+"</html>").encode()
    check(files[APPROVED]==approved and set(files)==PUBLISHED_REVIEW_BASIS|GENERATED,"Review overlay escaped its path or retained boundary")
    validate_preview_runtime(files,len(records))
    return files

def outside_git(target):
    for path in (target,*target.parents):
        marker=path/".git"
        if marker.is_symlink() or marker.is_file() or (marker.is_dir() and next(marker.iterdir(),None) is not None):
            return False
        if (path/"HEAD").is_file() and (path/"objects").is_dir() and (path/"refs").is_dir():
            return False
    return True

MARKER=".private-review-pins.json"

def write_tree(files,target):
    parent=target.parent.resolve(strict=True)
    target=parent/target.name
    check(outside_git(target) and not os.path.lexists(target),"Use a fresh private output directory outside Git")
    temp=Path(tempfile.mkdtemp(prefix=".psn-unit6-review-",dir=parent))
    try:
        for name,raw in files.items():
            check(safe_leaf(name),"Unsafe review output path")
            dest=temp/name
            dest.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
            with dest.open("xb") as f:
                f.write(raw)
            dest.chmod(0o600)
        marker=temp/MARKER
        marker.write_text(compact({"schema":"psn-private-preview-files-v1","sha256":{p:digest(v) for p,v in files.items()}}),encoding="utf-8")
        marker.chmod(0o600)
        check(not os.path.lexists(target),"Output appeared while validating")
        temp.rename(target)
    finally:
        if temp.exists():
            shutil.rmtree(temp)
    return target

def checked_site(path):
    check(not path.is_symlink() and path.is_dir(),"An ordinary verified preview folder is required")
    path=path.resolve(strict=True)
    check(outside_git(path),"Do not serve held material inside Git")
    marker=path/MARKER
    check(marker.is_file() and not marker.is_symlink(),"Checked preview marker missing")
    data=load(marker.read_bytes())
    check(data.get("schema")=="psn-private-preview-files-v1" and set(data["sha256"])==PUBLISHED_REVIEW_BASIS|GENERATED
          and data["sha256"].get(APPROVED)==BASE["approvedActivitiesSha256"],
          "Preview paths differ")
    for name,pin in data["sha256"].items():
        leaf=path/name
        check(sha(pin) and leaf.is_file() and not leaf.is_symlink() and leaf.resolve()==leaf
              and digest(leaf.read_bytes())==pin,"Preview file does not match")
    return path,frozenset(data["sha256"])

def allowed_route(raw,admitted):
    path=unquote(urlsplit(raw).path)
    if not path.startswith(PREFIX):
        return None
    name=path[len(PREFIX):]
    if name==FRONT:
        name+="index.html"
    if not safe_leaf(name) or name not in admitted:
        return None
    return name

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,site,admitted,**kwargs):
        self.admitted=admitted
        super().__init__(*args,directory=str(site),**kwargs)
    def do_HEAD(self):
        self.send_error(405)
    def do_GET(self):
        host,port=self.server.server_address
        expected=[f"{host}:{port}"]
        headers=self.headers.get_all("Host",[])
        if headers!=expected or any(v.strip().casefold()=="cross-site" for v in self.headers.get_all("Sec-Fetch-Site",[])):
            self.send_error(403)
            return
        name=allowed_route(self.path,self.admitted)
        if name is None:
            self.send_error(404)
            return
        self.path="/"+name
        super().do_GET()
    def list_directory(self,path):
        self.send_error(404)
    def end_headers(self):
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Robots-Tag","noindex, nofollow")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Cross-Origin-Resource-Policy","same-origin")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Content-Security-Policy","frame-ancestors 'none'")
        super().end_headers()

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    actions=cli.add_subparsers(dest="command",required=True)
    prepare=actions.add_parser("prepare")
    prepare.add_argument("--stage",type=Path,required=True)
    prepare.add_argument("--five-manifest",type=Path,required=True)
    prepare.add_argument("--five-sha256",required=True)
    prepare.add_argument("--followup-manifest",type=Path)
    prepare.add_argument("--followup-sha256")
    prepare.add_argument("--site",type=Path,required=True)
    listen=actions.add_parser("serve")
    listen.add_argument("--site",type=Path,required=True)
    listen.add_argument("--port",type=int,default=0)
    args=cli.parse_args()
    if args.command=="prepare":
        batch=[(FIVE,args.five_manifest,args.five_sha256)]
        check(bool(args.followup_manifest)==bool(args.followup_sha256),"A follow-up input requires its separate review pin")
        if args.followup_manifest:
            batch.append((TWO,args.followup_manifest,args.followup_sha256))
        print("Private review only:",write_tree(compose(args.stage,batch),args.site))
    else:
        site,allowed=checked_site(args.site)
        handler=partial(Handler,site=site,admitted=allowed)
        with ThreadingHTTPServer(("127.0.0.1",args.port),handler) as server:
            print(f"http://127.0.0.1:{server.server_port}{PREFIX}{REVIEW_DESK}",flush=True)
            server.serve_forever()

if __name__=="__main__":
    main()
