"""Compile per-activity V1 evidence into a gate ledger. Never grants approvals.

An activity is technically ready only when every applicable AI-reviewable gate
has an explicit, independently reviewed finding tied to the same candidate.
Teacher/physical/provider and publication decisions are outside this tool.
"""
import argparse
import csv
import hashlib
import json
import re
from collections import Counter
from pathlib import Path, PurePosixPath

TECHNICAL = ("science_and_scope", "worked_math_and_variants",
             "graph_and_diagram", "interaction_and_browser_accessibility",
             "rendered_layout_and_projector", "actual_a4_output")
EXTERNAL = ("qualified_teacher", "physical_classroom_and_assistive_technology",
            "rights_and_publication", "hosted_provider")
HASH = re.compile(r"[a-f0-9]{64}\Z")


def verify_evidence(root, evidence):
    path = PurePosixPath(evidence["file"])
    digest = evidence["sha256"]
    if path.is_absolute() or ".." in path.parts or not path.parts or not HASH.fullmatch(digest):
        raise ValueError("invalid evidence path or SHA-256")
    actual = (root / path).resolve()
    if not actual.is_relative_to(root.resolve()):
        raise ValueError("evidence outside review package")
    if hashlib.sha256(actual.read_bytes()).hexdigest() != digest:
        raise ValueError(f"evidence byte mismatch: {path}")


def validate_finding(finding, candidate, root):
    state = finding.get("state")
    if state not in {"partial", "blocked", "pass", "not_applicable"}:
        raise ValueError(f"invalid gate state: {state}")
    if not str(finding.get("finding", "")).strip():
        raise ValueError("missing activity-specific finding")
    if state in {"pass", "not_applicable"}:
        if finding.get("candidate") != candidate:
            raise ValueError("pass applies to a different candidate")
        reviewer, implementer = finding.get("reviewer"), finding.get("implementer")
        if not reviewer or not implementer or reviewer == implementer:
            raise ValueError("pass requires a distinct reviewer")
        if not finding.get("evidence"):
            raise ValueError("pass requires byte-pinned evidence")
    if state == "partial" and not finding.get("evidence"):
        raise ValueError("partial requires evidence to distinguish it from unreviewed")
    for evidence in finding.get("evidence", []):
        verify_evidence(root, evidence)
    return state


def compile_ledger(rows, findings, candidate, root):
    if not HASH.fullmatch(candidate):
        raise ValueError("candidate must be exactly one SHA-256")
    ids = [row["id"] for row in rows]
    if len(ids) != 112 or len(set(ids)) != 112 or set(findings) - set(ids):
        raise ValueError("expected the exact 112 unique activities; unexpected evidence ID")
    result = []
    for row in rows:
        aid = row["id"]
        evidence = findings.get(aid, {})
        if set(evidence) - set(TECHNICAL):
            raise ValueError(f"{aid}: unexpected or externally owned gate")
        gates = {gate: (validate_finding(evidence[gate], candidate, root)
                        if gate in evidence else "not_reviewed_at_this_depth")
                 for gate in TECHNICAL}
        ready = all(value in {"pass", "not_applicable"} for value in gates.values())
        external = {key: "separate_required_decision_not_recorded_here" for key in EXTERNAL}
        result.append({
            "id": aid, "unit": row["unit"], "canonical_route": row["canonical_route"],
            "base_evidence": row["v1_evidence_level"], **gates, **external,
            "ai_technical_readiness": "ready" if ready else "pending",
            "v1_acceptance": "not_granted_by_technical_ledger",
        })
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("register", "findings", "evidence_root", "output"):
        parser.add_argument(name, type=Path)
    parser.add_argument("--candidate", required=True)
    args = parser.parse_args()
    with args.register.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    findings = json.loads(args.findings.read_text(encoding="utf-8"))
    result = compile_ledger(rows, findings, args.candidate, args.evidence_root)
    with args.output.open("x", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(result[0]))
        writer.writeheader()
        writer.writerows(result)
    print(json.dumps({
        "candidate": args.candidate, "records": len(result),
        "review_depth": dict(Counter(row["base_evidence"] for row in result)),
        "technically_ready": sum(row["ai_technical_readiness"] == "ready"
                                 for row in result),
        "technical_gates": {gate: dict(Counter(row[gate] for row in result))
                            for gate in TECHNICAL},
        "grants_formal_acceptance": False,
    }, indent=2))


if __name__ == "__main__":
    main()
