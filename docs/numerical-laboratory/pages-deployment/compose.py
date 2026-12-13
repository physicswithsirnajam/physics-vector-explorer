"""Compose verified student-only inputs before inventory approval and packaging."""
import hashlib
import json
from pathlib import Path
import re
import subprocess

BANK = "question-bank/grade-11/"
STUDENT = ("unit-05-v50-16-student.json", "unit-05-v51-16-student-b.json")
KEYS = ("unit-05-v50-16-teacher-key.json", "unit-05-v51-16-teacher-key-b.json")
FEEDBACK = ("unit-05-set-a-student-feedback.json", "unit-05-set-b-student-feedback.json")
RESTRICTED = {
    *(BANK + path for path in (*KEYS, "unit-05-v52-descriptive-teacher-key.json")),
    *("portal/" + path for path in (
        "unit-05-mcq-key.html", "unit-05-mcq-key.js",
        "unit-05-mcq-set-b-key.html", "unit-05-mcq-set-b-key.js",
        "unit-05-descriptive-teacher.html", "unit-05-descriptive-teacher.js",
        "unit-05-projector-discussion.html", "unit-05-projector-discussion-v53.js",
        "unit-05-projector-discussion-v53.css", "unit-07-original-exercise-teacher-worklist-v218.html",
    )),
}
LAB_REPLACE = {
    "portal/learning-catalog.json", "student-guide.html",
    *("portal/" + path + ".html" for path in (
        "unit-01", "unit-01-study-guide", "unit-01-assignments-v210", "unit-01-numericals",
        "textbook-exercise-status-v216", "textbook-resource-finder", "slo-study-finder",
        "index", "exam-quick-access", "unit-01-descriptive", "simulations",
    )),
}
LAB_ADD = {
    *("numerical-laboratory/" + path for path in (
        "lab.css", "catalog.js", "math.js", "model-views.js", "models.js", "uncertainty.js", "unit1-methods.js",
    )),
    *("numerical-laboratory/interface/" + path for path in (
        "index.html", "approved-activities.js", "catalogue.js", "completion-views.js",
        "interface.css", "interface.js", "stage-links.css", "uncertainty-views.js",
    )),
}


def decode(data):
    def unique(pairs):
        result = dict(pairs)
        if len(result) != len(pairs):
            raise ValueError("Duplicate JSON property")
        return result
    return json.loads(data, object_pairs_hook=unique)


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()


LEGACY_INPUT_LIMIT = 192_000
CUMULATIVE_EXPANSION_LIMIT = 4 * 1024 * 1024


def verified_input(path, digest, limit=LEGACY_INPUT_LIMIT):
    if not path or not re.fullmatch(r"[a-f0-9]{64}", digest or ""):
        raise ValueError("A separate owner-pinned content SHA-256 is required")
    with path.open("rb") as source:
        data = source.read(limit + 1)
    if len(data) > limit or hashlib.sha256(data).hexdigest() != digest:
        raise ValueError("Content input does not match its approved bytes")
    return data


def replace(text, old, new, count=1):
    if text.count(old) != count:
        raise ValueError("A reviewed portal composition anchor changed")
    return text.replace(old, new)


def trim(text, pattern, count, replacement=""):
    result, removed = re.subn(pattern, replacement, text)
    if removed != count:
        raise ValueError("A reviewed teacher-resource anchor changed")
    return result


