"""Add Unit 10 through the existing signed cumulative stage; no publication actions."""
import base64
import hashlib
import json
import re
import subprocess
from pathlib import Path

from compose import CUMULATIVE_EXPANSION_LIMIT, RESTRICTED, decode
from lab_discovery import INPUT_PATHS as DISCOVERY_INPUTS, derive_discovery
from compose_unit6_inner import clean_b64, exact, is_pin
from unit6_stage import OVERLAY_ADDITIONS as OLD_ADDITIONS
from unit6_stage import list_records
from unit7_stage import ALLOWED_ROUTES as UNIT7_ROUTES
from unit8_stage import ALLOWED_ROUTES as UNIT8_ROUTES
from unit9_stage import ALLOWED_ROUTES as PRIOR_ROUTES, LANDING as PRIOR_LANDING, LAB_DESKS as PREVIOUS_DESKS

SCHEMA = "psn-lab-expansion-unit10-retained-v1"
ANCHORS = "docs/numerical-laboratory/pages-deployment/UNIT10_REVIEW_ANCHORS.json"
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
CAT = "numerical-laboratory/interface/catalogue.js"
INTERFACE = "numerical-laboratory/interface/interface.js"
LANDING = "portal/unit-10-learning-desk.html"
BRIDGE_TOUCHED = {RUNTIME, CAT, INTERFACE}
TOUCHED = BRIDGE_TOUCHED | (DISCOVERY_INPUTS - {"portal/unit-07-numerical-laboratory.html", "portal/unit-08-numerical-laboratory.html"})
LAB_DESKS = {**PREVIOUS_DESKS, 10: LANDING}
VERIFIED_LAB_DESTINATIONS = {10: "./unit-10-numerical-laboratory.html"}
PREFIX = "globalThis.PSNApprovedActivities = "
BASE = "c774dee6b039c82cb0957150d853e92ffcc2c500"
REVIEW_SELECTION = "1bcca5f007102fe5ade27c0a1730475ac16116afa8efebeedd9cfe7d8e624289"
EXPECTED = (('lab-phys11-u10-original-voltage', 'portal/unit-10-lab-voltage.html'), ('lab-phys11-u10-original-force', 'portal/unit-10-lab-force.html'), ('lab-phys11-u10-original-radial', 'portal/unit-10-lab-radial.html'), ('lab-phys11-u10-original-uniform', 'portal/unit-10-lab-uniform.html'))
ALLOWED_ROUTES = {'portal/u10-lab-view.mjs', 'portal/u10-lab.css', 'portal/u10-models.mjs', 'portal/u10-potential.mjs', 'portal/u10-specs.mjs', 'portal/u10-worked-forces.mjs', 'portal/u10-worked-voltage.mjs', 'portal/unit-10-lab-force.html', 'portal/unit-10-lab-radial.html', 'portal/unit-10-lab-uniform.html', 'portal/unit-10-lab-voltage.html', 'portal/unit-10-learning-desk.html', 'portal/unit-10-numerical-laboratory.html'}
HEX40 = re.compile(r"[a-f0-9]{40}\Z")
OLD_SUFFIX = ';globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;globalThis.PSNLabUnits = '
# Canonical derivatives of the independently verified Unit 9 release inventory
# and its regular Git overlay base. Review anchors cannot replace these.
RETAINED_FILE_MAP = "bb157487aa4dd10584e5af5076d5855d4eb50ee9d22e2d41499853f21fd16b0e"
RETAINED_OVERLAY_PATHS = "d694116b78fe72b384c05d6efaf6697ead13f92131dd7bd8dafa475939675f54"
RETAINED_RAW_GIT_MAP = "32a172d68ec961b257e445177ec463c8b98dbf691bd199ccfb8ba7ad2e3b1409"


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
    if (a["schema"] != "psn-unit10-review-anchors-v1" or a["retainedRelease"] != BASE
            or a["reviewSelectionSha256"] != REVIEW_SELECTION or
            a["retainedInventorySha256"] != "a2472799969496c79b34c752ea31a3e1efe61003ef1bcc509bb9ee5f3718828c"
            or a["retainedArchiveSha256"] != "f6378606be902d6fed53350afed4d6e1e3e591f2a758f60cb11a166862d9a0a2"
            or len(a["retainedFiles"]) != 439 or RESTRICTED & a["retainedFiles"].keys()
            or sha(dump(a["retainedFiles"])) != RETAINED_FILE_MAP
            or sha(dump(sorted(a["retainedOverlayPaths"]))) != RETAINED_OVERLAY_PATHS
            or sha(dump(a["retainedRawGitBlobs"])) != RETAINED_RAW_GIT_MAP
            or len(a["retainedOverlayPaths"]) != 67 or len(set(a["retainedOverlayPaths"])) != 67
            or not set(a["retainedOverlayPaths"]) <= a["retainedFiles"].keys()
            or not (BRIDGE_TOUCHED - {LANDING}) <= set(a["retainedOverlayPaths"])
            or not (PRIOR_ROUTES | {PRIOR_LANDING}) <= set(a["retainedOverlayPaths"])
            or PRIOR_LANDING not in a["retainedRawGitBlobs"]
            or not set(a["retainedRawGitBlobs"]) <= set(a["retainedOverlayPaths"])
            or set(a["assetDigests"]) != ALLOWED_ROUTES
            or ALLOWED_ROUTES & a["retainedFiles"].keys()
            or not all(map(is_pin,[*a["retainedFiles"].values(),*a["assetDigests"].values()]))
            or len(a["cards"]) != 4):
        raise ValueError("Review anchors do not match retained 108 and approved Unit 10 selection")
    for _, (card, (activity_id, href)) in enumerate(zip(a["cards"], EXPECTED, strict=True)):
        exact(card,{"id","title","href","classification","review_id","assessment"})
        if (card["id"] != activity_id or card["href"] != href
                or card["classification"] != "core"
                or card["assessment"] is not False or not isinstance(card["title"],str) or not card["title"].strip()):
            raise ValueError("Unapproved route, classification or assessment")
    if register is not None:
        entries = [u for u in register["units"] if u["unit"] == 10]
        if len(entries) != 1 or entries[0].get("selectedIndependentOriginalIds") != [c["id"] for c in a["cards"]]:
            raise ValueError("Unit 10 source-position register scope differs")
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
    if (len(rows)!=108 or len(set(r["id"] for r in rows))!=108 or
            not suffix.startswith(OLD_SUFFIX) or not suffix.endswith("];")):
        raise ValueError("Wrong retained 108 or authoritative unit bridge")
    suffix=suffix[:-2]+',{"number":10,"label":"Unit 10","desk":"unit-10-numerical-laboratory.html"}];'
    new=[]
    for card in cards:
        item={"id":card["id"],"grade":"XI","subject":"Physics","unit":"Unit 10","kind":"exercise",
              "title":card["title"],"topic":"Electrostatics","model":"unit10-route","version":1,
              "modes":["learn","explore"],"inputs":[],"review":"Approved · Exact selection",
              "publication":"Published · Ungraded Learn and Explore",
              "source":{"id":card["id"].removeprefix("lab-"),"type":"independent_original_practice",
                        "label":"Independent practice","status":"approved_exact_selection",
                        "teacherReviewRequired":False,"strictSummativeEligible":False,
                        "alignment":"supplementary" if card["classification"]=="supplementary" else "independent","slo":[]},
              "route":card["href"],"question":card["title"]}
        new.append(item)
    if len(new) != 4 or len({r["id"] for r in rows+new}) != 112:
        raise ValueError("New selection collides with retained activity IDs")
    payload=(PREFIX+original[:-1]+","+dump(new).decode()[1:]+suffix).encode()
    if list_records(payload) != rows+new:
        raise ValueError("Would change the retained runtime payload")
    return payload, rows, new


