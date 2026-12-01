# V343 — Unit 6 mixed practice and account-based learning roadmap

## Every newly activated unit has a contract

The requested public MCQ choices are 4, 10, 20, 30, 40, and 60. Every eligible selected unit must contribute at least one question. Tests may not invent scenario groups, silently exclude a selected unit, duplicate a question within one attempt, imply that full mock exams are available, or release official grades without human academic signoff.

**Current source status:** Unit 6 has 560 published provisional MCQs for Topics 6.1–6.7 but no released linked stimulus groups. Unit 7 has 54 independent questions, also no released linked groups. Unit 8 has published grouped scenarios, and its count must be read from the manifest (48 on main as this branch started, with a separately proposed 60-item expansion). All are self-practice, not official graded assessments.

## Automated release gate

- Static Node test covers all 255 nonempty combinations across Units 1–8 in ordinary and grouped 20-question modes (510 cases), plus all 128 combinations including Unit 6 at every supported 4–60 count with both random and grouped selection (1,536 cases).
- Scenario-only must expressly reject Unit 6 and Unit 7 rather than pretend that their independent questions are a complete source scenario. Mixed/grouped practice remains available for those units and must not fracture a real scenario from any other unit.
- Actual-bank Chromium test on desktop / 390px / 320px covers those same 510 subset/mode combinations, 768 Unit6 grouped/count combinations, 128 Unit6 scenario rejections, and student launches with Unit6 alone, U1+U6, U3+U6+U8, and all eight units.
- The manifest-derived inventory is checked against every published unit's activation, Builder and Engine loaders, and catalog count. A newly released ninth unit without simultaneous activation must fail CI rather than disappear from the sidebar.
- Retain the mandatory protected merge gate, source provenance, science holds and score-saving restrictions. A successful PR merge does not independently prove successful GitHub Pages deployment.

## Honest current feature limitations

- The Full FBISE blueprint selection is currently a **plan preview only**, not a working 80-MCQ + descriptive examination generator. Do not launch an incomplete paper and call it official. The six selectable 4–60 MCQ practice sizes are the current supported test runs; requested filters may appropriately reduce availability.
- A verified Firebase sign-in, an independent Grade XI pilot enrollment, and a verified-account header already exist. The manual saved-attempt feature is currently Unit 1/2 single-unit only. It does not yet save mixed tests or provisional Unit7/8 cloud grades.
- The browser's existing recent-question memory stores only the latest four lists of IDs PER unit combination. It is local to that browser, not a logged-in student history, cross-combination filter, or cross-device progress tracker.
- Teacher provisioning and classroom roster checks have been rehearsed with emulator-only server scripts. The real teaching roster/gradebook is NOT production-enabled; login UI alone cannot enforce class ownership or protect public GitHub question answers.

## Controlled roadmap: student identity and attempts

1. **Account-aware session schema and preview**: immutable bank/question IDs, syllabus units, examMode=self-practice, optional teacher-assigned mode, owner UID, an opaque idempotent session ID, answer-change checkpoints, startedAt and completedAt, bank version and minimal summary. Never save a password, token, raw bank answer text, or arbitrary profile information.
2. **Verified access and privacy rules**: obtain the current owner-side production Rules snapshot; design explicit Firebase emulator tests for UID isolation, email verification, Grade XI enrollment, independent vs assigned student, teacher membership revocation, disabled accounts, retry/deduplication, and denial of cross-class access. Do not trust client-declared class IDs or roles. Secure backend/server checks are needed for admin-owned teacher rosters.
3. **Autosave pilot**: start, checkpoint and finish events; idempotent writes; offline/retry indication; transparent incomplete/complete history; opt-in appropriate consent and data retention. Release to enrolled verified learners in a separate approved PR, not in this provisional QC PR. Provisional results can only become cloud-saved ungraded history after an explicit safety-policy and Firebase Rules change; they must remain distinct from official school grades.
4. **Learner personalization**: use account-wide recent IDs across every selected combination, proportional topic coverage and SLO weak/strong recommendations when per-item SLO verification exists; use spaced repetition rather than pretending that zero repetition is always optimal. Student history is student-private unless an authorized teacher-class policy specifically grants limited access.
5. **Production dashboards**: master class/unit/stage source inventory, unique question-ID crosswalk, MCQ source provenance and held items, tests and audit outcomes, and human QC status. Seven stages: MCQs; end-unit numericals; worked examples and assignments; SRQs; ERQs; simulations/interactive numerical labs; complete topic SLO notes. Do not postpone scientific and source/SLO QA until notes stage.

## Academic and student-data guardrails

No bank data, MCQ answer, correction, SLO certification, source fingerprint, login permission, Firebase Rule, teacher role, cloud-write policy or user record changes in this PR. Unit6/7 scenario mode stays unavailable until a source-verified complete stimulus group is intentionally released. Existing provisional academic status is unchanged.
