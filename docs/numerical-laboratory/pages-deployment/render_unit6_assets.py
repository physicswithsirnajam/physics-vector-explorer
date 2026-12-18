"""Deterministic six-asset producer. No records, writes, keys, or release authority."""
import hashlib
import html
import json
import math
from pathlib import Path
import re
import subprocess

from compose_unit6_inner import ADDITIONS, REPLACEMENTS

_REVIEWED_MECHANISM = "321490f65141b6d4102adafb76025821d0f68f98d763032df39f3638a66e4b83"
F = "numerical-laboratory/interface/"
MODEL = F + "unit6-models.js"
DESK = "portal/unit-06-numerical-laboratory.html"
PORTAL = "portal/unit-06-learning-desk-v95a.html"

ROWS = [
    ("pr01-v2","unit6-continuity-draft-v2","independent","Signed continuity","heldLaterContinuity","Q = A₁v₁ = A₂v₂"),
    ("pr02-v2","unit6-hydrostatic-draft-v2","supplementary","Pressure below a liquid surface","reviewHydrostatic","Δp = ρgh, p = p₀ + Δp"),
    ("pr03-d1","unit6-pod-pilot-d1","independent","Floating bodies","pilotU6Pod","ρgVₛ = mg; h = Vₛ/A"),
    ("pr04-d1","unit6-stokes-pilot-d1","supplementary","Drag at low Reynolds number","pilotU6Stokes","Fᴅ = −6πμrv; Re = 2ρr|v|/μ"),
    ("pr05-d1","unit6-bernoulli-pilot-d1","independent","Pressure and speed","pilotU6Taps","pᴮ − pᴬ = ρ(vᴬ² − vᴮ²)/2 − ρg(zᴮ − zᴬ)"),
    ("pr06-d1","unit6-manifold-pilot-d1","independent","Sizing a branch outlet","pilotU6Manifold","q = fQ; A = q/v; d = 2√(A/π)"),
    ("pr07-d1","unit6-torricelli-pilot-d1","independent","Flow from a wide tank","pilotU6Outlet","v = √(2gh); Q = (πd²/4)v"),
]
LABELS={"independent":"Independent practice","supplementary":"Supplementary ungraded practice"}


def patch_once(data, old, new):
    if data.count(old) != 1:
        raise ValueError("Unit 6 renderer anchor is missing or repeated")
    return data.replace(old, new, 1)


def embedded(obj):
    return json.dumps(obj,separators=(",",":"),ensure_ascii=True)


def water_reference(values):
    """Accept explicit reviewed physical model inputs, not record/scenario text."""
    intervals={"density":(990,1010),"roomAbsolute":(90,110),"vaporAbsolute":(1,5),"temperatureC":(10,30)}
    if not isinstance(values,dict) or set(values)!=set(intervals):
        raise ValueError("Explicit Unit 6 water model values required")
    result={}
    for name,(lo,hi) in intervals.items():
        n=values[name]
        if type(n) not in (float,int) or not lo<=n<=hi or not math.isfinite(n):
            raise ValueError("Invalid Unit 6 model condition")
        result[name]=n
    return result


VARIANT_PATH = Path("local-dev/math-foundation/unit6-review")
VARIANT_CODE = (
    ("method-physics.js","16ed8f63833098c7c8733b5d2446090940e45365b4abfb5d126baacc493e5026"),
    ("method-panel.js","057376302365b8774c1fab6f2ddc3f36058113d735ab0dd0620e4fc216ff904d"),
)


def canonical_defaults(defaults):
    if not isinstance(defaults,dict) or len(defaults)!=11:
        raise ValueError("The exact eleven independently reviewed variant defaults are required")
    if any(not re.fullmatch(r"[a-z][a-z0-9-]{0,48}",key) or not isinstance(row,dict) or not 1<=len(row)<=12
           or any(not re.fullmatch(r"[a-z][a-zA-Z0-9]{0,36}",name) or type(v) not in (float,int)
                  or abs(v)>1e6 or not math.isfinite(v) for name,v in row.items())
           for key,row in defaults.items()):
        raise ValueError("Unexpected variant default controls or values")
    return json.dumps(defaults,sort_keys=True,separators=(",",":"),allow_nan=False).encode("ascii")