def unit5(site, data, commit):
    envelope = decode(data)
    if (not isinstance(envelope, dict) or set(envelope) != {"schema", "revision", "sets"}
            or envelope["schema"] != "psn-unit5-feedback-v1" or envelope["revision"] != commit
            or not isinstance(envelope["sets"], dict) or set(envelope["sets"]) != {"A", "B"}):
        raise ValueError("Expected a revision-bound Unit 5 feedback projection")
    generated = {}
    for label, student, filename in zip(("A", "B"), STUDENT, FEEDBACK, strict=True):
        source = decode((site / (BANK + student)).read_bytes())["questions"]
        allowed = {question["id"]: {option["id"] for option in question["options"]} for question in source}
        rows = envelope["sets"][label]
        if not isinstance(rows, list) or len(rows) != len(allowed) or len(rows) != 16:
            raise ValueError("Exactly sixteen student feedback rows per Unit 5 set are required")
        result = {}
        for row in rows:
            if (not isinstance(row, dict) or set(row) != {"id", "correctOptionId", "explanation"}
                    or not all(isinstance(value, str) for value in row.values())
                    or row["id"] in result or row["correctOptionId"] not in allowed.get(row["id"], ())
                    or not row["explanation"].strip() or len(row["explanation"]) > 2000
                    or "<" in row["explanation"] or ">" in row["explanation"]):
                raise ValueError("Invalid or unmatched Unit 5 student feedback row")
            result[row["id"]] = row
        generated[BANK + filename] = json_bytes({
            "schema": "psn-unit5-student-feedback-v1", "companionStudentBank": student,
            "items": [result[question["id"]] for question in source],
        })

    adapter = "shared/practice-bank-adapter-v55.js"
    code = (site / adapter).read_text()
    for old, new in zip(KEYS, FEEDBACK, strict=True):
        code = replace(code, old, new)
    code = replace(code, """ * This PUBLIC adapter may load the PUBLIC Unit 5 worked teacher keys:
 * it must never be used to implement a secured exam or concealed answer key.""",
                   " * Unit 5 feedback is public, ungraded and inspectable in the browser.")
    code = replace(code, """  need(key?.grade===11&&key.unit===5&&key.publicResource===true&&key.notSecured===true&&key.officialFBISEKey===false,'Unit 5 key must be labelled publicly accessible and non-official');""",
                   """  need(key?.schema==='psn-unit5-student-feedback-v1','Unit 5 student feedback format');""")
    code = replace(code, "key.answerKeys", "key.items", 2)
    code = replace(code, """Array.isArray(a.workedSteps)&&a.workedSteps.length>=1&&a.workedSteps.every(x=>typeof x==='string'&&x.trim())""",
                   """typeof a.explanation==='string'&&a.explanation.trim()""")
    code = replace(code, "a.workedSteps.join(' ')", "a.explanation")
    generated[adapter] = code.encode()

    restricted_names = "|".join(re.escape(Path(path).name) for path in sorted(RESTRICTED))
    for name in ("unit-05", "exam-quick-access", "unit-05-fbise-audit", "textbook-exercise-status-v216",
                 "unit-05-mcq-practice", "unit-05-mcq-set-b", "unit-05-descriptive-student"):
        path = "portal/" + name + ".html"
        html = (site / path).read_text()
        if name == "unit-05":
            html = trim(html, rf'(?s)<article class="card">(?:(?!</article>).)*?href="\./(?:{restricted_names})"(?:(?!</article>).)*?</article>\n?', 4)
            for claim in (" and their separate public worked teacher keys", " and a public teacher marking key",
                          " A separate step-by-step public teacher projector viewer is now available for after-practice discussion."):
                html = replace(html, claim, "")
        elif name == "exam-quick-access":
            html = trim(html, rf'<li><a href="\./(?:{restricted_names})"[^>]*>.*?</a></li>', 3)
            html = trim(html, r'<section class="resource-group" data-kind="answers"><h3>Short and long responses</h3><ul></ul></section>\n?', 1)
        elif name == "textbook-exercise-status-v216":
            html = trim(html, rf' <a href="\./(?:{restricted_names})"[^>]*>.*?</a>', 1)
        elif name in {"unit-05-mcq-practice", "unit-05-mcq-set-b"}:
            html = trim(html, r'<p class="muted teacher-link">.*?</p>', 1,
                        '<p class="muted">For public, ungraded MCQ feedback, open the <a href="../build-your-physics-test.html?unit=5">Unit 5 Test Builder</a>.</p>')
        elif name == "unit-05-fbise-audit":
            html = trim(html, r'<p class="boundary"><strong>Current publication status:</strong>.*?</p>', 1,
                        '<p class="boundary"><strong>Current publication status.</strong> Unit 5 study, simulations, '
                        'student practice papers and ungraded MCQ feedback are available. Classroom marking resources are managed by the teacher.</p>')
        elif name == "unit-05-descriptive-student":
            html = replace(html, "This page <strong>never loads the separate teacher key</strong>.",
                           "Your teacher manages feedback for this paper.")
        generated[path] = html.encode()

    path = "portal/learning-catalog.json"
    catalog = decode((site / path).read_bytes())
    removed = {item["id"] for item in catalog["resources"] if re.search(restricted_names, item.get("href", ""))}
    if len(removed) != 4:
        raise ValueError("Unexpected Unit 5 catalog restriction count")
    catalog["resources"] = [item for item in catalog["resources"] if item["id"] not in removed]
    for grade in catalog["grades"]:
        for unit in grade["units"]:
            if "resourceIds" in unit:
                unit["resourceIds"] = [item for item in unit["resourceIds"] if item not in removed]
    generated[path] = json_bytes(catalog)

    path = "question-bank/manifest.json"
    manifest = decode((site / path).read_bytes())
    unit = next(unit for grade in manifest["grades"] for unit in grade["units"] if grade["grade"] == 11 and unit["unit"] == 5)
    unit.pop("publicTeacherKeyFiles")
    unit["studentFeedbackFiles"] = ["grade-11/" + filename for filename in FEEDBACK]
    generated[path] = json_bytes(manifest)

    path = "portal/unit-05-slo-audit.json"
    audit = decode((site / path).read_bytes())
    for field in ("teacherAnswerKeyPage", "teacherKeyBank", "teacherAnswerKeyPageB", "teacherKeyBankB",
                  "teacherAnswerKeyPages", "descriptivePracticeTeacherPage", "descriptivePracticeTeacherKey"):
        audit.pop(field)
    audit.update(teacherAnswerKeyPublished=False, teacherAnswerKeyStatus="teacher-managed")
    audit["academicRisk"] = replace(audit["academicRisk"], " and a PUBLIC after-practice teacher marking key", "")
    audit["assessmentPublicationGate"] = [text for text in audit["assessmentPublicationGate"]
                                          if "separately accessed public teacher key" not in text]
    audit["descriptivePractice"]["teacherKeyPublicNotSecured"] = False
    generated[path] = json_bytes(audit)
    if any(re.search(restricted_names, value.decode()) for value in generated.values()):
        raise ValueError("A staged resource still refers to a restricted filename")
    return generated


