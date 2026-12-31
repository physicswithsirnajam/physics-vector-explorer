"""Exact H04 two-copy Run17 retained-public profile; review-only source.
No signing, deployment, access expansion or publication authority.
"""
import re
import subprocess
from a05a06_projector_successor_stage import (
    PARENT, PARENT_CONTENT, PARENT_MANIFEST, INVENTORY, ARCHIVE, PARENT_MAP,
    RUNTIME, RUNTIME_PIN, authenticate_parent, b64, dump, exact, need, sha,
)

SCHEMA = "psn-lab-h04-discovery-retained-v1"
CANDIDATE = "12ec7587b42d0c1243155352be398d41d4d4c08066aa3cf891f4aa99fe5917ec"
OUTPUT_MAP = "8ee983bfd8d2e8d4f5f89e79985ee67b512cba8b2d7362d71cf4bd07a407f3f4"
RAW_CURRENT_MAP = "4cc746ddb1f3a1a1c918f7e66fda3bf7d22b93404ec3f4f39f943c7293884d3c"
RAW_PARENT_MAP = "400fe1af77823a447581e13c6fec86e13ace6405a39f98899fd6f46ab584b9be"
RAW_DELTA = {
  "build-your-physics-test.html": [
    "35113a5090360ab1ce2f2d85bbcab13a5ceaae96",
    "f1df74dc63867dfad8e36533fff1d3cb752dbfea"
  ],
  "portal/app.js": [
    "221d9e7cb7531f80e7f053664a0f829645c62747",
    "5a2f6b31a81a2d03edf0d0fa6409aa0696dbb54c"
  ],
  "portal/attempt-sync.js": [
    "eb9b0b19122ee724dcb2500db3e5b6f244c2b92c",
    "bb5e74145aac76a9c843e91788de19ca051f6e51"
  ],
  "portal/index.html": [
    "20602e54cb62120831eec20d4e5370d1419cafa7",
    "59ac72690037186e7009a1e3e2fb69c01018fa06"
  ],
  "practice-engine/index.html": [
    "19a593546c2f134aa59ea5efbc987ab9d043176b",
    "fbd33d1edec84e95e8c113b460ba9f80da0bbdc8"
  ],
  "shared/multi-unit-planner-v56.js": [
    "f66e26a9c7ca4180f5fe2abdf14dfbdd5e766492",
    "8d6fdb5351a2a0f04f3af4a34c36b44ae8607e10"
  ],
  "shared/protected-unit11-config.mjs": [
    None,
    "e0d55ea9f79aace62b0231368c0a70bffb4f2f2b"
  ],
  "shared/protected-unit11-provider.mjs": [
    None,
    "bb7ab484ea5be19d75689b9cd5959aeb9b24febe"
  ],
  "shared/protected-unit11.js": [
    None,
    "54587f7a0d45a4c52bb574615cf2339f360e3afd"
  ],
  "shared/protected-eight-provider.mjs": [
    None,
    "808d39541a0ca754765ac1477f29319a597ef722"
  ],
  "shared/protected-eight-route.mjs": [
    None,
    "e55ac1e9508edf7081fa6bd509ce8cb6e4eb438e"
  ],
  "shared/protected-eight-ui.mjs": [
    None,
    "7ff14197acaf24d19ed5af4207b7668702f68791"
  ],
  "shared/protected-eight.mjs": [
    None,
    "634b287ed2c6c1868420e666e8c09949ed8972da"
  ]
}
GUIDE = "student-guide.html"
EXAM = "portal/exam-quick-access.html"
SOURCE_BLOBS = {
  "student-guide.html": [
    "d17ad47542502ef48cb097a87da6e06507ab8701",
    "0520dea30dfdb9c3aaabe11c8ab579ef4a249660"
  ],
  "portal/exam-quick-access.html": [
    "ddee20f2c9f4f5aac189567fc762f075b9e4132f",
    "61f6b2ac8f5f783633288c581fa6fc654cb0a525"
  ]
}
SOURCE_BYTES = {
  "student-guide.html": "981fc8ee1f0935bed4b5b96b83d2749469966e9f38e22ecb4c20c97604548158",
  # Stage applies Unit 5 feedback composition before this retained-profile check.
  "portal/exam-quick-access.html": "db427423c0ae11ded31b7b4f92435249f57901849435308eeaa98de67a50f99a"
}
OLD_BYTES = {
  "student-guide.html": "90f9155cd374e757bc63a14956a83e44ba76d7b2e063c7ed614342926ee55832",
  "portal/exam-quick-access.html": "e5f3cfb4eac8082cfa79008bce760294a88c6199cce00c3a140d91fb90d040d8"
}
CHANGES = {
  "student-guide.html": "4080c3963098fce5489b37be0b38eeb4d77d7f52701ea158bd91e19a254bc0d9",
  "portal/exam-quick-access.html": "951c0045fca2e59069486ae9164ac19312b5f64632fbb899fcaf322de1c49ce1"
}
INSERTIONS = {
    GUIDE: (
        '  <div class="info"><strong>Example: make one test from three different units</strong>',
        '  <div class="info"><strong>Units 6–10: provisional study and practice</strong><p>Comprehensive unit development and applicable reviews are still in progress. Waves (Unit 9) and Electrostatics (Unit 10) have provisional study and ungraded MCQ practice. Sign in to the main portal, open your enrolled Grade XI Learning Hub and choose Unit 9 or Unit 10 to find the existing Learning Desks and linked resources. Units 11–14 are not yet enabled in Test Builder.</p></div>'),
    EXAM: (
        '<section class="resource-group" data-kind="mcq"><h3>Early-access MCQ practice</h3><ul><li><a href="../build-your-physics-test.html?unit=10">',
        '<p>To find the Unit 10 Learning Desk and its existing study resources, sign in to the main portal, open your enrolled Grade XI Learning Hub and choose Unit 10. Its available practice is provisional and ungraded; comprehensive unit development and applicable reviews continue.</p>'),
}
OMITTED = {path: new for path, (old,new) in RAW_DELTA.items() if old is None}
RETAINED_ROUTES = {path for path, (old,new) in RAW_DELTA.items() if old is not None}