def derive_overlay(*, a, retained, assets, discovery_inputs, release_source, unit1_pin):
    """Pure private rehearsal derivation. Does not authenticate or authorize."""
    if not HEX40.fullmatch(release_source) or release_source == BASE or not is_pin(unit1_pin):
        raise ValueError("Missing exact successor revision and projection pin")
    if set(discovery_inputs) != DISCOVERY_INPUTS or any(sha(v)!=a["retainedFiles"][k]
                                                       for k,v in discovery_inputs.items()):
        raise ValueError("Discovery inputs do not match the signed predecessor")
    discovery_inputs=dict(discovery_inputs)
    catalogue=decode(discovery_inputs["portal/learning-catalog.json"])
    grade=next(g for g in catalogue["grades"] if g["grade"]==11)
    unit=next(u for u in grade["units"] if u["unit"]==10)
    if (unit.get("status")!="planned" or unit.get("practicePreviewStatus")!="public-provisional"
            or unit.get("partialTestBuilderMcqCount")!=78 or "landingHref" in unit):
        raise ValueError("Unexpected Unit 10 predecessor catalogue")
    unit["landingHref"]="./unit-10-learning-desk.html"
    discovery_inputs["portal/learning-catalog.json"]=dump(catalogue)
    discovery=derive_discovery(discovery_inputs,verified_destinations=VERIFIED_LAB_DESTINATIONS,
        final_paths=set(a["retainedFiles"])|ALLOWED_ROUTES,desk_pages=LAB_DESKS,discovery_units=LAB_DESKS.keys(),historical_public_entry=True)
    payload,prior,new=render_records(retained[RUNTIME],a["cards"])
    route_map={card["id"]:[card["href"],"supplementary" if card["classification"]=="supplementary" else "independent"] for card in a["cards"]}
    cat=retained[CAT].decode()
    cat=replace_once(cat,"const LabCatalogue = (() => {",
        "const Unit10ActivityRoutes = Object.freeze("+dump(route_map).decode()+");\nconst LabCatalogue = (() => {")
    cat=replace_once(cat,"      const nine = item.unit",
        "      const ten = item.unit === 'Unit 10' && Object.hasOwn(Unit10ActivityRoutes,item.id) ? Unit10ActivityRoutes[item.id] : null;\n      const nine = item.unit")
    cat=replace_once(cat,'      const sourceOK = item.unit',
        """      const sourceOK = item.unit === 'Unit 10' || item.model === 'unit10-route' ? Boolean(ten && globalThis.PSNStudentRelease
        && !review && !globalThis.PSNPrivateActivities && originalPractice && item.grade === 'XI' && item.subject === 'Physics'
        && item.kind === 'exercise' && item.id === 'lab-' + sourceId && item.model === 'unit10-route' && item.version === 1
        && item.route === ten[0] && item.source.alignment === ten[1]
        && item.source.status === 'approved_exact_selection' && item.publication === 'Published · Ungraded Learn and Explore'
        && item.source.teacherReviewRequired === false && item.source.strictSummativeEligible === false
        && item.source.slo?.length === 0 && item.modes.join(',') === 'learn,explore' && item.inputs.length === 0)
        : item.unit""")
    cat=replace_once(cat,'          (!nine && !eight && !seven && !extension(item.model)','          (!ten && !nine && !eight && !seven && !extension(item.model)')
    cat=replace_once(cat,'      if (!nine && !eight && !seven) calculate(item, original, original);','      if (!ten && !nine && !eight && !seven) calculate(item, original, original);')
    ui=replace_once(retained[INTERFACE].decode(),'function selectActivity(item, focus = false) {\n  if (printState) return;',
        """function selectActivity(item, focus = false) {
  if (printState) return;
  if (item.model === 'unit10-route' && Object.hasOwn(Unit10ActivityRoutes,item.id)) {
    location.assign('../../' + Unit10ActivityRoutes[item.id][0]);
    return;
  }""")
    ui=replace_once(ui,"    const li = document.createElement('li');\n    if (item.model === 'unit9-route'",
        """    const li = document.createElement('li');
    if (item.model === 'unit10-route' && Object.hasOwn(Unit10ActivityRoutes,item.id)) {
      const link=document.createElement('a');
      link.href='../../'+Unit10ActivityRoutes[item.id][0];
      const kind=document.createElement('span');
      kind.className='activity-kind';
      kind.textContent=(item.source.alignment==='supplementary'?'Supplementary practice':'Independent practice')+' · Ungraded';
      const title=document.createElement('strong'); title.textContent=item.title;
      link.append(kind,' ',title); li.append(link); return li;
    }
    if (item.model === 'unit9-route'""")
    generated={**retained,**assets,**discovery,RUNTIME:payload,CAT:cat.encode(),INTERFACE:ui.encode()}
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
        raise ValueError("An exact, current Unit 10 owner signature from the existing independent key is required")


