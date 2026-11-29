# V316 — Unit 7 private teacher review workflow (offline)

## Purpose

V315 recorded the source-key science screening of 12 Unit 7 questions, with **one compulsory wording hold** and **four optional improvement flags**. The teacher has a separately generated private JSON file named unit07-v315-private-teacher-science-decisions.json. All 12 teacherDecision fields were initially PENDING.

V316 adds a self-contained offline HTML reviewer. **No original question, answer key, explanation, or private teacher comment is committed to public GitHub.**

## Teacher instructions (no coding required)

1. Download tools/grade11-unit7-v316-offline-teacher-review.html from GitHub as a .html file and open it locally in Chrome, Edge or Firefox.
2. Select the V315 private teacher-decision JSON from your computer. This local tool performs no network requests and does not save to localStorage or a remote database.
3. Review all 12 questions, four A–D options, source key, explanation, flagged issues and possible corrections.
4. Choose a teacherDecision and enter a teacherComment for each question. For **Topic 7.3 Q29**, either explicitly HOLD_FOR_REVISION or APPROVE_DERIVED_REWORDING with a precise explanation. Repeated wire-extension measurements must occur at the **same applied load**.
5. Select Export reviewed JSON (private). The downloaded unit07-v315-private-teacher-science-decisions-reviewed.json stays on your own computer until you choose to share it. **Return it privately in ChatGPT, never in the public GitHub repository.**
6. Optional local CLI validation: node scripts/validate_grade11_unit7_v316_teacher_packet.cjs <path-to-private-json>. The CLI prints only review counts and approval flags, not source keys or comments.

## Safety and academic conditions

- Original stems and private answer letters do not appear anywhere in this PR. CI browser tests use fabricated synthetic questions.
- The HTML has a restrictive Content Security Policy, no remote scripts, fetch, persistent browser storage or third-party assets; all uploaded content is rendered with textContent.
- No UI state or editor selection can release, grade, certify or upload any question.
- KEEP_AS_ENRICHMENT never certifies an individual summative SLO. APPROVE_DERIVED_REWORDING requires a separately checked exact revised question before release.
- A completed packet is only ready for a **subsequent private human-review step**. A later explicit and separately reviewed PR is necessary before any new provisional student practice questions appear.
- High-stakes or school-scored use requires separate independent qualified teacher and school authorization.

## Unchanged student state

| Bank | Current live count |
| --- | ---: |
| Units 1–6 provisional MCQs | 2,250 |
| Unit 7 ungraded provisional MCQs | 42 |
| Unit 7 V314/V315 candidates (unpublished; within 198 below) | 12 |
| Unit 7 original topic MCQs still unpublished | 198 |
| Separate original NBF Unit 7 exercises held | 34 |
| Unit 8 live MCQs | 0 |
| All-unit Test Builder total | **2,292** |

## V316 tests

- scripts/test_grade11_v316_offline_teacher_decisions.cjs: synthetic schema, Q29 hold, source-ID cross-check, privacy assertions and unchanged portal counts.
- scripts/test_grade11_v316_offline_teacher_browser_qa.cjs: real Chromium import, review, export and zero network requests.
- Existing V312 / V314 / V315 source and release boundaries are retained in CI.

All source-key science findings remain provisional pending formal independent academic signoff.
