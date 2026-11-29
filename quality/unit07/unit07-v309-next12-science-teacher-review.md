# V309 — Unit 7 next-12 MCQs: preliminary science review and teacher decision queue

**Basis:** V308 (PR #411) merged. The **12 source-authored staged questions**, 4 each from Topics 7.1, 7.2, 7.3, remain *inactive* and unpublished. Original keyed Topic 7.1–7.3 DOCX answer tables were individually reopened, and the corresponding NBF Grade XI Unit 7 scanned textbook pages were visually examined. Original Word file fingerprints match the earlier QC records.

**Review outcome:** The authored **A–D keys and mathematical/scientific reasoning for all 12 are provisionally supported**, with no compulsory source question correction discovered. This is a preliminary reviewer judgment, **NOT** named qualified teacher approval, official per-item FBISE SLO/cognitive certification, authorization for a school exam, or a second student-practice release. A teacher still needs to approve all 12.

## Only questions with optional amendments or scope notes

| Original ID | Type | Reason; treatment |
| --- | --- | --- |
| T7.1 Q22 | Optional teaching clarification | Approximate polycrystal isotropy requires sufficiently varied, ideally random grain orientations. **Keep original** with the assumption taught; textured grains can be anisotropic. |
| T7.1 Q23 | Optional precision/distractors | Single-crystal continuous order is idealized; lattice defects can exist. Source distractors are relatively weak. **Keep original**; an additional harder comparison question may be written later rather than silently replacing this one. |
| T7.1 Q25 | Optional **scope** review | Local/short-range order in amorphous solids is scientifically valid, but beyond the textbook's basic explicit *absence of long-range order* wording. **Keep as optional enrichment pending teacher scope decision**; an explicitly textbook-focused additional question can be added. |
| T7.2 Q16 | Optional elastic-range caveat | Young's modulus is longitudinal stress divided by longitudinal strain in the relevant proportional/linear elastic description. **Keep original** with a teaching note rather than implying a universal constant outside that regime. |
| T7.2 Q23 | Optional elastic-range caveat | Higher Young's modulus means less elastic strain at equal longitudinal stress in the stated valid regime. **Keep original**. |
| T7.3 Q20 | Optional wording refinement | The derivation substitutes \\(F=YA x/L\\) into \\(U=\\tfrac12 Fx\\), rather than literally substituting a value of \\(Y\\) as the sole step. **Keep original** (key C is valid); optionally add a separate improved-stem variant. |
| T7.3 Q26 | Optional wording; **compulsory teacher figure warning** | A straight F–x line through the origin means \\(F\\propto x\\). However, printed NBF Fig. 7.14 uses conflicting axes and labels. **Keep original**, but do not teach or reproduce the printed axes without correcting them. |
| T7.3 Q27 | Optional source-scope extension; **compulsory teacher figure warning** | For nonlinear loading, \\(W=\\int F\\,dx\\) is the true area under force vs extension. The triangular \\(\\tfrac12 F_{final}x_{final}\\) is not generally valid. **Keep original**, subject to teacher confirmation that this extension belongs in the assigned practice scope; do not copy Fig. 7.14's inconsistent axes. |

**Unchanged without suggested wording amendment:** T7.1 Q24; T7.2 Q22 and Q24; T7.3 Q25. These also require normal teacher key and cognitive-level signoff. The source's exact printed choice letters are retained throughout. All proposed cognitive labels in the register are **candidates**, never official question classifications.

## Academic and release safeguards

- No question, key, option, source explanation, or staged V308 JSON is edited in this PR. V309 adds a **keyless decision register**, this teacher-oriented review note, and an automated integrity/approval-hold check.
- **8 optional notes do not mean 8 erroneous MCQs.** There are zero compulsory original-question amendments identified in this preliminary pass; the figure caution for two questions is compulsory for *teaching use*, not a change to their correct answer.
- Every item still has `active:false`, `sloCodes:[]`, `cognitiveLevel:"Unspecified"`, no qualified teacher endorsement, `boardEligible:false`, and `schoolScoredEligible:false`.
- Unit 7 public pilot remains **30**, original Units 1–6 remain **2,250**, portal provisional practice total **2,280**, and Unit 8 student MCQ bank remains **zero**. The other Unit 7 question sources and the original NBF end-exercise section remain unapproved and unpublished.
- The previous owner authorization applies only to the **first 30** questions. **Do not release these new 12** without a new scope-specific owner decision and adequate qualified teacher checks.

## Teacher decision workflow

Review the row keyed by source ID in `quality/unit07/unit07-v309-next12-science-teacher-decision-register.json`. For each question, compare the original stem/choice letters/explanation to the private source Word file, confirm scientific validity and textbook page, accept/decline optional improvements, and determine the correct official theory SLO and cognitive level using the actual FBISE framework. Record the teacher, dated approval evidence and any source-derived amendment in a *separate* approved versioned decision record, never by silently changing the source.

A later, independent owner-authorized PR may release a passed subset as **ungraded browser self-practice**. Official scored assessments have a separate, stricter gate. The V309 CI check validates **provenance and non-release only**, not academic approval by automation.
