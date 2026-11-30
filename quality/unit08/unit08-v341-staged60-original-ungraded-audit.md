# V341 — Isolated staging of the 12 original Unit 8 Set4 checks for a 60-MCQ preview

## Purpose
Students currently have 48 original provisional ungraded Unit 8 MCQs in the central Build Your Test system, plus 12 distinct original Set4 checks (kinetic theory, work and gas laws) in standalone practice. Stage the 12 existing Set4 questions as a possible future central-bank overlay, **without** exposing the overlay to students in this version.

## Data boundaries
- Existing central V334: **48** (V326 36 + V332 Set3 12), all immutable.
- V337 original independently authored Set4: **12**, unchanged stems, four-option choices, source-anchored provisional answer keys and two solution steps, with **one complete four-question gas-laws stimulus**. It is not original publisher exercise text or a guidebook-answer import.
- Expected isolated preview: **60** Unit 8 originals, with **four** intact four-question scenarios in total; no duplicate IDs or stems.
- These are not 60 officially approved board-question answers. All per-item FBISE SLO/cognitive certifications remain pending; no independently qualified human science signoff is asserted.
- Original NBF Unit 8 end exercises **50 HOLD** and earlier independently authored alternatives **14 HOLD** remain unreleased.
- V337 explicitly records that an independent guidebook source check was not performed. The V341 source does not invent a guidebook mapping.

## No student release in V341
The new loader `shared/practice-bank-unit8-v341-staged60.js` is **not referenced by** the Test Builder, Practice Engine, public manifest, Learning Hub, Sidebar or learning catalog. The active Unit 8 loader remains `shared/practice-bank-unit8-v334-live.js`. The live tally stays **2,352** Grade XI questions (2,250 earlier + 54 Unit 7 + 48 Unit 8). Set4 remains separately playable through its original ungraded page.

## Release safety
The staged adapter fails closed on altered source identities, missing or duplicated items, wrong keys, broken 4-item scenario, unofficial SLO labels, changed source holds or attempted score saving. Worked steps and scenario context are HTML-escaped. Its CI separately assembles 36 + 12 + 12 via browser-style adapters and compares all 48 preceding mapped questions byte-for-byte.

## Next separate stage
After all checks pass, design a dedicated public 60-item activation PR with explicit counts and links across all portal surfaces, 1280/390/320-pixel Chromium full-path tests (including grouped 4/20/60 and strict scenario-only Unit 7 rejection), and the existing protected no-scoring/source gates. Do **not** automatically merge/release on the basis of V341 staging.
