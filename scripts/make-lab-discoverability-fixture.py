"""Build a synthetic browser fixture. No approved records or signing inputs."""
import json
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"docs/numerical-laboratory/pages-deployment"))
import lab_discovery as nav
from test_unit9_stage import discovery_fixture
from unit9_stage import LAB_DESKS, VERIFIED_LAB_DESTINATIONS
out=Path(sys.argv[1]).resolve()
if out.exists():
    raise SystemExit("Use a fresh fixture directory")
out.mkdir()
fixtures=discovery_fixture()
# Use the real Exam Quick Access filter; add synthetic legacy overlay links
# that the generator relocates into the common Lab filter.
exam=(ROOT/nav.EXAM).read_text()
for n in range(1,6):
    mark="data-unit1-lab" if n==1 else f'data-lab-unit="{n}"'
    href="../numerical-laboratory/interface/"+(f"?unit={n}" if n>1 else "")
    link=f'<ul><li><a {mark} href="{href}">Unit {n} Numerical Laboratory</a></li></ul>'
    before=fr'(<details class="unit" data-unit="{n}"[^>]*>(?:(?!</details>).)*?<div class="unit-body">)'
    exam=nav.replace_match(exam,before,lambda m:m.group(1)+link,1)
fixtures[nav.EXAM]=exam.encode()
catalogue=json.loads(fixtures[nav.CATALOGUE])
for u in catalogue["grades"][0]["units"]:
    u.update(title="Synthetic Unit "+str(u["unit"]),status="available",summary="Local no-content navigation fixture",
             questionBankCount=0,simulationCount=0)
# Keep a non-Laboratory Unit 10 entry to test exclusion from shortcuts.
catalogue["grades"][0]["units"].append(dict(title="Synthetic planned unit",unit=10,status="available",
    landingHref="./unit-10.html",resourceIds=[],questionBankCount=0,simulationCount=0))
fixtures[nav.CATALOGUE]=json.dumps(catalogue).encode()
MARK='<!-- local no-production discoverability fixture -->'
def page(body):
    return ('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      '<title>Local fixture</title><body>'+MARK+body+'</body></html>').encode()
def write(rel,data):
    p=out/rel
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_bytes(data)
def cp(rel):
    write(rel,(ROOT/rel).read_bytes())
expected=set(fixtures)|set(LAB_DESKS.values())|{f"portal/unit-{i:02d}-numerical-laboratory.html" for i in range(6,10)}|{"numerical-laboratory/interface/index.html"}
patch=nav.derive_discovery(fixtures,verified_destinations=VERIFIED_LAB_DESTINATIONS,
    final_paths=expected,desk_pages=LAB_DESKS,discovery_units=LAB_DESKS)
active=json.loads(patch[nav.CATALOGUE])
records={x["id"]:x for x in active["resources"]}
labs={u["unit"]:records[f'numerical-lab-unit{u["unit"]}']["href"]
      for u in active["grades"][0]["units"] if f'numerical-lab-unit{u["unit"]}' in records}
# Reuse real portal shell, navigation and Hub scripts; only the browser runner
# supplies an isolated local enrollment mock. No authentication call is made.
index=(ROOT/nav.DASHBOARD).read_text()
index=nav.once(index,'<div class="welcome-panel">','<div class="welcome-panel">'+
  nav.grid(nav.DASHBOARD,labs,"Grade XI Numerical Laboratories",scope="public-dashboard"))
anchor='<h2 class="section-title" id="student-top" data-workspace-panel="overview">Your learning home</h2>'
index=nav.once(index,anchor,anchor+nav.grid(nav.DASHBOARD,labs,"Grade XI Numerical Laboratories",
  scope="student-dashboard",attrs=' data-workspace-panel="overview"'))
patch[nav.DASHBOARD]=index.encode()
for rel in [nav.GUIDE,nav.SIMULATION,*nav.FINDERS,nav.UNIT7_HUB,nav.UNIT8_HUB]:
    data=patch[rel].decode()
    if rel in (nav.UNIT7_HUB,nav.UNIT8_HUB):
        n=7 if rel==nav.UNIT7_HUB else 8
        if n==8:data+='<a href="unit-08-learning-desk-v320.html">Back to Unit 8 Learning Desk</a>'
    patch[rel]=page(data)
for rel,data in patch.items():
    write(rel,data)
for n,p in LAB_DESKS.items():
    attr=" data-unit1-lab" if n==1 else f' data-lab-unit="{n}"'
    write(p,page("<h1>Synthetic Learning Desk</h1>"+nav.anchor(p,n,labs[n],attrs=attr)+
          '<script src="../shared/navigation.js" defer></script>'))
for n in range(1,4):
    p=f"portal/unit-{n:02d}-numericals.html"
    attr=" data-unit1-lab" if n==1 else f' data-lab-unit="{n}"'
    write(p,page("<h1>Synthetic Worked Numericals</h1>"+nav.anchor(p,n,labs[n],attrs=attr)))
for n in (6,9):
    write(f"portal/unit-{n:02d}-numerical-laboratory.html",
        page(f'<h1>Synthetic Unit {n} Laboratory</h1><a href="{Path(LAB_DESKS[n]).name}">Back to Unit {n} Learning Desk</a>'))
# This controlled shell tests the real shared navigation; the exact private
# candidate test independently checks the actual retained Laboratory runtime.
write("numerical-laboratory/interface/index.html",page("""
  <main><h1>Synthetic Laboratory interface</h1><p id="activities">Fixture only</p>
  <label>Unit <select id="unit"></select></label><a class="lab-desk-return">Return to Unit Learning Desk</a></main>
  <script>
    const no=Number(new URLSearchParams(location.search).get('unit')||'1');
    const o=document.createElement('option');o.textContent='Unit '+no;document.getElementById('unit').append(o);
    document.querySelector('.lab-desk-return').href='../../portal/unit-0'+no+'.html';
  </script><script defer src="../../shared/navigation.js"></script>"""))
for rel in ('portal/styles.css','portal/workspace-tabs.css','portal/workspace-tabs.js','portal/learning-hub.js','portal/practice-availability.js',
            'portal/learning-analytics.js','shared/navigation.js','shared/navigation.css',
            'shared/sitewide-science-print-v112.js','shared/sitewide-science-print-v112.css'):
    cp(rel)
print(out)
