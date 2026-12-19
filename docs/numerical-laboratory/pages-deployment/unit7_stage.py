"""Add Unit 7 through the existing signed cumulative stage; no publication actions."""
import base64
import hashlib
import json
import re
import subprocess
from pathlib import Path

from compose import CUMULATIVE_EXPANSION_LIMIT, RESTRICTED, decode
from compose_unit6_inner import clean_b64, exact, is_pin
from unit6_stage import OVERLAY_ADDITIONS as OLD_ADDITIONS
from unit6_stage import list_records

SCHEMA = "psn-lab-expansion-unit7-retained-v1"
ANCHORS = "docs/numerical-laboratory/pages-deployment/UNIT7_REVIEW_ANCHORS.json"
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
CAT = "numerical-laboratory/interface/catalogue.js"
INTERFACE = "numerical-laboratory/interface/interface.js"
LANDING = "portal/unit-07-learning-desk-v320.html"
TOUCHED = {RUNTIME, CAT, INTERFACE, LANDING}
PREFIX = "globalThis.PSNApprovedActivities = "
BASE = "3d0c46ce12df68e8ec635101fa31761e2cc45d55"
REVIEW_SELECTION = "ecf01c1582fd1791832a919a1f353e79070977f6586c98ce5531644e7a83f9fa"
EXPECTED = ("pedestal","pr01","pr02","stress-energy","two-wires","axial-stress","simple-shear")
ALLOWED_ROUTES = {"portal/unit-07-numerical-laboratory.html",
                  *(f"portal/unit-07-lab-{x}.html" for x in EXPECTED),
                  *(f"portal/unit-07-lab-{x}.js" for x in ("models","archive-adapters","pedestal-model"))}
HEX40 = re.compile(r"[a-f0-9]{40}\Z")
OLD_SUFFIX = ';globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;globalThis.PSNLabUnits = '
EVIDENCE = re.compile(r"[a-f0-9]{64}\Z")


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def enc(raw):
    return base64.b64encode(raw).decode("ascii")


