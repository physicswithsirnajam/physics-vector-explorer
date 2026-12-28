"""Exact Run 15 retained-public Unit 8 editorial successor. (Private proposed source.)

This profile does not publish, sign or confer rights. It is entered only by
the existing cumulative stager; all prior proof and fresh owner gates remain.
"""
import hashlib
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from compose import CUMULATIVE_EXPANSION_LIMIT, decode
from compose_unit6_inner import exact
from content_repository import validate_policy, verified_manifest
from signin_shell_gate import verify_html
from signin_successor_stage import b64, dump, need, read_at, sha
from unit6_stage import list_records

SCHEMA = "psn-lab-unit8-editorial-retained-v1"
PARENT = "cdce37300f519f2ab4ff60ca910669afaa9fc907"
PARENT_CONTENT = "165a3b0e0cc6942f23d0674505e30f862368227a"
PARENT_MANIFEST = "aa53a30b1af4db006395c5c005f27a189ce7b18ffb505be6e453dfaaad379482"
INVENTORY = "ca869bc7b6c5c1e159f58fbf695176e15c18e8ac03aa7635eb5debc7568d4f10"
ARCHIVE = "cac926e0a7ca072ec8c5d3325160c85781be4739b0f950d1a406e5af7ff97f88"
PARENT_MAP = "ae6b38a9f364f39547dfa0af8e893f36c0f4495fc0d12a118e2dbc1287c503d2"
CANDIDATE = "9c1c229ae267b65135412c035f790c9b7818c0520fd8631af63a6608eb728daa"
RAW_MAP = "5ec40aadb87de676e37c0f93c22f260ba3bc561fa1b710b8c00bc0904737ff0f"
OUTPUT_MAP = "39d5265844861aa0bbe998b6ebde812e8577cb5a176520c9a9d3471a479d1429"
CONTENT_REPO = "physicswithsirnajam/physics-approved-content"
CONTENT_REPO_ID = 1487726828
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
LOADER = "shared/practice-bank-unit8-additions.js"
ADDED = "question-bank/grade-11/unit-08-topic84-editorial-r1-10-existing-ungraded.json"
OLD_LOADER = "615124737a9c099df1a41384974ffec71a90dcfa8a138e1e904644c75efc3c6c"
CHANGES = {'shared/practice-bank-unit8-additions.js': '9b731930270df15ad3e27d16174625814d20dbe065e127a12273676388fee3d7', 'question-bank/grade-11/unit-08-topic84-editorial-r1-10-existing-ungraded.json': '2a56a191c58a28e2d10779eba51351376c716a970cce79212f2b915bd80cac3b'}
def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run 15 inventory")
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE
         and len(inv["files"]) == 459 and sha(dump(inv["files"])) == PARENT_MAP, "Wrong exact Run 15 scope")
    need(inv["files"].get(LOADER) == OLD_LOADER and ADDED not in inv["files"],
         "Wrong Run 15 selected return bytes")
    manifest = b64(parent["manifest"], 4096)
    sig = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT
         and sha(manifest) == PARENT_MANIFEST, "Wrong retained Run 15 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"
        policy_path = work / "policy.json"
        pub.write_bytes(key)
        policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json": manifest, "release.sig": sig}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json": inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json": inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json": inv["content_pins"]["laboratory_expansion_sha256"],
    }, "Run 15 transport does not bind the expected inputs and inventory")
    return inv["files"], sha(manifest)




