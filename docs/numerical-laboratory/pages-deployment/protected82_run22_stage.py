"""Exact Run22 protected82 static-shell candidate. No academic payload, grants or provider activation."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64
from protected18_run21_stage import verify_current_raw_selection as verify_run22_raw
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES
SCHEMA = 'psn-lab-protected82-run22-retained-v1'
PARENT = 'ad5e7cedfa8b9fc1547138445bbd226a72c6c0ce'
PARENT_CONTENT = '4245fbbefadbf6c5a2b07199bf54d7e013bfcd73'
PARENT_MANIFEST = '32d7d21dbceba34c17838db9df430ab09204cf02c77951a3e9d11db3a6bb8714'
INVENTORY = 'b674944e7b348e7e66772a9101ff3ba9a4e49febd57659c0e5bd48b9038b07a3'
ARCHIVE = '411a138adcea366ffddb4bc8c6b089ccc5d9da47182f11da2d377532b9570c8f'
PARENT_MAP = '96316e476cd9feb42a988921c95f1932ed43f1309efefaa830750d07ba32b6d0'
CANDIDATE = 'fdb16dd2cad872bdce8100d250ec34c278610f0c3ef176bc5ae31ed75e801590'
OUTPUT_MAP = '07641c4b4adc1ef4d0dc450e8243ecd4cb79412a1470f86176b421ee635f3147'
RAW_CURRENT_MAP = '1cc9f8790d95ef3c51a9328192d5e8f2121057c9109e6b50ff2c9e6662935830'
SOURCE_BLOBS = {'build-your-physics-test.html': ('498f3aabf1e1c37d3e38f8bb8347df995fd9ef21', 'e252abe7445d40293413f60eca1a4044d3602c14'), 'shared/protected-unit11-config.mjs': ('4f4dbf27ba1ff657e0861cbed2d63a71388ce646', '68ece1dc6ebbc30cbbec5e8c061e79898bb2d2b4'), 'shared/protected-old-bridge.mjs': (None, '13ea66358fedd1dcb96356aa76329dd8fb7b51b7'), 'shared/protected-practice-v2.mjs': (None, '7beb760652fb0872bbeb3e04f85bbfd5488bdaea'), 'shared/protected-unit11-provider.mjs': ('653aa41333baf52cee4043f929626829221c425a', '879137095ec61637a6af57904ca1a24479064023'), 'shared/protected-cohort-descriptors.mjs': (None, 'e4787f032ac4c7c8bbd2b3359ba77133f690322e'), 'shared/protected-cohorts-ui.mjs': (None, '3524987e8c79aeb8615d213ca6c06b7ca8bda316'), 'shared/protected-cohorts-route.mjs': (None, 'ef4180650d3309cae29a2e5dfb997c36a6a29421'), 'portal/exam-quick-access.html': ('61f6b2ac8f5f783633288c581fa6fc654cb0a525', 'a789e45f022b10acd8a2f2c9e7c44660098daa2e'), 'portal/index.html': ('b3c6816939b3ccb60b02c852ebbdb5c63ca5701f', '617782828e52033093fbc7381fa51e166c1aa8c4'), 'practice-engine/index.html': ('d5f4cd6b1301733a2c13705990493b4520db19eb', 'e8ecb231d11ffed09242a6016ef0fe095997b261')}
SOURCE_BYTES = {'build-your-physics-test.html': 'ef3b661afcf9f1b0c39820d6b95ed615133269cf898d7ab87fe07c1391f41bf0', 'shared/protected-unit11-config.mjs': 'fd7be690e82045bee897fb9535d682d3e052ba690ed4d4637028c1b73cc85321', 'shared/protected-old-bridge.mjs': 'd68e89698941727be9b99e911a77440fd8ad2d69edc607d2c40b1d8a0a1f3a4c', 'shared/protected-practice-v2.mjs': '3a78ee3fe90057e828c437c3202b0d00084f5a0072124b80013a2485866e4791', 'shared/protected-unit11-provider.mjs': '319155bc4878b53857bc897d452a431319053ee3525ed9adf6faba900cbc4f12', 'shared/protected-cohort-descriptors.mjs': '4e5db4e8f225dbc398d631b706dae03641816ed1810cc50386783bf1e0e280cb', 'shared/protected-cohorts-ui.mjs': '7fbba9c5524f23968b294f9eab314f4c52bf62bc9aae66854d8751712452b240', 'shared/protected-cohorts-route.mjs': 'b1a687bc9dc5126df326ddaaf86121da0055ce4891f6beeb3b5130f52f344e09', 'portal/exam-quick-access.html': '26b2c4a32fce2d27bd6e21132a2ab7fb8e95d9c6e9895f55fc5fb39bba42eccb', 'portal/index.html': '18b512e4ce7ab555b9a8d160166472ef41589b0f7553796c71cd61a873fd6b00', 'practice-engine/index.html': 'da7b97937ce248463fa5c82bf80c1f56f4c654cce564f7b85403da5e891bca24'}
PARENT_SCOPE = {'build-your-physics-test.html': '7d6694711319fca0124628d30cd5fe304fabf774cd2b2790f6a8cf6d32d9e539', 'shared/protected-unit11-config.mjs': 'ae57e4e1f03934ac7af7c86a51bcf9080815fe228c657bc058a4358f1ef57fd5', 'shared/protected-old-bridge.mjs': None, 'shared/protected-practice-v2.mjs': None, 'shared/protected-unit11-provider.mjs': '906a638e49c7e1584fbe7ffa41c75011bddbec07c04e3e244279f91aae5f3d6d', 'shared/protected-cohort-descriptors.mjs': None, 'shared/protected-cohorts-ui.mjs': None, 'shared/protected-cohorts-route.mjs': None, 'portal/exam-quick-access.html': '951c0045fca2e59069486ae9164ac19312b5f64632fbb899fcaf322de1c49ce1', 'portal/index.html': '758bc775caee879dd37b7efeacff58dd36a2e47a39bd4c4d97362283fc951fd4', 'practice-engine/index.html': '8ffdf8a16f4e389f29b791cebc7b447794a3b7f8188611a98856a3593a6c0e5e'}
CHANGES = {'build-your-physics-test.html': 'ef3b661afcf9f1b0c39820d6b95ed615133269cf898d7ab87fe07c1391f41bf0', 'shared/protected-unit11-config.mjs': 'fd7be690e82045bee897fb9535d682d3e052ba690ed4d4637028c1b73cc85321', 'shared/protected-old-bridge.mjs': 'd68e89698941727be9b99e911a77440fd8ad2d69edc607d2c40b1d8a0a1f3a4c', 'shared/protected-practice-v2.mjs': '3a78ee3fe90057e828c437c3202b0d00084f5a0072124b80013a2485866e4791', 'shared/protected-unit11-provider.mjs': '319155bc4878b53857bc897d452a431319053ee3525ed9adf6faba900cbc4f12', 'shared/protected-cohort-descriptors.mjs': '4e5db4e8f225dbc398d631b706dae03641816ed1810cc50386783bf1e0e280cb', 'shared/protected-cohorts-ui.mjs': '7fbba9c5524f23968b294f9eab314f4c52bf62bc9aae66854d8751712452b240', 'shared/protected-cohorts-route.mjs': 'b1a687bc9dc5126df326ddaaf86121da0055ce4891f6beeb3b5130f52f344e09', 'portal/exam-quick-access.html': 'cc44799c634cb17ed7bc7e0f49042f7b4ee2bf24b914806e22c8c06c85ff5567', 'portal/index.html': 'f3751184ed7f8b0ecfda4f09f3d0896a575633a850b5c5cedd790b3defd3925f', 'practice-engine/index.html': 'da7b97937ce248463fa5c82bf80c1f56f4c654cce564f7b85403da5e891bca24'}
INDEX = 'portal/index.html'
INSERTIONS = [(b'<div data-workspace-panel="overview"><div id="protected-eight-card"', b'<div data-workspace-panel="overview"><div id="protected-cohort-card" aria-label="Check protected Grade XI practice"><p>Protected ungraded practice \xc2\xb7 check eligible access for Units 11\xe2\x80\x9314 and supporting Units 9\xe2\x80\x9310.</p><a class="btn btn-secondary" href="../build-your-physics-test.html?protected=cohorts-v2&amp;units=11">Check Unit 11 access</a> <a class="btn btn-secondary" href="../build-your-physics-test.html?protected=cohorts-v2&amp;units=12">Check Unit 12 access</a> <a class="btn btn-secondary" href="../build-your-physics-test.html?protected=cohorts-v2&amp;units=13">Check Unit 13 access</a> <a class="btn btn-secondary" href="../build-your-physics-test.html?protected=cohorts-v2&amp;units=14">Check Unit 14 access</a></div><div id="protected-eight-card"')]

EXAM = 'portal/exam-quick-access.html'
# Unit5 composition runs before successor derive; the raw source remains separately pinned.
COMPOSED_EXAM_SHA = '99766bb64dd2d4d224a4c3bf1ca38559217b706ad5458b9df2f0392e81614996'
TRANSFORMED = {INDEX, EXAM}
EXAM_REPLACEMENTS = [
    (b'also in the central 60', b'also in the central bank'),
    (b'60 questions; 4 scenarios', b'465 questions; 46 scenarios'),
    (b'form the 60-question provisional ungraded Unit 8 Test Builder bank; Set 3 and Set 4 do not add unique items beyond the 60.', b'form the historical 60-question subset of the current 465-question provisional ungraded Unit 8 Test Builder bank; Set 3 and Set 4 do not add unique items beyond that subset.')
]

def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 408 and sha(dump(included)) == RAW_CURRENT_MAP, "Wrong exact protected82 raw selection")
    before = dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong protected82 source blob: " + path)
        if old is None:
            del before[path]
        else:
            before[path] = old
    selected, omitted = verify_run22_raw(before)
    need(selected == before and not omitted, "Wrong exact Run22 predecessor selection")
    return dict(included), set()

def verify_projected_raw_selection(included):
    selected, omitted = verify_current_raw_selection(included)
    need(selected == included and not omitted, "Wrong exact protected82 source scope")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 467 and sha(dump(old)) == PARENT_MAP and old.get(RUNTIME) == RUNTIME_PIN, "Wrong exact Run22 predecessor map")
    need(all(old.get(path) == pin for path,pin in PARENT_SCOPE.items()), "Wrong parent protected82 scope")
    out = {**old, **CHANGES}
    need(len(out) == 472 and sha(dump(out)) == OUTPUT_MAP and sum(old[k] == out[k] for k in old) == 461, "Wrong protected82 output scope")
    return out

def transform(path,data):
    need(path in TRANSFORMED and sha(data) == PARENT_SCOPE[path], "Wrong authenticated predecessor HTML")
    for before,after in (INSERTIONS if path == INDEX else EXAM_REPLACEMENTS):
        need(data.count(before) == 1 and after not in data, "Wrong exact HTML replacement anchor")
        data = data.replace(before,after)
    need(sha(data) == CHANGES[path], "Wrong transformed exact HTML bytes")
    return data

def derive(site, final_paths, old, retained):
    expected = expected_map(old)
    raw = set(final_paths)
    need(len(raw) == 410 and raw <= set(expected) and set(CHANGES) <= raw, "Wrong exact raw paths")
    for path,pin in SOURCE_BYTES.items():
        expected_pin = COMPOSED_EXAM_SHA if path == EXAM else pin
        need(sha((site/path).read_bytes()) == expected_pin, "Wrong reviewed source/composed bytes: " + path)
    for path,pin in Q195_CHANGES.items():
        need(sha((site/path).read_bytes()) == pin, "Changed Q195 bank")
    source_changes = set(CHANGES)-TRANSFORMED
    wanted = {p:pin for p,pin in old.items() if p not in source_changes and (p in TRANSFORMED or p not in raw or sha((site/p).read_bytes()) != pin)}
    need(TRANSFORMED <= wanted.keys() and RUNTIME in wanted and not (set(Q195_CHANGES)&wanted.keys()), "Wrong authenticated retained scope")
    exact(retained,wanted)
    output = {}
    for path,pin in wanted.items():
        value = b64(retained[path],1024*1024)
        need(sha(value) == pin, "Wrong authenticated retained Run22 bytes: " + path)
        output[path] = transform(path,value) if path in TRANSFORMED else value
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected} == expected, "Output escaped exact protected82 map")
    return output,set(expected)-raw

def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run22 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run22 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST,
         "Wrong retained Run22 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run22 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run22 manifest does not bind inputs and inventory")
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
        intent="protected82_conditional_source_and_static_shell_only",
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
         "Wrong exact protected82 successor revision")
    verify_projected_raw_selection(included)
    need(set(final_paths) == set(included) | {BANK + name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old, mp = authenticate_parent(repo, source, data["predecessor"])
    output, additions = derive(site, final_paths, old, data["retained"])
    records = list_records(output[RUNTIME])
    need(sha(output[RUNTIME]) == RUNTIME_PIN and len(records) == len({r["id"] for r in records}) == 112,
         "Wrong retained Laboratory registry")
    shell = output.get("portal/index.html") or (site / "portal/index.html").read_bytes()
    need(sha(shell) == CHANGES["portal/index.html"], "Wrong exact protected dashboard shell"); verify_html(shell)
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for protected82 successor")
    return output, additions
