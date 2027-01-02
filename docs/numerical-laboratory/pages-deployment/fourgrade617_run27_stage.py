"""Exact Run27 fourgrade617 static-shell candidate. No academic payload, grants or provider activation."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64
from protected342_run26_stage import verify_current_raw_selection as verify_run27_raw
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES
SCHEMA = 'psn-lab-fourgrade617-run27-retained-v1'
PARENT = '9c38e7c59262f7ab725469d5cf57f465218a88a2'
PARENT_CONTENT = 'a5e324d448cb85e9c963e93ed24c5cbf3ffa54b4'
PARENT_MANIFEST = 'e015568e5e9976bc3eb923ff48b6ea64784608ea8aa9b669c2ffa1a3881d9987'
PARENT_SIGNATURE = 'b5326b3ab009d056762bdd4572944a7f5359f08f89c652d16fceabed2577dbe5'
INVENTORY = '66ba0656ea205a7fc6e184f97a6e838ecb0a1ca3359ac41cd5671f4c51b1deec'
ARCHIVE = 'e53f0d799d2b345bcd3cbac9bf91a9ba6ee8abd0e8f929d9b7538469713c50e8'
PARENT_MAP = 'c33953a6a610f96a2e26219a1614fa991b4b7f6f8ac2fef0538ca7b5e5a0da8d'
CANDIDATE = '33596a5d6d28190a1bfd09942e61a2351a77fe3213daf80453b09b85d0cd408f'
OUTPUT_MAP = 'bbcef47af33c27f9f960887d612b0d6042cc945489ef8dce4814fa3cdaa4ddb4'
RAW_CURRENT_MAP = '93ce6f2f305dd81af35cfe472fa4003cac375d8b7eca23eadce71bfe91da514e'
SOURCE_BLOBS = {'portal/academic-enrollment.js': ('1972c340e2fc656424f54376f49dc4adcb7b74ed', '83299d69d16cbed2ebcf0215989989b45eddbfca'), 'portal/app.js': ('5a2f6b31a81a2d03edf0d0fa6409aa0696dbb54c', '934853c4a2e0167dd96e026b4f551dbeb76fe729'), 'portal/grade-unit-framework.mjs': (None, '47cfe46c788db600a40e5e3d001a3d224ec8e379'), 'portal/index.html': ('617782828e52033093fbc7381fa51e166c1aa8c4', 'f15d2f78dc13b5ff93c6c43b7e20fbd538cbbfab'), 'portal/learning-catalog.json': ('e3dcabe54112c0be425625e292cda409423fc48b', 'acfcde7812d9b7dbfcdfa10eeff55abe6f009ce3'), 'portal/learning-hub.js': ('0c65419749b75f05760461e4ca9ccd2d6c5711f1', '5dc223e56a80399a6a6d30107f3f84c2c529a128'), 'portal/privacy.html': ('a851559c1093348688dcf9213b02ae56280058dc', '49f3c3d9f233340997bbf80e440001c7a9c3051a'), 'portal/styles.css': ('cdccec762ad6ca3964e20fbb2064f177a7b8c361', '94398f6289be899bc0fb878f522f2c5310a342ea'), 'shared/navigation.js': ('680259fccae71a8694e1ffb69f4001c4b5031923', '79ce94a89ce340fe278f70d349155d36f8fb5ec6')}
SOURCE_BYTES = {'portal/academic-enrollment.js': '24a842a07220549a70986ad4bd7793701659502ba914286505e7c7dd312821d4', 'portal/app.js': '85f02bd51ed2c4d2b07510f790f57ead7f69746a1e9689045236a84b75928500', 'portal/grade-unit-framework.mjs': '3d606539a06d073ca911c28703ad25832f9fd2096756dee31830465f9c471c7d', 'portal/index.html': 'ce3fba3f50af1bae1a9ba683da98118d22c855e0ede2ad1b24e33ad97abc4fc9', 'portal/learning-catalog.json': '8fb4cfe4648f16d887f295e745b071b34451725b35b6e0f7cab6b8753e768e44', 'portal/learning-hub.js': '70a2e8dbc5967099ef8e43439f34eebfb5bbbf1c0aee7b65f2eb1fd836963919', 'portal/privacy.html': '30b6aecec70d33a448d7c729580f89a4f9e82685f94ac722445936024cb5e3c6', 'portal/styles.css': '6b3d575711e11bf9cd7bd79396874e6e037d74703a6306d0a8d070162c1706d9', 'shared/navigation.js': '5d63ed28936e16a0726c50de0332b225686c8213074280afd2d4bee0cf75f001'}
PARENT_SCOPE = {'portal/academic-enrollment.js': '702de436c415327961479dd69467a85ae7f085de57240cabdd4adf059094d2c4', 'portal/app.js': 'ba87bbcae096bdf3fc7cb747d6da6463a3e0a85ccdb0cdccf06e2990c9778a1c', 'portal/index.html': 'f3751184ed7f8b0ecfda4f09f3d0896a575633a850b5c5cedd790b3defd3925f', 'portal/learning-catalog.json': '973f82293af6ca5444f2763362af3903883317ccde4cde43d6e6c16cfe8d7a97', 'portal/learning-hub.js': '0bc5c16419942c26cd85d755d0b74ca40b979aa55d38db96233e884afb388bbd', 'portal/privacy.html': '6195d39ed4fdf18214e6863344a00d8735ec09adfbfc95072f51536bd004d2cb', 'portal/styles.css': 'e57f66c27deb25eadb0689308f76a0c9cd7db10d58de79ecfd0a2c7fe5cea27a', 'shared/navigation.js': '13e380be94f078cb75a7a487cec4a8cd4dd28ec71f33dcc9b71310b2a2f9a781'}
CHANGES = {'portal/academic-enrollment.js': '24a842a07220549a70986ad4bd7793701659502ba914286505e7c7dd312821d4', 'portal/app.js': '85f02bd51ed2c4d2b07510f790f57ead7f69746a1e9689045236a84b75928500', 'portal/grade-unit-framework.mjs': '3d606539a06d073ca911c28703ad25832f9fd2096756dee31830465f9c471c7d', 'portal/index.html': '4b6f151fa3b2b49ceee4adcd3e1b1a41ef4c1a218b2c0e265247067dde5e92eb', 'portal/learning-catalog.json': 'e46e1b92ff307aae3cbf252e72935dd8c3a7cac7280c1626c60af6ff3551a209', 'portal/learning-hub.js': '70a2e8dbc5967099ef8e43439f34eebfb5bbbf1c0aee7b65f2eb1fd836963919', 'portal/privacy.html': '30b6aecec70d33a448d7c729580f89a4f9e82685f94ac722445936024cb5e3c6', 'portal/styles.css': '6b3d575711e11bf9cd7bd79396874e6e037d74703a6306d0a8d070162c1706d9', 'shared/navigation.js': '5d63ed28936e16a0726c50de0332b225686c8213074280afd2d4bee0cf75f001'}
def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 409 and sha(dump(included)) == RAW_CURRENT_MAP, "Wrong exact fourgrade617 raw selection")
    before = dict(included)
    for path,(old,new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong fourgrade617 source blob: " + path)
        if old is None:
            del before[path]
        else:
            before[path] = old
    selected, omitted = verify_run27_raw(before)
    need(selected == before and not omitted, "Wrong exact Run27 predecessor selection")
    return dict(included), set()

def verify_projected_raw_selection(included):
    selected, omitted = verify_current_raw_selection(included)
    need(selected == included and not omitted, "Wrong exact fourgrade617 source scope")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 472 and sha(dump(old)) == PARENT_MAP and old.get(RUNTIME) == RUNTIME_PIN, "Wrong exact Run27 predecessor map")
    need(all(old.get(path) == pin for path,pin in PARENT_SCOPE.items()), "Wrong parent fourgrade617 scope")
    out = {**old, **CHANGES}
    need(len(out) == 473 and sha(dump(out)) == OUTPUT_MAP and sum(old[k] == out[k] for k in old) == 464, "Wrong fourgrade617 output scope")
    return out

OVERLAY_PINS = {'portal/index.html': '4b6f151fa3b2b49ceee4adcd3e1b1a41ef4c1a218b2c0e265247067dde5e92eb', 'portal/learning-catalog.json': 'e46e1b92ff307aae3cbf252e72935dd8c3a7cac7280c1626c60af6ff3551a209'}

# Unit5 composition runs before this profile; the raw source remains pinned by
# SOURCE_BLOBS/SOURCE_BYTES and the exact Git selection. This one intermediate
# catalogue digest is independently measured from the actual reviewed composition.
POST_COMPOSE_BYTES = {"portal/learning-catalog.json": "8f0f3cf96255652156e65076c31b5a0b1df1f99595a6a0ce0f6743762e5ff187"}

def derive(site, final_paths, old, retained, reviewed_overlay):
    expected = expected_map(old)
    raw = set(final_paths)
    need(len(raw) == 411 and raw <= set(expected) and set(CHANGES) <= raw, "Wrong exact raw paths")
    for path,pin in SOURCE_BYTES.items():
        need(sha((site/path).read_bytes()) == POST_COMPOSE_BYTES.get(path, pin), "Wrong exact reviewed post-composition source bytes: " + path)
    for path,pin in Q195_CHANGES.items():
        need(sha((site/path).read_bytes()) == pin, "Changed Q195 bank")
    wanted = {p:pin for p,pin in old.items() if p not in CHANGES and (p not in raw or sha((site/p).read_bytes()) != pin)}
    need(RUNTIME in wanted and not (set(Q195_CHANGES)&wanted.keys()), "Wrong authenticated retained scope")
    exact(retained,wanted)
    exact(reviewed_overlay,OVERLAY_PINS)
    output = {}
    for path,pin in OVERLAY_PINS.items():
        value=b64(reviewed_overlay[path],1024*1024)
        need(sha(value)==pin,"Changed reviewed overlay bytes: "+path)
        output[path]=value
    for path,pin in wanted.items():
        value = b64(retained[path],1024*1024)
        need(sha(value) == pin, "Wrong authenticated retained Run27 bytes: " + path)
        output[path] = value
    need({p:sha(output[p]) if p in output else sha((site/p).read_bytes()) for p in expected} == expected, "Output escaped exact fourgrade617 map")
    return output,set(expected)-raw

def require_authenticated_parent_binding():
    need(all(isinstance(pin,str) and re.fullmatch(r"[a-f0-9]{64}",pin) for pin in
             (PARENT_MANIFEST,PARENT_SIGNATURE,INVENTORY)) and isinstance(PARENT_CONTENT,str)
         and re.fullmatch(r"[a-f0-9]{40}",PARENT_CONTENT), "Run27 actual signed predecessor binding required")
def authenticate_parent(repo, source, parent):
    require_authenticated_parent_binding()
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run27 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run27 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST and sha(signature) == PARENT_SIGNATURE,
         "Wrong retained Run27 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run27 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run27 manifest does not bind inputs and inventory")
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
        intent="fourgrade617_grade_foundation_static_shell_only",
        approvedChangedAssets=CHANGES, assetSha256=output, expectedPublicArchiveSha256=CANDIDATE)

def approved_overlay(*, repo, source_tree, site, source, packet, transport_pin,
                     staged_unit1, unit1_pin, register, final_paths, included):
    from compose import BANK, FEEDBACK, CUMULATIVE_EXPANSION_LIMIT, decode
    from unit6_stage import list_records
    from signin_shell_gate import verify_html
    need(type(packet) is bytes and 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT
         and sha(packet) == transport_pin, "Wrong signed expansion transport")
    data = decode(packet)
    exact(data, {"schema", "revision", "predecessor", "retained", "reviewedOverlay", "proof"})
    need(data["schema"] == SCHEMA and data["revision"] == source and source != PARENT,
         "Wrong exact fourgrade617 successor revision")
    verify_projected_raw_selection(included)
    need(set(final_paths) == set(included) | {BANK + name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old, mp = authenticate_parent(repo, source, data["predecessor"])
    output, additions = derive(site, final_paths, old, data["retained"],data["reviewedOverlay"])
    records = list_records(output[RUNTIME])
    need(sha(output[RUNTIME]) == RUNTIME_PIN and len(records) == len({r["id"] for r in records}) == 112,
         "Wrong retained Laboratory registry")
    shell = output.get("portal/index.html") or (site / "portal/index.html").read_bytes()
    need(sha(shell) == CHANGES["portal/index.html"], "Wrong exact four-grade dashboard shell"); verify_html(shell)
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for fourgrade617 successor")
    return output, additions
