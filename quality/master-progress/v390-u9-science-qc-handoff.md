# V390 — Grade XI Unit 9 Waves, first-pass scientific and assessment QC

**Status: preliminary AI science/assessment preflight, all qualified-teacher decisions PENDING. Not a release.** Prepared 2 December 2026 using the merged V389 original 16-question held draft, the repository's V382 assessment-framework crosswalk and the original V387 24-question starter. This PR is **not** a claim that the original textbook/guidebook scans were reopened or that every publisher answer key has been independently approved.

## Verified source provenance
- V389 / PR #488 merged to `main` at `42aad05f934d29ae4b20a8f8a76687fca0732986`.
- V389 held candidates: `quality/master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json`; original IDs **XI-U09-V389-25 through -40**, with original keys and 64 explanation records unchanged in that source.
- Official FBISE Grade XI Unit9 topic leads from user's original framework are crosswalked in `quality/master-progress/v382-u9-fbise-domain-d-exercise-gates.json`: **D-04 Understanding; D-15 Knowledge/Understanding; D-16 Understanding/Application; D-17 Understanding**. These are framework topic leads, **not automatically per-item certifications**.
- V387 public original bank: **24** provisional ungraded MCQs, **two complete four-question scenarios**, with no school-scored or cloud practice scores. Portal total remains **2,388** across nine units.
- **202** original guidebook MCQ positions and **11** original NBF textbook exercise MCQs remain a separate **held** source-indexed corpus. Neither is copied into public questions here.

## QC decision summary
The full per-question matrix (with all 16 proposed answers and cognitive-level review hints) is in `v390-u9-v389-16-question-science-review-decision-matrix.json`. The separate proposals file contains **only 11 questions that would change**, not a repeated full amended 16-question bank.

### Compulsory before release
| V389 question | Reason | Proposed change | Keep original in student bank? |
|---|---|---|---|
| **Q32** | The old wording allows the source-frequency difference to reach zero; then successive beat maxima do not form a finite repeated beat interval | State both tones remain distinct and the positive difference remains **nonzero**; retain correct **D** | **No**. Keep original only for provenance, not learner release |
| **Q39** | Substantially repeats Q37's sky-polarizer rotation/contrast test, limiting conceptual breadth | Distinct qualitative question about Rayleigh-dominated skylight's stronger polarization around a **90°** scattering angle, retaining correct **C** | **No** as a new additional MCQ. Teacher must check that angular detail fits the printed textbook before accepting the alternative; otherwise draft a different nonduplicate |

### Optional assessment-quality improvements
| V389 question | Why improve | May retain original and offer an alternate? |
|---|---|---|
| Q25 | Replace device-casing/pavement/vehicle-length distractors with actual radar signal measurement misconceptions | Yes |
| Q27 | Replace irrelevant patient blood-group/cell-count distractors with flow/angle/pressure-related interpretations | Yes |
| Q28 | Replace impossible frequency-versus-amplitude confusion with plausible echo Doppler misconceptions | Yes |
| Q29 | Replace unrealistic atmospheric-temperature doubling with beat-phase misconceptions | Yes |
| Q30 | Replace negative sound speed and stopped sound sources with realistic superposition mistakes | Yes |
| Q31 | Replace blinking-based distractor; sharpen equal-frequency/no slow beat distinction | Yes |
| Q36 | Replace string length becoming infinite with a pitch-crossing misconception | Yes |
| Q37 | Replace cosmic/chemical effects with polarization-specific misconceptions | Yes |
| Q38 | Replace zero plastic density/nuclear radiation with optical photoelasticity misconceptions | Yes |

### Retain without proposed amendments
**Q26, Q33, Q34, Q35, Q40** have a supportable proposed key, correct general topic scope and no compulsory defect identified in this first pass. This is not an official exam-readiness certification; a qualified human teacher must still check each option's suitability.

## Independent science preflight — not a claim from the original PDF
Physics reasoning used to distinguish distractors includes: Doppler frequency-shift signals versus time delay alone; receding spectral redshift; ultrasound beam-aligned flow velocity; motion-dependent reflected sonar frequency; beating as phase drift with beat rate |f1−f2|; tuning-frequency convergence; polarized skylight from scattering; stress-induced birefringence in photoelasticity. These are **external scientific reasoning checks**, not statements copied from the V382 framework.

## Required human decision and staged release gate
A qualified Physics teacher should inspect each original + proposed alternative, all four choices/explanations, correctness and uniqueness of key, source concept boundaries and real cognitive demand. Teacher decisions must be recorded as APPROVE_ORIGINAL / APPROVE_PROPOSED / REVISE_AGAIN / HOLD, with a real reviewer and review date only when supplied. For **Q32 and Q39**, APPROVE_ORIGINAL is *not* an acceptable publication decision while the compulsory defect remains.

**Never treat green CI or this AI-authored review as human signoff.** All candidate original records remain `active=false`, `publicSelfPractice=false` and in the teacher-hold source. No original, student data, GitHub-auth controls, study pages, loader, manifest counts, scoring permissions or Firebase rules changed by V390.

If the teacher approves all sixteen, a separate future release PR may build a **40-item** public provisional Unit9 bank (24 original + 16) with **32 standalone + two intact four-question scenarios**, and update the nine-unit count from 2,388 to **2,404**. Unit9 solo lengths **4/10/20/30/40** should then be usable with filters permitting; **60** must remain unavailable unless additional actual questions exist. Mixed-unit, scenario, randomized answer, mobile, count and Q119 regressions must all pass before merge.

**Source note:** This repository is public. Held candidate files can be read on GitHub; they are simply **not loaded** into the student practice engine.
