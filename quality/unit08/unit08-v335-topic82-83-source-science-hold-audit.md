# V335 — Held, keyless original NBF Unit 8 Topics 8.2–8.3 candidate batch

**NOT A STUDENT RELEASE. NO NEW GRADED OR UNGRADED QUESTIONS ACTIVATED.** This PR adds a keyless teacher-review inventory and regression gates. Unit 8 remains **48** public provisional self-practice MCQs; Unit 7 remains **54**; Units 1–6 remain **2,250**; live Grade XI total remains **2,352**.

## Primary source review — original NBF Grade XI Unit 8 scans

The source is the owner's **`Unit 8.pdf`** 27-page single-page image scan of *Heat and Thermodynamics*, reopened for this batch on 30 November 2026. The original printed pages (PDF pages 5–9) were **visually inspected**, rather than inferred from the existing portal paraphrase:

| Printed page | Relevant printed material | V335 candidate scope |
|---|---|---|
| 131 | Kinetic-theory assumptions; pressure as molecular wall collisions; density/pressure/molar-mass relation | C01–C03 |
| 132 | Idealization limitations; piston, pressure and work `W = pΔV` | C04 |
| 133 | Expansion/contraction work sign, numerical worked example and compression assignment | C04–C05 |
| 134 | Zero pressure–volume work at constant volume; Boyle's law and pressure–volume graph; Charles's-law introduction | C06–C08 |
| 135 | Charles's law and Gay–Lussac's law; `T` in kelvin; next section begins | C09–C12 |

**Guidebook is NOT revalidated in V335.** Do not attribute these twelve questions to its answer keys or claim correspondence with guidebook exercise numbers. The optional future guidebook cross-check should inspect the appropriate double-page spreads before approving any per-item source claims. The underlying NBF printed textbook illustrations are **not** copied into the repository.

## Candidate inventory

- Six keyless original questions on **8.2 kinetic theory, density-pressure relation, and work done by/on a gas**, including the textbook sign convention.
- Six keyless original questions on **8.3 Boyle, Charles and Gay–Lussac gas laws**. Four share one independently authored experiment stimulus. Each experiment restarts from the same reference state; they are **not sequential**, and the shared stimulus must remain intact if ever published.
- `quality/unit08/unit08-v335-topic82-83-twelve-original-keyless-teacher-candidates.json` includes four distractors per question, original stems, NBF page anchors, provisional *topic-level* SLO candidates and explicit HOLD flags.
- **No answer keys, keyed solutions, worked explanation, publisher-original exercise wording, actual school scores or student-access routes** are included. This deliberately avoids leaking unsigned teacher answer material through a public GitHub repository.

## Scientific safeguards for later teacher review

1. For density/pressure, use the ideal-gas relationship `p = ρRT/M` with consistent SI units: density kg m⁻³, molar mass kg mol⁻¹, absolute T in kelvin and pressure in pascals.
2. For a constant pressure boundary movement, `W_by = p(V_f − V_i)`; expansion gives positive `W_by`, compression gives negative `W_by`, and constant volume gives zero. `W_on = −W_by` if the alternative sign convention is used. Keep these conventions explicit; do not confuse work done *by* with work done *on* the gas.
3. Boyle: `pV = constant` at constant gas quantity and T. Charles: `V/T = constant` at constant gas quantity and p. Gay–Lussac: `p/T = constant` at constant gas quantity and V. All temperature ratios require kelvin, not direct Celsius values.
4. Verify numerical options and explanations independently, confirm every distractor is scientifically invalid under the specified constraints, and review prose against the actual printed NBF images and verified FBISE SLO wording.
5. Question-level official FBISE SLO and cognitive certification, independent qualified-human teacher signoff, release eligibility and student result saving remain **FALSE**. The listed SLOs are **candidates only**.
6. Before any standalone ungraded student release, privately establish the twelve correct options and fully formatted worked solutions, including the sign interpretation. Only publish after scientific/provenance checks and relevant browser tests.

## Untouched academic/security holds

- Original NBF Unit8 end-of-unit exercises **50 HOLD**; prior independent unapproved alternatives **14 HOLD**.
- Unit7 unapproved original topic items **186 HOLD** and original end-of-unit items **34 HOLD**.
- Unit8 `questionBankCount=0`, `assessmentStatus=not-published`, `examReady=false`, `cloudResultSaving=false`; no scored or official exam release.
- Original V326 36 and V332 12 student source JSONs remain immutable, and the V334 composed live runtime remains unchanged.
- No changes to the manifest, course catalogue, authentication, Firebase, Test Builder, Practice Engine, main sidebar, Learning Hub or student pages.

## Regression requirements

The new `scripts/test_grade11_v335_unit08_topic82_83_held_keyless.cjs` checks exact candidate IDs, no duplicate stems against the live 48, four distinct answer choices, one intact four-question scenario, provenance, zero keys/explanations, held academic/security flags and unchanged V334 public totals. It also verifies the original 50+14 HOLD registers.

Merge only after the new V335 workflow and the required Merge Safety Gate pass. This first stage must not be confused with qualified teacher science certification or real-site student deployment verification.
