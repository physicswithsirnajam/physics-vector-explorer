"""Exact Run21 protected18 static-shell candidate. No academic payload, grants or provider activation."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64
from coherent_workspace_run20_stage import verify_current_raw_selection as verify_run21_raw
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES
SCHEMA = 'psn-lab-protected18-run21-retained-v1'
PARENT = '7193049c1761cb7bf1e6b64a9bfcd5fb89199118'
PARENT_CONTENT = '63cce23f9717f58373cd0a000d74f363f6fc99ee'
PARENT_MANIFEST = '3c5a5fe6f2a6ef6704829429258d3f15a07c47094ea7a825156e76ea54895c88'
INVENTORY = 'afe4da01bb0706003d485d9fb2e7130334d45f7915bf60e219a2f869544e54d9'
ARCHIVE = '6e8083fae8bd221b7be5b9ef9e44f8283adc2a0deb9895045a790e4c970b8e01'
PARENT_MAP = 'e1f06ca2a297343d56ead548a7e0e90b30c98090329dd11d675c011070ed1941'
CANDIDATE = '411a138adcea366ffddb4bc8c6b089ccc5d9da47182f11da2d377532b9570c8f'
OUTPUT_MAP = '96316e476cd9feb42a988921c95f1932ed43f1309efefaa830750d07ba32b6d0'
RAW_CURRENT_MAP = 'c88e1f5c2a3063a652629872f1d9ceb5c92f30692369178445158088d6bcdca9'
SOURCE_BLOBS = {'build-your-physics-test.html': ('cfc2515f57daf3fd63f7a33fb41333e98885c857', '498f3aabf1e1c37d3e38f8bb8347df995fd9ef21'), 'shared/protected-unit11-config.mjs': ('e0d55ea9f79aace62b0231368c0a70bffb4f2f2b', '4f4dbf27ba1ff657e0861cbed2d63a71388ce646'), 'shared/protected-unit11-provider.mjs': ('bb7ab484ea5be19d75689b9cd5959aeb9b24febe', '653aa41333baf52cee4043f929626829221c425a')}
SOURCE_BYTES = {'build-your-physics-test.html': '7d6694711319fca0124628d30cd5fe304fabf774cd2b2790f6a8cf6d32d9e539', 'practice-engine/index.html': '8ffdf8a16f4e389f29b791cebc7b447794a3b7f8188611a98856a3593a6c0e5e', 'portal/app.js': 'ba87bbcae096bdf3fc7cb747d6da6463a3e0a85ccdb0cdccf06e2990c9778a1c', 'portal/attempt-sync.js': 'cc36bb381c70ecf202f481ab526beb83f261554eeb33fd7651cc35669fbc9a3c', 'shared/multi-unit-planner-v56.js': '9652f91836346aa725ef17d306b7c6f003951901da06716560b8e232e97e564c', 'shared/protected-eight-provider.mjs': 'c36eba0f21efef8eec3971db48899b9e4757ef2dbd97a9eb081c822b771e004b', 'shared/protected-eight-route.mjs': '606e4f48de9dcb65294f317364ba1f7304c31dbe6031e384d6dd3496572d26ae', 'shared/protected-eight-ui.mjs': 'd0da572d80ce1ef99f97fbe79c16511fadb434225d7b54638ad2f56452dbaf0c', 'shared/protected-eight.mjs': '838fde74f802b2409116e16f3437e32daffaa6edb9f8cf7333b3df7f7fe8324e', 'shared/protected-unit11-config.mjs': 'ae57e4e1f03934ac7af7c86a51bcf9080815fe228c657bc058a4358f1ef57fd5', 'shared/protected-unit11-provider.mjs': '906a638e49c7e1584fbe7ffa41c75011bddbec07c04e3e244279f91aae5f3d6d', 'shared/protected-unit11.js': 'e967f24ace236ca2b864e8b118df83f7139bc5080b5bfdf024576bd80f3fd661', 'portal/index.html': 'dada963d074bdffbfa066b0dabd8283c50c301eeb8443bd082cb3be159e72a95'}
PARENT_SCOPE = {'build-your-physics-test.html': '217bdc8f12c2dbc58233a0980007a63244eba56243c4517891b75067674231ad', 'practice-engine/index.html': 'e040143371f59bd638bad4bcb63a46eaac1e0b0908f014f1f09c5a0b6679ab3c', 'portal/index.html': '368e4e63fe8d85e3d7f3fdd8c2fb656963ff6dcb0bb3243d38f4931ea3df7bf7', 'portal/app.js': '17c9b46ae135265f1640b6fc94336014d525f2a634ce1d11affedb8d08bc7b3e', 'portal/attempt-sync.js': '155aefc38f5c83bbb2bea1dfdf9691d7f1beb3e7d02dc3cc60ec8ce57a98850a', 'shared/multi-unit-planner-v56.js': '2929635ac9bfe514e4393e96d0714b91694c564c35f1ff71bc23036025343c10', 'shared/protected-eight-provider.mjs': None, 'shared/protected-eight-route.mjs': None, 'shared/protected-eight-ui.mjs': None, 'shared/protected-eight.mjs': None, 'shared/protected-unit11-config.mjs': None, 'shared/protected-unit11-provider.mjs': None, 'shared/protected-unit11.js': None}
CHANGES = {'build-your-physics-test.html': '7d6694711319fca0124628d30cd5fe304fabf774cd2b2790f6a8cf6d32d9e539', 'practice-engine/index.html': '8ffdf8a16f4e389f29b791cebc7b447794a3b7f8188611a98856a3593a6c0e5e', 'portal/index.html': '758bc775caee879dd37b7efeacff58dd36a2e47a39bd4c4d97362283fc951fd4', 'portal/app.js': 'ba87bbcae096bdf3fc7cb747d6da6463a3e0a85ccdb0cdccf06e2990c9778a1c', 'portal/attempt-sync.js': 'cc36bb381c70ecf202f481ab526beb83f261554eeb33fd7651cc35669fbc9a3c', 'shared/multi-unit-planner-v56.js': '9652f91836346aa725ef17d306b7c6f003951901da06716560b8e232e97e564c', 'shared/protected-eight-provider.mjs': 'c36eba0f21efef8eec3971db48899b9e4757ef2dbd97a9eb081c822b771e004b', 'shared/protected-eight-route.mjs': '606e4f48de9dcb65294f317364ba1f7304c31dbe6031e384d6dd3496572d26ae', 'shared/protected-eight-ui.mjs': 'd0da572d80ce1ef99f97fbe79c16511fadb434225d7b54638ad2f56452dbaf0c', 'shared/protected-eight.mjs': '838fde74f802b2409116e16f3437e32daffaa6edb9f8cf7333b3df7f7fe8324e', 'shared/protected-unit11-config.mjs': 'ae57e4e1f03934ac7af7c86a51bcf9080815fe228c657bc058a4358f1ef57fd5', 'shared/protected-unit11-provider.mjs': '906a638e49c7e1584fbe7ffa41c75011bddbec07c04e3e244279f91aae5f3d6d', 'shared/protected-unit11.js': 'e967f24ace236ca2b864e8b118df83f7139bc5080b5bfdf024576bd80f3fd661'}
INDEX = 'portal/index.html'
INSERTIONS = [(b'      <p class="hub-explanation" data-workspace-panel="overview">First time using the portal? <a href="../student-guide.html"><strong>Open the Grade XI Student Start Guide</strong></a> to find the linked Learning Desks and learn how to build a single-unit or combined-unit test. Public tests are ungraded self-practice; cloud saving currently supports individual Unit 1 or Unit 2 tests only.</p>\n', b'      <div data-workspace-panel="overview"><div id="protected-eight-card" hidden aria-label="Protected Grade XI supporting practice"><a href="../build-your-physics-test.html?protected=unit09-10-approved-eight&amp;units=9%2C10" class="btn btn-secondary">Units 9 and 10 \xc2\xb7 Protected ungraded practice</a><p>8 supporting questions; no saved results or scores.</p></div><div id="protected-unit11-card" hidden aria-label="Protected Grade XI practice"><a href="../build-your-physics-test.html?unit=11" class="btn btn-secondary">Unit 11.1 \xc2\xb7 Protected ungraded practice</a><p>10 authorized questions; no saved results or scores.</p></div></div>\n'), (b'  <script type="module" src="./app.js?v=20261220-signin"></script>\n', b'  <script src="../shared/protected-unit11.js"></script>\n')]

def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 403 and sha(dump(included)) == RAW_CURRENT_MAP, "Wrong exact protected18 raw selection")
    before = dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong protected18 source blob: " + path)
        before[path] = old
    _, omitted = verify_run21_raw(before)
    need(omitted == {p for p,v in PARENT_SCOPE.items() if v is None}, "Wrong previously dormant code-only subset")
    # Explicitly selected profile only. No global exclusions modified.
    return dict(included), set()

def verify_projected_raw_selection(included):
    selected, omitted = verify_current_raw_selection(included)
    need(selected == included and not omitted, "Wrong exact protected18 source scope")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 460 and sha(dump(old)) == PARENT_MAP and old.get(RUNTIME) == RUNTIME_PIN, "Wrong exact Run21 predecessor map")
    need(all(old.get(path) == pin for path,pin in PARENT_SCOPE.items()), "Wrong parent protected18 scope")
    out = {**old, **CHANGES}
    need(len(out) == 467 and sha(dump(out)) == OUTPUT_MAP and sum(old[k] == out[k] for k in old) == 454, "Wrong protected18 output scope")
    return out

def transform_index(data):
    need(sha(data) == PARENT_SCOPE[INDEX], "Wrong authenticated predecessor dashboard")
    for anchor,extra in INSERTIONS:
        need(data.count(anchor) == 1 and extra not in data, "Wrong exact dashboard insertion anchor")
        data = data.replace(anchor,extra+anchor)
    need(sha(data) == CHANGES[INDEX], "Wrong composed dashboard bytes")
    return data

def derive(site, final_paths, old, retained):
    expected = expected_map(old)
    raw = set(final_paths)
    need(len(raw) == 405 and raw <= set(expected) and set(CHANGES) <= raw, "Wrong exact raw paths")
    for path,pin in SOURCE_BYTES.items():
        need(sha((site/path).read_bytes()) == pin, "Wrong reviewed raw source bytes: " + path)
    for path,pin in Q195_CHANGES.items():
        need(sha((site/path).read_bytes()) == pin, "Changed Q195 bank")
    source_changes = set(CHANGES)-{INDEX}
    wanted = {p:pin for p,pin in old.items() if p not in source_changes and (p == INDEX or p not in raw or sha((site/p).read_bytes()) != pin)}
    need(INDEX in wanted and RUNTIME in wanted and not (set(Q195_CHANGES)&wanted.keys()), "Wrong authenticated retained scope")
    exact(retained,wanted)
    output = {}
    for path,pin in wanted.items():
        value = b64(retained[path],1024*1024)
        need(sha(value) == pin, "Wrong authenticated retained Run21 bytes: " + path)
        output[path] = transform_index(value) if path == INDEX else value
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected} == expected, "Output escaped exact protected18 map")
    return output,set(expected)-raw

def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run21 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run21 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST,
         "Wrong retained Run21 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run21 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run21 manifest does not bind inputs and inventory")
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
        intent="protected18_conditional_source_and_static_shell_only",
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
         "Wrong exact protected18 successor revision")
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for protected18 successor")
    return output, additions
