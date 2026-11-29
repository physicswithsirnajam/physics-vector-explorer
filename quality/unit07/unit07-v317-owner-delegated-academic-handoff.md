# V317 — Unit 7 next12: owner-delegated review decisions (keyless)

## Scope and authority

On 29 November 2026, after V316 merged, the owner asked the assistant to perform all required review and corrections on their behalf. The assistant retrieved and independently re-opened all **three owner-original Word question banks**, verified each document's SHA-256 against the existing V314 academic ledger, and checked all **12 original question rows and answer-table entries**. **No original Word answer or question has been modified.**

This is an **owner-delegated AI-assisted science and technical review**. It is **not** an independent qualified human teacher review, official FBISE item SLO/cognitive certification, school-scored authorization, or legal/board endorsement.

## Decisions — no source keys or complete stems in public repository

| Topic / original question numbers | Decision | Rationale |
| --- | --- | --- |
| 7.1 Q27, Q28, Q29 | KEEP_UNCHANGED | Science and source choices consistent; Q27 overlaps the existing lattice/unit-cell practice concept |
| 7.1 Q32 | KEEP_AS_ENRICHMENT | Natural/synthetic polymer origin correct, but not direct official B-22 structural distinction |
| 7.2 Q32 | KEEP_UNCHANGED | Permanent set past elastic limit correctly described |
| 7.2 Q35 | KEEP_AS_ENRICHMENT | Ductility supports but does not independently satisfy the whole B-26 learning demand |
| 7.2 Q41 and Q42 | KEEP_UNCHANGED | Original source letter and SI force/stress arithmetic independently checked |
| 7.3 Q29 | APPROVE_DERIVED_REWORDING | **Compulsory before provisional standalone release:** repeat extension measurements at the **same fixed applied load**, not an average of loads at different values |
| 7.3 Q30 | KEEP_UNCHANGED | Correct gauge-length rationale; avoid duplication in very short practice sessions |
| 7.3 Q41 and Q43 | KEEP_UNCHANGED | Original source elastic-energy calculations verified for linear / Hooke-law loading |

The precise Q29 revised stem, option B and explanation are stored only in the private reviewed JSON linked in the owner's ChatGPT response. The original Word question and key **remain unchanged**; later student-facing practice must implement a labelled, source-linked derived copy and confirm its one-correct-answer property.

## Decision tally and next release gate

- **9 KEEP_UNCHANGED**, **2 KEEP_AS_ENRICHMENT**, **1 APPROVE_DERIVED_REWORDING**; **10 core + 2 enrichment** for any *future* self-practice release.
- Private decision packet remains outside public GitHub, not in this PR and not in any CI job.
- **Unit 7 remains 42 ungraded published MCQs; all-unit Test Builder remains 2,292. Unit 8 remains zero MCQs.**
- **198 original topic MCQs** (including these 12) and **34 distinct NBF end-exercise questions** are still held in this PR.
- No Class Test mode, high-stakes scoring, Firebase grades, individual official SLO mastery tags, or other releases are authorized.
- A **separate, strictly tested browser-practice release PR** may implement 12 owner-authorized provisional items after inspecting the private corrected variant and original source. That PR must update all live counts and access copy atomically, preserve previous adapters, and pass real-browser source-loading and regression checks.

## QA

`scripts/test_grade11_v317_unit7_delegated_decisions_no_release.cjs` checks the exact V314 source record hashes and V315 issue matrix, unique 12 IDs, 9/2/1 decisions and 10/2 practice-use plan, Q29 hard correction requirement, no keys/source stems/comments, and unchanged live 42/2,292 numbers. Existing V316 / V315 / V314 / V312 historical tests continue to run in CI.

**The teacher-review screen is no longer a prerequisite for the owner to complete these delegated decisions**, but the offline reviewer remains available for later human feedback. Do not infer a human science signature from the assistant's decision fields.
