#!/usr/bin/env python3
"""Fictional candidate tests; reads only the already-approved 81 stage ZIP."""
import argparse
from copy import deepcopy
import json
from pathlib import Path
import subprocess
import tempfile
import zipfile
from threading import Thread
from unittest.mock import patch
from urllib.request import Request, urlopen
from urllib.error import HTTPError

import review_profile as p

FIXTURE={
    p.CON:{"a1":(21,12,84),"a2":(30,12,84),"v1":(.66,-3,3)},
    p.HYD:{"density":(880,500,1500),"gravity":(9.6,8,11),"depth":(1.21,0,10),"surface":(95,80,120)},
    p.POD:{"mass":(3.31,2,18),"density":(1003,940,1120),"area":(.073,.046,.09),"height":(.29,.18,.32)},
    p.STOKES:{"radius":(.42,.2,1.2),"beadDensity":(2100,1600,3200),"fluidDensity":(920,850,1100),
              "viscosity":(.55,.1,.7),"trialVelocity":(1.2,-50,50)},
    p.TAPS:{"boreA":(45,20,80),"boreB":(60,20,80),"speedA":(.33,0,2.5),"rise":(.19,-1,2),"gaugeA":(18,-90,100)},
    p.MANIFOLD:{"totalFlow":(2.4,0,4),"targetSpeed":(1.25,.5,4),"allocationMode":(0,0,1),"outlets":(4,2,5),"selectedShare":(.2,.05,.8)},
    p.OUTLET:{"depth":(.25,-.2,1.8),"diameter":(14,8,22),"surfaceArea":(.081,.0008,.2),"freeCondition":(1,0,1)},
}

def fiction(scope):
    rows=[]
    for short,model,classification,version in p.SCOPES[scope]:
        source="phys11-u06-"+short
        r={field:"Fictional regression sentence (not classroom content)." for field in p.RECORD_TEXT}
        r.update(
            id="lab-"+source, grade="XI",subject="Physics",unit="Unit 6",kind="exercise",modes=["learn","explore"],
            model=model,version=version,review="Fictional — Teacher review required",publication="Held · Private review",
            source=dict(id=source,type="synthetic_fixture",label="Fictional independent regression only",
                        status="teacher_review_required",teacherReviewRequired=True,strictSummativeEligible=False,slo=[]),
            hints=["Fictional fixture hint."],inputs=[
                (dict(id=id,label=id,unit="fixture-unit",min=lo,max=hi,original=value,step=.001)|
                 ({"step":1,"discrete":True} if id in {"allocationMode","outlets","freeCondition"} else {}))
                for id,(value,lo,hi) in FIXTURE[model].items()
            ],
        )
        rows.append({"classification":classification,"record":r})
    return {"schema":"psn-lab-unit6-private-review-v1","scope":scope,"base":p.BASE.copy(),
        "provenance":"independently-authored-only","status":"pending-private-review","records":rows,
        "waterCondition":dict(density=994,roomAbsolute=99.8,vaporAbsolute=1.8,temperatureC=16) if scope==p.FIVE else None}

def encoded(manifest):
    raw=p.compact(manifest).encode()
    return raw,p.digest(raw)

def forbidden(against,fn):
    try:
        fn()
    except ValueError as error:
        assert against in str(error),str(error)
    else:
        raise AssertionError("Unexpected acceptance: "+against)

def get(http,path,status,headers=None):
    try:
        r=urlopen(Request(http+path,headers=headers or {}),timeout=3)
    except HTTPError as error:
        assert error.code==status,(path,error.code)
        if status==200:
            raise
        return b""
    with r:
        assert r.status==status,(path,r.status)
        assert r.headers["X-Robots-Tag"]=="noindex, nofollow"
        assert r.headers["Cross-Origin-Resource-Policy"]=="same-origin" and r.headers["X-Frame-Options"]=="DENY"
        return r.read()

