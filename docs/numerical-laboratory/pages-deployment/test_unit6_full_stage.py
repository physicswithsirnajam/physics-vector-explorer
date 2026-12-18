"""Test the real stager with a disposable Git commit and explicitly fictional authority."""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import shutil
import subprocess as sp
import tarfile
import tempfile
import zipfile

P=Path("docs/numerical-laboratory/pages-deployment")
PROOF=Path("local-dev/math-foundation/unit5-successor/owner-approval-trusted.pem")
V=Path("local-dev/math-foundation/unit6-successor/verify.cjs")
from stage import stage
from test_retained_unit6_parent import ZIP
from unit6_stage import ANCHOR_PATH, SCHEMA, authorized_unit6_overlay
from compose_unit6_inner import REPLACEMENTS, ADDITIONS, RUNTIME, SCHEMA as INNER
from render_unit6_assets import canonical_defaults, render_six
from test_unit6_variant_values import VARIANTS
from retained_unit6_parent import WRAPPER,SOURCE,require_unchanged_legacy_source
BANK="question-bank/grade-11/"

def h(x): return hashlib.sha256(x).hexdigest()
def b64(x): return base64.b64encode(x).decode()
def w(x): return (json.dumps(x,ensure_ascii=False,separators=(",",":"))+"\n").encode()
def rows(path): return json.JSONDecoder().raw_decode(path.read_text().split(" = ",1)[1])[0]
def run(*a,**kw): return sp.check_output(list(map(str,a)),**kw)
def reject(frag,action):
    try:
        action()
    except ValueError as exc:
        assert frag in str(exc),exc
    else:
        raise AssertionError("Unexpected success")
