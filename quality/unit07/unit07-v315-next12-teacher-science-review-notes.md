# V315 — Unit 7 next12: private-source science QC results (public keyless summary)

**V314 was merged** on 29 November 2026. This phase examines the same 12 privately held original Unit 7 MCQs from three whole-file SHA-256-verified owner Word documents. **No original question or answer is changed or publicly published in V315.** This is an AI-assisted QC finding, **not** an independent qualified teacher's sign-off or official FBISE item certification.

## Outcome

| Finding | Result |
| --- | --- |
| Original Word documents checked | 3 of 3 exact byte fingerprints match V314 |
| Questions reviewed against original stem, A–D and source key | 12 |
| Source answer letters scientifically consistent with original options | 12; not a formal school marking certificate |
| Numerical solutions independently recalculated | 4; all four are correct |
| Compulsory pre-release precision amendments | 1 |
| Optional overlap or SLO-fit review items | 4 |
| No new findings | 7 |
| Student-public questions added | **0** |
| Merged Unit 7 / all-units student practice counts | **42 / 2,292**, unchanged |
| Unit 8 live MCQs | **0**, unchanged |

## Only questions needing teacher attention

| Original owner source | Priority | Finding | Recommendation |
| --- | --- | --- | --- |
| Topic 7.3 Q29 | **Compulsory before standalone student release** | Wording may imply averaging observations made at *different loads*. Fair extension-measurement reliability requires readings repeated at the **same load**. | Keep original private Word unchanged. Teacher should review a separately derived stem/option clarifying repeated extension readings under identical loading. |
| Topic 7.1 Q32 | **Optional for ungraded; compulsory before B-22 scored alignment** | Natural/synthetic polymer origin is supplementary classification, not a direct structural distinction demanded by B-22. | Retain as explicitly labelled supplementary/enrichment self-practice, **or** add a separate B-22 structurally focused item. Do not claim direct certified B-22 fit. |
| Topic 7.2 Q35 | Optional | Ductility supports plastic-deformation understanding but is not full evidence of B-26 elastic limit/unloading demand. | Retain as supplementary practice. Complement with explicit elastic-limit questions. |
| Topic 7.1 Q27 | Optional | Unit-cell repetition concept overlaps the already public Unit 7 definition/lattice questions. | Keep if useful for reinforcement; diversify short assessment sampling. |
| Topic 7.3 Q30 | Optional | Original gauge-length requirement overlaps already public Unit 7 measurement question. | Keep for distinct *why* reasoning; avoid repetitive short tests or substitute a numerical strain application. |

**Seven other screened questions:** no newly detected answer, mathematical, or standalone wording problems, but final human science and individual-SLO/cognitive approval remain pending.

## Numericals checked without public answer keys

- Topic 7.2 original Q41, Q42: normal stress–force–area relationships, consistent SI units.
- Topic 7.3 original Q41, Q43: elastic energy relationships under linear loading / Hooke-law conditions.
- Their source answer letters and exact calculations remain exclusively in the separately supplied **private teacher decision file**, not this public PR.

## Release boundary and teacher workflow

The public register contains only original IDs, established row fingerprints, non-key audit priorities, and proposed **parent** SLOs. Live `sloCodes` cannot be inferred/certified from topic association. Keep public `shared/practice-bank-unit7-v312.js`, `question-bank/manifest.json`, catalogue, navigation, Firebase grade policy and Student Test Builder unchanged.

An owner-only offline decision JSON includes all 12 source rows, answer letters, explanations, proposed improvements, and explicit `teacherDecision: PENDING` fields. It is not committed to this public repository. Before a later release, confirm the compulsory wording edit; decide what to do with optional items; and explicitly authorize the release scope. Graded/summative certification has a stricter independent human-teacher gate.

## Tests

`node scripts/test_grade11_v315_unit7_science_hold.cjs` validates the original V314 row fingerprints, exact 12 IDs, one compulsory and four optional flags, absence of keys/source stems, unchanged 42/2,292 live metadata, Unit 8 hold, and no published V315 adapter. Existing V312/V314 integration tests are also run in CI.