def dump(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError("Source patch target differs from the pinned predecessor")
    return text.replace(old, new, 1)


def load_anchors(repo, source, register=None):
    if not HEX40.fullmatch(source):
        raise ValueError("Expected exact full commit")
    raw = subprocess.run(["git", "-C", str(repo), "show", source + ":" + ANCHORS],
                         check=True, capture_output=True, timeout=10).stdout
    a = decode(raw)
    exact(a, {"schema","reviewSelectionSha256","retainedRelease","retainedInventorySha256",
              "retainedArchiveSha256","retainedOverlayPaths","retainedFiles","retainedRawGitBlobs","cards","assetDigests"})
    if (a["schema"] != "psn-unit7-review-anchors-v1" or a["retainedRelease"] != BASE
            or a["reviewSelectionSha256"] != REVIEW_SELECTION or
            a["retainedInventorySha256"] != "47a991f2f58c62be9e5f182ab03dd766b95d6451a33f54e5f7cd126dca426b2b"
            or a["retainedArchiveSha256"] != "4df71811e597341afd89ed994245712889b3184d006f634965e7ba04580cee84"
            or len(a["retainedFiles"]) != 418 or RESTRICTED & a["retainedFiles"].keys()
            or len(a["retainedOverlayPaths"]) != 42 or len(set(a["retainedOverlayPaths"])) != 42
            or not set(a["retainedOverlayPaths"]) <= a["retainedFiles"].keys()
            or not (TOUCHED - {LANDING}) <= set(a["retainedOverlayPaths"])
            or not set(a["retainedRawGitBlobs"]) <= set(a["retainedOverlayPaths"])
            or set(a["assetDigests"]) != ALLOWED_ROUTES
            or ALLOWED_ROUTES & a["retainedFiles"].keys()
            or not all(map(is_pin,[*a["retainedFiles"].values(),*a["assetDigests"].values()]))
            or len(a["cards"]) != 7):
        raise ValueError("Review anchors do not match retained 88 and approved Unit 7 selection")
    for i, (card, slug) in enumerate(zip(a["cards"], EXPECTED, strict=True)):
        exact(card,{"id","title","href","classification","review_id","assessment"})
        if (card["id"] != f"lab-phys11-u07-{slug}" or card["href"] != f"portal/unit-07-lab-{slug}.html"
                or card["classification"] != ("supplementary" if i == 6 else "core")
                or card["assessment"] is not False or not isinstance(card["title"],str) or not card["title"].strip()):
            raise ValueError("Unapproved route, classification or assessment")
    if register is not None:
        entries = [u for u in register["units"] if u["unit"] == 7]
        if len(entries) != 1 or entries[0].get("selectedIndependentOriginalIds") != [c["id"] for c in a["cards"]]:
            raise ValueError("Unit 7 source-position register scope differs")
    return a


def require_raw_retained(repo,source,a):
    paths = a["retainedRawGitBlobs"]
    raw = subprocess.run(["git","-C",str(repo),"ls-tree","--full-tree","-rz",source,"--",*sorted(paths)],
                         check=True,capture_output=True,timeout=10).stdout
    seen = {}
    for line in raw.rstrip(b"\0").split(b"\0"):
        s,p = line.decode("utf-8").split("\t",1)
        mode,kind,blob=s.split()
        if mode!="100644" or kind!="blob" or p in seen:
            raise ValueError("Retained source is not one exact regular Git file")
        seen[p]=blob
    if seen != paths:
        raise ValueError("A retained overlay would erase changed reviewed source bytes")


def digest_map(raw,pins):
    exact(raw,pins)
    out={}
    for name,pin in pins.items():
        data=clean_b64(raw[name])
        if not 0 < len(data) <= 512*1024 or sha(data) != pin:
            raise ValueError("Pinned asset substituted or too large: " + name)
        out[name]=data
    return out


def render_records(parent, cards):
    s=parent.decode()
    if not s.startswith(PREFIX):
        raise ValueError("Missing original runtime")
    rows,i=json.JSONDecoder().raw_decode(s[len(PREFIX):])
    original=s[len(PREFIX):len(PREFIX)+i]
    suffix=s[len(PREFIX)+i:]
    if (len(rows)!=88 or len(set(r["id"] for r in rows))!=88 or
            not suffix.startswith(OLD_SUFFIX) or not suffix.endswith("];")):
        raise ValueError("Wrong retained 88 or authoritative unit bridge")
    suffix=suffix[:-2]+',{"number":7,"label":"Unit 7","desk":"unit-07-numerical-laboratory.html"}];'
    new=[]
    for card in cards:
        item={"id":card["id"],"grade":"XI","subject":"Physics","unit":"Unit 7","kind":"exercise",
              "title":card["title"],"topic":"Physics of Solids","model":"unit7-route","version":1,
              "modes":["learn","explore"],"inputs":[],"review":"Approved · Exact selection",
              "publication":"Published · Ungraded Learn and Explore",
              "source":{"id":card["id"].removeprefix("lab-"),"type":"independent_original_practice",
                        "label":"Independent practice","status":"approved_exact_selection",
                        "teacherReviewRequired":False,"strictSummativeEligible":False,
                        "alignment":"supplementary" if card["classification"]=="supplementary" else "independent","slo":[]},
              "route":card["href"],"question":card["title"]}
        new.append(item)
    if len({r["id"] for r in rows+new}) != 95:
        raise ValueError("New selection collides with retained activity IDs")
    payload=(PREFIX+original[:-1]+","+dump(new).decode()[1:]+suffix).encode()
    if list_records(payload) != rows+new:
        raise ValueError("Would change the retained runtime payload")
    return payload, rows, new


def derive_overlay(*, a, retained, assets, landing, release_source, unit1_pin):
    """Pure private rehearsal derivation. Does not authenticate or authorize."""
    if not HEX40.fullmatch(release_source) or release_source == BASE or not is_pin(unit1_pin):
        raise ValueError("Missing exact successor revision and projection pin")
    if sha(landing)!=a["retainedFiles"][LANDING]:
        raise ValueError("The source Unit 7 desk differs from the verified live predecessor")
    payload,prior,new=render_records(retained[RUNTIME],a["cards"])
    route_map={card["id"]:[card["href"],"supplementary" if card["classification"]=="supplementary" else "independent"] for card in a["cards"]}
    cat=retained[CAT].decode()
    cat=replace_once(cat,"const LabCatalogue = (() => {",
        "const Unit7ActivityRoutes = Object.freeze("+dump(route_map).decode()+");\nconst LabCatalogue = (() => {")
    cat=replace_once(cat,"      const six = item.unit",
        "      const seven = item.unit === 'Unit 7' && Object.hasOwn(Unit7ActivityRoutes,item.id) ? Unit7ActivityRoutes[item.id] : null;\n      const six = item.unit")
    cat=replace_once(cat,'      const sourceOK = item.unit',
        """      const sourceOK = item.unit === 'Unit 7' || item.model === 'unit7-route' ? Boolean(seven && globalThis.PSNStudentRelease
        && !review && !globalThis.PSNPrivateActivities && originalPractice && item.grade === 'XI' && item.subject === 'Physics'
        && item.kind === 'exercise' && item.id === 'lab-' + sourceId && item.model === 'unit7-route' && item.version === 1
        && item.route === seven[0] && item.source.alignment === seven[1]
        && item.source.status === 'approved_exact_selection' && item.publication === 'Published · Ungraded Learn and Explore'
        && item.source.teacherReviewRequired === false && item.source.strictSummativeEligible === false
        && item.source.slo?.length === 0 && item.modes.join(',') === 'learn,explore' && item.inputs.length === 0)
        : item.unit""")
    cat=replace_once(cat,'          (!extension(item.model)','          (!seven && !extension(item.model)')
    cat=replace_once(cat,'      calculate(item, original, original);','      if (!seven) calculate(item, original, original);')
    ui=replace_once(retained[INTERFACE].decode(),'function selectActivity(item, focus = false) {\n  if (printState) return;',
        """function selectActivity(item, focus = false) {
  if (printState) return;
  if (item.model === 'unit7-route' && Object.hasOwn(Unit7ActivityRoutes,item.id)) {
    location.assign('../../' + Unit7ActivityRoutes[item.id][0]);
    return;
  }""")
    ui=replace_once(ui,'    const li = document.createElement(\'li\');\n    const button = document.createElement(\'button\');',
        """    const li = document.createElement('li');
    if (item.model === 'unit7-route' && Object.hasOwn(Unit7ActivityRoutes,item.id)) {
      const link=document.createElement('a');
      link.href='../../'+Unit7ActivityRoutes[item.id][0];
      const kind=document.createElement('span');
      kind.className='activity-kind';
      kind.textContent=(item.source.alignment==='supplementary'?'Supplementary practice':'Independent practice')+' · Ungraded';
      const title=document.createElement('strong'); title.textContent=item.title;
      link.append(kind,' ',title); li.append(link); return li;
    }
    const button = document.createElement('button');""")
    landing=replace_once(landing.decode(),'<main class="shell" id="main">',
        '<main class="shell" id="main">\n<p><a href="unit-07-numerical-laboratory.html">Unit 7 Numerical Laboratory · Ungraded Learn and Explore</a></p>').encode()
    generated={**retained,**assets,RUNTIME:payload,CAT:cat.encode(),INTERFACE:ui.encode(),LANDING:landing}
    statement=dict(schema="psn-owner-exact-release-decision-v1",decision="approve_exact_release",
        repository="physicswithsirnajam/physics-vector-explorer",profile=SCHEMA,
        intent="public_ungraded_learn_and_explore_only",
        educatorApproval="approve_exact_selected_ungraded_learn_and_explore",
        originalRightsClearance="clear_publication_for_exact_selected_independent_originals_only",
        textbookDerivedMaterial="excluded_and_held",releaseSource=release_source,
        reviewSelectionSha256=a["reviewSelectionSha256"],parentReleaseSource=BASE,
        parentInventorySha256=a["retainedInventorySha256"],unit1ProjectionSha256=unit1_pin,
        orderedRuntime=[[r["id"],sha(dump(r))] for r in prior+new],
        additions=[dict(id=c["id"],classification=c["classification"],route=c["href"]) for c in a["cards"]],
        assetSha256={name:sha(generated[name]) for name in sorted(TOUCHED|ALLOWED_ROUTES)})
    return generated,statement


def verify_owner(source_tree, statement, proof):
    script=r"""const fs=require('node:fs'),a=require(process.argv[1]),o=JSON.parse(fs.readFileSync(0,'utf8'));
require('node:assert/strict').deepEqual(o.proof?.statement,o.expected);
a.requireProductionOwnerProof(o.proof,o.expected.releaseSource);"""
    verifier=source_tree/"local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    result=subprocess.run(["node","-e",script,str(verifier)],input=dump({"expected":statement,"proof":proof}),
                          capture_output=True,check=False,timeout=20)
    if result.returncode:
        raise ValueError("An exact, current Unit 7 owner signature from the existing independent key is required")


