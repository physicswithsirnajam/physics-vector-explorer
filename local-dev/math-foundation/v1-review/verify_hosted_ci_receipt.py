"""Validate saved read-only workflow evidence; never dispatch or authorize a release."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re

SKIPS={'.github/workflows/check-laboratory-cumulative.yml',
       '.github/workflows/check-unit5-cumulative-acceptance.yml'}
STEPS={
    'V90':('Install real Chromium','V90 6 held item','V89 central 2,250','auth/video protections'),
    'V112':('114 public HTML routes','real printed pages','V70 exported PDF watermarks','V111 Unit 6'),
    'V114':('all-80 corrected practice','V111 continuity','sitewide V112 real-PDF watermark','teacher signoff restrictions'),
    'V116':('actual V112 native exponents','academic teacher nonrelease','V114 Q61 Q67 Q78'),
    'V140':('keyboard/backdrop/unfinished-quiz','sidebar and all published routes at 1280 390 320px'),
    'V345':('First visual guidebook indexing','desktop / 390px / 320px'),
    'V346':('Source evidence integrity and all prior holds','Dashboard at desktop and mobile'),
    'V347':('No duplicate source IDs or exact-import claims','desktop/390/320px'),
}

def require(ok,why):
    if not ok: raise ValueError(why)


def reconcile(receipt,sha,expected):
    require(re.fullmatch(r'[a-f0-9]{40}',sha) and receipt['sha']==sha,'Wrong exact revision')
    pages=receipt['pages']
    require([page['i'] for page in pages]==list(range(1,len(pages)+1)), 'Incomplete page sequence')
    require(all(page['t']==expected and page['r'] for page in pages),'Provider total or page mismatch')
    rows=[r for p in pages for r in p['r']]
    require(len(rows)==len({r['id'] for r in rows})==len({r['path'] for r in rows})==expected,'Missing or duplicate runs')
    require(all(r['head_sha']==sha and r['event']=='pull_request' for r in rows),'Wrong run revision or event')
    require(all(r['status']=='completed' and r['conclusion'] in ('success','skipped') for r in rows),'Not terminal green')
    require({r['path'] for r in rows if r['conclusion']=='skipped'}==SKIPS,'Unexpected skip')
    detail={row['url']:row for row in receipt['target']}
    require(len(detail)==len(receipt['target']),'Repeated job evidence')
    for tested,fragments in STEPS.items():
        match=[r for r in rows if re.search(r'\b'+tested+r'\b',r['name'])]
        require(len(match)==1 and match[0]['html_url'] in detail,'Missing workflow or job: '+tested)
        jobrow=detail[match[0]['html_url']]
        jobs=jobrow['jobs']
        require(jobrow['total']==len(jobs)>0 and all(j['exact'] and j['conclusion']=='success' for j in jobs),'Incomplete/wrong job: '+tested)
        steps=[name for j in jobs for name,conclusion in j['steps'] if conclusion=='success']
        require(all(any(fragment in name for name in steps) for fragment in fragments), 'Required step did not pass: '+tested)
    counts=Counter(r['conclusion'] for r in rows)
    return dict(sha=sha, success=counts['success'], expectedSkips=counts['skipped'],failed=0,pending=0,total=expected)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('receipt',type=Path);p.add_argument('sha');p.add_argument('count',type=int)
    a=p.parse_args()
    print(json.dumps(reconcile(json.loads(a.receipt.read_text()),a.sha,a.count),sort_keys=True))
