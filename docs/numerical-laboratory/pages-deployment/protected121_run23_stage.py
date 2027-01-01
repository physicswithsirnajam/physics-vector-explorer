"""Exact Run23 protected121 static-shell candidate. No academic payload, grants or provider activation."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64
from protected82_run22_stage import verify_current_raw_selection as verify_run22_raw
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES
SCHEMA = 'psn-lab-protected121-run23-retained-v1'
PARENT = '8ee997d426ebce15ec4df2faa24f58b2ecb8b64a'
PARENT_CONTENT = '30686b77d31816479511688de97ffe309d91e3de'
PARENT_MANIFEST = '31164dbe8e805750f9fb9e4d667bcb9d095d301c4c40e378029576d8df7f2447'
INVENTORY = '7db3d116909d3c0ae40058aab15e85d51fa04ba8f36403491646d312eb49a66e'
ARCHIVE = 'fdb16dd2cad872bdce8100d250ec34c278610f0c3ef176bc5ae31ed75e801590'
PARENT_MAP = '07641c4b4adc1ef4d0dc450e8243ecd4cb79412a1470f86176b421ee635f3147'
CANDIDATE = 'f6ed0e0d58c157800273abff98ec4e29b4eee5932bed2a0c03242aa9da531f2e'
OUTPUT_MAP = '52c5db3cad7cdf394fe532938663077de6a20f0c680d7d2bd59c00c94a7f9917'
RAW_CURRENT_MAP = '5f1f379cfb1926104febdeb21883d62f34743e14cdef163bce4c7cb7460179af'
SOURCE_BLOBS = {'shared/protected-cohort-descriptors.mjs': ('e4787f032ac4c7c8bbd2b3359ba77133f690322e', 'dd9eb4a87a489ad4c1ac269287e6bad41888e6a4'), 'shared/protected-cohorts-route.mjs': ('ef4180650d3309cae29a2e5dfb997c36a6a29421', 'a4be444e87d3d9638137d4244b1a45271f2a03ac'), 'shared/protected-cohorts-ui.mjs': ('3524987e8c79aeb8615d213ca6c06b7ca8bda316', '95cb51e9c9daaa32fc505e729a38bc2b8262d36c'), 'shared/protected-practice-v2.mjs': ('7beb760652fb0872bbeb3e04f85bbfd5488bdaea', '07c25d736888f635af55917e2e27e8ab6c5c5bcc'), 'shared/protected-unit11-config.mjs': ('68ece1dc6ebbc30cbbec5e8c061e79898bb2d2b4', 'a7100deb72a896ef0672dbde79c208bb53ec9922'), 'shared/protected-unit11-provider.mjs': ('879137095ec61637a6af57904ca1a24479064023', '8cd12783e0277ac6f7f1295e738447b6d205a450')}
SOURCE_BYTES = {'shared/protected-cohort-descriptors.mjs': '39e2e6febf32624bb2c3a7d1c8d36370b7dac566b5c3ea10c31bc26e85e0f45d', 'shared/protected-cohorts-route.mjs': 'c3109974db7ccf5540835851e7b5aaedb8eebaf6f97950ffd702021e9de3d079', 'shared/protected-cohorts-ui.mjs': 'efed7033cda100dc533e825e6d50240a88cd43f6216ee1a6912ebbc0a8fd4952', 'shared/protected-practice-v2.mjs': '3f16a9ca19ac7ccb6035f342046e42318addc0ab44d63a6ede5c19362c553a25', 'shared/protected-unit11-config.mjs': '4c8084307c0162577e6cdace228b2d186e280e76c4e174e9aea22b76462c8faa', 'shared/protected-unit11-provider.mjs': 'ab853feac6e7899210f98bf5496639a626dab59b773cde365a52a39da6598b04'}
PARENT_SCOPE = {'shared/protected-cohort-descriptors.mjs': '4e5db4e8f225dbc398d631b706dae03641816ed1810cc50386783bf1e0e280cb', 'shared/protected-cohorts-route.mjs': 'b1a687bc9dc5126df326ddaaf86121da0055ce4891f6beeb3b5130f52f344e09', 'shared/protected-cohorts-ui.mjs': '7fbba9c5524f23968b294f9eab314f4c52bf62bc9aae66854d8751712452b240', 'shared/protected-practice-v2.mjs': '3a78ee3fe90057e828c437c3202b0d00084f5a0072124b80013a2485866e4791', 'shared/protected-unit11-config.mjs': 'fd7be690e82045bee897fb9535d682d3e052ba690ed4d4637028c1b73cc85321', 'shared/protected-unit11-provider.mjs': '319155bc4878b53857bc897d452a431319053ee3525ed9adf6faba900cbc4f12'}
CHANGES = {'shared/protected-cohort-descriptors.mjs': '39e2e6febf32624bb2c3a7d1c8d36370b7dac566b5c3ea10c31bc26e85e0f45d', 'shared/protected-cohorts-route.mjs': 'c3109974db7ccf5540835851e7b5aaedb8eebaf6f97950ffd702021e9de3d079', 'shared/protected-cohorts-ui.mjs': 'efed7033cda100dc533e825e6d50240a88cd43f6216ee1a6912ebbc0a8fd4952', 'shared/protected-practice-v2.mjs': '3f16a9ca19ac7ccb6035f342046e42318addc0ab44d63a6ede5c19362c553a25', 'shared/protected-unit11-config.mjs': '4c8084307c0162577e6cdace228b2d186e280e76c4e174e9aea22b76462c8faa', 'shared/protected-unit11-provider.mjs': 'ab853feac6e7899210f98bf5496639a626dab59b773cde365a52a39da6598b04'}
def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 408 and sha(dump(included)) == RAW_CURRENT_MAP, "Wrong exact protected121 raw selection")
    before = dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong protected121 source blob: " + path)
        if old is None:
            del before[path]
        else:
            before[path] = old
    selected, omitted = verify_run22_raw(before)
    need(selected == before and not omitted, "Wrong exact Run23 predecessor selection")
    return dict(included), set()

def verify_projected_raw_selection(included):
    selected, omitted = verify_current_raw_selection(included)
    need(selected == included and not omitted, "Wrong exact protected121 source scope")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 472 and sha(dump(old)) == PARENT_MAP and old.get(RUNTIME) == RUNTIME_PIN, "Wrong exact Run23 predecessor map")
    need(all(old.get(path) == pin for path,pin in PARENT_SCOPE.items()), "Wrong parent protected121 scope")
    out = {**old, **CHANGES}
    need(len(out) == 472 and sha(dump(out)) == OUTPUT_MAP and sum(old[k] == out[k] for k in old) == 466, "Wrong protected121 output scope")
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
        need(sha(value) == pin, "Wrong authenticated retained Run23 bytes: " + path)
        output[path] = value
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected} == expected, "Output escaped exact protected121 map")
    return output,set(expected)-raw

def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run23 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run23 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST,
         "Wrong retained Run23 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run23 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run23 manifest does not bind inputs and inventory")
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
        intent="protected121_conditional_source_and_static_shell_only",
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
         "Wrong exact protected121 successor revision")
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for protected121 successor")
    return output, additions
