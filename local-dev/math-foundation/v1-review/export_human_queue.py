"""Export unapproved teacher/physical review batches from the exact V1 register."""
import argparse
import csv
from collections import defaultdict
from pathlib import Path
import re

READY = "ai_technical_review_ready_risk_based"
SCOPE = "protected Run14 preserved"
COLUMNS = ("batch", "activity_id", "title", "canonical_route", "integration",
           "candidate_head", "teacher_decision", "physical_projector", "physical_printer", "assistive_technology",
           "rights_clearance", "hosted_enforcement", "publication_authorized")


def queue(register, head):
    if not re.fullmatch(r"[a-f0-9]{40}", head):
        raise ValueError("Use the full reviewed draft revision.")
    with register.open(encoding="utf-8", newline="") as handle:
        rows = list(csv.DictReader(handle))
    if len(rows) != 112 or len({row["id"] for row in rows}) != 112:
        raise ValueError("Expected the complete unique activity inventory.")
    units = defaultdict(list)
    for row in rows:
        if row["v1_evidence_level"] != READY:
            continue
        if row["v1_full_review"] != "human_review_pending" or SCOPE not in row["v1_deployment"]:
            raise ValueError("Do not seed or overwrite human decisions.")
        m = re.fullmatch(r"Unit (10|[1-9])", row["unit"])
        if not m:
            raise ValueError("Unexpected unit scope.")
        units[int(m.group(1))].append(row)
    for unit, entries in sorted(units.items()):
        for i, row in enumerate(entries):
            batch = f"U{unit:02d}-{i//10+1:02d}"
            yield (batch, row["id"], row["title"], row["canonical_route"],
                   row["v1_integration"], head, "pending", "pending", "pending", "pending",
                   "separate review", "not validated", "no")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("register", type=Path)
    parser.add_argument("head")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    rows = list(queue(args.register, args.head))
    with args.output.open("x", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(COLUMNS)
        writer.writerows(rows)
    print(f"{len(rows)} eligible private technical records; {len({r[0] for r in rows})} unit batches; no approvals.")


if __name__ == "__main__":
    main()