def derive(site, final_paths, old, retained):
    need(sha(dump(old)) == PARENT_MAP and len(old) == 459
         and old.get(LOADER) == OLD_LOADER and ADDED not in old,
         "Wrong authenticated predecessor map")
    expected = {**old, **CHANGES}
    need(sha(dump(expected)) == OUTPUT_MAP and len(expected) == 460
         and set(final_paths) <= set(expected)
         and set(CHANGES) <= set(final_paths),
         "Wrong exact editorial publication scope")
    # Both edited files must be ordinary Git selected bytes, not packet overrides.
    for p, pin in CHANGES.items():
        need(sha((site / p).read_bytes()) == pin, "Wrong exact editorial source bytes: " + p)
    wanted = {p: pin for p, pin in old.items() if p != LOADER and
              (p not in final_paths or sha((site / p).read_bytes()) != pin)}
    exact(retained, wanted)
    output = {}
    for p, pin in wanted.items():
        raw = b64(retained[p], 1024 * 1024)
        need(sha(raw) == pin, "Wrong exact retained predecessor bytes: " + p)
        output[p] = raw
    need(RUNTIME in output and sha(output[RUNTIME]) == old[RUNTIME], "Missing exact generated activity catalogue")
    shell = output.get("portal/index.html")
    if shell is None:
        shell = (site / "portal/index.html").read_bytes()
    need(sha(shell) == old["portal/index.html"], "Sign-in shell changed")
    verify_html(shell)
    return output, set(old) - set(final_paths)

def owner_statement(source, unit1_pin, manifest_pin, old):
    need(isinstance(source, str) and re.fullmatch(r"[0-9a-f]{40}", source)
         and isinstance(unit1_pin, str) and re.fullmatch(r"[0-9a-f]{64}", unit1_pin)
         and source != PARENT and manifest_pin == PARENT_MANIFEST, "Wrong exact owner statement inputs")
    return dict(schema="psn-owner-exact-release-decision-v1", decision="approve_exact_release",
                repository="physicswithsirnajam/physics-vector-explorer",
                profile=SCHEMA, reviewSource=source, reviewedPredecessorSource=PARENT, releaseSource=source,
                parentReleaseSource=PARENT, parentInventorySha256=INVENTORY,
                parentTransportManifestSha256=manifest_pin, parentPrivateContentCommit=PARENT_CONTENT,
                unit1ProjectionSha256=unit1_pin,
                intent="unit8_e01_e10_existing_ungraded_editorial_only_exact_representation_and_source_rights",
                approvedChangedAssets=CHANGES, assetSha256={**old, **CHANGES},
                expectedPublicArchiveSha256=CANDIDATE)


def approved_overlay(*, repo, source_tree, site, source, packet, transport_pin, staged_unit1,
                     unit1_pin, register, final_paths, included):
    need(type(packet) is bytes and 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT
         and sha(packet) == transport_pin, "Wrong exact signed transport expansion")
    data = decode(packet)
    exact(data, {"schema", "revision", "predecessor", "retained", "proof"})
    need(data["schema"] == SCHEMA and data["revision"] == source
         and source != PARENT and sha(dump(included)) == RAW_MAP, "Wrong exact editorial successor revision or public Git map")
    old, manifest_pin = authenticate_parent(repo, source, data["predecessor"])
    output, add = derive(site, final_paths, old, data["retained"])
    runtime = output.get(RUNTIME) or (site / RUNTIME).read_bytes()
    records = list_records(runtime)
    need(sha(runtime) == old[RUNTIME]
         and len(records) == len({r["id"] for r in records}) == 112,
         "Wrong retained activity set")
    script = """const fs=require('node:fs'),[reader,input,rev,pin]=process.argv.slice(1);
process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),rev,pin)));"""
    raw = subprocess.check_output(["node", "-e", script,
          str(source_tree / "local-dev/math-foundation/interface/release-overlay.cjs"),
          str(staged_unit1), source, unit1_pin], timeout=10)
    need(len(decode(raw)) == 15 and decode(raw) == records[:15], "Changed authorized Unit 1 projection")
    statement = owner_statement(source, unit1_pin, manifest_pin, old)
    code = """const fs=require('node:fs'),a=require(process.argv[1]),x=JSON.parse(fs.readFileSync(0,'utf8'));
require('node:assert/strict').deepEqual(x.proof?.statement,x.expected);
a.requireProductionOwnerProof(x.proof,x.expected.releaseSource);"""
    verifier = source_tree / "local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    result = subprocess.run(["node", "-e", code, str(verifier)],
                            input=dump({"expected": statement, "proof": data["proof"]}),
                            capture_output=True, timeout=20)
    need(result.returncode == 0, "Fresh exact owner approval required for these successor bytes")
    return output, add
