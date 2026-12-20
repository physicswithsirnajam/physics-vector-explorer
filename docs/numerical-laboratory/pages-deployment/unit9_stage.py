"""Add Unit 9 through the existing signed cumulative stage; no publication actions."""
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
from unit8_stage import ALLOWED_ROUTES as PRIOR_ROUTES, LANDING as PRIOR_LANDING

SCHEMA = "psn-lab-expansion-unit9-retained-v1"
ANCHORS = "docs/numerical-laboratory/pages-deployment/UNIT9_REVIEW_ANCHORS.json"
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
CAT = "numerical-laboratory/interface/catalogue.js"
INTERFACE = "numerical-laboratory/interface/interface.js"
LANDING = "portal/unit-09-learning-desk-v387.html"
BRIDGE_TOUCHED = {RUNTIME, CAT, INTERFACE, LANDING}
TOUCHED = BRIDGE_TOUCHED | DISCOVERY_INPUTS
LAB_DESKS = dict(enumerate([
    *[f"portal/unit-{n:02d}.html" for n in range(1, 6)],
    "portal/unit-06-learning-desk-v95a.html",
    "portal/unit-07-learning-desk-v320.html",
    "portal/unit-08-learning-desk-v320.html",
    LANDING,
], 1))
VERIFIED_LAB_DESTINATIONS = {
    n: f"./unit-{n:02d}-numerical-laboratory.html" for n in range(6, 10)
}
PREFIX = "globalThis.PSNApprovedActivities = "
BASE = "c3c52b468ca1114083050066c4a61c76217c645b"
REVIEW_SELECTION = "4eceeb95eb23fe41a3696a2ea7e3badc1165c76fd80b614ab22c5eac927a85cf"
EXPECTED = (('lab-phys11-u09-original-wave-receiver', 'portal/unit-09-lab-wave-receiver.html'), ('lab-phys11-u09-original-doppler-radial', 'portal/unit-09-lab-radial-doppler.html'), ('lab-phys11-u09-original-beat-window', 'portal/unit-09-lab-beats-and-analyzer.html#beats'), ('lab-phys11-u09-original-fixed-string', 'portal/unit-09-lab-string-and-timing.html'), ('lab-phys11-u09-original-air-resonance', 'portal/unit-09-lab-air-column.html'), ('lab-phys11-u09-original-ideal-analyzer', 'portal/unit-09-lab-beats-and-analyzer.html#analyzer'))
ALLOWED_ROUTES = {'portal/unit-09-lab-air-column.html', 'portal/unit-09-lab-beats-and-analyzer.html', 'portal/unit-09-lab-radial-doppler.html', 'portal/unit-09-lab-string-and-timing.html', 'portal/unit-09-lab-wave-receiver.html', 'portal/unit-09-numerical-laboratory.html'}
HEX40 = re.compile(r"[a-f0-9]{40}\Z")
OLD_SUFFIX = ';globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;globalThis.PSNLabUnits = '
# Canonical derivatives of the independently verified Unit 8 release inventory
# and its regular Git overlay base. Review anchors cannot replace these.
RETAINED_FILE_MAP = "d60f96548bcaee05685eb52579c40fdf17de95c63e153d1e9e3ce7215cf18df1"
RETAINED_OVERLAY_PATHS = "1f2bebff692232bf7b15275836096a2255f4e1311090c0ad307f3e397feec66e"
RETAINED_RAW_GIT_MAP = "f82fb40bbfe9ae91fa0e953a75e5aafab47b382758756dbb4f7999831445d03b"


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
    if (a["schema"] != "psn-unit9-review-anchors-v1" or a["retainedRelease"] != BASE
            or a["reviewSelectionSha256"] != REVIEW_SELECTION or
            a["retainedInventorySha256"] != "5603f14348702744a80517736eede09fa6344efc075e2e5de9a264da20b43965"
            or a["retainedArchiveSha256"] != "bc6bf6cda5e24cde5e4e5bb96993b1d38e2088129e791fd49d1d4616849b82a4"
            or len(a["retainedFiles"]) != 433 or RESTRICTED & a["retainedFiles"].keys()
            or sha(dump(a["retainedFiles"])) != RETAINED_FILE_MAP
            or sha(dump(sorted(a["retainedOverlayPaths"]))) != RETAINED_OVERLAY_PATHS
            or sha(dump(a["retainedRawGitBlobs"])) != RETAINED_RAW_GIT_MAP
            or len(a["retainedOverlayPaths"]) != 59 or len(set(a["retainedOverlayPaths"])) != 59
            or not set(a["retainedOverlayPaths"]) <= a["retainedFiles"].keys()
            or not (BRIDGE_TOUCHED - {LANDING}) <= set(a["retainedOverlayPaths"])
            or not (PRIOR_ROUTES | {PRIOR_LANDING}) <= set(a["retainedOverlayPaths"])
            or PRIOR_LANDING not in a["retainedRawGitBlobs"]
            or not set(a["retainedRawGitBlobs"]) <= set(a["retainedOverlayPaths"])
            or set(a["assetDigests"]) != ALLOWED_ROUTES
            or ALLOWED_ROUTES & a["retainedFiles"].keys()
            or not all(map(is_pin,[*a["retainedFiles"].values(),*a["assetDigests"].values()]))
            or len(a["cards"]) != 6):
        raise ValueError("Review anchors do not match retained 102 and approved Unit 9 selection")
    for _, (card, (activity_id, href)) in enumerate(zip(a["cards"], EXPECTED, strict=True)):
        exact(card,{"id","title","href","classification","review_id","assessment"})
        if (card["id"] != activity_id or card["href"] != href
                or card["classification"] != "core"
                or card["assessment"] is not False or not isinstance(card["title"],str) or not card["title"].strip()):
            raise ValueError("Unapproved route, classification or assessment")
    if register is not None:
        entries = [u for u in register["units"] if u["unit"] == 9]
        if len(entries) != 1 or entries[0].get("selectedIndependentOriginalIds") != [c["id"] for c in a["cards"]]:
            raise ValueError("Unit 9 source-position register scope differs")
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
    if (len(rows)!=102 or len(set(r["id"] for r in rows))!=102 or
            not suffix.startswith(OLD_SUFFIX) or not suffix.endswith("];")):
        raise ValueError("Wrong retained 102 or authoritative unit bridge")
    suffix=suffix[:-2]+',{"number":9,"label":"Unit 9","desk":"unit-09-numerical-laboratory.html"}];'
    new=[]
    for card in cards:
        item={"id":card["id"],"grade":"XI","subject":"Physics","unit":"Unit 9","kind":"exercise",
              "title":card["title"],"topic":"Waves","model":"unit9-route","version":1,
              "modes":["learn","explore"],"inputs":[],"review":"Approved · Exact selection",
              "publication":"Published · Ungraded Learn and Explore",
              "source":{"id":card["id"].removeprefix("lab-"),"type":"independent_original_practice",
                        "label":"Independent practice","status":"approved_exact_selection",
                        "teacherReviewRequired":False,"strictSummativeEligible":False,
                        "alignment":"supplementary" if card["classification"]=="supplementary" else "independent","slo":[]},
              "route":card["href"],"question":card["title"]}
        new.append(item)
    if len({r["id"] for r in rows+new}) != 108:
        raise ValueError("New selection collides with retained activity IDs")
    payload=(PREFIX+original[:-1]+","+dump(new).decode()[1:]+suffix).encode()
    if list_records(payload) != rows+new:
        raise ValueError("Would change the retained runtime payload")
    return payload, rows, new


