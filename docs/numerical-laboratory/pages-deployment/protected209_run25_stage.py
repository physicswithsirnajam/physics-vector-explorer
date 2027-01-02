"""Exact Run25 protected209 static-shell candidate. No academic payload, grants or provider activation."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64
from protected155_run24_stage import verify_current_raw_selection as verify_run25_raw
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES
SCHEMA = 'psn-lab-protected209-run25-retained-v1'
PARENT = 'bae06df67e210d091d145ab1f174ccf8d563912a'
PARENT_CONTENT = '4d13d8d9aeee211f9f5a51cc80acdccecf164804'
PARENT_MANIFEST = '79d9523d1f27921fa744552d71f350b117b8ee67032bee4bf6804a361ca0c3e9'
PARENT_SIGNATURE = '2dc0d8e42a6d66a1196492b9341a26dcf95dab13948eee26e9f26d30582c79ff'
INVENTORY = '55645b6c55036ae6e90df83f275b1bbce644bb619534e457e0d52df118e47dca'
ARCHIVE = 'e8032190d8d1ce92203a8b5011992f9834b4358fa1c1c016836f5772f52c10bb'
PARENT_MAP = 'c41080837081593a94e3ec7c69992307a481aeaae1832ac391008236cfba013c'
CANDIDATE = '24d34938aa0ed69e05dc9544d3e6425201d87f7196bec2fa20fc0c06b89a4f7d'
OUTPUT_MAP = '9c411d6fddd71a9f13726ab632e8851d08e6619226650ff9a7903601f060e5bf'
RAW_CURRENT_MAP = 'a3de3631ed049aa1276c575e3af8ad87fbc77a9b5bd4f1a11ddad250916e2456'
SOURCE_BLOBS = {'shared/protected-cohort-descriptors.mjs': ('90d0c5161f421e5cfa92009ffcb23d134dc3d850', '8b5cd0620d89f096c3194388d42659bb89d02eef'), 'shared/protected-practice-v2.mjs': ('f18d56e6d10dbf9913927501f8c825160ecc83d8', '631b4e34c4f2780bb4f7e33b424e85b462f1e197'), 'shared/protected-unit11-config.mjs': ('b05ee8179437a2abf4c27750fc1fdf457f406d42', '9f8ee2dc11292063658667d7dd7dc422db05abfe'), 'shared/protected-unit11-provider.mjs': ('ccbec4ac43b6757ce028a820d242b78e40a9c28a', '462836aae54a1dc03465f4dd8c62387064391466')}
SOURCE_BYTES = {'shared/protected-cohort-descriptors.mjs': '38db4023a1bceb2521a1053768790975db888bb6496f0fcaa39032c0ed2ba741', 'shared/protected-practice-v2.mjs': '4c1bbd287aad34e70b4e528df94d08d816019c9372b9bcde8c7b0eea8b500695', 'shared/protected-unit11-config.mjs': '36dda8114ed6fc56b674efcb4114fea61c9b01b9f6b9a93419f8798cad062cb3', 'shared/protected-unit11-provider.mjs': '7640218cc52bd8d306472ff7cd0edf4c71ca82d3acd97149ca03c6d49f03b21a'}
PARENT_SCOPE = {'shared/protected-cohort-descriptors.mjs': 'fd7a31be5c0a54247b561650504865bd1cfd477b7e20696de0e00f546a7bfb38', 'shared/protected-practice-v2.mjs': 'f67c2bbefd2725b3ce94a3a19087d89ec36e0747b20b1743243338ea76fd6c9e', 'shared/protected-unit11-config.mjs': '1a3817c3b0d99d0e49eeeaf8e91a2ecd80e0bb7a855e58e9469e3a37870001f7', 'shared/protected-unit11-provider.mjs': '81b9cbce5b7e239962511547cb73928d9d9bb7166bfeae99244804f6672eac7a'}
CHANGES = {'shared/protected-cohort-descriptors.mjs': '38db4023a1bceb2521a1053768790975db888bb6496f0fcaa39032c0ed2ba741', 'shared/protected-practice-v2.mjs': '4c1bbd287aad34e70b4e528df94d08d816019c9372b9bcde8c7b0eea8b500695', 'shared/protected-unit11-config.mjs': '36dda8114ed6fc56b674efcb4114fea61c9b01b9f6b9a93419f8798cad062cb3', 'shared/protected-unit11-provider.mjs': '7640218cc52bd8d306472ff7cd0edf4c71ca82d3acd97149ca03c6d49f03b21a'}
def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 408 and sha(dump(included)) == RAW_CURRENT_MAP, "Wrong exact protected209 raw selection")
    before = dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong protected209 source blob: " + path)
        if old is None:
            del before[path]
        else:
            before[path] = old
    selected, omitted = verify_run25_raw(before)
    need(selected == before and not omitted, "Wrong exact Run25 predecessor selection")
    return dict(included), set()

def verify_projected_raw_selection(included):
    selected, omitted = verify_current_raw_selection(included)
    need(selected == included and not omitted, "Wrong exact protected209 source scope")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 472 and sha(dump(old)) == PARENT_MAP and old.get(RUNTIME) == RUNTIME_PIN, "Wrong exact Run25 predecessor map")
    need(all(old.get(path) == pin for path,pin in PARENT_SCOPE.items()), "Wrong parent protected209 scope")
    out = {**old, **CHANGES}
    need(len(out) == 472 and sha(dump(out)) == OUTPUT_MAP and sum(old[k] == out[k] for k in old) == 468, "Wrong protected209 output scope")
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
        need(sha(value) == pin, "Wrong authenticated retained Run25 bytes: " + path)
        output[path] = value
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected} == expected, "Output escaped exact protected209 map")
    return output,set(expected)-raw

def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run25 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run25 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST and sha(signature) == PARENT_SIGNATURE,
         "Wrong retained Run25 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run25 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run25 manifest does not bind inputs and inventory")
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
        intent="protected209_conditional_source_and_static_shell_only",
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
         "Wrong exact protected209 successor revision")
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for protected209 successor")
    return output, additions
