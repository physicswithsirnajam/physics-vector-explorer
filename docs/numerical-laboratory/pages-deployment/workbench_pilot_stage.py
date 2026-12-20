"""Opt-in protected UI-only successor. No sign, settings write or publication."""
import importlib.util
import subprocess
from pathlib import Path

from compose import CUMULATIVE_EXPANSION_LIMIT, decode
from compose_unit6_inner import exact, is_pin
from unit10_stage import HEX40, dump, sha, digest_map, require_raw_retained, list_records
from unit10_stage import OLD_ADDITIONS, UNIT7_ROUTES, UNIT8_ROUTES, PRIOR_ROUTES, ALLOWED_ROUTES as UNIT10_ROUTES
from combined_catalogue_pilot import SCOPE as COMBINED, REVIEWED_HEAD, CATALOGUE_MERGE, PINS, EXISTING, NEW, HISTORICAL, reconcile
from workbench_pilot_anchors import BASE, PARENT_INVENTORY, PARENT_FILE_MAP, PREDECESSOR_OVERLAYS, PREDECESSOR_GIT

SCHEMA = "psn-lab-workbench-pilot-retained-v1"
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
EXACT_ACTIVITIES = (
    "lab-phys11-u07-stress-energy", "lab-phys11-u07-two-wires",
    "lab-phys11-u09-original-beat-window", "lab-phys11-u09-original-ideal-analyzer")
PRIOR_ADDITIONS = OLD_ADDITIONS | UNIT7_ROUTES | UNIT8_ROUTES | PRIOR_ROUTES | UNIT10_ROUTES
COMPILER = "local-dev/math-foundation/workbench-pilot/prepare.py"

def compiler(source_tree):
    spec = importlib.util.spec_from_file_location("reviewed_workbench_compiler", source_tree / COMPILER)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

def derive(source_tree, source, unit1_pin, baseline, scope="workbench-only", *, current=None, historical=None):
    if not HEX40.fullmatch(source) or source == BASE or not is_pin(unit1_pin):
        raise ValueError("Expected exact successor source and Unit 1 projection pins")
    if sha(dump({p:sha(b) for p,b in baseline.items()})) != PARENT_FILE_MAP:
        raise ValueError("Protected pilot must start with the exact signed 452-file predecessor")
    logic = compiler(source_tree)
    edited, additions = logic.compose(baseline, "r1-and-workbench" if scope == COMBINED else scope)
    if not set(logic.ROOTS) <= set(edited) - additions or len(additions) != 6:
        raise ValueError("Protected pilot exceeds reviewed edit scope")
    if scope == COMBINED:
        edited.update(reconcile({**baseline, **edited}, current, historical))
    elif current is not None or historical is not None:
        raise ValueError("Catalogue inputs not allowed for legacy workbench scopes")
    public = {**baseline, **edited}
    if len(public) != (459 if scope == COMBINED else 458):
        raise ValueError("Unexpected candidate file count")
    records = list_records(baseline[RUNTIME])
    if public[RUNTIME] != baseline[RUNTIME] or len(records) != 112 or len({r["id"] for r in records}) != 112:
        raise ValueError("Protected pilot changes exact retained student activities")
    by_id = {r["id"]: r for r in records}
    statement = dict(schema="psn-owner-exact-release-decision-v1", decision="approve_exact_release",
        repository="physicswithsirnajam/physics-vector-explorer", profile=SCHEMA, reviewScope=scope, releaseSource=source,
        parentReleaseSource=BASE, parentInventorySha256=PARENT_INVENTORY, unit1ProjectionSha256=unit1_pin,
        intent="public_ungraded_learn_and_explore_only",
        educatorApproval="approve_exact_selected_ungraded_learn_and_explore",
        originalRightsClearance="clear_publication_for_exact_selected_independent_originals_only",
        textbookDerivedMaterial="excluded_and_held",
        orderedRuntime=[[r["id"],sha(dump(r))] for r in records],
        additions=[], reworkedActivities=[dict(id=i,route=by_id[i]["route"]) for i in EXACT_ACTIVITIES],
        assetSha256={p:sha(b) for p,b in sorted(public.items())})
    if scope == COMBINED:
        statement["catalogueReviewedHead"] = REVIEWED_HEAD
        statement["catalogueMergeRevision"] = CATALOGUE_MERGE
    return edited, additions, statement

def approved_overlay(*, repo, source_tree, site, source, packet, transport_pin, staged_unit1,
                     unit1_pin, register, final_paths):
    if type(packet) is not bytes or not 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT or sha(packet) != transport_pin:
        raise ValueError("Workbenches require the existing pinned signed transport")
    envelope = decode(packet)
    combined = envelope.get("reviewScope") == COMBINED
    fields = {"schema","revision","baseFiles","retained","proof","reviewScope"}
    exact(envelope, fields | {"catalogueHistorical","catalogueMergeRevision"} if combined else fields)
    if envelope["schema"] != SCHEMA or envelope["revision"] != source:
        raise ValueError("Wrong exact protected pilot profile or revision")
    file_map = envelope["baseFiles"]
    if not isinstance(file_map,dict) or len(file_map)!=452 or sha(dump(file_map))!=PARENT_FILE_MAP:
        raise ValueError("Wrong exact signed predecessor digest map")
    scope = envelope["reviewScope"]
    current = historical = None
    preserved_blobs = PREDECESSOR_GIT
    if combined:
        if envelope["catalogueMergeRevision"] != CATALOGUE_MERGE:
            raise ValueError("Wrong provider-verified catalogue merge pin")
        current = {p:(site/p).read_bytes() for p in PINS}
        historical = digest_map(envelope["catalogueHistorical"], {p:PINS[p]["rawHistorical"] for p in HISTORICAL})
        preserved_blobs = {p:h for p,h in PREDECESSOR_GIT.items() if p not in EXISTING}
    require_raw_retained(repo, source, {"retainedRawGitBlobs": preserved_blobs})
    old_overlays = set(PREDECESSOR_OVERLAYS) | (EXISTING if combined else set())
    retained = digest_map(envelope["retained"], {p:file_map[p] for p in old_overlays})
    if set(final_paths) | set(retained) != file_map.keys() | (NEW if combined else set()):
        raise ValueError("Pilot would change scope outside the approved routes")
    baseline = {p:retained[p] if p in retained else (site/p).read_bytes() for p in file_map}
    source_tree = source_tree.resolve()
    bridge = r"""const fs=require('node:fs'),[reader,input,revision,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),revision,pin)));"""
    out = subprocess.run(["node","-e",bridge,str(source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"),
                          str(staged_unit1),source,unit1_pin],capture_output=True,check=True,timeout=10).stdout
    if decode(out) != list_records(baseline[RUNTIME])[:15]:
        raise ValueError("Pilot would change the authorized Unit 1 projection")
    edited, additions, statement = derive(source_tree,source,unit1_pin,baseline,scope,current=current,historical=historical)
    check = r"""const fs=require('node:fs'),a=require(process.argv[1]),o=JSON.parse(fs.readFileSync(0,'utf8'));
require('node:assert/strict').deepEqual(o.proof?.statement,o.expected);
a.requireProductionOwnerProof(o.proof,o.expected.releaseSource);"""
    verifier = source_tree/"local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    result = subprocess.run(["node","-e",check,str(verifier)],input=dump({"expected":statement,"proof":envelope["proof"]}),
                            capture_output=True,check=False,timeout=20)
    if result.returncode:
        raise ValueError("The exact workbench pilot requires the existing independent owner signature")
    return {**retained,**edited}, PRIOR_ADDITIONS | additions