def derive_overlay(*, a, retained, assets, landing, discovery_inputs, release_source, unit1_pin):
    """Pure private rehearsal derivation. Does not authenticate or authorize."""
    if not HEX40.fullmatch(release_source) or release_source == BASE or not is_pin(unit1_pin):
        raise ValueError("Missing exact successor revision and projection pin")
    if sha(landing)!=a["retainedFiles"][LANDING]:
        raise ValueError("The source Unit 9 desk differs from the verified live predecessor")
    if set(discovery_inputs) != DISCOVERY_INPUTS or any(sha(v)!=a["retainedFiles"][k]
                                                       for k,v in discovery_inputs.items()):
        raise ValueError("Discovery inputs do not match the signed predecessor")
    discovery=derive_discovery(discovery_inputs,verified_destinations=VERIFIED_LAB_DESTINATIONS,
        final_paths=set(a["retainedFiles"])|ALLOWED_ROUTES,desk_pages=LAB_DESKS,discovery_units=LAB_DESKS.keys(),historical_public_entry=True)
    payload,prior,new=render_records(retained[RUNTIME],a["cards"])
    route_map={card["id"]:[card["href"],"supplementary" if card["classification"]=="supplementary" else "independent"] for card in a["cards"]}
    cat=retained[CAT].decode()
    cat=replace_once(cat,"const LabCatalogue = (() => {",
        "const Unit9ActivityRoutes = Object.freeze("+dump(route_map).decode()+");\nconst LabCatalogue = (() => {")
    cat=replace_once(cat,"      const eight = item.unit",
        "      const nine = item.unit === 'Unit 9' && Object.hasOwn(Unit9ActivityRoutes,item.id) ? Unit9ActivityRoutes[item.id] : null;\n      const eight = item.unit")
    cat=replace_once(cat,'      const sourceOK = item.unit',
        """      const sourceOK = item.unit === 'Unit 9' || item.model === 'unit9-route' ? Boolean(nine && globalThis.PSNStudentRelease
        && !review && !globalThis.PSNPrivateActivities && originalPractice && item.grade === 'XI' && item.subject === 'Physics'
        && item.kind === 'exercise' && item.id === 'lab-' + sourceId && item.model === 'unit9-route' && item.version === 1
        && item.route === nine[0] && item.source.alignment === nine[1]
        && item.source.status === 'approved_exact_selection' && item.publication === 'Published · Ungraded Learn and Explore'
        && item.source.teacherReviewRequired === false && item.source.strictSummativeEligible === false
        && item.source.slo?.length === 0 && item.modes.join(',') === 'learn,explore' && item.inputs.length === 0)
        : item.unit""")
    cat=replace_once(cat,'          (!eight && !seven && !extension(item.model)','          (!nine && !eight && !seven && !extension(item.model)')
    cat=replace_once(cat,'      if (!eight && !seven) calculate(item, original, original);','      if (!nine && !eight && !seven) calculate(item, original, original);')
    ui=replace_once(retained[INTERFACE].decode(),'function selectActivity(item, focus = false) {\n  if (printState) return;',
        """function selectActivity(item, focus = false) {
  if (printState) return;
  if (item.model === 'unit9-route' && Object.hasOwn(Unit9ActivityRoutes,item.id)) {
    location.assign('../../' + Unit9ActivityRoutes[item.id][0]);
    return;
  }""")
    ui=replace_once(ui,"    const li = document.createElement('li');\n    if (item.model === 'unit8-route'",
        """    const li = document.createElement('li');
    if (item.model === 'unit9-route' && Object.hasOwn(Unit9ActivityRoutes,item.id)) {
      const link=document.createElement('a');
      link.href='../../'+Unit9ActivityRoutes[item.id][0];
      const kind=document.createElement('span');
      kind.className='activity-kind';
      kind.textContent=(item.source.alignment==='supplementary'?'Supplementary practice':'Independent practice')+' · Ungraded';
      const title=document.createElement('strong'); title.textContent=item.title;
      link.append(kind,' ',title); li.append(link); return li;
    }
    if (item.model === 'unit8-route'""")
    landing=replace_once(landing.decode(),'<main>',
        '<main>\n<p><a href="unit-09-numerical-laboratory.html">Unit 9 Numerical Laboratory · Ungraded Learn and Explore</a></p>').encode()
    generated={**retained,**assets,**discovery,RUNTIME:payload,CAT:cat.encode(),INTERFACE:ui.encode(),LANDING:landing}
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
        raise ValueError("An exact, current Unit 9 owner signature from the existing independent key is required")


