# V308 — Unit 7 next 12 source-authenticated questions (staged; no student release)

**Release boundary:** This is a substantive, *inactive* candidate bank for teacher/owner QC. It does **not** add 12 to Build Your Test. V306's 30 live provisional browser-practice MCQs remain exactly 30; Grade XI total remains 2,280. No school scoring, Firebase writes, verified per-item SLO/cognitive classifications, or newly approved physics keys are introduced.

## Reopened owner sources and NBF book

The actual three **owner-provided keyed Word files** were recovered and read again, with their raw SHA-256 bytes matching their earlier V154, V168 and V173 quality registers. Only their exact original stems, four options, source answer letters and source explanations were staged. No silent corrections were made. The scanned NBF Unit 7 textbook pages were also visually inspected. The guidebook may serve as a *secondary* comparison later but was not used to invent or authenticate any key here.

| Topic | Original question numbers (not the first 30) | NBF printed source pages | Prior review category |
| --- | --- | --- | --- |
| 7.1 Classification of Solids | 22, 23, 24, 25 | 113–114 | STANDARD_PER_ITEM_TEACHER_REVIEW; none compulsory |
| 7.2 Deformation in Solids | 16, 22, 23, 24 | 118 | Four original first-pass issue flags = none |
| 7.3 Elastic Potential Energy | 20, 25, 26, 27 | 122–123 | Four original previous-review priorities = none |

**Actual content prepared:** These 12 keyed source rows are in `question-bank/grade-11/unit-07-v308-next12-staged-review.json`, with exact source IDs, stems, four choices, original option letters, source explanations, original author Word SHA-256 and archived QC row hashes. All have `active:false` and `STAGED-NOT-PUBLISHED`. None overlaps V303's original 30.

### Scientific and pedagogical review observations

- **7.1 Q22** uses *approximately isotropic* correctly: the isotropy claim relies on many differently oriented grains; do not equate polycrystalline and polymeric materials as scientific synonyms. Q23 compares single-crystal and multi-grain order. Q24/Q25 distinguish amorphous lack of *long-range* order from possible *local* order.
- **7.2 Q16/Q22–24** follow longitudinal stress and strain, `Y = (F/A)/(ΔL/L)`, `ε = ΔL/L`, and `ΔL = FL/(AY)`; their proportional comparisons assume a consistent elastic model and the conditions explicitly stated in the stem. Teacher should verify item-level cognitive demand instead of adopting the source author label.
- **7.3 Q20/Q25–27** address the energy derivation, recoverable elastic unloading, linear `F–x` behavior and area under a nonlinear force–displacement curve. **Important source caution:** the printed textbook Fig. 7.14 places weight on the horizontal axis and extension on the vertical axis even while describing the area as work; correct work-area interpretation uses **force on the vertical axis, extension on the horizontal axis**. Do not import the misleading original axes as a new diagram. `½Fx` is the triangular area **only for loading with proportional force from zero**; a nonlinear curve requires the true integral `∫F dx`.

All these observations are preliminary reading and **do not constitute an independent physics-teacher key signoff**.

## Checks and pending decisions

`scripts/test_grade11_v308_unit7_next12_staging.cjs` checks 12 source row hashes against the previously published QC records, validates the 3 exact Word file fingerprints, ensures four unique choices and source-key association, rejects compulsory first-pass problem flags, and proves the previous 30 and the 2,250 earlier MCQs remain unchanged in the public manifest and catalogue.

Next stage: teacher review of all 12 keyed explanations, distractors, formula assumptions, source-page fidelity, and true FBISE SLO/cognitive classification. Any required corrections must be explicitly approved and versioned as **additive amendments**, not silently substituted into the original keyed Word material.

Only after academic QC and scope-specific owner authorization should a later separate PR consider activating them as **additional ungraded self-practice**. Do not represent staging as student availability, grade evidence, or independent teacher signoff.
