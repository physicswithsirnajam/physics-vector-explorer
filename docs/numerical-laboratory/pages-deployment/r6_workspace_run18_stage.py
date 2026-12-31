"""Exact Run18 R6 retained-public workspace presentation profile, review-only."""
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from a05a06_projector_successor_stage import (
    CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64,
)
from h04_discovery_successor_stage import (
    CHANGES as H04_CHANGES, OMITTED, verify_current_raw_selection as verify_h04_raw,
)

SCHEMA = "psn-lab-r6-compact-workspace-run18-retained-v1"
PARENT = "ed2204fb3b476ea7ad1e39071ba151fa7764df61"
PARENT_CONTENT = "ec86047f0c1bbb43872808eeb3ea946ab1b4ba70"
PARENT_MANIFEST = "1fbc2f961dcd92c68497cc902a8f2cc3800725a39107d87d25f3806326f3c2ef"
INVENTORY = "ae856d6541ecf7b37dc37d5fa04012ec15a44f8daa21195a55d4db0f44f65400"
ARCHIVE = "12ec7587b42d0c1243155352be398d41d4d4c08066aa3cf891f4aa99fe5917ec"
PARENT_MAP = "8ee983bfd8d2e8d4f5f89e79985ee67b512cba8b2d7362d71cf4bd07a407f3f4"
CANDIDATE = "b054a47438c834ac2ee73fce5df6c8f76e5fb3fb5b3dae25ea2f2bf9a9e91e5f"
OUTPUT_MAP = "1162f1693da801187e6b83a7bedbd7079355d44a19a807721bfbec50e97c7fc1"
RAW_CURRENT_MAP = "10617fc719ccf270fa697b9c43705683b2e91cdacdec73dd9a06ea875c247b91"
RAW_PROJECTED_MAP = "003ee3a074a07e4600cacc2939796e480a807e5612452d84ddd402e4880b2da4"
ENTRY = "portal/index.html"
SOURCE_BLOBS = {
    ENTRY: ("59ac72690037186e7009a1e3e2fb69c01018fa06", "b3c6816939b3ccb60b02c852ebbdb5c63ca5701f"),
    "portal/styles.css": ("b8584cdabb980d75d3cffa2ecdd37ceab9ddf932", "cdccec762ad6ca3964e20fbb2064f177a7b8c361"),
    "shared/navigation.css": ("7410dd30e812437a41bd6ff18b4eb4d5dd88c038", "e3ed92c7f0c1c17622fb70f0a00409e5b01027b3"),
}
SOURCE_BYTES = {
    ENTRY: "dada963d074bdffbfa066b0dabd8283c50c301eeb8443bd082cb3be159e72a95",
    "portal/styles.css": "e57f66c27deb25eadb0689308f76a0c9cd7db10d58de79ecfd0a2c7fe5cea27a",
    "shared/navigation.css": "56531371bdf2bb6c5aa92af9968d71404a78b39ffaf493d43d15c0142e5c8650",
}
OLD_BYTES = {
    ENTRY: "d2039a870284c13fa005bb19da66c99baa969cc1462a73ad27889b3436effe25",
    "portal/styles.css": "095de81434f13ff4318c8563040cd2662edeb1b0324d771bd3fdd3b12fc67f4b",
    "shared/navigation.css": "4e49800e458373b343aec01f2ac0ebf6a02790f36c8f22b3acc9888c4607902e",
}
CHANGES = {
    ENTRY: "368e4e63fe8d85e3d7f3fdd8c2fb656963ff6dcb0bb3243d38f4931ea3df7bf7",
    "portal/styles.css": SOURCE_BYTES["portal/styles.css"],
    "shared/navigation.css": SOURCE_BYTES["shared/navigation.css"],
}
# Exact private-reviewed anchor transform of the authenticated public portal only.
PORTAL_DELTA = json.loads("{\"groups\":[{\"before\":\"      <h1>Welcome, <span id=\\\"student-name\\\">Student</span><span class=\\\"gold-period\\\">.</span></h1>\",\"after\":\"      <div class=\\\"account-strip\\\"><span class=\\\"account-dot\\\"></span><span>Signed in as <strong id=\\\"student-email\\\"></strong></span><span class=\\\"account-pill\\\">Independent learner</span></div>\",\"dels\":[\"      <p class=\\\"dashboard-subtitle\\\">Your enrolled grade determines your learning resources. Continue studying, practising and reviewing your progress below.</p>\"],\"adds\":[\"      <p class=\\\"dashboard-subtitle\\\">Choose what to study, practise or review in your enrolled grade.</p>\"]},{\"before\":\"        <div class=\\\"hub-head\\\">\",\"after\":\"          <a class=\\\"hub-back\\\" href=\\\"#student-top\\\">↑ Back to dashboard</a>\",\"dels\":[\"          <div><span class=\\\"eyebrow\\\">YOUR PERSONAL LEARNING CENTRE</span><h2 id=\\\"learning-hub-title\\\">My Physics Learning Hub</h2><p>Study concepts, explore original simulations, practise exam-style questions, and revisit your progress—all from one place.</p></div>\"],\"adds\":[\"          <div><span class=\\\"eyebrow\\\">YOUR PERSONAL LEARNING CENTRE</span><h2 id=\\\"learning-hub-title\\\">My Physics Learning Hub</h2><p>Choose a unit to find lessons, simulations and practice.</p></div>\"]},{\"before\":\"          </div>\",\"after\":\"          <details class=\\\"hub-optional-guide\\\">\",\"dels\":[],\"adds\":[\"          <div class=\\\"hub-section-heading\\\"><h3>Learning resources & activities</h3><button id=\\\"hub-browse-all\\\" class=\\\"btn btn-secondary btn-small\\\" type=\\\"button\\\" aria-expanded=\\\"false\\\" aria-controls=\\\"hub-resources\\\">Show all learning resources</button></div>\",\"          <div class=\\\"hub-resource-controls\\\">\",\"            <label class=\\\"hub-filter-label\\\" for=\\\"hub-resource-filter\\\">Filter resources</label>\",\"            <select id=\\\"hub-resource-filter\\\" aria-controls=\\\"hub-resources\\\">\",\"              <option value=\\\"all\\\">All resources</option>\",\"              <option value=\\\"STUDY\\\">Study</option>\",\"              <option value=\\\"EXPLORE\\\">Explore</option>\",\"              <option value=\\\"SIMULATIONS\\\">Simulations</option>\",\"              <option value=\\\"PRACTISE\\\">Practise</option>\",\"              <option value=\\\"REVISION\\\">Revision</option>\",\"              <option value=\\\"EXAM PREPARATION\\\">Exam preparation</option>\",\"              <option value=\\\"REVIEW\\\">My progress</option>\",\"              <option value=\\\"REGISTERED LEARNERS\\\">Protected lessons</option>\",\"            </select>\",\"            <label class=\\\"hub-filter-label\\\" for=\\\"hub-resource-search\\\">Search</label>\",\"            <input id=\\\"hub-resource-search\\\" type=\\\"search\\\" placeholder=\\\"Search resources or topics\\\" autocomplete=\\\"off\\\" aria-controls=\\\"hub-resources\\\">\",\"          </div>\",\"          <p id=\\\"hub-resource-feedback\\\" class=\\\"hub-explanation\\\" role=\\\"status\\\" aria-live=\\\"polite\\\">Choose a unit above, or search across available units.</p>\",\"          <div id=\\\"hub-resources\\\" class=\\\"hub-resources\\\"></div>\"]},{\"before\":\"          <div class=\\\"hub-section-heading\\\"><h3>My Grade XI course map</h3><span class=\\\"hub-live-label\\\">Current course catalogue</span></div>\",\"after\":\"          <div class=\\\"hub-readiness\\\" aria-label=\\\"Grade XI course availability\\\">\",\"dels\":[\"          <p class=\\\"hub-explanation\\\">Choose a unit above for focused resources, or browse available units below. The provisional Unit 6 practice preview remains available, while the full course and graded assessments are pending.</p>\"],\"adds\":[\"          <p class=\\\"hub-explanation\\\">Choose a unit for focused resources, or search across available units. Provisional practice is not a completed course or graded assessment.</p>\"]},{\"before\":\"          <details class=\\\"hub-upcoming-list\\\"><summary>View upcoming Grade XI units <span id=\\\"hub-upcoming-count\\\">(8)</span></summary><div id=\\\"hub-planned-units\\\" class=\\\"hub-planned-units\\\"></div></details>\",\"after\":\"          <p class=\\\"hub-access-legend\\\"><strong>Access labels:</strong> <span>Public link</span> can be opened without login · <span>Enrolled learner</span> is checked by Firestore · <span>My private progress</span> is visible only to its account owner. Public links are not paywalled.</p>\",\"dels\":[\"          <div class=\\\"hub-section-heading\\\"><h3>Learning resources & activities</h3><button id=\\\"hub-browse-all\\\" class=\\\"btn btn-secondary btn-small\\\" type=\\\"button\\\" aria-expanded=\\\"false\\\" aria-controls=\\\"hub-resources\\\">Show all learning resources</button></div>\",\"          <div class=\\\"hub-resource-controls\\\">\",\"            <label class=\\\"hub-filter-label\\\" for=\\\"hub-resource-filter\\\">Filter resources</label>\",\"            <select id=\\\"hub-resource-filter\\\" aria-controls=\\\"hub-resources\\\">\",\"              <option value=\\\"all\\\">All resources</option>\",\"              <option value=\\\"STUDY\\\">Study</option>\",\"              <option value=\\\"EXPLORE\\\">Explore</option>\",\"              <option value=\\\"SIMULATIONS\\\">Simulations</option>\",\"              <option value=\\\"PRACTISE\\\">Practise</option>\",\"              <option value=\\\"REVISION\\\">Revision</option>\",\"              <option value=\\\"EXAM PREPARATION\\\">Exam preparation</option>\",\"              <option value=\\\"REVIEW\\\">My progress</option>\",\"              <option value=\\\"REGISTERED LEARNERS\\\">Protected lessons</option>\",\"            </select>\",\"            <label class=\\\"hub-filter-label\\\" for=\\\"hub-resource-search\\\">Search</label>\",\"            <input id=\\\"hub-resource-search\\\" type=\\\"search\\\" placeholder=\\\"Search resources or topics\\\" autocomplete=\\\"off\\\" aria-controls=\\\"hub-resources\\\">\",\"          </div>\",\"          <p id=\\\"hub-resource-feedback\\\" class=\\\"hub-explanation\\\" role=\\\"status\\\" aria-live=\\\"polite\\\">Choose a unit above, or search resources across the six available units.</p>\",\"          <div id=\\\"hub-resources\\\" class=\\\"hub-resources\\\"></div>\"],\"adds\":[]},{\"before\":\"          <div class=\\\"hub-focus\\\" aria-labelledby=\\\"hub-focus-heading\\\">\",\"after\":\"            <a id=\\\"hub-focus-link\\\" class=\\\"btn btn-primary btn-small\\\" href=\\\"../build-your-physics-test.html\\\">Build a Grade XI practice test ↗</a>\",\"dels\":[\"            <div class=\\\"hub-focus-copy\\\"><span class=\\\"eyebrow\\\">PERSONALIZED NEXT STEP</span><h3 id=\\\"hub-focus-heading\\\">What should I practise next?</h3><p id=\\\"hub-focus-message\\\">When you save your first MCQ practice attempt, we can suggest an SLO for further practice.</p><small id=\\\"hub-focus-evidence\\\">Practice suggestions are provisional and are based only on the attempts currently loaded.</small></div>\"],\"adds\":[\"            <div class=\\\"hub-focus-copy\\\"><span class=\\\"eyebrow\\\">ACROSS YOUR COURSE</span><h3 id=\\\"hub-focus-heading\\\">Broader revision suggestion</h3><p id=\\\"hub-focus-message\\\">When you save your first MCQ practice attempt, we can suggest an SLO for further practice.</p><small id=\\\"hub-focus-evidence\\\">Practice suggestions are provisional and are based only on the attempts currently loaded.</small></div>\"]},{\"before\":\"          </div>\",\"after\":\"          <h3>Learning-outcome performance</h3><p class=\\\"progress-caption\\\">SLO accuracy uses answered questions from your saved practice records. A weak-area suggestion requires at least 5 answered questions, 3 distinct MCQs and 2 saved attempts for an SLO; these indicators are provisional because the source question bank remains under academic review.</p>\",\"dels\":[],\"adds\":[\"          <details class=\\\"psn-student-disclosure\\\"><summary>Learning-outcome breakdown</summary>\"]},{\"before\":\"          <div class=\\\"slo-progress-list\\\" id=\\\"progress-slos\\\"></div>\",\"after\":\"          <h3>My saved attempts</h3><p class=\\\"progress-caption\\\">The most recent 50 attempts are listed below; the SLO statistics use every record you have loaded, including older pages.</p>\",\"dels\":[],\"adds\":[\"          </details>\"]}],\"block\":\"<section data-psn-lab-discovery=\\\"student-dashboard\\\" data-workspace-panel=\\\"overview\\\"><h2>Numerical Laboratories by unit</h2><p>Public, ungraded Learn and Explore practice.</p><ul style=\\\"display:flex;flex-wrap:wrap;gap:.35rem 1.2rem;list-style:none;padding:0\\\"><li><a data-psn-lab-unit=\\\"1\\\" href=\\\"../numerical-laboratory/interface/\\\">Unit 1 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"2\\\" href=\\\"../numerical-laboratory/interface/?unit=2\\\">Unit 2 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"3\\\" href=\\\"../numerical-laboratory/interface/?unit=3\\\">Unit 3 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"4\\\" href=\\\"../numerical-laboratory/interface/?unit=4\\\">Unit 4 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"5\\\" href=\\\"../numerical-laboratory/interface/?unit=5\\\">Unit 5 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"6\\\" href=\\\"unit-06-numerical-laboratory.html\\\">Unit 6 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"7\\\" href=\\\"unit-07-numerical-laboratory.html\\\">Unit 7 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"8\\\" href=\\\"unit-08-numerical-laboratory.html\\\">Unit 8 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"9\\\" href=\\\"unit-09-numerical-laboratory.html\\\">Unit 9 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"10\\\" href=\\\"unit-10-numerical-laboratory.html\\\">Unit 10 Numerical Laboratory</a></li></ul></section><p class=\\\"hub-explanation\\\" data-workspace-panel=\\\"overview\\\"><a data-unit1-lab href=\\\"../numerical-laboratory/interface/\\\">Unit 1 Numerical Laboratory</a> · Explore interactive worked solutions</p>\",\"disclosure\":\"<section data-psn-lab-discovery=\\\"student-dashboard\\\" data-workspace-panel=\\\"overview\\\"><details class=\\\"psn-lab-shortcuts\\\"><summary>Numerical Laboratories by unit (10)</summary><p>Public, ungraded Learn and Explore practice.</p><ul class=\\\"psn-lab-shortcut-list\\\"><li><a data-psn-lab-unit=\\\"1\\\" href=\\\"../numerical-laboratory/interface/\\\">Unit 1 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"2\\\" href=\\\"../numerical-laboratory/interface/?unit=2\\\">Unit 2 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"3\\\" href=\\\"../numerical-laboratory/interface/?unit=3\\\">Unit 3 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"4\\\" href=\\\"../numerical-laboratory/interface/?unit=4\\\">Unit 4 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"5\\\" href=\\\"../numerical-laboratory/interface/?unit=5\\\">Unit 5 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"6\\\" href=\\\"unit-06-numerical-laboratory.html\\\">Unit 6 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"7\\\" href=\\\"unit-07-numerical-laboratory.html\\\">Unit 7 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"8\\\" href=\\\"unit-08-numerical-laboratory.html\\\">Unit 8 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"9\\\" href=\\\"unit-09-numerical-laboratory.html\\\">Unit 9 Numerical Laboratory</a></li><li><a data-psn-lab-unit=\\\"10\\\" href=\\\"unit-10-numerical-laboratory.html\\\">Unit 10 Numerical Laboratory</a></li></ul><p class=\\\"hub-explanation\\\" data-workspace-panel=\\\"overview\\\"><a data-unit1-lab href=\\\"../numerical-laboratory/interface/\\\">Unit 1 Numerical Laboratory</a> · Explore interactive worked solutions</p></details></section>\",\"after\":\"      </div>\\n      <p class=\\\"hub-explanation\\\" data-workspace-panel=\\\"overview\\\">First time using the portal?\"}")
PRIOR_COMPOSED_PIN = "8dfb53e1f90249c624b97f24145f7fe2b75a93ea5bdbc3b9baccc373fc00d633"

