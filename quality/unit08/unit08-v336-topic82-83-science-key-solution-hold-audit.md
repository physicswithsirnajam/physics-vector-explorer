# V336 — Unit 8 Topics 8.2–8.3 provisional keyed science review (HELD)

This is a **science and calculation review**, not a student release. V335's immutable original keyless candidates stay unchanged. V336 adds a separate review record with provisional keys, two-step worked explanations, a mathematical consistency check and explicit academic-status flags.

**Visibility warning:** GitHub repository files are not a secure teacher-only vault. The V336 review key may be readable to repository visitors. It is not linked into the student portal, and the keys must not be mistaken for an independently qualified teacher's approved assessment marking scheme.

## Primary NBF source review

The original owner-supplied NBF Grade XI `Unit 8.pdf` page images for printed pp. **131–135** were reopened and visually checked for this review.

| Printed pages | Source concepts | Original V335 candidate IDs |
|---|---|---|
| 131–132 | Random molecular collisions, elasticity assumption, ideal gas and density | C01–C03 |
| 132–134 | External pressure, volume work, expansion/compression signs, rigid-vessel limit | C04–C06 |
| 134 | Boyle's law, inverse pressure–volume relationship | C07–C08 |
| 134–135 | Charles's and Gay–Lussac's laws; all temperature ratios in kelvin | C09–C12 |

The twelve questions are **independently authored teaching items**, not copies of publisher exercise questions. **The supplementary guidebook was not re-inspected for this V336 batch**, and no guidebook answer or original end-of-unit keys are claimed. Any earlier teacher-pending status remains in force.

## Arithmetic and science decisions

- **C03:** Using `p=ρRT/M` and 1.20 kg m⁻³, 8.314 J mol⁻¹ K⁻¹, 300 K, and 0.0280 kg mol⁻¹ gives **106,894 Pa ≈ 107 kPa**. Its provisional candidate SLO should be **P-11-C-03**, applying the ideal gas equation, rather than blindly inheriting the broad Topic 8.2 trio.
- **C04:** At 150 kPa and `ΔV=+3.0×10⁻³ m³`, **work BY the gas** is **+450 J**.
- **C05 (sign-risk check):** For compression from 6.0 L to 4.8 L at 200 kPa, `ΔV=−1.2×10⁻³ m³`, **work BY the gas is −240 J**; **work ON the gas is +240 J**. The question explicitly requests **BY**, so a positive choice is wrong even if the book discusses positive work ON a compressed gas. Retain this distinction in the final student explanation.
- **C06:** Fixed volume `ΔV=0` gives **zero pressure–volume boundary work**, despite heating and increased internal energy.
- **C07:** Boyle at 120 kPa, 5.0 L to 3.0 L gives **200 kPa**.
- **C08:** Under fixed `n,T`, `p∝1/V`: a decreasing inverse curve, not a direct linear relationship.
- **C09:** Charles at 5.0 L, 300 K to 450 K gives **7.5 L**.
- **C10:** Doubling 300 K to 600 K at constant `n,p` doubles 5.0 L to **10.0 L**.
- **C11:** Gay–Lussac at constant `n,V`, 100 kPa, 250 K to 300 K gives **120 kPa**.
- **C12:** A rigid sealed vessel fixes volume and mole amount, so `p/T` stays constant.
- **C01–C02:** Molecular momentum transfer causes wall pressure, and the ideal kinetic model assumes perfectly elastic collisions.

The answer distribution was checked independently: **A/B/C/D = 3 each**. The explanatory record includes exactly two substantial steps per item and display-oriented LaTeX formula strings for those involving algebra. This is a *provisional science review* — it is **not** independent qualified human teacher signoff, a certified cognitive/SLO map, or permission for school-scored tests.

## Academic restrictions and unchanged records

- V335's original 12 keyed fields remain **null**; the new V336 source record is separate.
- Original Unit 8 NBF end-of-unit exercises: **50 HOLD**; original authored alternatives: **14 HOLD**.
- Units 1–6 central bank **2,250**, Unit 7 **54**, Unit 8 **48**, total **2,352** — **no new live questions**.
- Unit 8 school-scored `questionBankCount=0`, `assessmentStatus=not-published`, `examReady=false`, `cloudResultSaving=false`.
- No student page, Test Builder adapter, navigation, Firestore rule, auth setting, classroom mark or school score is changed.
- The four-question V335 scenario remains intact; each experiment starts from the identical reference state and not the preceding trial's output.

## Test gates

The new `scripts/test_grade11_v336_unit8_topic82_83_science_solutions_hold.cjs` verifies answer options against source text, all 12 keys and science explanations, numerical calculations, corrected provisional SLO, academic holds and a negative student-link check. CI also reruns V335 source-keyless invariants, V334 public bank compatibility and V319 Merge Safety Gate.

**Next:** A **separate** audited ungraded practice release may convert these 12 reviewed original questions into a student self-check or central Test Builder overlay with worked explanations and scenario integrity. That requires explicit student-mode flags, full browser tests and review of any unresolved scientific issues; it must not label results as qualified-teacher-certified or official FBISE item-level SLOs.