def verify_current_raw_selection(included):
    # Verify the source review itself, then reverse the 13 source-only changes.
    need(isinstance(included,dict) and len(included)==403, "Wrong exact selected source count")
    before=dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path)==new, "Wrong exact H04 reviewed source: "+path)
        before[path]=old
    need(sha(dump(before))==RAW_CURRENT_MAP, "Wrong exact post-601 source map")
    prior=dict(before)
    for path,(old,new) in RAW_DELTA.items():
        need(before.get(path)==new, "Wrong exact dormant-practice source delta: "+path)
        if old is None: del prior[path]
        else: prior[path]=old
    need(len(OMITTED)==7 and len(RETAINED_ROUTES)==6 and len(prior)==396
         and sha(dump(prior))==RAW_PARENT_MAP, "Wrong exact Run17 selected raw map")
    return {p:b for p,b in included.items() if p not in OMITTED}, set(OMITTED)

def verify_projected_raw_selection(included):
    need(not set(OMITTED)&included.keys(), "Dormant source escaped profile exclusion")
    selected,_=verify_current_raw_selection({**included,**OMITTED})
    need(selected==included, "Wrong exact filtered source map")

def expected_map(old):
    need(isinstance(old,dict) and len(old)==460 and sha(dump(old))==PARENT_MAP
         and all(old.get(p)==pin for p,pin in OLD_BYTES.items())
         and old.get(RUNTIME)==RUNTIME_PIN, "Wrong exact Run17 parent map")
    output={**old,**CHANGES}
    need(len(output)==460 and sha(dump(output))==OUTPUT_MAP,
         "Wrong exact 460-file two-copy output map")
    return output

def transform(path, raw):
    need(sha(raw)==OLD_BYTES[path], "Wrong exact retained copy: "+path)
    marker,insert=(s.encode("utf-8") for s in INSERTIONS[path])
    need(raw.count(marker)==1 and insert not in raw, "Wrong exact insertion point: "+path)
    output=raw.replace(marker,insert+b"\n"+marker,1)
    need(sha(output)==CHANGES[path], "Wrong exact changed output: "+path)
    return output

def verify_composed_sources(site):
    # Raw Git source identities are checked separately by verify_current_raw_selection.
    for path,pin in SOURCE_BYTES.items():
        need(sha((site/path).read_bytes())==pin, "Wrong exact H04 source bytes: "+path)

