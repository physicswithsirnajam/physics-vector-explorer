"""Exact Run 19 retained-public Unit 1 Q195 explanation-only profile, review-only."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from a05a06_projector_successor_stage import (
    CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64,
)
from h04_discovery_successor_stage import CHANGES as H04_CHANGES, OMITTED
from r6_workspace_run18_stage import CHANGES as R6_CHANGES, verify_current_raw_selection as verify_r6_raw

SCHEMA = "psn-lab-unit1-q195-run19-retained-v1"
PARENT = "f411a3de78550dd3f01fb1c6e40a905655fad759"
PARENT_CONTENT = "526648040263b7382ec732bdf2acd909580ce2cb"
PARENT_MANIFEST = "4a0777da024326513a32791b298fd4a234902ce9cc179bf8c5edaa9392bcbc4a"
INVENTORY = "6e96c59e2ebcd7cd15ef50e16d4bcc5b71c0bdba858233341de12522b8acd130"
ARCHIVE = "b054a47438c834ac2ee73fce5df6c8f76e5fb3fb5b3dae25ea2f2bf9a9e91e5f"
PARENT_MAP = "1162f1693da801187e6b83a7bedbd7079355d44a19a807721bfbec50e97c7fc1"
CANDIDATE = "5c99d1f6a972b28bba991879cf962e5b5fb5f582d23b43b432a83405478febc4"
OUTPUT_MAP = "459e0fe809f1c5a1684da961f52c674d161d21ccf619435ea2127b3dae15f691"
RAW_CURRENT_MAP = "711103de5e12f52a0ed3e7258a674f818a992f06e96727c6b28bd12799bc5492"
RAW_PROJECTED_MAP = "bc76761e23ba377f2f494acf36ea661c4a15464ac610a60550f152f0095f8f06"
COPY = "question-bank/grade-11/unit-01.json"
OLD_BLOB = "a392edcbdaa518d5902893ae00e06dc27a6eb5d1"
NEW_BLOB = "ddf455a70f0b5040c6bfd9b6ae1cd13706036434"
OLD_COPY = "4999ee763a2864d8cac52a21009fe0a59cb0d4427cb1cd1dda6a9459a3ead1c9"
NEW_COPY = "907b2db5b1c96915563177d62e50a86d283075ecceb2dab014ab940303475750"
CHANGES = {COPY: NEW_COPY}

def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 403
         and sha(dump(included)) == RAW_CURRENT_MAP and included.get(COPY) == NEW_BLOB,
         "Wrong exact Q195 raw selection or approved bank blob")
    before = {**included, COPY: OLD_BLOB}
    _, omitted = verify_r6_raw(before)
    need(omitted == set(OMITTED) and len(omitted) == 7, "Wrong dormant source exclusions")
    projected = {path: blob for path, blob in included.items() if path not in omitted}
    need(len(projected) == 396 and sha(dump(projected)) == RAW_PROJECTED_MAP,
         "Wrong exact filtered Q195 raw scope")
    return projected, omitted

def verify_projected_raw_selection(included):
    need(not set(OMITTED) & included.keys(), "Dormant source escaped Q195 profile exclusion")
    selected, _ = verify_current_raw_selection({**included, **OMITTED})
    need(selected == included, "Wrong exact filtered Q195 source map")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 460 and sha(dump(old)) == PARENT_MAP
         and old.get(COPY) == OLD_COPY and old.get(RUNTIME) == RUNTIME_PIN
         and all(old.get(path) == pin for path, pin in {**H04_CHANGES, **R6_CHANGES}.items()),
         "Wrong exact Run19 parent public map")
    need(COPY not in H04_CHANGES and COPY not in R6_CHANGES, "Q195 scope overlaps earlier delivery")
    output = {**old, **CHANGES}
    need(len(output) == 460 and sha(dump(output)) == OUTPUT_MAP,
         "Wrong exact 460-file Q195 output map")
    return output

def derive(site, final_paths, old, retained):
    expected = expected_map(old)
    raw = set(final_paths)
    need(len(raw) == 398 and raw <= set(old) and COPY in raw,
         "Wrong exact selected source and feedback paths")
    # The approved bank must be ordinary committed Git-selected bytes, never a packet override.
    need(sha((site / COPY).read_bytes()) == NEW_COPY, "Wrong exact ordinary Q195 bank bytes")
    wanted = {p: pin for p, pin in old.items() if p != COPY and
              (p not in raw or sha((site / p).read_bytes()) != pin)}
    exact(retained, wanted)
    output = {}
    for path, pin in wanted.items():
        value = b64(retained[path], 1024 * 1024)
        need(sha(value) == pin, "Wrong exact retained Run19 bytes: " + path)
        output[path] = value
    need(RUNTIME in output and sha(output[RUNTIME]) == RUNTIME_PIN,
         "Missing exact retained Laboratory registry")
    need({p: sha(output[p]) if p in output else sha((site / p).read_bytes())
          for p in expected} == expected, "Output escaped exact Q195 retained map")
    return output, set(expected) - raw

def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run19 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run19 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST,
         "Wrong retained Run19 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run19 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run19 manifest does not bind inputs and inventory")
    return inv["files"], sha(manifest)

def owner_statement(source, unit1_pin, manifest_pin, old):
    output = expected_map(old)
    need(isinstance(source, str) and re.fullmatch(r"[0-9a-f]{40}", source)
         and source != PARENT and isinstance(unit1_pin, str)
         and re.fullmatch(r"[0-9a-f]{64}", unit1_pin) and manifest_pin == PARENT_MANIFEST,
         "Wrong exact fresh owner statement inputs")
    return dict(schema="psn-owner-exact-release-decision-v1", decision="approve_exact_release",
        repository="physicswithsirnajam/physics-vector-explorer", profile=SCHEMA, reviewSource=source,
        reviewedPredecessorSource=PARENT, releaseSource=source, parentReleaseSource=PARENT,
        parentInventorySha256=INVENTORY, parentTransportManifestSha256=manifest_pin,
        parentPrivateContentCommit=PARENT_CONTENT, unit1ProjectionSha256=unit1_pin,
        intent="unit1_q195_existing_provisional_explanation_only_exact_representation",
        approvedChangedAssets=CHANGES, assetSha256=output, expectedPublicArchiveSha256=CANDIDATE)

def approved_overlay(*, repo, source_tree, site, source, packet, transport_pin,
                     staged_unit1, unit1_pin, register, final_paths, included):
    from compose import BANK, FEEDBACK, CUMULATIVE_EXPANSION_LIMIT, decode
    from unit6_stage import list_records
    from signin_shell_gate import verify_html
    need(type(packet) is bytes and 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT
         and sha(packet) == transport_pin, "Wrong signed expansion transport")
    data = decode(packet)
    exact(data, {"schema", "revision", "predecessor", "retained", "proof"})
    need(data["schema"] == SCHEMA and data["revision"] == source and source != PARENT,
         "Wrong exact Q195 successor revision")
    verify_projected_raw_selection(included)
    need(set(final_paths) == set(included) | {BANK + name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old, mp = authenticate_parent(repo, source, data["predecessor"])
    output, additions = derive(site, final_paths, old, data["retained"])
    records = list_records(output[RUNTIME])
    need(sha(output[RUNTIME]) == RUNTIME_PIN and len(records) == len({r["id"] for r in records}) == 112,
         "Wrong retained Laboratory registry")
    shell = output.get("portal/index.html") or (site / "portal/index.html").read_bytes()
    need(sha(shell) == old["portal/index.html"], "Sign-in shell changed"); verify_html(shell)
    script = """const fs=require('node:fs'),[reader,input,rev,pin]=process.argv.slice(1);process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),rev,pin)));"""
    projection = subprocess.check_output(["node", "-e", script,
        str(source_tree / "local-dev/math-foundation/interface/release-overlay.cjs"),
        str(staged_unit1), source, unit1_pin], timeout=10)
    need(len(decode(projection)) == 15 and decode(projection) == records[:15],
         "Changed authorized Unit1 projection")
    statement = owner_statement(source, unit1_pin, mp, old)
    code = """const fs=require('node:fs'),a=require(process.argv[1]),x=JSON.parse(fs.readFileSync(0,'utf8'));require('node:assert/strict').deepEqual(x.proof?.statement,x.expected);a.requireProductionOwnerProof(x.proof,x.expected.releaseSource);"""
    verifier = source_tree / "local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    result = subprocess.run(["node", "-e", code, str(verifier)],
        input=dump({"expected":statement,"proof":data["proof"]}), capture_output=True, timeout=20)
    need(result.returncode == 0, "Fresh independent exact owner approval required for Q195 successor")
    return output, additions
