"""Exact Run26 protected342 static-shell candidate. No academic payload, grants or provider activation."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64
from protected209_run25_stage import verify_current_raw_selection as verify_run26_raw
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES
SCHEMA = 'psn-lab-protected342-run26-retained-v1'
PARENT = '727dbcf766661369912c784273d3172f14bf0e58'
PARENT_CONTENT = '63551995fbe21d87436b871626d2258744b038b9'
PARENT_MANIFEST = '50dde2281541bdfa76496ba4ad6b8d88f9b14dcb9462b098e831bd7adf3dc2b9'
PARENT_SIGNATURE = 'f7325f0260b1f072046e919430b927df8630b726488ff31e3bd97c2a197e3b7c'
INVENTORY = 'bfd1ad286c4b02ba646b843d38b493577a1fb23177d7736baff6eb14aa5e8445'
ARCHIVE = '24d34938aa0ed69e05dc9544d3e6425201d87f7196bec2fa20fc0c06b89a4f7d'
PARENT_MAP = '9c411d6fddd71a9f13726ab632e8851d08e6619226650ff9a7903601f060e5bf'
CANDIDATE = 'e53f0d799d2b345bcd3cbac9bf91a9ba6ee8abd0e8f929d9b7538469713c50e8'
OUTPUT_MAP = 'c33953a6a610f96a2e26219a1614fa991b4b7f6f8ac2fef0538ca7b5e5a0da8d'
RAW_CURRENT_MAP = '463b78a7a0667b190314885b2d99c8cef6551431c05435fc4af62f143c7f6d44'
SOURCE_BLOBS = {'shared/protected-cohort-descriptors.mjs': ('8b5cd0620d89f096c3194388d42659bb89d02eef', 'de3609b99b1a5812692d92033e24665e3bb7e6b4'), 'shared/protected-cohorts-ui.mjs': ('9fd1de78b020adf01f36e8c0e9d18bd73be1a80e', 'e5ee1cb18a6ea1bfeb4d33825201eddd8947812f'), 'shared/protected-practice-v2.mjs': ('631b4e34c4f2780bb4f7e33b424e85b462f1e197', 'f40772c1dd4900210e7c0f5ac4490baf1c3853db'), 'shared/protected-unit11-config.mjs': ('9f8ee2dc11292063658667d7dd7dc422db05abfe', '3e21cee066bc58d44978fb24bcf1f79ceb252473'), 'shared/protected-unit11-provider.mjs': ('462836aae54a1dc03465f4dd8c62387064391466', '7a10eb44a619a7d9054a2b77a04502c2ea673643')}
SOURCE_BYTES = {'shared/protected-cohort-descriptors.mjs': '8961d8458f187b4aff28cdd598aa9994bee63daec151bfc16eee3c2396a41950', 'shared/protected-cohorts-ui.mjs': '94725d7b4379917703b2a006094a9c2256ed57f4c1837bbcb044cff2b7dfd6eb', 'shared/protected-practice-v2.mjs': '08d2022e8a60e48053b6c5b8e7bb091e452193beaaa5658647e7346fe7b844fb', 'shared/protected-unit11-config.mjs': 'be961ab136d2a51733cd8c882df4d6f44b37755c0456fb490c19dda138f73b98', 'shared/protected-unit11-provider.mjs': '409eb0135ccc585ea196bb82010c0afc3c12ea0fd9bd64c2ad8560386800d9be'}
PARENT_SCOPE = {'shared/protected-cohort-descriptors.mjs': '38db4023a1bceb2521a1053768790975db888bb6496f0fcaa39032c0ed2ba741', 'shared/protected-cohorts-ui.mjs': 'f9ecd0b4a71f90a945a1bb4168552fdcef0894b08a786dd261cbb61f4279c0d0', 'shared/protected-practice-v2.mjs': '4c1bbd287aad34e70b4e528df94d08d816019c9372b9bcde8c7b0eea8b500695', 'shared/protected-unit11-config.mjs': '36dda8114ed6fc56b674efcb4114fea61c9b01b9f6b9a93419f8798cad062cb3', 'shared/protected-unit11-provider.mjs': '7640218cc52bd8d306472ff7cd0edf4c71ca82d3acd97149ca03c6d49f03b21a'}
CHANGES = {'shared/protected-cohort-descriptors.mjs': '8961d8458f187b4aff28cdd598aa9994bee63daec151bfc16eee3c2396a41950', 'shared/protected-cohorts-ui.mjs': '94725d7b4379917703b2a006094a9c2256ed57f4c1837bbcb044cff2b7dfd6eb', 'shared/protected-practice-v2.mjs': '08d2022e8a60e48053b6c5b8e7bb091e452193beaaa5658647e7346fe7b844fb', 'shared/protected-unit11-config.mjs': 'be961ab136d2a51733cd8c882df4d6f44b37755c0456fb490c19dda138f73b98', 'shared/protected-unit11-provider.mjs': '409eb0135ccc585ea196bb82010c0afc3c12ea0fd9bd64c2ad8560386800d9be'}
def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 408 and sha(dump(included)) == RAW_CURRENT_MAP, "Wrong exact protected342 raw selection")
    before = dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong protected342 source blob: " + path)
        if old is None:
            del before[path]
        else:
            before[path] = old
    selected, omitted = verify_run26_raw(before)
    need(selected == before and not omitted, "Wrong exact Run26 predecessor selection")
    return dict(included), set()

def verify_projected_raw_selection(included):
    selected, omitted = verify_current_raw_selection(included)
    need(selected == included and not omitted, "Wrong exact protected342 source scope")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 472 and sha(dump(old)) == PARENT_MAP and old.get(RUNTIME) == RUNTIME_PIN, "Wrong exact Run26 predecessor map")
    need(all(old.get(path) == pin for path,pin in PARENT_SCOPE.items()), "Wrong parent protected342 scope")
    out = {**old, **CHANGES}
    need(len(out) == 472 and sha(dump(out)) == OUTPUT_MAP and sum(old[k] == out[k] for k in old) == 467, "Wrong protected342 output scope")
    return out

def derive(site, final_paths, old, retained):
    expected = expected_map(old)
    raw = set(final_paths)
    need(len(raw) == 410 and raw <= set(expected) and set(CHANGES) <= raw, "Wrong exact raw paths")
    for path,pin in SOURCE_BYTES.items():
        need(sha((site/path).read_bytes()) == pin, "Wrong reviewed raw source bytes: " + path)
    for path,pin in Q195_CHANGES.items():
        need(sha((site/path).read_bytes()) == pin, "Changed Q195 bank")
    wanted = {p:pin for p,pin in old.items() if p not in CHANGES and (p not in raw or sha((site/p).read_bytes()) != pin)}
    need(RUNTIME in wanted and not (set(Q195_CHANGES)&wanted.keys()), "Wrong authenticated retained scope")
    exact(retained,wanted)
    output = {}
    for path,pin in wanted.items():
        value = b64(retained[path],1024*1024)
        need(sha(value) == pin, "Wrong authenticated retained Run26 bytes: " + path)
        output[path] = value
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected} == expected, "Output escaped exact protected342 map")
    return output,set(expected)-raw

def require_authenticated_parent_binding():
    need(all(isinstance(pin,str) and re.fullmatch(r"[a-f0-9]{64}",pin) for pin in
             (PARENT_MANIFEST,PARENT_SIGNATURE,INVENTORY)) and isinstance(PARENT_CONTENT,str)
         and re.fullmatch(r"[a-f0-9]{40}",PARENT_CONTENT), "Run26 actual signed predecessor binding required")
def authenticate_parent(repo, source, parent):
    require_authenticated_parent_binding()
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run26 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run26 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST and sha(signature) == PARENT_SIGNATURE,
         "Wrong retained Run26 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run26 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run26 manifest does not bind inputs and inventory")
    return inv["files"], sha(manifest)

def owner_statement(source, unit1_pin, manifest_pin, old):
    require_authenticated_parent_binding()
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
        intent="protected342_conditional_source_and_static_shell_only",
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
         "Wrong exact protected342 successor revision")
    verify_projected_raw_selection(included)
    need(set(final_paths) == set(included) | {BANK + name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old, mp = authenticate_parent(repo, source, data["predecessor"])
    output, additions = derive(site, final_paths, old, data["retained"])
    records = list_records(output[RUNTIME])
    need(sha(output[RUNTIME]) == RUNTIME_PIN and len(records) == len({r["id"] for r in records}) == 112,
         "Wrong retained Laboratory registry")
    shell = output.get("portal/index.html") or (site / "portal/index.html").read_bytes()
    need(sha(shell) == old["portal/index.html"], "Wrong exact protected dashboard shell"); verify_html(shell)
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for protected342 successor")
    return output, additions
