"""Build review-only index replacements from the exact public run-13 catalogue."""
import hashlib
import html
import json
from pathlib import Path
import re
import sys
import zipfile

CATALOGUE_SHA = "66c81d111e9bb8041c268d555e4f7445f0e381a25104b27a6607ad01af4cffc1"
INDEXES = {
    7: ("Physics of Solids", "v320", "73bb31e279c84e95a7f9f0380ac37ee73490f3c1d4e25c81a614482db63be6a9"),
    9: ("Waves", "v387", "c778328de83601144c6e3d017a83b2358b7fd381b9b5c6e676dd0d9685acb4c6"),
}
SCOPE = {
    "lab-phys11-u07-simple-shear": "Supplementary · ungraded",
    "lab-phys11-u09-original-ideal-analyzer": "Original practice · ungraded; optional first-polarizer enrichment",
}
HERE = Path(__file__).resolve().parent

def digest(buf):
    return hashlib.sha256(buf).hexdigest()

def build(site, output, shear_zip=None):
    site, output = site.resolve(), output.resolve()
    if output.exists() or output.is_relative_to(site):
        raise ValueError("Use a fresh review output outside the exact public site")
    raw = (site/"numerical-laboratory/interface/approved-activities.js").read_bytes()
    if digest(raw) != CATALOGUE_SHA:
        raise ValueError("Wrong exact public runtime")
    prefix = b"globalThis.PSNApprovedActivities = "
    if not raw.startswith(prefix):
        raise ValueError("Unexpected runtime assignment")
    rows, _ = json.JSONDecoder().raw_decode(raw[len(prefix):].decode())
    if len(rows)!=112 or len({r["id"] for r in rows})!=112:
        raise ValueError("Wrong retained runtime selection")
    pages, dispositions = {}, []
    style, search = ((HERE/n).read_text(encoding="utf-8") for n in ("unit-index.css","unit-index.js"))
    for unit,(title,desk,old_sha) in INDEXES.items():
        small=f"unit-{unit:02d}-numerical-laboratory.html"
        if digest((site/"portal"/small).read_bytes()) != old_sha:
            raise ValueError("Wrong exact predecessor index")
        selected=[r for r in rows if r["unit"]==f"Unit {unit}"]
        if len(selected)!={7:7,9:6}[unit]:
            raise ValueError("Wrong exact unit selection")
        cards=[]
        for r in selected:
            ident, route, name = r["id"], r["route"], r["title"]
            if not re.fullmatch(rf"portal/unit-{unit:02d}-lab-[a-z0-9-]+\.html(?:#[a-z0-9-]+)?",route):
                raise ValueError("Unknown canonical route")
            path=site/route.split("#")[0]
            if not re.search(r'href="(?:\./)?'+re.escape(small)+'"',path.read_text(encoding="utf-8")):
                raise ValueError("Canonical activity has no precise return")
            status=SCOPE.get(ident,"Original practice · ungraded")
            disposition="Private Learn-layer preview; model kept" if shear_zip and ident.endswith("simple-shear") else "Existing canonical page and model retained"
            dispositions.append(dict(id=ident,route=route,classification=status,disposition=disposition))
            cards.append(f'<li id="{html.escape(ident)}" data-card><p class="badge">{html.escape(status)}</p><h2><a href="{html.escape(route.removeprefix("portal/"))}">{html.escape(name)}</a></h2></li>')
        count=len(selected)
        pages[small]=f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Unit {unit} Numerical Laboratory | Physics with Sir Najam</title>
<link rel="stylesheet" href="../shared/print-watermark-v70.css"><style>{style}</style></head>
<body><div class="psn-print-watermark" aria-hidden="true"><span>Physics with Sir Najam</span><span>Physics with Sir Najam</span><span>Physics with Sir Najam</span><span>Physics with Sir Najam</span><span>Physics with Sir Najam</span></div><a class="skip" href="#main">Skip to activities</a><header><div class="wrap"><img src="assets/physics-with-sir-najam-official-logo.png" width="52" height="52" alt=""><div><strong>Physics with Sir Najam</strong><span>Grade XI · Numerical Laboratory</span></div></div></header>
<main class="wrap" id="main"><nav aria-label="Unit navigation"><a href="unit-{unit:02d}-learning-desk-{desk}.html">Unit {unit} Learning Desk</a><a href="../numerical-laboratory/interface/">All Laboratory activities</a></nav>
<p class="eyebrow">UNIT {unit} · LEARN AND EXPLORE</p><h1>{title}</h1><p>Choose a model. Work through its reference case, then change the inputs in Explore. These activities are ungraded.</p>
<div id="filter" hidden><label for="query">Search this unit</label><div class="controls"><input type="search" id="query" placeholder="Search activities"><button type="button" id="clear">Clear</button></div></div>
<p id="results" role="status">{count} activities</p><ul class="grid" aria-label="Unit {unit} activities">{''.join(cards)}</ul>
</main><script>{search}</script></body></html>'''
    output.mkdir(parents=True)
    (output/"portal").mkdir()
    for name,page in pages.items():
        (output/"portal"/name).write_text(page,encoding="utf-8",newline="\n")
    if shear_zip:
        with zipfile.ZipFile(shear_zip) as z:
            source_pins={
                "unit-07-lab-simple-shear.html":"ed2a3eb57c9cc1f5042be53426531b7205fb28a8662a7e2c668c6f9facf767fd",
                "unit-07-lab-models.js":"18963d24d70c401911a0e79d91011166b8b8280b4395066e18211c8955e56bac",
                "unit-07-lab-archive-adapters.js":"6e4d9fca9d3edb6ab6b01acd2d5f7e9d65aa35c2b9dcad4ab53d77ccce711463",
            }
            if any(digest((site/"portal"/p).read_bytes())!=h for p,h in source_pins.items()):
                raise ValueError("Shear engine or predecessor route differs from the reviewed draft")
            preview=z.read("unit-07-lab-simple-shear.private.html")
            if digest(preview)!="fdc147c390f79bde63d48a53031f8bb976e2f00c205e0e587fa8b9f6b5990c58":
                raise ValueError("Shear preview differs from prior review")
            (output/"portal/unit-07-lab-simple-shear.html").write_bytes(preview)
    (output/"dispositions.json").write_text(json.dumps(dispositions,indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
    args=list(map(Path,sys.argv[1:]))
    if len(args) not in (2,3):
        raise SystemExit("Usage: unit_indexes.py EXACT_PUBLIC_SITE PRIVATE_OUTPUT [PRIOR_SHEAR_DRAFT_ZIP]")
    build(*args)
