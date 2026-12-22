"""Classify public standalone return links without adding enrolled privileges."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
import json,sys,runpy
HERE=Path(__file__).resolve().parent
BASE=runpy.run_path(str(HERE/'serve-cohort.py'))['load'](Path(sys.argv[1]))
TRIAGE=json.loads((HERE/'standalone-context-triage.json').read_text())

class Tags(HTMLParser):
    def __init__(self,raw):
        super().__init__();self.links=[];self.feed(raw.decode())
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if tag=='a' and d.get('href'):self.links.append(d['href'])

rows=[]
for route,meta in TRIAGE.items():
    kind=meta['disposition']
    if kind not in ('public_standalone_no_workspace_promotion','reference_or_assessment_separate_review','entitlement_cutover_hold'):continue
    matches=set()
    for ref in Tags(BASE[route]).links:
        u=urlsplit(urljoin('https://local.invalid'+route,ref))
        if u.netloc!='local.invalid':continue
        dst=u.path
        if dst=='/portal/' or dst=='/portal/simulations.html' or (dst.startswith('/portal/unit-') and len(dst.rsplit('/',1)[-1])==12):
            matches.add(dst)
    follow=('native_context_anchor' if matches else 'assess_minimal_context_return_no_enrolled_drawer')
    if kind=='entitlement_cutover_hold':follow='defer_to_separate_hosted_cutover'
    if kind=='reference_or_assessment_separate_review':follow='preserve_reference_audience_and_existing_links'
    rows.append({'path':route,'disposition':kind,'native_context_links':sorted(matches),'next':follow})
assert len(rows)==38
print(json.dumps({'scope':'pinned Run #14 static links only; not deployment or auth proof','rows':rows},indent=2))
