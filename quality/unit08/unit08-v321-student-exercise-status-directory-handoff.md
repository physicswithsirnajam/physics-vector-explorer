# V321 — Unit 8 public exercise-status directory (unscored navigation only)

## Why this exists

V320 / PR #423 is merged and the **final PR commit passed all 112 GitHub Actions checks**, including the new Grade XI merge gate and Unit 7/8 learning desks. The separate post-merge workflow queue was not complete at the start of V321.

The public `portal/textbook-exercise-status-v216.html` had only Units **1–7**, despite Unit 8 already having ten source-anchored study lessons, four simulations and **six separate in-chapter worked Example/Assignment pairs**. V321 adds a clearly distinguished Unit 8 section to the existing directory and links it from its Learning Desk, Exam Quick Access and the unit-aware sidebar.

## What is publicly available now

- All ten existing **Unit 8 study lessons** and the four mapped interactive simulations remain unchanged, with the existing V320 learning desk as the main entry point.
- Twelve deep links to **six independently worked teaching Examples and six in-chapter Assignments (8.1–8.6)** are added to the directory. These link to existing published lesson anchors and do not reproduce publisher question text.
- A student may select `?unit=8` in the shared textbook-exercise status directory, see the precise category and original-source HOLD status, and return to the source-linked lessons.
- The V216 directory now has **eight panels** and **32 held end-of-unit question categories** (four per unit) rather than seven/28. Old unit links, anchors and learning desks are preserved.
- The unit-aware sidebar offers the Unit 8 **read-only original exercise status** link. This is not an exam or MCQ practice link.

## Academic register provenance, not approval

Existing owner-project records `unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv` and `unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv` establish:

| Source / candidate class | Inventoried | Current academic status |
| --- | ---: | --- |
| NBF original end MCQs (printed pp.150–151) | 18 | **Held**, teacher signoff pending |
| NBF original end short responses | 13 | **Held**, teacher signoff pending |
| NBF original end comprehensive responses | 10 | **Held**, teacher signoff pending |
| NBF original end numericals | 9 | **Held**, teacher signoff pending |
| **Publisher-original total** | **50** | **0 scored releases; 0 signed original keys** |
| Separately authored review alternatives | **14** | **Held**, separate unsigned candidates, never silently substituted |

These are **source-review register counts**, not a fresh full visual inspection of the NBF source pages in this PR. The V290/V299 records flag **ten original P0 source defects**, including MCQs 2, 3, 9, 10, 11, 12, 14 and 15, and numerical problems 8.3 and 8.4. The public status directory accurately warns of the issues without reproducing original copyrighted stems, keys or private teacher rubrics. Existing V301 PDF identity preflight is not independent reviewer science certification.

No original NBF answer set, school-scored paper, original question bank, official per-question FBISE cognitive mapping, teacher signature, alternate-candidate key or Firebase student result release is added.

## Core practice and earlier units preserved

The student Test Builder remains at **2,250 original core Units1–6 + 54 provisional ungraded Unit7 = 2,304** MCQs. Four Unit7 questions are enrichment, 186 original Unit7 topic MCQs plus 34 distinct original NBF end exercises remain held. **Unit8 MCQs remain at 0**. The previous 13 original Unit7/8 lesson URLs and all Unit8 example/assignment anchors are unchanged.

## Tests and merge rules

- The V216 source-status browser regression has been extended **from seven panels to eight**, with its eight distinct resource categories, 32 end-question holds and each existing unit-preserving link still asserted. Unit8 desktop/mobile selector, 6+6 example and assignment links, original 50+14 held status and no Test Builder exposure are verified.
- The separate V321 source/anchor test reads the **original V290 CSV review registers** to verify exactly 50 publisher-original and 14 authored-candidate identities remain held. No private source question/answer is committed to GitHub.
- The V320 Unit7/8 original learning desk static and real Chromium tests remain in CI; the always-on V319 `repository-invariants` check is required by protected `main`.
- **Do not merge until all applicable checks are green**. A successful merge is not teacher science approval.

### Next academic step

After safe directory navigation, the next meaningful expansion is a strictly **source-verified, per-question academic review** of the 18 original Unit8 MCQs with the ten P0 source defects explicitly held, plus smaller batches of the 186 still-unpublished Unit7 topic MCQs. Only separately approved, scientifically consistent, original-key-checked items may eventually be offered as provisional ungraded browser self-practice; no original textbook question is automatically repaired or scored.