def exercise(repo, parent, student_form):
    prior_path=parent/RUNTIME
    approved=rows(prior_path)
    assert len(approved)==81 and h(prior_path.read_bytes())=="e8d4760f2bd31c5f9362760738c02a15489c10eb9f743c1066f69dd54112f13c"
    new_fake=rows(student_form/RUNTIME)[81:]
    assert len(new_fake)==7 and all(r["title"].startswith("Fictional renderer check ") for r in new_fake)
    water={"density":997.7,"roomAbsolute":102,"vaporAbsolute":2.12,"temperatureC":19}
    old_templates={name:(parent/name).read_bytes() for name in REPLACEMENTS}
    assets=render_six(old_templates,(repo/"local-dev/math-foundation/unit6-review/review-models.js").read_bytes(),water,
                      variant_defaults=VARIANTS,source_tree=repo)
    pins={path:h(raw) for path,raw in assets.items()}
    evidence={r["id"]:{"academicApprovalSha256":h(w(["fictional academic",r["id"]])),
        "independentOriginalRightsClearanceSha256":h(w(["fictional rights",r["id"]]))} for r in new_fake}
    review="f"*40
    capspec=json.loads((repo/P/"UNIT6_RETAINED_PUBLIC_OVERLAY_PINS.json").read_bytes())["files"]
    cap_data={}
    for n,d in capspec.items():
        b=(parent/n).read_bytes(); assert h(b)==d
        cap_data[n]=b64(b)
    cap=w({"schema":"psn-lab-retained-public-overlay-v1","publishedRevision":SOURCE,"files":cap_data})
    with tempfile.TemporaryDirectory(prefix="unit6-stage-acceptance-") as home:
        T=Path(home)
        src=T/"repo"; src.mkdir(mode=0o700)
        with tarfile.open(fileobj=io.BytesIO(run("git","-C",repo,"archive","HEAD"))) as t:
            t.extractall(src,filter="data")
        for name in ("compose_unit6_inner.py","stage.py","retained_unit6_parent.py","unit6_stage.py","UNIT6_RETAINED_PUBLIC_OVERLAY_PINS.json"):
            shutil.copyfile(repo/P/name,src/P/name)
        key=T/"fictional.pem"
        run("openssl","genpkey","-algorithm","Ed25519","-out",key)
        (src/PROOF).write_bytes(run("openssl","pkey","-in",key,"-pubout"))
        data={"schema":SCHEMA,"reviewSource":review,"scope":"approved_independent_ungraded_learn_explore_only",
              "evidence":evidence,"assetSha256":pins,"modelWaterCondition":water,
              "variantDefaultsSha256":h(canonical_defaults(VARIANTS)),
              "variantAcademicApprovalSha256":h(w(["fixture variant academic"])),
              "variantRightsClearanceSha256":h(w(["fixture variant rights"]))}
        (src/ANCHOR_PATH).write_bytes(w(data))
        reg=src/P/"SOURCE_POSITION_REGISTER.json"
        r=json.loads(reg.read_bytes())
        unit=next(u for u in r["units"] if u["unit"]==6)
        unit["selectedIndependentOriginalIds"]=[i["id"] for i in new_fake]
        reg.write_bytes(w(r))
        def git(*cmd):return run("git","-C",src,*cmd)
        git("init","-q"); git("config","user.name","Disposable Test"); git("config","user.email","fixture@example.invalid")
        git("add","-f",".");git("commit","-qm","Disposable disconnected staging fixture")
        source=git("rev-parse","HEAD").decode().strip()
        unit1=T/"unit1.json";feedback=T/"unit5.json";expansion=T/"expansion.json"
        unit1.write_bytes(w({"schema":"psn-unit1-student-v1","revision":source,
            "ownerReview":"approved_student_release","publicationRights":"cleared_for_publication",
            "records":[{k:v for k,v in record.items() if k not in {"review","publication"}} for record in approved[:15]]}))
        sets=[json.loads((parent/(BANK+"unit-05-set-"+a+"-student-feedback.json")).read_bytes())["items"] for a in ("a","b")]
        feedback.write_bytes(w({"schema":"psn-unit5-feedback-v1","revision":source,"sets":dict(zip(("A","B"),sets))}))
        entries=[{"classification":r["source"]["alignment"],"record":r,"academicEvidenceSha256":evidence[r["id"]]["academicApprovalSha256"],
            "rightsEvidenceSha256":evidence[r["id"]]["independentOriginalRightsClearanceSha256"]} for r in new_fake]
        js=r"""
    const fs=require('node:fs'),[v,k]=process.argv.slice(1), p=require(v), c=require('node:crypto');
    const {decisionBytes}=require(v.replace('/unit6-successor/verify.cjs','/unit5-successor/owner-proof.cjs'));
    const {readApprovedRuntime,publicSuffix,requireExactApproved81Prefix}=require(v.replace('/verify.cjs','/retained-prefix.cjs'));
    const x=JSON.parse(fs.readFileSync(0,'utf8')), retainedAsset=Buffer.from(x.parent,'base64'), env=x.envelope;
    const generated=Object.fromEntries(Object.entries(x.assets).map(([n,b])=>[n,Buffer.from(b,'base64')]));
    generated[p.ASSETS[0]]=Buffer.from('globalThis.PSNApprovedActivities = '+JSON.stringify([
     ...readApprovedRuntime(retainedAsset,false),...env.entries.map(r=>r.record)
    ])+publicSuffix(true));
    env.assetSha256[p.ASSETS[0]]=c.createHash('sha256').update(generated[p.ASSETS[0]]).digest('hex');
    const bytes=Buffer.from(JSON.stringify(env)+'\n');
    const ctx={expectedReleaseSource:env.revision,expectedReviewSource:env.reviewSource,retainedAsset,generated};
    const statement=p.testOnlyDerive(bytes,ctx,requireExactApproved81Prefix).expected;
    env.proof={statement,signature:c.sign(null,decisionBytes(statement),fs.readFileSync(k)).toString('base64')};
    process.stdout.write(JSON.stringify(env)+'\n');
    """
        envelope={"schema":"psn-lab-unit6-successor-v1","revision":source,"reviewSource":review,
            "parentAssetSha256":h(prior_path.read_bytes()),"entries":entries,"assetSha256":pins,"proof":None}
        envelope=w({"parent":b64(prior_path.read_bytes()),"envelope":envelope,"assets":{n:b64(b) for n,b in assets.items()}})
        signed=run("node","-e",js,src/V,key,input=envelope)
        whole_prefix=w({"schema":INNER,"revision":source,"baseProjectionSha256":h(unit1.read_bytes()),
            "retainedRuntimeBase64":b64(prior_path.read_bytes()),"successorBase64":b64(signed)})
        packets={"schema":WRAPPER,"revision":source,"retainedPublicBase64":b64(cap),"successorInnerBase64":b64(whole_prefix),"methodDefaults":VARIANTS}
        expansion.write_bytes(w(packets))
        def build(target,approved_inventory=None):
            return stage(src,source,src/P/"exclude.txt",T/target,approved_inventory,feedback,h(feedback.read_bytes()),
                         unit1,h(unit1.read_bytes()),expansion,h(expansion.read_bytes()))
        build("first")
        output=T/"first"
        inventory=(output/"inventory.json").read_bytes()
        outputs=json.loads(inventory)["files"]
        assert len(outputs)==418
        previous={path.relative_to(parent).as_posix():h(path.read_bytes()) for path in parent.rglob("*") if path.is_file()}
        assert {n for n,v in previous.items() if outputs.get(n)!=v}==REPLACEMENTS.keys()|{RUNTIME}
        assert outputs.keys()-previous.keys()==ADDITIONS
        build("second",h(inventory))
        assert (T/"second"/"artifact.tar").read_bytes()==(output/"artifact.tar").read_bytes()
        reject("Approval is missing or differs",lambda:build("different-approval","1"*64))
        assert not (T/"different-approval").exists()
        expansion.write_bytes(w({**packets,"revision":"a"*40}))
        reject("Exact Unit 6 expansion",lambda:build("stale"))
        assert not (T/"stale").exists()
        modified={**VARIANTS,"panel-force":{**VARIANTS["panel-force"],"area":.151}}
        expansion.write_bytes(w({**packets,"methodDefaults":modified}))
        reject("differ from the independently reviewed exact defaults",lambda:build("modified-variant"))
        assert not (T/"modified-variant").exists()
        reject("No exact independent Unit 6 source-position selection",lambda:authorized_unit6_overlay(
            repo=src,source_tree=src,site=parent,source=source,packet=b"",transport_pin="",staged_unit1=unit1,
            unit1_pin=h(unit1.read_bytes()),register={"units":[{"unit":6,"selectedIndependentOriginalIds":[]}]}))
        (src/"portal"/"unit-01.html").write_bytes((src/"portal"/"unit-01.html").read_bytes()+b"<!-- fixture drift -->")
        git("add","portal/unit-01.html");git("commit","-qm","Test changing a frozen overlay source page")
        changed=git("rev-parse","HEAD").decode().strip()
        reject("would replace newer or missing source bytes",lambda:require_unchanged_legacy_source(src,changed))
        print("PASS two exact 418-file stages from clean fictional commit; 411 unchanged files, seven originals. Invalid inventory, stale source, held selection and portal drift refused. No publication.")


def main(repo, staged, student_form):
    proof=staged.read_bytes()
    assert h(proof)==ZIP
    with tempfile.TemporaryDirectory(prefix="unit6-public-parent-fixture-") as t:
        directory=Path(t)
        with zipfile.ZipFile(io.BytesIO(proof)) as z:
            old=io.BytesIO(z.read("artifact.tar"))
        with tarfile.open(fileobj=old) as tar:
            tar.extractall(directory,filter="data")
        exercise(repo, directory, student_form)


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    for arg in ("repo","staged","student_form"):
        cli.add_argument(arg,type=Path)
    args=cli.parse_args()
    main(args.repo.resolve(),args.staged.resolve(),args.student_form.resolve())