LAB_EXPANSION_ADD = {"numerical-laboratory/vectors.js"}
LAB_EXPANSION_REPLACE = {"portal/unit-02.html", "portal/unit-02-numericals.html"}
LAB_MOTION_ADD = {"numerical-laboratory/motion-review.js", "numerical-laboratory/motion-formulas.js"}
LAB_MOTION_REPLACE = {"portal/unit-03.html", "portal/unit-03-numericals.html"}
LAB_ROTATION_ADD = {"numerical-laboratory/rotation-practice.js", "numerical-laboratory/rotation-formulas.js"}
LAB_ROTATION_REPLACE = {"portal/unit-04.html"}
LAB_WORK_REPLACE = {"portal/unit-05.html"}


def laboratory(source, site, data_file, commit, digest, expansion_file=None, expansion_digest=None):
    builder = source / "local-dev/math-foundation/interface/release-overlay.cjs"
    if not builder.is_file():
        raise ValueError("The reviewed Laboratory release code is missing")
    bridge = """
const fs = require('node:fs'), path = require('node:path');
const [builder, src, site, input, revision, digest, expansionFile, expansionDigest] = process.argv.slice(1);
const {readApprovedProjection, readApprovedExpansion, assembleOverlay} = require(builder);
const records = readApprovedProjection(fs.readFileSync(input), revision, digest);
if (records.length !== 15) process.exit(1);
const expansion = expansionFile
  ? readApprovedExpansion(fs.readFileSync(expansionFile), revision, expansionDigest, digest) : [];
const output = assembleOverlay(records, name => fs.readFileSync(path.join(
  name.startsWith('local-dev/') ? src : site, name), 'utf8'), expansion);
process.stdout.write(JSON.stringify({units:expansion.map(({unit})=>unit.number), files:Object.fromEntries(output)}));
"""
    arguments = ["node", "-e", bridge, str(builder), str(source), str(site), str(data_file), commit, digest]
    if expansion_file:
        arguments.extend([str(expansion_file), expansion_digest])
    execution = subprocess.run(arguments, capture_output=True, check=False)
    if execution.returncode:
        raise ValueError("The complete revision-bound Laboratory projection failed validation")
    result = decode(execution.stdout)
    contents = result["files"]
    expected = LAB_REPLACE | LAB_ADD
    if expansion_file:
        expected |= LAB_EXPANSION_REPLACE | LAB_EXPANSION_ADD
    if 3 in result["units"]:
        expected |= LAB_MOTION_REPLACE | LAB_MOTION_ADD
    if 4 in result["units"]:
        expected |= LAB_ROTATION_REPLACE | LAB_ROTATION_ADD
    if 5 in result["units"]:
        expected |= LAB_WORK_REPLACE
    if contents.keys() != expected or not all(isinstance(item, str) for item in contents.values()):
        raise ValueError("Laboratory composition returned an unexpected file list")
    return {name: content.encode() for name, content in contents.items()}
