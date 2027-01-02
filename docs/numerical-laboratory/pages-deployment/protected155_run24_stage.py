"""Exact Run24 protected155 static-shell candidate. No academic payload, grants or provider activation."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64
from protected121_run23_stage import verify_current_raw_selection as verify_run24_raw
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES
SCHEMA = 'psn-lab-protected155-run24-retained-v1'
PARENT = 'd4f72a30b7003813f6bce2a18de356bb918f51bb'
PARENT_CONTENT = '32cce4688d2b06cb6315641e0467c5f205df462c'
PARENT_MANIFEST = '23c607668176f708d5e003eef1ee13a5e896d53e4aae7c529576e3471bf2addb'
PARENT_SIGNATURE = '28324939d8b42df4655c8db6d0ccbd775f5d7d46a263b7935c4adee8d3ddb2fb'
INVENTORY = 'd3008f853190ba8853a51abdabbb28f5d3577c2c510d2e4003a22cae4f4f4161'
ARCHIVE = 'f6ed0e0d58c157800273abff98ec4e29b4eee5932bed2a0c03242aa9da531f2e'
PARENT_MAP = '52c5db3cad7cdf394fe532938663077de6a20f0c680d7d2bd59c00c94a7f9917'
CANDIDATE = 'e8032190d8d1ce92203a8b5011992f9834b4358fa1c1c016836f5772f52c10bb'
OUTPUT_MAP = 'c41080837081593a94e3ec7c69992307a481aeaae1832ac391008236cfba013c'
RAW_CURRENT_MAP = '2e683005df1a6a21ae9e508a87834db712fd69f3250859edd0c326d1944191b8'
SOURCE_BLOBS = {'shared/protected-cohort-descriptors.mjs': ('dd9eb4a87a489ad4c1ac269287e6bad41888e6a4', '90d0c5161f421e5cfa92009ffcb23d134dc3d850'), 'shared/protected-cohorts-ui.mjs': ('95cb51e9c9daaa32fc505e729a38bc2b8262d36c', '9fd1de78b020adf01f36e8c0e9d18bd73be1a80e'), 'shared/protected-practice-v2.mjs': ('07c25d736888f635af55917e2e27e8ab6c5c5bcc', 'f18d56e6d10dbf9913927501f8c825160ecc83d8'), 'shared/protected-unit11-config.mjs': ('a7100deb72a896ef0672dbde79c208bb53ec9922', 'b05ee8179437a2abf4c27750fc1fdf457f406d42'), 'shared/protected-unit11-provider.mjs': ('8cd12783e0277ac6f7f1295e738447b6d205a450', 'ccbec4ac43b6757ce028a820d242b78e40a9c28a')}
SOURCE_BYTES = {'shared/protected-cohort-descriptors.mjs': 'fd7a31be5c0a54247b561650504865bd1cfd477b7e20696de0e00f546a7bfb38', 'shared/protected-cohorts-ui.mjs': 'f9ecd0b4a71f90a945a1bb4168552fdcef0894b08a786dd261cbb61f4279c0d0', 'shared/protected-practice-v2.mjs': 'f67c2bbefd2725b3ce94a3a19087d89ec36e0747b20b1743243338ea76fd6c9e', 'shared/protected-unit11-config.mjs': '1a3817c3b0d99d0e49eeeaf8e91a2ecd80e0bb7a855e58e9469e3a37870001f7', 'shared/protected-unit11-provider.mjs': '81b9cbce5b7e239962511547cb73928d9d9bb7166bfeae99244804f6672eac7a'}
PARENT_SCOPE = {'shared/protected-cohort-descriptors.mjs': '39e2e6febf32624bb2c3a7d1c8d36370b7dac566b5c3ea10c31bc26e85e0f45d', 'shared/protected-cohorts-ui.mjs': 'efed7033cda100dc533e825e6d50240a88cd43f6216ee1a6912ebbc0a8fd4952', 'shared/protected-practice-v2.mjs': '3f16a9ca19ac7ccb6035f342046e42318addc0ab44d63a6ede5c19362c553a25', 'shared/protected-unit11-config.mjs': '4c8084307c0162577e6cdace228b2d186e280e76c4e174e9aea22b76462c8faa', 'shared/protected-unit11-provider.mjs': 'ab853feac6e7899210f98bf5496639a626dab59b773cde365a52a39da6598b04'}
CHANGES = {'shared/protected-cohort-descriptors.mjs': 'fd7a31be5c0a54247b561650504865bd1cfd477b7e20696de0e00f546a7bfb38', 'shared/protected-cohorts-ui.mjs': 'f9ecd0b4a71f90a945a1bb4168552fdcef0894b08a786dd261cbb61f4279c0d0', 'shared/protected-practice-v2.mjs': 'f67c2bbefd2725b3ce94a3a19087d89ec36e0747b20b1743243338ea76fd6c9e', 'shared/protected-unit11-config.mjs': '1a3817c3b0d99d0e49eeeaf8e91a2ecd80e0bb7a855e58e9469e3a37870001f7', 'shared/protected-unit11-provider.mjs': '81b9cbce5b7e239962511547cb73928d9d9bb7166bfeae99244804f6672eac7a'}
def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 408 and sha(dump(included)) == RAW_CURRENT_MAP, "Wrong exact protected155 raw selection")
    before = dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong protected155 source blob: " + path)
        if old is None:
            del before[path]
        else:
            before[path] = old
    selected, omitted = verify_run24_raw(before)
    need(selected == before and not omitted, "Wrong exact Run24 predecessor selection")
    return dict(included), set()

def verify_projected_raw_selection(included):
    selected, omitted = verify_current_raw_selection(included)
    need(selected == included and not omitted, "Wrong exact protected155 source scope")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 472 and sha(dump(old)) == PARENT_MAP and old.get(RUNTIME) == RUNTIME_PIN, "Wrong exact Run24 predecessor map")
    need(all(old.get(path) == pin for path,pin in PARENT_SCOPE.items()), "Wrong parent protected155 scope")
    out = {**old, **CHANGES}
    need(len(out) == 472 and sha(dump(out)) == OUTPUT_MAP and sum(old[k] == out[k] for k in old) == 467, "Wrong protected155 output scope")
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
        need(sha(value) == pin, "Wrong authenticated retained Run24 bytes: " + path)
        output[path] = value
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected} == expected, "Output escaped exact protected155 map")
    return output,set(expected)-raw

def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run24 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run24 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST and sha(signature) == PARENT_SIGNATURE,
         "Wrong retained Run24 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run24 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run24 manifest does not bind inputs and inventory")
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
        intent="protected155_conditional_source_and_static_shell_only",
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
         "Wrong exact protected155 successor revision")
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for protected155 successor")
    return output, additions
