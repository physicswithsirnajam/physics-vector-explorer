"""Add Unit 8 through the existing signed cumulative stage; no publication actions."""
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
from unit7_stage import ALLOWED_ROUTES as PRIOR_ROUTES, LANDING as PRIOR_LANDING

SCHEMA = "psn-lab-expansion-unit8-retained-v1"
ANCHORS = "docs/numerical-laboratory/pages-deployment/UNIT8_REVIEW_ANCHORS.json"
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
CAT = "numerical-laboratory/interface/catalogue.js"
INTERFACE = "numerical-laboratory/interface/interface.js"
LANDING = "portal/unit-08-learning-desk-v320.html"
TOUCHED = {RUNTIME, CAT, INTERFACE, LANDING}
PREFIX = "globalThis.PSNApprovedActivities = "
BASE = "509c447b1a56a8bad758a3e71144cdf714ac5b86"
REVIEW_SELECTION = "d0dea0bbcf4a02351ed1fcc41af8a33a66330b3f62448314ac3baa5b2858e0ea"
EXPECTED = ("pv","gas","transfer","engine","cop","entropy","extra")
ALLOWED_ROUTES = {"portal/unit-08-numerical-laboratory.html",
                  *(f"portal/unit-08-lab-{x}.html" for x in ("pv-paths","gas-energy","thermal-cycles"))}
HEX40 = re.compile(r"[a-f0-9]{40}\Z")
OLD_SUFFIX = ';globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;globalThis.PSNLabUnits = '
# Canonical derivatives of the independently verified Unit 7 release inventory
# and its regular Git overlay base. Review anchors cannot replace these.
RETAINED_FILE_MAP = "ecbc4aa9da61837097c266a15452733f5ac0fa60290b9cbe0e64ec23f483e402"
RETAINED_OVERLAY_PATHS = "1f7aba57dff9fa4ee6270b0bf36565b64a204cc09777d0457c7be7cc9a99e7b2"
RETAINED_RAW_GIT_MAP = "173bfdeef1091007a53c328411ab5d90660263d35d8ce9dc4133fdac98d7dc68"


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
    if (a["schema"] != "psn-unit8-review-anchors-v1" or a["retainedRelease"] != BASE
            or a["reviewSelectionSha256"] != REVIEW_SELECTION or
            a["retainedInventorySha256"] != "39c33598134639f720181d82ee69096d9e66dd94667504490c657eeeffcfa2fe"
            or a["retainedArchiveSha256"] != "2157680a437475804c5f5420deb90b30eb89e2f18ed613d18c55ff92d913cdc8"
            or len(a["retainedFiles"]) != 429 or RESTRICTED & a["retainedFiles"].keys()
            or sha(dump(a["retainedFiles"])) != RETAINED_FILE_MAP
            or sha(dump(sorted(a["retainedOverlayPaths"]))) != RETAINED_OVERLAY_PATHS
            or sha(dump(a["retainedRawGitBlobs"])) != RETAINED_RAW_GIT_MAP
            or len(a["retainedOverlayPaths"]) != 54 or len(set(a["retainedOverlayPaths"])) != 54
            or not set(a["retainedOverlayPaths"]) <= a["retainedFiles"].keys()
            or not (TOUCHED - {LANDING}) <= set(a["retainedOverlayPaths"])
            or not (PRIOR_ROUTES | {PRIOR_LANDING}) <= set(a["retainedOverlayPaths"])
            or PRIOR_LANDING not in a["retainedRawGitBlobs"]
            or not set(a["retainedRawGitBlobs"]) <= set(a["retainedOverlayPaths"])
            or set(a["assetDigests"]) != ALLOWED_ROUTES
            or ALLOWED_ROUTES & a["retainedFiles"].keys()
            or not all(map(is_pin,[*a["retainedFiles"].values(),*a["assetDigests"].values()]))
            or len(a["cards"]) != 7):
        raise ValueError("Review anchors do not match retained 95 and approved Unit 8 selection")
    for i, (card, slug) in enumerate(zip(a["cards"], EXPECTED, strict=True)):
        exact(card,{"id","title","href","classification","review_id","assessment"})
        if (card["id"] != f"lab-phys11-u08-{slug}" or card["href"] != f"portal/unit-08-numerical-laboratory.html#{slug}"
                or card["classification"] != ("supplementary" if i == 6 else "core")
                or card["assessment"] is not False or not isinstance(card["title"],str) or not card["title"].strip()):
            raise ValueError("Unapproved route, classification or assessment")
    if register is not None:
        entries = [u for u in register["units"] if u["unit"] == 8]
        if len(entries) != 1 or entries[0].get("selectedIndependentOriginalIds") != [c["id"] for c in a["cards"]]:
            raise ValueError("Unit 8 source-position register scope differs")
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
    if (len(rows)!=95 or len(set(r["id"] for r in rows))!=95 or
            not suffix.startswith(OLD_SUFFIX) or not suffix.endswith("];")):
        raise ValueError("Wrong retained 95 or authoritative unit bridge")
    suffix=suffix[:-2]+',{"number":8,"label":"Unit 8","desk":"unit-08-numerical-laboratory.html"}];'
    new=[]
    for card in cards:
        item={"id":card["id"],"grade":"XI","subject":"Physics","unit":"Unit 8","kind":"exercise",
              "title":card["title"],"topic":"Thermodynamics","model":"unit8-route","version":1,
              "modes":["learn","explore"],"inputs":[],"review":"Approved · Exact selection",
              "publication":"Published · Ungraded Learn and Explore",
              "source":{"id":card["id"].removeprefix("lab-"),"type":"independent_original_practice",
                        "label":"Independent practice","status":"approved_exact_selection",
                        "teacherReviewRequired":False,"strictSummativeEligible":False,
                        "alignment":"supplementary" if card["classification"]=="supplementary" else "independent","slo":[]},
              "route":card["href"],"question":card["title"]}
        new.append(item)
    if len({r["id"] for r in rows+new}) != 102:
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
        raise ValueError("The source Unit 8 desk differs from the verified live predecessor")
    payload,prior,new=render_records(retained[RUNTIME],a["cards"])
    route_map={card["id"]:[card["href"],"supplementary" if card["classification"]=="supplementary" else "independent"] for card in a["cards"]}
    cat=retained[CAT].decode()
    cat=replace_once(cat,"const LabCatalogue = (() => {",
        "const Unit8ActivityRoutes = Object.freeze("+dump(route_map).decode()+");\nconst LabCatalogue = (() => {")
    cat=replace_once(cat,"      const seven = item.unit",
        "      const eight = item.unit === 'Unit 8' && Object.hasOwn(Unit8ActivityRoutes,item.id) ? Unit8ActivityRoutes[item.id] : null;\n      const seven = item.unit")
    cat=replace_once(cat,'      const sourceOK = item.unit',
        """      const sourceOK = item.unit === 'Unit 8' || item.model === 'unit8-route' ? Boolean(eight && globalThis.PSNStudentRelease
        && !review && !globalThis.PSNPrivateActivities && originalPractice && item.grade === 'XI' && item.subject === 'Physics'
        && item.kind === 'exercise' && item.id === 'lab-' + sourceId && item.model === 'unit8-route' && item.version === 1
        && item.route === eight[0] && item.source.alignment === eight[1]
        && item.source.status === 'approved_exact_selection' && item.publication === 'Published · Ungraded Learn and Explore'
        && item.source.teacherReviewRequired === false && item.source.strictSummativeEligible === false
        && item.source.slo?.length === 0 && item.modes.join(',') === 'learn,explore' && item.inputs.length === 0)
        : item.unit""")
    cat=replace_once(cat,'          (!seven && !extension(item.model)','          (!eight && !seven && !extension(item.model)')
    cat=replace_once(cat,'      if (!seven) calculate(item, original, original);','      if (!eight && !seven) calculate(item, original, original);')
    ui=replace_once(retained[INTERFACE].decode(),'function selectActivity(item, focus = false) {\n  if (printState) return;',
        """function selectActivity(item, focus = false) {
  if (printState) return;
  if (item.model === 'unit8-route' && Object.hasOwn(Unit8ActivityRoutes,item.id)) {
    location.assign('../../' + Unit8ActivityRoutes[item.id][0]);
    return;
  }""")
    ui=replace_once(ui,"    const li = document.createElement('li');\n    if (item.model === 'unit7-route'",
        """    const li = document.createElement('li');
    if (item.model === 'unit8-route' && Object.hasOwn(Unit8ActivityRoutes,item.id)) {
      const link=document.createElement('a');
      link.href='../../'+Unit8ActivityRoutes[item.id][0];
      const kind=document.createElement('span');
      kind.className='activity-kind';
      kind.textContent=(item.source.alignment==='supplementary'?'Supplementary practice':'Independent practice')+' · Ungraded';
      const title=document.createElement('strong'); title.textContent=item.title;
      link.append(kind,' ',title); li.append(link); return li;
    }
    if (item.model === 'unit7-route'""")
    landing=replace_once(landing.decode(),'<main class="shell" id="main">',
        '<main class="shell" id="main">\n<p><a href="unit-08-numerical-laboratory.html">Unit 8 Numerical Laboratory · Ungraded Learn and Explore</a></p>').encode()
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
        raise ValueError("An exact, current Unit 8 owner signature from the existing independent key is required")