def approved_overlay(*,repo,source_tree,site,source,packet,transport_pin,staged_unit1,unit1_pin,register,final_paths):
    if type(packet) is not bytes or not 0<len(packet)<=CUMULATIVE_EXPANSION_LIMIT or sha(packet)!=transport_pin:
        raise ValueError("Unit 9 outer transport pin differs")
    envelope=decode(packet)
    exact(envelope,{"schema","revision","retained","assets","proof"})
    if envelope["schema"]!=SCHEMA or envelope["revision"]!=source:
        raise ValueError("Unit 9 transport revision differs")
    a=load_anchors(repo,source,register)
    require_raw_retained(repo,source,a)
    retained=digest_map(envelope["retained"],{p:a["retainedFiles"][p] for p in a["retainedOverlayPaths"]})
    assets=digest_map(envelope["assets"],a["assetDigests"])
    if set(final_paths)|set(retained) != a["retainedFiles"].keys():
        raise ValueError("Successor would change the existing publication scope")
    for p,h in a["retainedFiles"].items():
        if p not in retained and sha((site/p).read_bytes())!=h:
            raise ValueError("Successor must preserve prior public bytes before exact Unit 9 changes: "+p)
    source_tree=source_tree.resolve()
    bridge=r"""const fs=require('node:fs'),[reader,input,revision,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),revision,pin)));"""
    verified=subprocess.run(["node","-e",bridge,str(source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"),
                             str(staged_unit1),source,unit1_pin],capture_output=True,check=True,timeout=10).stdout
    rows=list_records(retained[RUNTIME])
    if len(rows)!=102 or decode(verified)!=rows[:15]:
        raise ValueError("The authentic revised Unit 1 projection must equal its retained records")
    discovery={p:retained[p] if p in retained else (site/p).read_bytes() for p in DISCOVERY_INPUTS}
    generated,statement=derive_overlay(a=a,retained=retained,assets=assets,landing=(site/LANDING).read_bytes(),
                                       discovery_inputs=discovery,release_source=source,unit1_pin=unit1_pin)
    verify_owner(source_tree,statement,envelope["proof"])
    return generated, OLD_ADDITIONS|UNIT7_ROUTES|PRIOR_ROUTES|ALLOWED_ROUTES
