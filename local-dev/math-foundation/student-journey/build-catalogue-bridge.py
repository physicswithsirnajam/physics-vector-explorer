"""Build a bounded review fixture from the exact public-site catalogue."""
import argparse, hashlib, json, pathlib
from urllib.parse import urljoin, urlsplit
p=argparse.ArgumentParser()
p.add_argument('--site',type=pathlib.Path,required=True)
a=p.parse_args()
source=a.site/'portal/learning-catalog.json'
raw=source.read_bytes()
c=json.loads(raw)
grade=[g for g in c['grades'] if g['grade']==11]
assert len(grade)==1
def route(href, paths, query=''):
    assert isinstance(href,str) and href.startswith(('./','../'))
    u=urlsplit(urljoin('https://preview.invalid/portal/',href))
    assert (u.scheme,u.netloc,u.fragment,u.query)==('https','preview.invalid','',query)
    assert u.path in paths
    path=a.site/u.path.lstrip('/')
    assert (path/'index.html' if u.path.endswith('/') else path).is_file()
    return u.path+('?' + u.query if u.query else '')
units={}
for key,n in [('energy',5),('waves',9)]:
    records=[u for u in grade[0]['units'] if u['unit']==n]
    labs=[r for r in c['resources'] if r['id']==f'numerical-lab-unit{n}']
    assert len(records)==len(labs)==1
    u, lab=records[0],labs[0]
    assert lab['public'] is True and lab['external'] is False and lab['access']=='public-link'
    desk='/portal/unit-05.html' if n==5 else '/portal/unit-09-learning-desk-v387.html'
    lab_path='/numerical-laboratory/interface/' if n==5 else '/portal/unit-09-numerical-laboratory.html'
    units[key]={
      'desk':route(u['landingHref'],{desk}),
      'simulations':route(u['simulationHref'],{'/portal/simulations.html'},f'unit={n}'),
      'laboratory':route(lab['href'],{lab_path},'unit=5' if n==5 else ''),
    }
bridge={'schema':1,'catalogueSHA256':hashlib.sha256(raw).hexdigest(),'routes':units}
with pathlib.Path('catalogue-fixture.js').open('x',encoding='utf-8') as f:
    f.write('/* Generated from the exact public release rehearsal. See build-catalogue-bridge.py. */\n')
    f.write('globalThis.PsnJourneyCatalogue = '+json.dumps(bridge,indent=2)+';\n')
print(json.dumps(bridge,indent=2))