def approved_overlay(*,repo,source_tree,site,source,packet,transport_pin,staged_unit1,unit1_pin,register,final_paths):
    if type(packet) is not bytes or not 0<len(packet)<=CUMULATIVE_EXPANSION_LIMIT or sha(packet)!=transport_pin:
        raise ValueError("Unit 8 outer transport pin differs")
    envelope=decode(packet)
    exact(envelope,{"schema","revision","retained","assets","proof"})
    if envelope["schema"]!=SCHEMA or envelope["revision"]!=source:
        raise ValueError("Unit 8 transport revision differs")
    a=load_anchors(repo,source,register)
    require_raw_retained(repo,source,a)
    retained=digest_map(envelope["retained"],{p:a["retainedFiles"][p] for p in a["retainedOverlayPaths"]})
    assets=digest_map(envelope["assets"],a["assetDigests"])
    if set(final_paths)|set(retained) != a["retainedFiles"].keys():
        raise ValueError("Successor would change the existing publication scope")
    for p,h in a["retainedFiles"].items():
        if p not in retained and sha((site/p).read_bytes())!=h:
            raise ValueError("Successor must preserve prior public bytes before exact Unit 8 changes: "+p)
    source_tree=source_tree.resolve()
    bridge=r"""const fs=require('node:fs'),[reader,input,revision,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),revision,pin)));"""
    verified=subprocess.run(["node","-e",bridge,str(source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"),
                             str(staged_unit1),source,unit1_pin],capture_output=True,check=True,timeout=10).stdout
    rows=list_records(retained[RUNTIME])
    if len(rows)!=95 or decode(verified)!=rows[:15]:
        raise ValueError("The authentic revised Unit 1 projection must equal its retained records")
    generated,statement=derive_overlay(a=a,retained=retained,assets=assets,landing=(site/LANDING).read_bytes(),
                                       release_source=source,unit1_pin=unit1_pin)
    verify_owner(source_tree,statement,envelope["proof"])
    return generated, OLD_ADDITIONS|PRIOR_ROUTES|ALLOWED_ROUTES
