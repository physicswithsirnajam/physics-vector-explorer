"""Exact Run 14 retained-public simulation return successor.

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

SCHEMA = "psn-lab-public-sim-return-retained-v1"
PARENT = "1b6cff27759cdc8961fc8315e044cf988079bd1f"
REVIEW = "82c5a6b3687db8d7a8660267d4be2fc6ef66fded"
PARENT_CONTENT = "4e66e9d1c7292f3fb3bcd3c117be6cd8c9770e16"
PARENT_MANIFEST = "ec411645ac66a6fcc558de3bbf8ae5a64dba87f4d50ab91320e5164f36612ae4"
INVENTORY = "c3e4c597c3e408bfb6145680afe2bb01c8114927a2675fe20d304432cee74f2f"
ARCHIVE = "0897c414e38fc6c9c1a048c603ec4a99b4c3550c9af68b7107e6389c78894693"
CANDIDATE = "cac926e0a7ca072ec8c5d3325160c85781be4739b0f950d1a406e5af7ff97f88"
RAW_MAP = "2b9f02c08f4c52e94585a50627b570ca4e37b2a00067821df2ee063f0c2b5872"
CONTENT_REPO = "physicswithsirnajam/physics-approved-content"
CONTENT_REPO_ID = 1487726828
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
NAV = b'<nav aria-label="Simulation return"><a href="./portal/">Portal sign-in</a></nav>'
CLOSE = b"</body>"
HEAD = b"</head>"
STYLE = b'<style id="psn-return-focus-style">html:has(:focus-visible){scroll-behavior:auto!important}nav[aria-label="Simulation return"]{display:block;padding:8px 8px 12px}nav[aria-label="Simulation return"]>a{box-sizing:border-box;display:inline-flex;align-items:center;min-height:44px;padding:8px 12px;border:1px solid #d8aa53;border-radius:5px;background:#132b45;color:#fff;font:600 16px/1.35 system-ui,sans-serif;text-decoration:underline}nav[aria-label="Simulation return"]>a:focus-visible{outline:3px solid #132b45;outline-offset:2px;box-shadow:0 0 0 6px #ffc857}</style>'
# These exact old and replacement SHA-256 pins were independently matched to
# the Run 14 staged archive and the exact draft source blobs. The selected
# public Git map is pinned separately above; paths are never taken from a packet.
ANCHORS = {
    "archimedes-flotation.html": {
        "new": "b0133e2dda6dbdd5ae1a83644acc992d9ec7bd19d2f13ad16ba5de1fcd607b4c",
        "old": "dd35e4e8e225539d1db5c3b508d29339d716462d3e814ff8af0dda3ef429aafc"
    },
    "bernoulli-venturi.html": {
        "new": "eb1c26f4b074d555f50a857044dcc7ca12d8db0f32e73dd76f72b8b496d0a049",
        "old": "f0e15f49e122e4924e48e02a22215c5839b9d56731110260b6d7e1388c1dd8ad"
    },
    "centrifuge-applications.html": {
        "new": "2463857a6b684ac61457394506a64db8709dafcb82f93ce636fe1e76752ab936",
        "old": "eac47b53e53dac05ca245d8eaa74bf37abab2dc88d3a1aad95287dd6ccd79856"
    },
    "circular-motion.html": {
        "new": "46ef23c81cb2886472c6fd9f873a8709bd2b30ce8f852d18d73553f4c604dea8",
        "old": "498f634304b0f57ee034011a099150781f26963c7857f0aeffc5c8e2a583c844"
    },
    "collisions-lab.html": {
        "new": "9b6f96becffe27ec5c15dbddf4aa04f6149cb9e76a7d854f41d45447bed6124b",
        "old": "7b370cab24b241a2a786f5d5aae0360464777b0d76846e55c9d3049863bf7fae"
    },
    "continuity-fluid-flow.html": {
        "new": "44ca5a53e410bd061aac6efcb537a3a3070dd9207ad269b3bd1fb81516463a23",
        "old": "3ef4ff21f24360b7b88623c28938d45cdbcee44ea01d2e1087a2b702f1437a68"
    },
    "coulomb-vector-lab.html": {
        "new": "680ba893bde5f00835d4a5ad6b8454b9055aefbfdc8eb1e116b0d9c5f7dfaf1c",
        "old": "d1fa43aec63d6a1e6f4c3d84976ed82c69b3b9e50d0827f6d2858ac7f2970dfb"
    },
    "crystal-structure-explorer.html": {
        "new": "eeb85b2563eabc054d3c53b41582549097236a3ffbc1b108183973773d105213",
        "old": "408026053806692cfe939c58a8532d05e7919fcc73d3f57d4995dffc1aa9d426"
    },
    "diffraction-ripple-tank.html": {
        "new": "49b1861e94ea8df2e188d704652b678a851c59fe1a5885aace134007c3a655de",
        "old": "cd7165b22ceaa7363e18def2a9ef70322fcf2036b130a2130fa742cca11d5d79"
    },
    "doppler-effect-laboratory.html": {
        "new": "086a1e1fa0700edf6ee957e1bff46f1d09afabc556e91e40e305df7c876d7f36",
        "old": "d54db8409c8a7df4adbcce6341ac108b93aa091cd424affdf78fa945c4288308"
    },
    "electric-field-particle-lab.html": {
        "new": "cf490ac0f4b68a67c884afdcd4686c15654745a6c8fba21cee8205dd28088b20",
        "old": "ecfc1d38ed5369f47b2eb664f7c05881e1ba24b52360e64033d5ad45665f303c"
    },
    "first-law-pv-work.html": {
        "new": "b07360e4993ec2817eb3783f486b5f4f9acf44919bc2bfb6a9909ab0f2e8e7f1",
        "old": "4cbe5938523cec955eeec6a175f8a76cabf68c0f784cc61495e6921940d6206c"
    },
    "free-fall.html": {
        "new": "fc054569082c6c62afa92261868b412376fb911bd968995e6a47fc54d538ecf2",
        "old": "084ad0f35ffa3a0510c62cd330bdf1183d1945faa33055fb5b4f9516f170d22d"
    },
    "gravitational-waves-interferometer.html": {
        "new": "865974a7cf425715cfb70f11e11024b25ad065cb1463ed2d45d6117767e94867",
        "old": "d00a303e3813473944f10323a545cca4aaf943aa91537ff2d2d42ab5e7f56f4b"
    },
    "heat-engine-carnot.html": {
        "new": "38eddb3610831c1aa8ce587eae4db1079ccac15fad710649fdec7229cc792688",
        "old": "06c0f8e758d591599e4fca02276f0b00ee4908f83aacaa559f0047c535a638a3"
    },
    "ideal-gas-kinetic-theory.html": {
        "new": "d70440fc360325774ca98604e6b72b3a363bb4af9f35520d109892e8cac99116",
        "old": "2f78b6c061db86d4d9c2abce96b2699201923d736ba772a3aa21bdd26950b310"
    },
    "motion-graphs.html": {
        "new": "5a285725049d9880786b6db05e806bc4f1db35e6b3d24f215d3a58c48944a4e1",
        "old": "439d7cb5579d0422dfdaff464a7cc1a24c3e78f273dddc901419cbfcd480bad2"
    },
    "polarization-malus-law.html": {
        "new": "eae7d79212899447f55938042067715dc62d8d54072f4e42845269bb66a1bdfc",
        "old": "6334288705995101c74a0f5f6d3493d6f6094478b441e661f2027a7b1a9cecb9"
    },
    "projectile-motion.html": {
        "new": "4aa0fca3ed69b0ec5b3dda26b272317678e11e2426c390487ec3cab659091966",
        "old": "032a3cf561d193fc897361699ec427b0353259aa74de929ccf799adbc11e976b"
    },
    "second-law-entropy-refrigerator.html": {
        "new": "32ca94ec6e0564dd9203d48d013bcb23ea6c2c06746b825dcda5f55f8fc5807d",
        "old": "13f5a901f5985002a01c00a15d0e827e7f9a63f45c90adb300e72bc0c170b87d"
    },
    "stationary-waves-harmonics.html": {
        "new": "293292a9ee66a719a9d4be2a235ccb31558f31be3e1c11f69c3876ec3de18d7c",
        "old": "4f809d47fddd13828ba7b84efc49f6e34f52ca627cf9567470b74e30481098a5"
    },
    "stress-strain-young-modulus.html": {
        "new": "5b2bb85ef60b49f804f687651b9208dc45950d77f63eb7f91c5e973df9bbcb7e",
        "old": "0624c98edb62fdbdd947de3dab91af8c9be2f382d10ba3e82e974bd2c6c8e12a"
    },
    "superfluidity-explorer.html": {
        "new": "d88c7ada78afd494ec789cc83d4f80afca97d2ede62af85790bd57c60f0cc831",
        "old": "dd010a14ee17d7422e1c55e43a916a31bb0388fb2677fe33fbe36fe4d027b0a6"
    },
    "torque-angular-momentum.html": {
        "new": "f3d287e72923c8182573784e6b2d090a528b5cf9a5e7cf3e4e1c1d7184e2a456",
        "old": "194e12b18697fe91195c7b30872a52214b0e9605261f09e64ac58b0d8c6e913a"
    },
    "vector-addition.html": {
        "new": "74e71d2e0c0da13b07e2aabd4b03d82b0f15badc24d56eb89769d0ee14dc9c70",
        "old": "5754bf72589dde08e07bd51ea27bf1158d78793b9726ddcfc9381c92b3ea53df"
    },
    "viscosity-terminal-velocity.html": {
        "new": "dd49a754ae42118dc264fe3043364cc6080dae2a619a35995f6bbe181f0a22d8",
        "old": "38c094424bc4a7ab3d7aac7c1e348333fca91f2c5de6f9c3d092b932dc1ba52e"
    },
    "wave-intensity-energy.html": {
        "new": "02dac270cb1d5a96e287d2aecf030e05e2f7f84c7122850ced01bff57e7a16d4",
        "old": "979970188dc37dc6ca61eb5c08f637ede979a0020e8ac9ecbb9af4c226c08edc"
    },
    "wave-superposition-interference.html": {
        "new": "4a46586fb6cf333423e92c3f363e5313c53263171eaa39b2f51d72e9f903fc2e",
        "old": "b8fef414950998bd02537c5c9a84fc021e1832e22e1b8301a198553dc383571f"
    },
    "weightlessness-artificial-gravity.html": {
        "new": "7af295e99490d6aa76504faedb39b64ad1cc212d73711a4ecdd43a9aba436960",
        "old": "5239faa553bf8a95fea65e1ed44b2051288dd2fca121dbd76197dfd24cd71004"
    },
    "work-energy.html": {
        "new": "9a2e52cc341031062bd9df5002998448b84758c67e60a783a11ec91c015efba6",
        "old": "701bae931f8a8360b27bee1594f84b2c208553bff6d9508a367131e1b76567d7"
    }
}
CHANGES = {p: v["new"] for p, v in ANCHORS.items()}


def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run 14 inventory")
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE
         and len(inv["files"]) == 459, "Wrong exact Run 14 scope")
    need(all(inv["files"].get(p) == pair["old"] for p, pair in ANCHORS.items()),
         "Wrong Run 14 selected return bytes")
    manifest = b64(parent["manifest"], 4096)
    sig = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT
         and sha(manifest) == PARENT_MANIFEST, "Wrong retained Run 14 transport")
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
    }, "Run 14 transport does not bind the expected inputs and inventory")
    return inv["files"], sha(manifest)


def derive(site, final_paths, old, retained):
    """Compose exactly the 30 Git-sourced anchors plus immutable retained bytes."""
    need(set(final_paths) <= set(old) and len(old) == 459
         and set(CHANGES) <= set(final_paths) and len(CHANGES) == 30,
         "Successor changes publication scope")
    output = {}
    for p, pin in ANCHORS.items():
        raw = (site / p).read_bytes()
        need(old[p] == pin["old"] and sha(raw) == pin["new"]
             and raw.count(NAV) == 1 and raw.count(CLOSE) == 1
             and raw.count(HEAD) == 1 and raw.count(STYLE) == 1
             and STYLE + HEAD in raw and NAV + CLOSE in raw
             and sha(raw.replace(STYLE, b"", 1).replace(NAV, b"", 1)) == pin["old"],
             "Not exact approved return-only bytes: " + p)
        output[p] = raw
    wanted = {}
    for p, pin in old.items():
        if p in CHANGES:
            continue
        if p not in final_paths or sha((site / p).read_bytes()) != pin:
            wanted[p] = pin
    exact(retained, wanted)
    for p, pin in wanted.items():
        raw = b64(retained[p], 1024 * 1024)
        need(sha(raw) == pin, "Wrong exact retained bytes: " + p)
        output[p] = raw
    # Sign-in markup is inspected in the final (possibly inherited) bytes.
    # This is an account-shell gate, not hosted content authorization.
    shell = output.get("portal/index.html")
    if shell is None:
        shell = (site / "portal/index.html").read_bytes()
    need(sha(shell) == old["portal/index.html"], "Sign-in shell changed")
    verify_html(shell)
    return output, set(old) - set(final_paths)


def owner_statement(source, unit1_pin, manifest_pin, old):
    need(isinstance(source, str) and re.fullmatch(r"[0-9a-f]{40}", source)
         and isinstance(unit1_pin, str) and re.fullmatch(r"[0-9a-f]{64}", unit1_pin)
         and manifest_pin == PARENT_MANIFEST, "Wrong exact owner statement inputs")
    return dict(schema="psn-owner-exact-release-decision-v1", decision="approve_exact_release",
                repository="physicswithsirnajam/physics-vector-explorer",
                profile=SCHEMA, reviewSource=REVIEW, releaseSource=source,
                parentReleaseSource=PARENT, parentInventorySha256=INVENTORY,
                parentTransportManifestSha256=manifest_pin, parentPrivateContentCommit=PARENT_CONTENT,
                unit1ProjectionSha256=unit1_pin,
                intent="public_simulation_return_only_no_academic_rights_or_authority_scope_change",
                approvedChangedAssets=CHANGES, assetSha256={**old, **CHANGES},
                expectedPublicArchiveSha256=CANDIDATE)


def approved_overlay(*, repo, source_tree, site, source, packet, transport_pin, staged_unit1,
                     unit1_pin, register, final_paths, included):
    need(type(packet) is bytes and 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT
         and sha(packet) == transport_pin, "Wrong exact signed transport expansion")
    data = decode(packet)
    exact(data, {"schema", "revision", "predecessor", "retained", "proof"})
    need(data["schema"] == SCHEMA and data["revision"] == source
         and sha(dump(included)) == RAW_MAP, "Wrong exact successor revision or public Git map")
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