def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 403 and sha(dump(included)) == RAW_CURRENT_MAP,
         "Wrong exact R6 selected source map")
    before = dict(included)
    for path, (old, new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong exact R6 reviewed source blob: " + path)
        before[path] = old
    _, omitted = verify_h04_raw(before)
    need(omitted == set(OMITTED) and len(omitted) == 7, "Wrong dormant source exclusions")
    projected = {path: blob for path, blob in included.items() if path not in omitted}
    need(len(projected) == 396 and sha(dump(projected)) == RAW_PROJECTED_MAP,
         "Wrong exact filtered R6 selected map")
    return projected, omitted

def verify_projected_raw_selection(included):
    need(not set(OMITTED) & included.keys(), "Dormant source escaped R6 profile exclusion")
    selected, _ = verify_current_raw_selection({**included, **OMITTED})
    need(selected == included, "Wrong exact filtered R6 source map")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 460 and sha(dump(old)) == PARENT_MAP
         and old.get(RUNTIME) == RUNTIME_PIN
         and all(old.get(path) == pin for path, pin in OLD_BYTES.items())
         and all(old.get(path) == pin for path, pin in H04_CHANGES.items()),
         "Wrong exact Run18 parent map")
    need(not set(CHANGES) & set(H04_CHANGES), "R6 scope overlaps the verified live H04 copy")
    output = {**old, **CHANGES}
    need(len(output) == 460 and sha(dump(output)) == OUTPUT_MAP,
         "Wrong exact 460-file R6 output map")
    return output

