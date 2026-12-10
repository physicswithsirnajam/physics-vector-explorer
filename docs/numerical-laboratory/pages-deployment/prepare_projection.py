"""Compose exact approved Unit 2 records locally. Unresolved decisions stay out."""

import argparse
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from content_repository import INPUT_LIMITS, unique_fields
from cumulative_release import exact


def canonical(data):
    return json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False).encode("utf-8")


def load(path, expected, limit):
    with path.open("rb") as source:
        raw = source.read(limit + 1)
    if len(raw) > limit or not exact(expected, 64) or hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError("Input size or exact fingerprint does not match")
    return json.loads(raw, object_pairs_hook=unique_fields)


def decision_ok(decision, authority):
    keys = {"status", authority, "date", "evidence"}
    if not isinstance(decision, dict) or set(decision) != keys:
        raise ValueError("Incomplete academic or rights decision")
    if decision["status"] not in ("approve", "hold", "pending"):
        raise ValueError("Unexpected decision status")
    if decision["status"] != "approve":
        return False
    if (not all(isinstance(decision[key], str) and decision[key].strip() for key in keys)
            or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", decision["date"])):
        raise ValueError("An approved decision requires named authority and exact evidence")
    date.fromisoformat(decision["date"])
    return True


def project(draft, decisions, manifest_pin, reviewed_models):
    if (draft.get("schema") != "psn-unit2-review-v1" or draft.get("ownerReview") != "pending"
            or draft.get("publicationRights") != "pending" or set(decisions) != {"manifest_sha256", "records"}
            or decisions["manifest_sha256"] != manifest_pin):
        raise ValueError("Expected decisions for the exact held manifest")
    records = draft["records"]
    review = decisions["records"]
    if not isinstance(review, list) or len(review) != len(records) or len(records) != 11:
        raise ValueError("Expected decisions for all eleven exact records")
    indexed = {row["source_id"]: row for row in review}
    if len(indexed) != len(records):
        raise ValueError("Duplicate activity decision")
    selected = []
    for record in records:
        source_id = record["source"]["id"]
        approval = indexed.pop(source_id, {})
        if (set(approval) != {"source_id", "sha256", "academic", "rights"}
                or approval["sha256"] != hashlib.sha256(canonical(record)).hexdigest()
                or record["source"]["status"] != "teacher_review_required"
                or record["source"]["teacherReviewRequired"] is not True):
            raise ValueError("Activity review fingerprint or hold differs")
        academic = decision_ok(approval["academic"], "reviewer")
        rights = decision_ok(approval["rights"], "authority")
        if academic and rights:
            source = dict(record["source"], status="approved_for_publication", teacherReviewRequired=False)
            selected.append(dict(record, source=source))
    if not selected or {row["source"]["id"]: row["model"] for row in selected} != reviewed_models:
        raise ValueError("Selected records must match the separately reviewed production allowlist")
    return selected


def write_projection(args):
    root = Path(__file__).resolve().parents[3]
    if (not exact(args.source, 40)
            or subprocess.check_output(["git", "-C", root, "rev-parse", "HEAD"], text=True).strip() != args.source
            or subprocess.check_output(["git", "-C", root, "status", "--porcelain"])):
        raise ValueError("Use the exact clean source checkout")
    output = args.output.resolve()
    if output.exists() or output.is_relative_to(root):
        raise ValueError("Use a fresh private output directory outside the source checkout")
    contracts = root / "local-dev/math-foundation/interface/units.cjs"
    models = json.loads(subprocess.check_output(
        ["node", "-e", "process.stdout.write(JSON.stringify(require(process.argv[1])[2].models))", str(contracts)]))
    draft = load(args.manifest, args.manifest_sha, 4 * 1024 * 1024)
    decisions = load(args.decisions, args.decisions_sha, 256 * 1024)
    selected = project(draft, decisions, args.manifest_sha, models)
    unit1 = load(args.unit1, args.unit1_sha, INPUT_LIMITS["unit1.json"])
    unit5 = load(args.unit5, args.unit5_sha, INPUT_LIMITS["unit5.json"])
    if (unit1.get("schema") != "psn-unit1-student-v1" or len(unit1.get("records", [])) != 15
            or unit5.get("schema") != "psn-unit5-feedback-v1"):
        raise ValueError("Expected the complete previously approved Unit 1 and Unit 5 envelopes")
    unit1_bytes = canonical(dict(unit1, revision=args.source))
    expansion = {"schema": "psn-lab-expansion-v1", "revision": args.source,
                 "baseProjectionSha256": hashlib.sha256(unit1_bytes).hexdigest(),
                 "units": [{"unit": 2, "ownerReview": "approved_student_release",
                            "publicationRights": "cleared_for_publication", "records": selected}]}
    buffers = {"unit1.json": unit1_bytes, "unit5.json": canonical(dict(unit5, revision=args.source)),
               "expansion.json": canonical(expansion)}
    if any(len(data) > INPUT_LIMITS[name] for name, data in buffers.items()):
        raise ValueError("Projected inputs exceed the established limits")
    with TemporaryDirectory(prefix=".projection-", dir=output.parent) as work:
        stage = Path(work) / "envelopes"
        stage.mkdir(mode=0o700)
        for name, data in buffers.items():
            with (stage / name).open("xb") as target:
                target.write(data)
            (stage / name).chmod(0o600)
        stage.rename(output)
    print(f"Prepared {len(selected)} eligible Unit 2 records for independent signed staging review.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True)
    for name in ("manifest", "decisions", "unit1", "unit5"):
        parser.add_argument("--" + name, type=Path, required=True)
        parser.add_argument("--" + name + "-sha", required=True)
    parser.add_argument("--output", type=Path, required=True)
    try:
        write_projection(parser.parse_args())
    except (ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError):
        parser.exit(1, "Projection preparation failed. No release was authorized.\n")
