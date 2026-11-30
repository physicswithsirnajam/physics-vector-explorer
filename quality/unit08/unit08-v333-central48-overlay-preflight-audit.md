# V333 — Preflight for the Unit 8 central Test Builder expansion (36 + 12 = 48)

**Release status: NOT ACTIVE.** The V333 adapter is staged and intentionally absent from student-facing HTML/JS. This PR does not raise the public Test Builder total, change the catalogue, change the source bank, modify authentication, or create any school-scored assessments.

## Why this separate step is important

V326 required extensive repair because numerous historical CI jobs enforced the older six/seven-unit and 2,304-item inventory. V332 successfully made twelve new source-checked guidebook Topic 8.1 questions public as **standalone ungraded practice**. Moving those items into central Test Builder will change counts in the planner, manifest, lesson cards, Student Guide, Practice Engine and old regressions. This preflight isolates the scientific item transformation from that broad navigation/counter release.

## Provenance and accepted questions

- Unit 8 source: user-supplied NBF Grade XI textbook, printed pp. 128–131, and user-supplied College Physics Federal XI guidebook pp. 254–259, already reviewed during V331. No new textbook transcription is made in V333.
- V331 author draft remains: `quality/unit08/unit08-v331-first12-guide-anchored-teacher-qc-candidates.json`.
- V332 publicly released independent study set remains: `question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json`, with four options, original answers and **two explicit worked steps per question**.
- V326 existing original 36 remain intact: `question-bank/grade-11/unit-08-v326-36-provisional-practice.json`.
- The staged overlay fetches the V332 source, refuses changed identities/answers/flags, carries the same twelve question IDs and keys, safely escapes explanation text, and derives central *ungraded* display items without rewriting either source.

## Prospective totals (NOT yet live in Test Builder)

| Resource | Currently in Test Builder | Proposed after a later activation PR |
|---|---:|---:|
| Units 1–6 | 2,250 | 2,250 |
| Unit 7 | 54 | 54 |
| Unit 8 | 36 | 48 |
| **Total** | **2,340** | **2,352** |

The V326 **three original four-question scenario groups**, and all 36 original stems/options/correct keys/explanations remain identical. V332's twelve added Topic 8.1 questions are standalone (not a new stimulus group). The future release would retain exactly three scenario groups and twelve stimulus-linked questions.

## Academic and data-security boundaries

- Original Unit8 publisher end exercises: **50 still held**. Earlier independent unsigned alternatives: **14 still held**.
- Unit7 original unpublished topic questions: **186 still held**, original NBF end questions **34 still held**.
- School-scored release, Firebase result storage, secure exam mode, independent qualified human science certification and official item-level FBISE SLO/cognitive mapping: **NOT enabled or claimed**.
- The V332 standalone JSON intentionally retains `testBuilderEligible=false`. This preview derives a **separate** ungraded, protected Test Builder display rather than silently editing that original source flag.
- `shared/practice-bank-unit8-v333-staged.js` is **not loaded** by the public Test Builder, Practice Engine or any other page. Current live counts remain 2,340.
- The preflight JS runs in a sandboxed Node `vm`, asserts all 48 prospective items and rejects duplicated IDs/stems, mutated originals, changed human/FBISE flags or incorrect scenarios.

## Activation checklist for the NEXT PR

1. Activate the new adapter **after** V326 in both central Test Builder and Practice Engine.
2. Update `question-bank/manifest.json` to register Unit8=48 and total=2352 with explicit new source and teacher-status flags.
3. Update `portal/learning-catalog.json` and all dependent study/discovery counters, sidebar, Learn & Practise notices, Student Guide, Exam Quick Access and Learning Hub.
4. Inspect **all historical test assumptions** about Unit8=36, total2340 and V326-only runtime adapters. Never weaken safety gates or remove existing tests; revise expectations with source-based reasoning.
5. Add real-browser tests for standalone Unit8 Set3 as well as central unit8=48, mixed-unit practice, scenario completeness, mathematical solutions, filters, mobile layout and blocked class/summative/SLO/cloud result routes.
6. Only merge the activating PR when the required Merge Safety Gate and all applicable tests are green. Independently check the deployed website afterward.

**This V333 PR is safe to merge only as staged preparation, after the preflight checks themselves pass. It does not yet make the extra twelve selectable from Build Your Test.**