def approved_overlay(*,repo,source_tree,site,source,packet,transport_pin,staged_unit1,unit1_pin,register,final_paths):
    if type(packet) is not bytes or not 0<len(packet)<=CUMULATIVE_EXPANSION_LIMIT or sha(packet)!=transport_pin:
        raise ValueError("Unit 10 outer transport pin differs")
    envelope=decode(packet)
    exact(envelope,{"schema","revision","retained","assets","proof"})
    if envelope["schema"]!=SCHEMA or envelope["revision"]!=source:
        raise ValueError("Unit 10 transport revision differs")
    a=load_anchors(repo,source,register)
    require_raw_retained(repo,source,a)
    retained=digest_map(envelope["retained"],{p:a["retainedFiles"][p] for p in a["retainedOverlayPaths"]})
    assets=digest_map(envelope["assets"],a["assetDigests"])
    if set(final_paths)|set(retained) != a["retainedFiles"].keys():
        raise ValueError("Successor would change the existing publication scope")
    for p,h in a["retainedFiles"].items():
        if p not in retained and sha((site/p).read_bytes())!=h:
            raise ValueError("Successor must preserve prior public bytes before exact Unit 10 changes: "+p)
    source_tree=source_tree.resolve()
    bridge=r"""const fs=require('node:fs'),[reader,input,revision,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),revision,pin)));"""
    verified=subprocess.run(["node","-e",bridge,str(source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"),
                             str(staged_unit1),source,unit1_pin],capture_output=True,check=True,timeout=10).stdout
    rows=list_records(retained[RUNTIME])
    if len(rows)!=108 or decode(verified)!=rows[:15]:
        raise ValueError("The authentic revised Unit 1 projection must equal its retained records")
    discovery={p:retained[p] if p in retained else (site/p).read_bytes() for p in DISCOVERY_INPUTS}
    generated,statement=derive_overlay(a=a,retained=retained,assets=assets,
                                       discovery_inputs=discovery,release_source=source,unit1_pin=unit1_pin)
    verify_owner(source_tree,statement,envelope["proof"])
    return generated, OLD_ADDITIONS|UNIT7_ROUTES|UNIT8_ROUTES|PRIOR_ROUTES|ALLOWED_ROUTES