def derive(site, final_paths, old, retained):
    expected=expected_map(old); raw_paths=set(final_paths)
    need(len(raw_paths)==398 and raw_paths<=set(old) and set(CHANGES)<=raw_paths,
         "Wrong exact selected source and feedback paths")
    verify_composed_sources(site)
    wanted={p:pin for p,pin in old.items() if p not in raw_paths or sha((site/p).read_bytes())!=pin}
    need(set(CHANGES)|RETAINED_ROUTES<=wanted.keys(), "Expected retained paths missing")
    exact(retained,wanted)
    output={}
    for path,pin in wanted.items():
        value=b64(retained[path],1024*1024)
        need(sha(value)==pin, "Wrong exact unchanged predecessor bytes: "+path)
        output[path]=transform(path,value) if path in CHANGES else value
    need(RUNTIME in output and sha(output[RUNTIME])==RUNTIME_PIN,
         "Missing exact prior approved-activity registry")
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected}==expected,
         "Output escaped exact reviewed map")
    return output,set(expected)-raw_paths

def owner_statement(source,unit1_pin,manifest_pin,old):
    output=expected_map(old)
    need(isinstance(source,str) and re.fullmatch(r"[0-9a-f]{40}",source) and source!=PARENT
         and isinstance(unit1_pin,str) and re.fullmatch(r"[0-9a-f]{64}",unit1_pin)
         and manifest_pin==PARENT_MANIFEST, "Wrong exact fresh owner statement inputs")
    return dict(schema="psn-owner-exact-release-decision-v1",decision="approve_exact_release",
        repository="physicswithsirnajam/physics-vector-explorer",profile=SCHEMA,
        reviewSource=source,reviewedPredecessorSource=PARENT,releaseSource=source,
        parentReleaseSource=PARENT,parentInventorySha256=INVENTORY,
        parentTransportManifestSha256=manifest_pin,parentPrivateContentCommit=PARENT_CONTENT,
        unit1ProjectionSha256=unit1_pin,intent="h04_existing_enrolled_grade11_unit9_unit10_discovery_copy_only",
        approvedChangedAssets=CHANGES,assetSha256=output,expectedPublicArchiveSha256=CANDIDATE)

def approved_overlay(*,repo,source_tree,site,source,packet,transport_pin,staged_unit1,unit1_pin,
                     register,final_paths,included):
    from compose import BANK, FEEDBACK, CUMULATIVE_EXPANSION_LIMIT, decode
    from unit6_stage import list_records
    from signin_shell_gate import verify_html
    need(type(packet) is bytes and 0<len(packet)<=CUMULATIVE_EXPANSION_LIMIT and sha(packet)==transport_pin,
         "Wrong signed expansion transport")
    data=decode(packet);exact(data,{"schema","revision","predecessor","retained","proof"})
    need(data["schema"]==SCHEMA and data["revision"]==source and source!=PARENT,"Wrong exact H04 revision")
    verify_projected_raw_selection(included)
    need(set(final_paths)==set(included)|{BANK+name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old,mp=authenticate_parent(repo,source,data["predecessor"])
    output,adds=derive(site,final_paths,old,data["retained"])
    records=list_records(output[RUNTIME])
    need(len(records)==len({r["id"] for r in records})==112,"Wrong retained activity set")
    shell=output.get("portal/index.html") or (site/"portal/index.html").read_bytes()
    need(sha(shell)==old["portal/index.html"],"Sign-in shell changed");verify_html(shell)
    script="""const fs=require('node:fs'),[reader,input,rev,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),rev,pin)));"""
    projection=subprocess.check_output(["node","-e",script,
          str(source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"),
          str(staged_unit1),source,unit1_pin],timeout=10)
    need(len(decode(projection))==15 and decode(projection)==records[:15],"Changed authorized Unit1 projection")
    statement=owner_statement(source,unit1_pin,mp,old)
    code="""const fs=require('node:fs'),a=require(process.argv[1]),x=JSON.parse(fs.readFileSync(0,'utf8'));
require('node:assert/strict').deepEqual(x.proof?.statement,x.expected);
a.requireProductionOwnerProof(x.proof,x.expected.releaseSource);"""
    verifier=source_tree/"local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    result=subprocess.run(["node","-e",code,str(verifier)],input=dump({"expected":statement,"proof":data["proof"]}),
                          capture_output=True,timeout=20)
    need(result.returncode==0,"Fresh independent exact owner approval required for H04 release")
    return output,adds
