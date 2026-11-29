# V311 — Validate a V310 teacher review export without treating it as approval

## Why V311 exists

V310 (PR #413) was merged on 29 November 2026. The offline review packet contains 12 source-matched, **unpublished** Unit 7 MCQs; it lets a teacher enter science/key, scope and provisional cognitive/SLO suggestions, then save a **local JSON draft**. That draft is **not a teacher signature, academic certification or student release**.

V311 adds a strictly source-linked **private local intake validator** that can review such a JSON draft for completeness and integrity, while blocking any attempt to claim authorization by changing a Boolean flag.

## How to use

1. Download the previously produced V310 workflow artifact **grade11-v310-unit7-12-offline-teacher-review**, open its HTML offline and review the 12 questions against the original keyed Word sources, NBF textbook pages and FBISE framework.
2. Enter the actual reviewer identity, review date, decisions and comments. Export **unit07-v310-teacher-draft-decisions.json**. This stays on the teacher's device, not in the repository.
3. If using Node.js in a trusted local copy of this repository, run this command using **absolute file paths outside the repository**:

   `node scripts/grade11_unit07_v311_validate_teacher_draft.cjs --input "/private/path/unit07-v310-teacher-draft-decisions.json" --output "/private/path/v311-review-audit.json"`

   Both paths must be outside the public website checkout. The output report is created with restricted filesystem permissions and cannot overwrite an earlier report. It contains **only source IDs, issue codes and aggregate counts**, not reviewer name, notes, question text, options, keys, or student information.

4. If you do not have Node.js or prefer not to run a command, you can share the draft with the project reviewer through an agreed **private** channel. Do not commit completed teacher drafts, names, private comments, or audit reports to the public GitHub repository.

## What a valid draft means

- **VALID and NOT READY:** A genuine V310 draft with missing reviewer name/date, incomplete source science/scope decisions, a correction request, deferred/out-of-scope question or unacknowledged Fig. 7.14 caution may be structurally valid **without being ready**. This is normal for a work in progress.
- **INVALID:** Unknown/repeated source question IDs, a mismatched 64-character original QC source fingerprint, tampered total/count, unsupported choices, oversized fields, or any attempt to set teacher-signoff, official FBISE, student-release or school-scoring flags to `true`.
- **READY FOR INDEPENDENT HUMAN VERIFICATION — NOT APPROVED:** All twelve have source-key-supported science and core/enrichment scope decisions, the reviewer name/date are supplied, and both Fig. 7.14-related questions have a teacher note. **This means only that a qualified teacher can now inspect the evidence.** The validator itself does not validate the authenticity of the teacher identity, source keys, scope, cognitive tags, SLOs, or any physical signature.

A real named teacher/owner must independently review the Word source and book evidence, determine corrections and approved question-level SLO/cognitive codes, and explicitly authorize a later limited ungraded-practice release in a **separate PR**. No V311 output can promote a question or unlock a grade.

## What V311 cannot do

It does not read or modify Firebase, student results, Build Your Test, the first 30 released Unit 7 MCQs, V308 original staged MCQs, or the V309 review register. No actual teacher decisions were provided when this validator was developed. All GitHub CI test decisions are explicitly synthetic **temporary fixtures** created only to test validation behavior; they are not real human reviews.

Public bank remains **2,280 total (2,250 earlier units + 30 Unit 7)**. The 12 staged questions remain part of the **210 unreleased Unit 7 topic MCQs**; all 34 NBF original exercises and the Unit 8 MCQ bank remain unpublished.

## Quality safeguards checked by CI

- V310 draft schema, no unauthorized extra keys or oversized text.
- Exact twelve original V308 IDs and SHA-256 row fingerprints; correct source-stage and V309 review references.
- Accepted science/scope/cognitive choices, real calendar dates, consistent decision counts.
- Incomplete drafts are accepted as incomplete without fabricated teacher approvals.
- Malicious approval claims are rejected, including any attempt to set official SLO, independent teacher-science, student-release or school-scoring flags to `true`.
- Correction requests and deferrals are prominently flagged; the source's Fig. 7.14 axis problem is not silently ignored.
- Reports omit reviewer identity and private comments. No report can be written inside the public website repo or overwrite an existing report.
- V308/V309/V310 hold checks and the original published-bank count remain unchanged.