def approved_overlay(*,repo,source_tree,site,source,packet,transport_pin,staged_unit1,unit1_pin,register,final_paths):
    if type(packet) is not bytes or not 0<len(packet)<=CUMULATIVE_EXPANSION_LIMIT or sha(packet)!=transport_pin:
        raise ValueError("Unit 7 outer transport pin differs")
    envelope=decode(packet)
    exact(envelope,{"schema","revision","retained","assets","proof"})
    if envelope["schema"]!=SCHEMA or envelope["revision"]!=source:
        raise ValueError("Unit 7 transport revision differs")
    a=load_anchors(repo,source,register)
    require_raw_retained(repo,source,a)
    retained=digest_map(envelope["retained"],{p:a["retainedFiles"][p] for p in a["retainedOverlayPaths"]})
    assets=digest_map(envelope["assets"],a["assetDigests"])
    if set(final_paths)|set(retained) != a["retainedFiles"].keys():
        raise ValueError("Successor would change the existing publication scope")
    for p,h in a["retainedFiles"].items():
        if p not in retained and sha((site/p).read_bytes())!=h:
            raise ValueError("Successor must preserve prior public bytes before exact Unit 7 changes: "+p)
    source_tree=source_tree.resolve()
    bridge=r"""const fs=require('node:fs'),[reader,input,revision,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),revision,pin)));"""
    verified=subprocess.run(["node","-e",bridge,str(source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"),
                             str(staged_unit1),source,unit1_pin],capture_output=True,check=True,timeout=10).stdout
    rows=list_records(retained[RUNTIME])
    if len(rows)!=88 or decode(verified)!=rows[:15]:
        raise ValueError("The authentic revised Unit 1 projection must equal its retained records")
    generated,statement=derive_overlay(a=a,retained=retained,assets=assets,landing=(site/LANDING).read_bytes(),
                                       release_source=source,unit1_pin=unit1_pin)
    verify_owner(source_tree,statement,envelope["proof"])
    return generated, OLD_ADDITIONS|ALLOWED_ROUTES