def scoped_variant_script(source_tree, defaults):
    from unit6_candidate import pinned_file
    if not isinstance(source_tree,Path):
        raise ValueError("Reviewed model variant source is required")
    canonical=canonical_defaults(defaults)
    modules=[pinned_file(source_tree/VARIANT_PATH/name,sha,64*1024).decode("utf8")
        for name,sha in VARIANT_CODE]
    bridge=r"""
const fs=require('node:fs'), vm=require('node:vm');
const p=JSON.parse(fs.readFileSync(0,'utf8')), ctx=vm.createContext({input:p.defaults});
vm.runInContext(p.code,ctx,{timeout:1000});
vm.runInContext(`if (Object.keys(LabUnit6Methods.specs).sort().join()!==Object.keys(input).sort().join())
  throw Error('Wrong method scope');
for(const [key,model] of Object.entries(LabUnit6Methods.specs)){
  const row=input[key];
  if (Object.keys(row).sort().join()!==model.fields.map(x=>x.id).sort().join()) throw Error('Wrong model controls');
  const result=model.solve(row);
  if (!result.graph.points.flat().every(Number.isFinite) || !result.graph.marker.every(Number.isFinite))
    throw Error('Graph does not validate');
}`,ctx,{timeout:1000});"""
    run=subprocess.run(["node","-e",bridge],input=embedded({"code":modules[0],"defaults":defaults}).encode("ascii"),
                       capture_output=True,check=False,timeout=10)
    if run.returncode:
        raise ValueError("Reviewed variant baselines are missing or outside the model domain")
    related=r"""
function Unit6AppendMethodLinks(node,item){
  const short=item.id.split('-').at(-2);
  const variants=Object.entries(LabUnit6Methods.specs).filter(([key,model])=>
    model.model===short && Object.hasOwn(Unit6VariantDefaults,key));
  if(!variants.length)return;
  const paragraph=document.createElement('span');
  paragraph.className='unit6-variant-links';
  paragraph.append(' · Method variants: ');
  for(const [i,[key,model]] of variants.entries()){
    if(i)paragraph.append(' · ');
    const a=document.createElement('a');
    const url=new URL('../../portal/unit-06-numerical-laboratory.html',location.href);
    url.searchParams.set('method',key);
    url.hash='method-variants';
    a.href=url.href;a.textContent=model.title;paragraph.append(a);
  }
  node.append(paragraph);
}
"""
    return "\n"+modules[0]+"\nconst Unit6VariantDefaults=Object.freeze("+canonical.decode("ascii")+");\n"+related+modules[1]+"\n"


