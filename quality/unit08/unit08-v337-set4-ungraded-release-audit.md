# V337 — Unit 8 Set 4 · 12 new NBF-based original MCQs, ungraded standalone only

## Public release boundary

This update turns the original, provisional **V335 source candidate** and **V336 science-review** work into a **new standalone original-authored student self-check set** on Topics 8.2–8.3. It does NOT promote the candidates to a school assessment. No original NBF printed exercise or guidebook publisher answer key is published as original-exercise content.

| Metric | Before V337 | After V337 |
|---|---:|---:|
| Grade XI core Units 1–6 in Test Builder | 2,250 | 2,250 |
| Unit 7 central ungraded MCQs | 54 | 54 |
| Unit 8 central ungraded MCQs | 48 | 48 |
| Grade XI central Test Builder total | **2,352** | **2,352** |
| Additional Unit 8 standalone-only Set 4 MCQs | 0 | **12** |
| Original NBF Unit 8 exercise questions under HOLD | 50 | 50 |
| Prior teacher alternatives under HOLD | 14 | 14 |
| School-scored Unit 8 MCQs | 0 | 0 |

These **12 new Set 4 questions are additional to the 48 central** and cannot yet be chosen in Build Your Test. Set 3's twelve questions overlap the central 48, whereas Set 4's twelve do not. Do **not** claim 2,364 central MCQs or 60 Unit 8 central MCQs until a later dedicated controlled integration PR passes all appropriate audits and browser tests.

## Verifiable academic source and question provenance

- **Primary NBF:** owner's scanned Grade XI textbook *Heat and Thermodynamics*, printed pp.131–135 (reopened for V335 and V336). Topics 8.2 and 8.3 include kinetic-theory assumptions, ideal-gas density relation, work done BY/ON the gas, zero work at constant volume, Boyle/Charles/Gay–Lussac relations and graph reading.
- **Unchanged original draft:** `quality/unit08/unit08-v335-topic82-83-twelve-original-keyless-teacher-candidates.json` — twelve independently authored stems and four options, no key/solution.
- **Unchanged science record:** `quality/unit08/unit08-v336-topic82-83-keyed-science-solutions-review-held.json` — twelve provisional, separately calculated science keys, two teaching steps per item and candidate SLOs. Human teacher approval and official individual FBISE certification remain pending.
- **New separate student data:** `question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json` — original stem and options preserved byte-for-byte from V335; each key and explanation copied from V336; 6 questions on 8.2 and 6 on 8.3 with one four-question shared experiment group.
- **Supplementary guidebook:** not rechecked for this batch; never claim guidebook question matching, guidebook answer keys, or independent teacher signoff.
- **Provisional topic SLO candidates:** not published as official individual SLO/cognitive certification; in particular the gas-density ideal-gas law calculation has candidate `P-11-C-03` rather than an unsupported generic 8.2 kinetic-theory tag.
- **Work-convention trap:** compression example has `W_by = (200 kPa)(−1.2 L) = −240 J`, while `W_on = +240 J`. The school text's convention in the question is explicitly work BY the gas. Work under a fixed-volume boundary is zero.

## Student experience

`portal/unit-08-v337-topic82-83-set4-selfcheck.html` and its dedicated JS controller display one original question at a time, four options, immediate correct/incorrect feedback, two explanation steps, and links to the original source-anchored learning topics. The same original experiment stimulus is displayed on all four linked scenario questions (questions 7–10). Students can move between questions and keep already-revealed explanations only while the page remains open; refreshing restarts the exercise.

Accessible links are added to Unit 8 Learning Desk, Student Guide, Exam Quick Access, Global Sidebar, Learning Hub, and Set 3. The Guide's misleading link text claiming 36 central Unit 8 MCQs is corrected to 48.

No cookies, `localStorage`, `sessionStorage`, IndexedDB, Firebase, login requirement, school grade, analytics submission or POST request are introduced in Set 4. Answers are processed in ephemeral browser memory only, and no cumulative score or rank is calculated. A new self-check is not a graded exam, does not change private class enrolment or secure-assessment rules, and must never write to `portal/attempt-sync.js`.

## Source and browser validation

- New V337 static test verifies all twelve V335 stems/options against the immutable source, all twelve V336 key/steps against the immutable review, unique IDs relative to the central V326 36 plus V332 12, balanced options, all four stimulus questions, original 50+14 held CSVs, no new scored/cloud/security flags, untouched 2,352 total and 48 Unit 8 central.
- New V337 Chromium browser test checks the real original self-check page at **1280, 390 and 320 px**, validates first-correct and second-incorrect feedback, two explanation steps, **+450 J** expansion and **−240 J** work-BY compression, four-question scenario reappearance and stop at the twelfth item; detects horizontal overflow, JavaScript exceptions, non-GET write requests and broken student route links.
- CI reruns original V332/V334/V335/V336 static teacher-source controls, required V319 Merge Safety Gate, and existing Unit 8 browser pathway checks.
- No official original exercise question key, qualified independent teacher signoff, per-item official FBISE cognitive classification or secure school-assessment release is claimed.

## Follow-up after merging

Verify the deployed GitHub Pages site separately (local CI browser tests are **not** proof of production rollout), then consider a future central **V338** integration for these same twelve reviewed original MCQs: preserve the distinct standalone Set4 source, avoid double-counting 12, update manifest/UI totals from Unit 8 **48 → 60** and overall **2,352 → 2,364**, migrate historical count expectations with academic guards unchanged, and run real mixed-unit and mobile exams before any merge.
