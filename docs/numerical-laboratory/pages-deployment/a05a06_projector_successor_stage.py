"""Exact Run17 retained-public A05/A06 projector-only profile; review proposal.
No permission to sign, publish or alter production. Uses existing authenticated
parent, transport and independent exact owner proof gates without modification.
"""
import base64
import hashlib
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

SCHEMA = 'psn-lab-a05a06-projector-retained-v1'
PARENT = 'a1cbab658a2b18afac2190d9ea99b197fc882aa8'
PARENT_CONTENT = '3b40b5d2a3accdfd6e2f86899248a7313c3033a7'
PARENT_MANIFEST = '864ddc906b9731a2c8cf6705b36a3423365ee89d37674d39d59fb676a969d9f8'
INVENTORY = '336e888438c98a07eac82fd368905a5ea0ca655d57b746ebdabcc7d26103673a'
ARCHIVE = '36109b751ab5b45a2c19042a24f38f711289ad26f3d077e511f9fb9c682470d5'
PARENT_MAP = 'a51ed339ada9e38dd56a6cc2a5e1cea2e04c00b772c4a213a960430f99ba4122'
CANDIDATE = '0d7a9a06f33aef92bb8da7170e75886f16dc052343ab76de25b9b1fef7c1c797'
OUTPUT_MAP = 'a4690cb19cdc9bd2f81eda62ed5a800492e73f16bd7e7f694ebcfc2009f832b2'
CONTENT_REPO = 'physicswithsirnajam/physics-approved-content'
CONTENT_REPO_ID = 1487726828
RUNTIME = 'numerical-laboratory/interface/approved-activities.js'
RUNTIME_PIN = '66c81d111e9bb8041c268d555e4f7445f0e381a25104b27a6607ad01af4cffc1'
INDEX = 'numerical-laboratory/interface/index.html'
OLD_INDEX = 'e984d6ca90fbe61d4fded9998c94c21a88c673ef1fb82f440f2a5fd8b4dae136'
CHANGES = {
    INDEX: 'e14544a4b7086c185ca343c24b37823ad1f4aa05263bffef484a72d059615220',
    'numerical-laboratory/presentation/u05-u06-u5-projector-only.css': 'f8a04a419e60070dd94d465137bc1e87e06a9890f4b0192decc4d8b29c9b3ac1',
    'numerical-laboratory/presentation/u05-u06-u6-projector-only.css': 'db0fe6ee4b50bd934b78eb19da073d452e626a922ccbc35dc6b2a3963c3a0610',
    'numerical-laboratory/presentation/u05-u06-projector-only.js': '12d5960a33c2cddad0d88d06724d956ef483f01092bd71a78d64d9682e656dc5',
}
RAW_PARENT_MAP = "400fe1af77823a447581e13c6fec86e13ace6405a39f98899fd6f46ab584b9be"
RAW_CURRENT_MAP = "22c5c1d0c6c4d549ebc3a8e594d8c5a8a8c407b04464f48e28c303e459c7e37a"
RAW_DELTA = {'build-your-physics-test.html': ('35113a5090360ab1ce2f2d85bbcab13a5ceaae96', '4a5b5af4d2de0e4382d5ab622c556cda1143d4da'), 'portal/app.js': ('221d9e7cb7531f80e7f053664a0f829645c62747', 'f1cb390dbf8a5cd0654095a87d3b2f7b4f6dc2f8'), 'portal/attempt-sync.js': ('eb9b0b19122ee724dcb2500db3e5b6f244c2b92c', 'a992063db6248a6208aea135062aac4c6650c153'), 'portal/index.html': ('20602e54cb62120831eec20d4e5370d1419cafa7', '15e5999939b54c47be7c7d661d6c83fe0e484567'), 'practice-engine/index.html': ('19a593546c2f134aa59ea5efbc987ab9d043176b', '73e7ca725565e17fb106b773a3561ebab492abf6'), 'shared/multi-unit-planner-v56.js': ('f66e26a9c7ca4180f5fe2abdf14dfbdd5e766492', '8d6fdb5351a2a0f04f3af4a34c36b44ae8607e10'), 'shared/protected-unit11-config.mjs': (None, 'e0d55ea9f79aace62b0231368c0a70bffb4f2f2b'), 'shared/protected-unit11-provider.mjs': (None, '7791dddbdee53aad664b266f84cc278b056db1d8'), 'shared/protected-unit11.js': (None, '54587f7a0d45a4c52bb574615cf2339f360e3afd')}
APPROVED_IDS = frozenset([f'lab-phys11-u05-original-alt{i:02d}' for i in range(1,13)] + ['lab-phys11-u06-pr01-v2','lab-phys11-u06-pr02-v2'] + [f'lab-phys11-u06-pr{i:02d}-d1' for i in range(3,8)])

