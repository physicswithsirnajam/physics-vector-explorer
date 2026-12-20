"""Probe the signed canonical routes on the private reviewer. Not a pedagogical test."""
from concurrent.futures import ThreadPoolExecutor
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from urllib.parse import urlsplit
from urllib.request import urlopen
p=argparse.ArgumentParser(description=__doc__)
for name in ('serve','pubtar','signed_site','output'):p.add_argument(name,type=Path)
a=p.parse_args()
raw=(a.signed_site/'numerical-laboratory/interface/approved-activities.js').read_bytes()
assert sha256(raw).hexdigest()=='66c81d111e9bb8041c268d555e4f7445f0e381a25104b27a6607ad01af4cffc1'
rows,_=json.JSONDecoder().raw_decode(raw.decode().split(' = ',1)[1])
assert len(rows)==len({x['id'] for x in rows})==112
s=subprocess.Popen(['python','-B',str(a.serve),str(a.pubtar)],stdout=subprocess.PIPE,text=True)
try:
 url=urlsplit(s.stdout.readline().strip())
 assert url.hostname=='127.0.0.1'
 root=url.scheme+'://'+url.netloc+'/'
 routes={r['id']:r.get('route') or 'numerical-laboratory/interface/#'+r['id'] for r in rows}
 def probe(path):
    file=path.partition('#')[0]
    expected=a.signed_site/file
    if expected.is_dir():expected=expected/'index.html'
    with urlopen(root+file,timeout=8) as resp:
        b=resp.read()
        return resp.status==200 and b==expected.read_bytes()
 files=set(routes[r].partition('#')[0] for r in routes)
 with ThreadPoolExecutor(max_workers=8) as pool:
    out=dict(zip(files,pool.map(probe,files)))
 assert all(out.values())
 with a.output.open('x',encoding='utf-8') as f:
    json.dump(dict(activities=112,uniqueRouteFiles=len(files),passed=112,noProductionRequests=True,results={k:out[v.partition('#')[0]] for k,v in routes.items()}),f,indent=2)
 print('Verified unchanged canonical route responses for all 112 records; academic completion does not follow from this test.')
finally:
 s.terminate();s.wait(timeout=6)
