"""Build the 112-row V1 release register from the exact public catalogue and checked evidence."""
import argparse,csv,hashlib,json,re
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
for key in ('site','prior_register','evidence','output'): p.add_argument(key,type=Path)
p.add_argument('--benchmark',type=Path,action='append',default=[],help='Exact shared-workbench targeted two-width report (repeatable)')
a=p.parse_args()
catalogue=a.site/'numerical-laboratory/interface/approved-activities.js'
raw=catalogue.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='66c81d111e9bb8041c268d555e4f7445f0e381a25104b27a6607ad01af4cffc1'
active,_=json.JSONDecoder().raw_decode(raw.decode().split(' = ',1)[1])
prior={r['id']:r for r in csv.DictReader(a.prior_register.open(encoding='utf-8'))}
assert len(active)==len(prior)==112 and {r['id'] for r in active}==prior.keys()
tested=json.loads(a.evidence.read_text())
assert set(tested)<=prior.keys()
benchmark=set()
for evidence in a.benchmark:
    report=json.loads(evidence.read_text())
    attempts=report['results']
    pairs={(r['id'],r['width']) for r in attempts if not r['issues']}
    assert len(pairs)==len(attempts) and report['widths']==[320,1280]
    complete={key for key,width in pairs if (key,320) in pairs and (key,1280) in pairs}
    assert len(complete)*2==len(pairs) and complete <= prior.keys()
    benchmark.update(complete - tested.keys())
rows=[]
for r in active:
    aid=r['id'];route=r.get('route') or 'numerical-laboratory/interface/#'+aid
    assert route==prior[aid]['canonical_path']
    file,_,fragment=route.partition('#')
    dest=a.site/file
    if dest.is_dir():dest=dest/'index.html'
    assert dest.is_file() and dest.is_relative_to(a.site)
    payload=dest.read_bytes()
    if fragment and r.get('route'):
        assert fragment.encode() in payload,route
    hand=prior[aid]
    source=r['source']
    lane=tested.get(aid,{})
    state=lane.get('state','pending')
    assert state in ('completed','validated','implemented','pending','blocked')
    academic=lane.get('academic','Published status retained; V1 review pending')
    rights=('Published classification retained')
    variant=lane.get('variants','Exact Run14 record unchanged; interactive variant QC pending')
    scope=lane.get('scope',hand['renovation_state'])
    interactions=lane.get('interaction','Pending per-activity desktop/mobile/keyboard and print check')
    if aid in benchmark:
        scope='Retained shared shell benchmark, targeted regression only; no migration'
        academic='Established per-record numerical or dimensional baseline evidence retained; no new academic approvals'
        interactions='320/1280 exact route, worked result, variant entry, invalid input, reset, hint, model, classroom and print-mode regression; separate full visual and assistive-technology review pending'
        variant='Exploration sample rechecked; exhaustive mode/input boundaries pending'
    level=lane.get('level','targeted_private_change') if aid in tested else 'targeted_retained_benchmark' if aid in benchmark else 'baseline_route_inventory_only'
    rows.append(dict(id=aid,unit=r['unit'],title=r['title'],canonical_route=route,source_type=source.get('type'),
        academic_alignment=source.get('alignment') or source.get('assessment') or 'Not specified in public record',
        baseline='Run14 pinned catalogue and canonical file present',baseline_file_sha256=hashlib.sha256(payload).hexdigest(),
        implementation_status=state,review_scope=scope,academic_scientific_QC=academic,
        interaction_accessibility_QC=interactions,
        variant_QC=variant,publication_gate='Hold: V1 cohort validation and approval not complete',rights=rights,
        v1_evidence_level=level,v1_full_review='pending',v1_integration='private_review_only',
        v1_deployment='none; protected Run14 preserved'))
assert len(rows)==112
with a.output.open('x',encoding='utf-8',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=rows[0].keys());writer.writeheader();writer.writerows(rows)
print(f'{len(rows)} exact records, canonical files and current academic classifications retained.')