def sha(raw): return hashlib.sha256(raw).hexdigest()
def dump(value): return json.dumps(value,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode('utf-8')
def need(ok,msg):
    if not ok: raise ValueError(msg)
def exact(value,keys):
    need(isinstance(value,dict) and set(value)==set(keys),'Unexpected exact object fields')
def b64(value,limit):
    need(isinstance(value,str) and len(value)<=4*((limit+2)//3),'Oversized or non-string base64 input')
    try: raw=base64.b64decode(value,validate=True)
    except (ValueError,TypeError) as exc: raise ValueError('Invalid base64') from exc
    need(0<len(raw)<=limit and base64.b64encode(raw).decode('ascii')==value,'Noncanonical or oversized base64')
    return raw

def verify_current_raw_selection(included):
    # Exact current selected source map, not a license to publish the U11 shell.
    need(isinstance(included,dict) and len(included)==399 and sha(dump(included))==RAW_CURRENT_MAP,
         'Wrong exact current raw Git scope')
    reversed_map=dict(included)
    added=set()
    for path,(old,new) in RAW_DELTA.items():
        need(included.get(path)==new,'Wrong exact reviewed source delta: '+path)
        if old is None:
            added.add(path); del reversed_map[path]
        else:
            reversed_map[path]=old
    need(len(added)==3 and len(reversed_map)==396 and sha(dump(reversed_map))==RAW_PARENT_MAP,
         'Wrong exact immutable Run17 selected raw map')
    return {path:blob for path,blob in included.items() if path not in added},added


def verify_projected_raw_selection(included):
    # Revalidate the strict profile-only filtered 396 entries before derivation.
    added={path:new for path,(old,new) in RAW_DELTA.items() if old is None}
    need(not set(added)&set(included),'Unit11 additions escaped profile exclusion')
    projected,_=verify_current_raw_selection({**included,**added})
    need(projected==included,'Wrong exact filtered selected Git map')


def check_map(old):
    need(isinstance(old,dict) and len(old)==460 and sha(dump(old))==PARENT_MAP and old.get(INDEX)==OLD_INDEX and old.get(RUNTIME)==RUNTIME_PIN,'Wrong exact Run17 parent map')
    need(set(CHANGES)&set(old)=={INDEX},'Wrong exact one replaced and three new paths')
    expected={**old,**CHANGES}
    need(len(expected)==463 and sha(dump(expected))==OUTPUT_MAP,'Wrong exact 463 output map')
    return expected

def validate_presentation(presentation):
    exact(presentation,CHANGES)
    assets={p:b64(presentation[p],1024*1024) for p in CHANGES}
    need(all(sha(raw)==CHANGES[p] for p,raw in assets.items()),'Wrong exact reviewed projector bytes')
    return assets

def derive(site,final_paths,old,retained,presentation):
    expected=check_map(old); raw_paths=set(final_paths)
    need(len(raw_paths)==398 and raw_paths<=set(old) and not raw_paths&set(CHANGES),'Wrong raw public path selection')
    wanted={p:pin for p,pin in old.items() if p not in raw_paths or sha((site/p).read_bytes())!=pin}
    exact(retained,wanted)
    output={}
    for p,pin in wanted.items():
        raw=b64(retained[p],1024*1024)
        need(sha(raw)==pin,'Wrong exact retained Run17 bytes: '+p)
        output[p]=raw
    need(INDEX in output and sha(output[INDEX])==OLD_INDEX,'Missing exact prior protected loader')
    need(RUNTIME in output and sha(output[RUNTIME])==RUNTIME_PIN,'Missing exact retained approved-activity registry')
    output.update(validate_presentation(presentation))
    need(set(output)<=set(expected),'Overlay scope escaped exact output')
    return output,set(expected)-raw_paths

def authenticate_parent(repo,source,parent):
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    exact(parent,{'inventory','manifest','signature','contentCommit'})
    raw=b64(parent['inventory'],512*1024)
    need(sha(raw)==INVENTORY,'Wrong independently verified Run17 inventory')
    inv=decode(raw)
    need(inv['commit']==PARENT and inv['archive']['sha256']==ARCHIVE,'Wrong Run17 source archive')
    check_map(inv['files'])
    manifest=b64(parent['manifest'],4096); sig=b64(parent['signature'],64)
    need(parent['contentCommit']==PARENT_CONTENT and sha(manifest)==PARENT_MANIFEST,'Wrong retained Run17 transport')
    key=read_at(repo,source,'cumulative-trusted.pem');policy=read_at(repo,source,'cumulative-policy.json')
    with TemporaryDirectory() as td:
        work=Path(td); pub=work/'trusted.pem';policy_path=work/'policy.json'
        pub.write_bytes(key);policy_path.write_bytes(policy)
        revoked=validate_policy(policy_path,CONTENT_REPO,CONTENT_REPO_ID,PARENT_CONTENT,pub)
        need(PARENT_MANIFEST not in revoked,'Historical transport manifest revoked')
        m=verified_manifest(lambda n,_:{'release.json':manifest,'release.sig':sig}[n],work,pub,PARENT)
    need(m['inventory_sha256']==INVENTORY and m['inputs']=={'unit1.json':inv['content_pins']['unit1_projection_sha256'],'unit5.json':inv['content_pins']['unit5_feedback_sha256'],'expansion.json':inv['content_pins']['laboratory_expansion_sha256']},'Run17 manifest does not bind inputs and inventory')
    return inv['files'],sha(manifest)

def owner_statement(source,unit1_pin,manifest_pin,old):
    expected=check_map(old)
    need(isinstance(source,str) and re.fullmatch(r'[0-9a-f]{40}',source) and source!=PARENT and isinstance(unit1_pin,str) and re.fullmatch(r'[0-9a-f]{64}',unit1_pin) and manifest_pin==PARENT_MANIFEST,'Wrong exact fresh owner statement inputs')
    return dict(schema='psn-owner-exact-release-decision-v1',decision='approve_exact_release',repository='physicswithsirnajam/physics-vector-explorer',profile=SCHEMA,reviewSource=source,reviewedPredecessorSource=PARENT,releaseSource=source,parentReleaseSource=PARENT,parentInventorySha256=INVENTORY,parentTransportManifestSha256=manifest_pin,parentPrivateContentCommit=PARENT_CONTENT,unit1ProjectionSha256=unit1_pin,intent='nineteen_existing_ungraded_original_A05_A06_projector_only_exact_scope',approvedChangedAssets=CHANGES,assetSha256=expected,expectedPublicArchiveSha256=CANDIDATE)

def approved_overlay(*,repo,source_tree,site,source,packet,transport_pin,staged_unit1,unit1_pin,register,final_paths,included):
    from compose import BANK, FEEDBACK, CUMULATIVE_EXPANSION_LIMIT, decode
    from unit6_stage import list_records
    from signin_shell_gate import verify_html
    need(type(packet) is bytes and 0<len(packet)<=CUMULATIVE_EXPANSION_LIMIT and sha(packet)==transport_pin,'Wrong signed expansion transport')
    data=decode(packet);exact(data,{'schema','revision','predecessor','retained','presentation','proof'})
    need(data['schema']==SCHEMA and data['revision']==source and source!=PARENT,'Wrong exact projector successor revision')
    verify_projected_raw_selection(included) # Validate current map and immutable Run17 reverse delta.
    need(set(final_paths)==set(included)|{BANK+name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old,mp=authenticate_parent(repo,source,data['predecessor'])
    output,add=derive(site,final_paths,old,data['retained'],data['presentation'])
    runtime=output[RUNTIME];records=list_records(runtime)
    need(sha(runtime)==RUNTIME_PIN and len(records)==len({r['id'] for r in records})==112 and len(APPROVED_IDS)==19 and APPROVED_IDS<={r['id'] for r in records},'Wrong retained activity registry')
    shell=output.get('portal/index.html') or (site/'portal/index.html').read_bytes()
    need(sha(shell)==old['portal/index.html'],'Sign-in shell changed');verify_html(shell)
    script="""const fs=require('node:fs'),[reader,input,rev,pin]=process.argv.slice(1);process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),rev,pin)));"""
    projection=subprocess.check_output(['node','-e',script,str(source_tree/'local-dev/math-foundation/interface/release-overlay.cjs'),str(staged_unit1),source,unit1_pin],timeout=10)
    need(len(decode(projection))==15 and decode(projection)==records[:15],'Changed authorized Unit1 projection')
    statement=owner_statement(source,unit1_pin,mp,old)
    code="""const fs=require('node:fs'),a=require(process.argv[1]),x=JSON.parse(fs.readFileSync(0,'utf8'));require('node:assert/strict').deepEqual(x.proof?.statement,x.expected);a.requireProductionOwnerProof(x.proof,x.expected.releaseSource);"""
    verifier=source_tree/'local-dev/math-foundation/unit5-successor/owner-proof.cjs'
    result=subprocess.run(['node','-e',code,str(verifier)],input=dump({'expected':statement,'proof':data['proof']}),capture_output=True,timeout=20)
    need(result.returncode==0,'Fresh independent exact owner approval required for projector successor release')
    return output,add
