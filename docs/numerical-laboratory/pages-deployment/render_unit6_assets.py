"""Deterministic six-asset producer. No records, writes, keys, or release authority."""
import hashlib
import html
import json
import math

from compose_unit6_inner import ADDITIONS, REPLACEMENTS

_REVIEWED_MECHANISM = "864efe50e123f623632edbc16d03033e5f62d39968b19b506b9ff94b0a08f0f0"
F = "numerical-laboratory/interface/"
MODEL = F + "unit6-models.js"
DESK = "portal/unit-06-numerical-laboratory.html"
PORTAL = "portal/unit-06-learning-desk-v95a.html"

ROWS = [
    ("pr01-v2","unit6-continuity-draft-v2","independent","Signed continuity","heldLaterContinuity","Q = A₁v₁ = A₂v₂"),
    ("pr02-v2","unit6-hydrostatic-draft-v2","supplementary","Pressure at depth","reviewHydrostatic","Δp = ρgh, p = p₀ + Δp"),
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


def render_six(published_parent, reviewed_mechanism, water):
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
    model=("'use strict';\nconst Unit6WaterReference=Object.freeze("+embedded(water)+");\n"+
           mechanism+"\nconst Unit6ActivityScope = Object.freeze("+embedded(exact)+");\n"+
           "const Unit6ActivityBadge = item => item.unit === 'Unit 6' && Object.hasOwn(Unit6ActivityScope,item.id)"
           " ? (Unit6ActivityScope[item.id][1] === 'supplementary' ? 'Supplementary ungraded practice'"
           " : 'Independent practice') : null;\n"+
           "for (const [name,formula] of Object.entries("+embedded(refs)+")) {\n"
           "  if (Object.hasOwn(formulaCatalog,name)) throw new TypeError('Unit 6 formula key collision');\n"
           "  Object.defineProperty(formulaCatalog,name,{value:formula,enumerable:true});\n}\n").encode()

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
    desk=("""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Unit 6 Numerical Laboratory | Physics with Sir Najam</title>
<link rel="stylesheet" href="../shared/sitewide-science-print-v112.css">
<script src="../shared/sitewide-science-print-v112.js" defer></script>
<style>body{font:1rem/1.55 system-ui,sans-serif;color:#132b45;margin:0;background:#f4f7fb}
main{box-sizing:border-box;max-width:46rem;margin:auto;padding:1.25rem}
section{background:white;border:1px solid #cad8e5;border-radius:.5rem;margin-block:1rem;padding:.75rem 1rem}
a{display:inline-block;color:#153e70;padding:.35rem 0}a:focus-visible{outline:3px solid #8a5e16}
h1{line-height:1.16}li{margin-block:.25rem}</style></head>
<body><main id="main-content"><nav aria-label="Unit navigation"><a href="unit-06-learning-desk-v95a.html">Back to Unit 6</a></nav>
<h1>Unit 6 Numerical Laboratory: Fluid Dynamics</h1>
<p>These activities are independently authored and ungraded. Use Learn for a worked model and Explore to see how changing the inputs affects the result.</p>
"""+''.join(groups)+"\n</main></body></html>\n").encode()
    return {F+"index.html":index,F+"catalogue.js":catalogue.encode(),F+"interface.js":ui.encode(),
            MODEL:model,DESK:desk,PORTAL:portal}
