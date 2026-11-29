# V314 — Unit 7 next 12: exact-source keyless teacher-science QC queue

## Status: REVIEW ONLY — no student release

The owner confirmed **V313 merged** on 29 November 2026. The merged public practice baseline is **2,292** questions, including **42** provisional Unit 7 questions; Unit 8 has **zero** public MCQs. V314 proposes **12 more original source question IDs** for individualized review, **not** for Build Your Test. After this PR, **198 original Unit 7 topic questions remain unpublished**, **not 186**; 34 original NBF end-of-unit exercises are held separately.

## Verified source provenance

The three user-owned Word files were retrieved from the private ChatGPT file Library and their **entire-document SHA-256 values reproduced** before review. The public register contains no private answer-key letters, complete stems, A–D option text, explanations, student records, or teacher comments.

| Topic | Source document SHA-256 | Proposed original question numbers |
| --- | --- | --- |
| 7.1 Classification of Solids | `930f6f18bed3f61ad4fb6b7c4da294d9880b0ca1723aef092c1979390cbe1d58` | 27, 28, 29, 32 |
| 7.2 Deformation in Solids | `a721a7bbe5eecadcee17cb36e256a842795e586b74087fb6ced94c2b07683ada` | 32, 35, 41, 42 |
| 7.3 Elastic Potential Energy | `f92ca26d3fd794b07ee4b5bc94b8418575c3c36076b9b0805f8e209e0aa4b279` | 29, 30, 41, 43 |

Source per-row fingerprints come from established V154/V168/V173 consolidated academic QC registers. For Topics 7.2 and 7.3 the original Word row hash recipe is explicitly documented in those registers; for Topic 7.1 we rely on **exact byte-verified original Word file + its existing V154 audit fingerprint**, not on a newly asserted independent row digest.

## Academic screening rationale

- **7.1 Q27, Q28, Q29, Q32**: periodic unit-cell repetition, diverse crystals, grain ordering versus amorphous, natural versus synthetic polymers. Proposed parent theory **B-22**; prevent the incorrect shortcut “polycrystalline = polymeric.”
- **7.2 Q32, Q35**: permanent deformation beyond the elastic limit and ductility (proposed **B-26**). **Q41, Q42**: stress/force using `σ=F/A`, with straightforward SI units (proposed **B-24**).
- **7.3 Q29, Q30**: repeat measurements and determine original gauge length in wire experiment (proposed **B-25**). **Q41, Q43**: compute energy from `U=½Fx` or `U=½kx²` for explicit proportional/linear-elastic loading (proposed **B-28**).

All selected entries have **no previously flagged compulsory or optional issues** in their relevant first-pass consolidated QC registers. This is a screening result, **not** a certificate of question correctness, verified item cognitive level or external qualified teacher sign-off.

## Explicit holds and later checklist

1. Confirm each exact original stem, A–D options, answer key and explanation against the SHA-matched private Word document; check for exactly one correct choice.
2. Independently calculate the two stress questions and two energy questions. Confirm units, elastic model conditions, source scope and plausible distractors.
3. Review each proposed SLO (summative **parent** B-22/B-24/B-25/B-26/B-28) against what its actual MCQ demands; official parent cognitive levels do **not** certify question-level cognition.
4. Avoid unprovided external diagrams and fix any non-standalone item *in a separately reviewed derived version*, without silently editing the owner's original.
5. Do not add questions to public practice, `manifest.json`, learning catalogue, navigation, Class Test, school scoring, individual SLO filters, Firebase grade saves or Unit 8 bank in this PR.
6. Release only in a future separate PR after source science review and fresh owner approval for this specifically scoped provisional browser practice batch. Secure/scored use requires a separate stricter human certification.

CI: `node scripts/test_grade11_v314_unit7_keyless_next12_hold.cjs` verifies all 12 exact prior QC fingerprints, non-overlap with all 42 already selected, no answer-key fields, intact 42/2,292 practice baseline, and zero Unit 8 unlock. It runs alongside the existing V312 integration baseline.

**Conclusion:** V314 is a *keyless source index* and academic QC queue, not a published question bank.