def replace_once(text, old, new):
    need(text.count(old) == 1, "Wrong exact R6 retained portal anchor")
    return text.replace(old, new, 1)

def transform_portal(raw):
    need(sha(raw) == OLD_BYTES[ENTRY], "Wrong exact authenticated Run18 portal bytes")
    text = raw.decode("utf-8")
    for group in PORTAL_DELTA["groups"]:
        before = "\n".join(s for s in [group["before"], *group["dels"], group["after"]] if s is not None)
        after = "\n".join(s for s in [group["before"], *group["adds"], group["after"]] if s is not None)
        text = replace_once(text, before, after)
    need(sha(text.encode("utf-8")) == PRIOR_COMPOSED_PIN, "Prior exact R6 transformation differs")
    text = replace_once(text, PORTAL_DELTA["block"], "")
    text = replace_once(text, PORTAL_DELTA["after"],
        '      </div>\n      ' + PORTAL_DELTA["disclosure"] +
        '\n      <p class="hub-explanation" data-workspace-panel="overview">First time using the portal?')
    output = text.encode("utf-8")
    need(sha(output) == CHANGES[ENTRY], "Wrong exact R6 transformed public portal")
    return output

def derive(site, final_paths, old, retained):
    expected = expected_map(old)
    raw = set(final_paths)
    need(len(raw) == 398 and raw <= set(old) and set(CHANGES) <= raw,
         "Wrong exact raw R6 selected source and feedback paths")
    for path, pin in SOURCE_BYTES.items():
        need(sha((site / path).read_bytes()) == pin, "Wrong exact R6 source bytes: " + path)
    # The two reviewed styles already have exact target bytes in selected source.
    source_changes = set(CHANGES) - {ENTRY}
    wanted = {p: pin for p, pin in old.items() if p not in source_changes and
              (p not in raw or sha((site / p).read_bytes()) != pin)}
    need(ENTRY in wanted and RUNTIME in wanted, "Missing required authenticated retained portal or registry")
    exact(retained, wanted)
    output = {}
    for path, pin in wanted.items():
        value = b64(retained[path], 1024 * 1024)
        need(sha(value) == pin, "Wrong exact retained Run18 bytes: " + path)
        output[path] = transform_portal(value) if path == ENTRY else value
    need({p: sha(output[p]) if p in output else sha((site / p).read_bytes())
          for p in expected} == expected, "Output escaped exact R6 retained map")
    return output, set(expected) - raw

def authenticate_parent(repo, source, parent):
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run18 inventory")
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run18 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST,
         "Wrong retained Run18 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run18 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run18 manifest does not bind inputs and inventory")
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
        intent="compact_enrolled_dashboard_hub_progress_mobile_navigation_only",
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
         "Wrong exact R6 successor revision")
    verify_projected_raw_selection(included)
    need(set(final_paths) == set(included) | {BANK + name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old, mp = authenticate_parent(repo, source, data["predecessor"])
    output, additions = derive(site, final_paths, old, data["retained"])
    records = list_records(output[RUNTIME])
    need(sha(output[RUNTIME]) == RUNTIME_PIN and len(records) == len({r["id"] for r in records}) == 112,
         "Wrong retained Laboratory registry")
    shell = output[ENTRY]; verify_html(shell)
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
    need(result.returncode == 0, "Fresh independent exact owner approval required for R6 successor")
    return output, additions