def main():
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument("--stage",type=Path,required=True)
    args.add_argument("--legacy-reader",type=Path,required=True)
    configs=args.parse_args()
    first=fiction(p.FIVE)
    raw,pin=encoded(first)
    records,water=p.read_manifest(raw,pin,p.FIVE)
    assert len(records)==5 and water==first["waterCondition"]
    checks=0
    def changed(fragment,edit):
        nonlocal checks
        item=deepcopy(first);edit(item)
        material,sha=encoded(item)
        forbidden(fragment,lambda:p.read_manifest(material,sha,p.FIVE))
        checks+=1
    forbidden("SHA-256",lambda:p.read_manifest(raw,"f"*64,p.FIVE));checks+=1
    changed("exact approved release/source",lambda m:m["base"].update(source="f"*40))
    changed("exact approved release/source",lambda m:m["base"].update(inventorySha256="f"*64))
    changed("private independent-original manifest",lambda m:m.update(status="approved_student_release"))
    changed("private independent-original manifest",lambda m:m.update(provenance="adapted-printed-solutions"))
    changed("Unexpected record count",lambda m:m["records"].append(deepcopy(m["records"][0])))
    changed("Exact admitted ID/version/model order",lambda m:m["records"].__setitem__(1,deepcopy(m["records"][0])|
             {"classification":p.SUPPLEMENT}))
    changed("Exact admitted ID/version/model order",lambda m:m["records"][0]["record"].update(id="lab-fake"))
    changed("Exact admitted ID/version/model order",lambda m:m["records"][0]["record"].update(model="external-script"))
    changed("admission classification",lambda m:m["records"][1].update(classification=p.CORE))
    changed("source-derived",lambda m:m["records"][0]["record"]["source"].update(type="original_nbf_textbook"))
    changed("source-derived",lambda m:m["records"][0]["record"]["source"].update(type="private_teacher_notes"))
    changed("source-derived",lambda m:m["records"][0]["record"]["source"].update(status="rights_blocked"))
    changed("No textbook position",lambda m:m["records"][0]["record"]["source"].update(printedPages="page 1"))
    changed("assessment content",lambda m:m["records"][0]["record"]["source"].update(strictSummativeEligible=True))
    changed("record fields",lambda m:m["records"][0]["record"].update(privateTeacherKey="not allowed"))
    changed("proposed",lambda m:m["records"][1]["record"]["source"].update(slo=["P-11-B-33 (candidate)"]))
    changed("ungraded",lambda m:m["records"][4]["record"]["source"].update(slo=["P-11-B-40"]))
    changed("Learn/Explore only",lambda m:m["records"][1]["record"].update(modes=["learn","explore","test"]))
    changed("Controls",lambda m:m["records"][0]["record"]["inputs"][0].update(id="invented"))
    changed("numeric range",lambda m:m["records"][0]["record"]["inputs"][0].update(original=999999))
    changed("private fluid-reference",lambda m:m["waterCondition"].update(roomAbsolute=1))
    test_duplicate=b'{"one":1,"one":2}'
    forbidden("Duplicate JSON field",lambda:p.load(test_duplicate));checks+=1
    raw2,pin2=encoded(fiction(p.TWO))
    assert len(p.read_manifest(raw2,pin2,p.TWO)[0])==2
    with tempfile.TemporaryDirectory(prefix="psn-fictional-profile-") as dirname:
        scratch=Path(dirname)
        one=scratch/"five.json";two=scratch/"two.json"
        one.write_bytes(raw);two.write_bytes(raw2)
        files=p.compose(configs.stage,[(p.FIVE,one,pin)])
        trio=scratch/"durable-basis";trio.mkdir()
        with zipfile.ZipFile(configs.stage) as z:
            for name in ("artifact.tar","inventory.json","stage-proof.json"):
                (trio/name).write_bytes(z.read(name))
        assert p.stage_basis(trio)==p.stage_basis(configs.stage)
        old_proof=(trio/"stage-proof.json").read_bytes()
        (trio/"stage-proof.json").write_bytes(old_proof+b" ")
        forbidden("stage-proof pins differ",lambda:p.stage_basis(trio))
        (trio/"stage-proof.json").write_bytes(old_proof)
        with patch.object(p,"READY_MODELS",p.READY_MODELS-{p.MANIFOLD,p.OUTLET}):
            forbidden("adapter is not yet registered",
                      lambda:p.compose(configs.stage,[(p.FIVE,one,pin),(p.TWO,two,pin2)]))
        files7=p.compose(configs.stage,[(p.FIVE,one,pin),(p.TWO,two,pin2)])
        assert p.digest(files7[p.APPROVED])==p.BASE["approvedActivitiesSha256"]
        forbidden("manifest SHA-256",lambda:p.compose(configs.stage,[(p.FIVE,one,pin),(p.TWO,two,pin)]))
        bad_basis=scratch/"false-stage.zip";bad_basis.write_bytes(b'fictional')
        forbidden("reviewed 81-activity staging ZIP",
                  lambda:p.compose(bad_basis,[(p.FIVE,one,pin)]))
        assert p.digest(files[p.APPROVED])==p.BASE["approvedActivitiesSha256"]
        site=p.write_tree(files,scratch/"review")
        forbidden("fresh private output",lambda:p.write_tree(files,site))
        git=scratch/"fake-repository";git.mkdir();(git/".git").mkdir();(git/".git"/"HEAD").write_text("fixture")
        forbidden("outside Git",lambda:p.write_tree(files,git/"review"))
        checked,allowed=p.checked_site(site)
        assert checked==site
        for url in ("/other.html",p.PREFIX+"five.json",p.PREFIX+"inventory.json",
                    p.PREFIX+p.MARKER,p.PREFIX+"portal/unit-05-mcq-key.html",p.PREFIX+"%2e%2e/five.json",
                    p.PREFIX+"numerical-laboratory/interface/%2e%2e/%2e%2e/five.json"):
            assert p.allowed_route(url,allowed) is None,url
        server=p.ThreadingHTTPServer(("127.0.0.1",0),lambda *a,**kw:p.Handler(*a,site=site,admitted=allowed,**kw))
        runner=Thread(target=server.serve_forever,daemon=True);runner.start()
        try:
            url=f"http://127.0.0.1:{server.server_port}"
            assert p.digest(get(url,p.PREFIX+p.APPROVED,200))==p.BASE["approvedActivitiesSha256"]
            assert b"Fictional" in get(url,p.PREFIX+p.FRONT+"unit6-review-overlay.js",200)
            assert b"Supplementary ungraded practice" in get(url,p.PREFIX+p.REVIEW_DESK,200)
            get(url,p.PREFIX+p.FRONT+"?unit=6",200)
            get(url,p.PREFIX+p.FRONT+"unbound-model.js",404)
            get(url,p.PREFIX+p.MARKER,404)
            get(url,p.PREFIX+"%2e%2e/five.json",404)
            get(url,p.PREFIX+"shared/sitewide-science-print-v112.js",200)
            get(url,p.PREFIX+"shared/sitewide-science-print-v112.css",200)
            get(url,p.PREFIX+p.APPROVED,403,{"Host":"fictional.invalid"})
            get(url,p.PREFIX+p.APPROVED,403,{"Sec-Fetch-Site":"cross-site"})
        finally:
            server.shutdown();server.server_close();runner.join(timeout=3)
        (site/p.APPROVED).write_bytes(b"Not the approved 81")
        forbidden("Preview file does not match",lambda:p.checked_site(site))
        bridge="""
const fs=require('node:fs'), assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const {readApprovedExpansion, readPrivateReview}=require(process.argv[1]);
const packet=fs.readFileSync(process.argv[2]), pin=createHash('sha256').update(packet).digest('hex');
const source=JSON.parse(packet).base.source;
assert.throws(()=>readApprovedExpansion(packet,source,pin,'a'.repeat(64)), /expansion bound/);
assert.throws(()=>readPrivateReview(packet,pin), /explicitly held review manifest/);
"""
        subprocess.run(["node","-e",bridge,str(configs.legacy_reader.resolve(strict=True)),str(one)],check=True)
    print(f"PASS {checks} fictional admission negatives; exact 81, loopback isolation, tamper and legacy refusal; separate two-record follow-up admission and seven-record integration, with adapter-missing fail-closed mock.")

if __name__=="__main__":
    main()