def render_six(published_parent, reviewed_mechanism, water, *, variant_defaults=None, source_tree=None):
    """Return only the approved six possible paths from exact old templates.

    water is separate reviewed input, with no implicit default. The final asset
    bytes must still be independently reviewed and owner-signed before staging.
    """
    if (type(reviewed_mechanism) is not bytes or
        hashlib.sha256(reviewed_mechanism).hexdigest()!=_REVIEWED_MECHANISM):
        raise ValueError("Expected the exact reviewed Unit 6 model mechanism")
    for name,sha in REPLACEMENTS.items():
        value=published_parent.get(name)
        if type(value) is not bytes or hashlib.sha256(value).hexdigest()!=sha:
            raise ValueError("Unit 6 public template fingerprint differs")
    if ADDITIONS & published_parent.keys():
        raise ValueError("Unit 6 asset additions collide with old paths")
    water=water_reference(water)
    mechanism=reviewed_mechanism.decode("utf8")
    mechanism=patch_once(mechanism,
        "/* Review-only Unit 6 mechanisms. No scenario records, Learn values or publication authority. */",
        "/* Unit 6 model mechanics. No practice records are embedded. */")
    mechanism=mechanism.replace("LabUnit6PilotDrafts","LabUnit6StudentModels")
    mechanism=patch_once(mechanism,"globalThis.PSNU6ReviewWaterCondition","Unit6WaterReference")
    refs={row[4]:{"revision":1,"title":row[3],"fallback":row[5],
                 "tree":["mrow",{},[["mtext",{},[row[5]]]]],"slots":{}} for row in ROWS}
    exact={"lab-phys11-u06-"+short:[model,scope,2 if short.endswith("-v2") else 1] for short,model,scope,*_ in ROWS}
    variant = scoped_variant_script(source_tree,variant_defaults) if variant_defaults is not None else ""
    model=("'use strict';\nconst Unit6WaterReference=Object.freeze("+embedded(water)+");\n"+
           mechanism+"\nconst Unit6ActivityScope = Object.freeze("+embedded(exact)+");\n"+
           "const Unit6ActivityBadge = item => item.unit === 'Unit 6' && Object.hasOwn(Unit6ActivityScope,item.id)"
           " ? (Unit6ActivityScope[item.id][1] === 'supplementary' ? 'Supplementary ungraded practice'"
           " : 'Independent practice') : null;\n"+
           "if (typeof formulaCatalog !== 'undefined') for (const [name,formula] of Object.entries("+embedded(refs)+")) {\n"
           "  if (Object.hasOwn(formulaCatalog,name)) throw new TypeError('Unit 6 formula key collision');\n"
           "  Object.defineProperty(formulaCatalog,name,{value:formula,enumerable:true});\n}\n"+variant).encode()

    index=patch_once(published_parent[F+"index.html"], b'  <script src="../math.js" defer></script>',
        b'  <script src="unit6-models.js" defer></script>\n  <script src="../math.js" defer></script>')
    catalogue=published_parent[F+"catalogue.js"].decode()
    catalogue=patch_once(catalogue,"  function extension(model) {\n",
        "  function extension(model) {\n"
        "    if (typeof LabUnit6StudentModels !== 'undefined' && Object.hasOwn(LabUnit6StudentModels.models,model))"
        " return LabUnit6StudentModels.models[model];\n")
    catalogue=patch_once(catalogue,"      const sourceOK = originalPractice\n",
        """      const six = item.unit === 'Unit 6' && typeof Unit6ActivityScope !== 'undefined'
        && Object.hasOwn(Unit6ActivityScope,item.id) ? Unit6ActivityScope[item.id] : null;
      const sixModel = typeof LabUnit6StudentModels !== 'undefined' && Object.hasOwn(LabUnit6StudentModels.models,item.model);
      const sourceOK = item.unit === 'Unit 6' || sixModel ? Boolean(six && sixModel && globalThis.PSNStudentRelease
        && !review && !globalThis.PSNPrivateActivities && item.grade === 'XI' && item.subject === 'Physics'
        && item.kind === 'exercise' && originalPractice && item.id === 'lab-' + sourceId
        && item.model === six[0] && item.source.alignment === six[1] && item.version === six[2]
        && item.source.status === 'approved_exact_selection' && item.publication === 'Published · Ungraded Learn and Explore'
        && item.source.teacherReviewRequired === false && item.source.strictSummativeEligible === false
        && item.source.slo?.length === 0 && item.modes.join(',') === 'learn,explore')
        : originalPractice
""")
    ui=published_parent[F+"interface.js"].decode()
    for match in ("(originalPractice ? 'Original practice' : LabCatalogue.kinds[item.kind])",
                  "(item.source.type === 'independent_original_practice' ? 'Original practice' : LabCatalogue.kinds[item.kind])"):
        ui=patch_once(ui,match,"(Unit6ActivityBadge(item) ?? "+match+")")
    # Old originals have a framework matrix even if they are ungraded. The
    # exact Unit 6 pilot intentionally carries no assessed SLOs or matrix.
    ui=patch_once(ui,"'assessment-line': originalPractice && item.practiceScope",
        "'assessment-line': Unit6ActivityBadge(item) ? 'Ungraded Learn and Explore · Not an assessed outcome'"
        " : originalPractice && item.practiceScope")
    ui=patch_once(ui,"(item.source.slo.length ? 'SLO: ' + item.source.slo.join(', ')",
        "(Unit6ActivityBadge(item) ? 'No assessed outcome' : item.source.slo.length ? 'SLO: ' + item.source.slo.join(', ')")
    if variant:
        anchor="  for (const button of byId('modes').children) {\n    button.disabled = !item.modes.includes"
        ui=patch_once(ui,anchor,"  if (Unit6ActivityBadge(item)) Unit6AppendMethodLinks(byId('source-line'),item);\n"+anchor)
    # A bounded replacement in the real published Unit 6 navigation entry.
    portal=patch_once(published_parent[PORTAL],b'</main>',
        b'<section aria-labelledby="unit6-lab-link"><h2 id="unit6-lab-link">Numerical Laboratory</h2>'
        b'<p><a href="unit-06-numerical-laboratory.html">Unit 6 ungraded Learn and Explore</a></p></section>\n</main>')
    groups=[]
    for scope,label in LABELS.items():
        items="".join(
            f'<li><a href="../{F}?unit=6#lab-phys11-u06-{short}">{html.escape(topic)}</a></li>'
            for short,_model,group,topic,*_ in ROWS if group == scope)
        groups.append(f'<section><h2>{html.escape(label)}</h2><nav aria-label="{html.escape(label)}"><ul>{items}</ul></nav></section>')
    method_html = ('<section id="method-variants" aria-labelledby="method-variants-title">'
        '<h2 id="method-variants-title">Explore a method variant</h2>'
        '<p>These ungraded variations use the same Unit 6 models. Learn preserves the reference state; Explore lets you change its inputs.</p>'
        '<div data-unit6-variants></div></section>\n'
        '<script src="../numerical-laboratory/interface/unit6-models.js" defer></script>') if variant else ""
    desk=("""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Unit 6 Numerical Laboratory | Physics with Sir Najam</title>
<link rel="stylesheet" href="../shared/sitewide-science-print-v112.css">
<script src="../shared/sitewide-science-print-v112.js" defer></script>
<style>body{font:1rem/1.55 system-ui,sans-serif;color:#132b45;margin:0;background:#f4f7fb}
main{box-sizing:border-box;max-width:46rem;margin:auto;padding:1.25rem}
section{background:white;border:1px solid #cad8e5;border-radius:.5rem;margin-block:1rem;padding:.75rem 1rem}
a{display:inline-block;color:#153e70;padding:.35rem 0}a:focus-visible{outline:3px solid #8a5e16}
h1{line-height:1.16}li{margin-block:.25rem}
fieldset{min-width:0;border:1px solid #cad8e5}select{max-width:100%}
[data-unit6-variants] figure{margin-inline:0}[data-unit6-variants] table{width:100%;table-layout:fixed;overflow-wrap:anywhere}
[data-unit6-variants] dd{margin-left:0;font-weight:650}
[data-unit6-variants] button[aria-pressed="true"]{font-weight:bold;outline:2px solid #1f5075}
</style></head>
<body><main id="main-content"><nav aria-label="Unit navigation"><a href="unit-06-learning-desk-v95a.html">Back to Unit 6</a></nav>
<h1>Unit 6 Numerical Laboratory: Fluid Dynamics</h1>
<p>These activities are independently authored and ungraded. Use Learn for a worked model and Explore to see how changing the inputs affects the result.</p>
"""+''.join(groups)+method_html+"\n</main></body></html>\n").encode()
    return {F+"index.html":index,F+"catalogue.js":catalogue.encode(),F+"interface.js":ui.encode(),
            MODEL:model,DESK:desk,PORTAL:portal}
