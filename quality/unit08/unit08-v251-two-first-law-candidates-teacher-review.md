# V251 — Teacher-only review: two independent Unit 8 First Law MCQ candidates

## Provenance and purpose

After confirmed merger of **PR #353 / V250**, the original NBF Grade XI Physics Unit 8 exercise **printed p.150** was reopened and visually checked for the previously disputed **MCQs 2 and 3**. The original PDF matches the V224/V235 source SHA-256 `00cb6a4ac522ee1819d1b6d2384a152d3bd5b1035e2eb8fe8976e7453070f1fe`.

Original **MCQ 2** asks about vigorously shaken milk in a thermos and supplies nonexclusive process classifications; an insulated rigid vessel can reasonably be *adiabatic* and approximately *isochoric*. Original **MCQ 3** asks for a thermodynamic-process category of human metabolism during Ramadan fasting, without any sufficient system boundary or process conditions.

**Both original textbook items are preserved, continue as discussion/source-QC material, and are excluded from scored use as printed.** The two questions below are **new independent draft candidates** for human and second-reviewer checking. They do not reproduce original publisher prompts or option arrays, and **no key is approved or released** in V251.

## Academic design improvement over the V250 brief

V250 proposed primarily process-classification replacements. The *authenticated original printed* FBISE outcome **P-11-C-08** is more specific: **First Law, heat/work and internal-energy sign usage** (the V224 inventory records **Summative**, cognitive range **Knowledge + Understanding + Application**). Therefore V251 tests **direct First Law reasoning** in two clearly distinct physical processes. This is a documented scope refinement rather than a silent claim that classification alone is a direct summative outcome.

**Candidate observed cognitive demand: Application** for both, provisionally consistent with the original framework. Exact item-level SLO/cognitive approval remains **PENDING** even though the original framework outcome is summative.

## Candidate A — independently authored, replacing original review MCQ 2 only if approved

**Draft ID:** `U08-V251-FL-ADIA-COMPRESSION-01`

A fixed amount of ideal gas is compressed by an external force on a movable piston. The cylinder is thermally insulated, so no heat enters or leaves the gas, and its volume decreases. Taking \(W_{by}\) as the work done **by** the gas, which combination correctly describes the process and the change in internal energy of the gas?

| A | B | C | D |
|---|---|---|---|
| Isothermal; \(\Delta U=0\) | Isochoric; \(\Delta U>0\) | Adiabatic; \(\Delta U>0\) | Isobaric; \(\Delta U<0\) |

### Teacher science and uniqueness review

- System is a **fixed amount of ideal gas**; its cylinder boundary is insulated, hence \(Q=0\), while the **movable piston** undergoes measurable inward motion, hence \(\Delta V<0\).
- External compression means work done *on* the gas is positive and work done *by* the gas is negative, \(W_{by}<0\).
- With the declared sign convention, the First Law is \(\Delta U=Q-W_{by}\); hence the gas **gains internal energy** during this idealized compression.
- A fixed-volume category cannot apply to the stated volume decrease. A zero-temperature-change claim for fixed-mass ideal gas would conflict with the increase in internal energy. **Only one of the four distinct combinations satisfies these constraints**.
- This teaching logic checks *scientific uniqueness*; it is **not a finalized or teacher-certified answer-key entry**. A second reviewer must still inspect all four distractors, sign typography, stem readability and actual official SLO fit.

## Candidate B — independently authored, replacing original review MCQ 3 only if approved

**Draft ID:** `U08-V251-FL-ISOBARIC-EXPANSION-02`

A fixed amount of ideal gas is heated in a cylinder with a frictionless, freely moving piston carrying a constant load. The gas expands slowly at constant pressure \(P\) and its volume increases by \(\Delta V\). If \(Q\) is heat transferred **into** the gas and \(W_{by}\) is work done **by** the gas, which equation correctly gives the change in the gas's internal energy?

| A | B | C | D |
|---|---|---|---|
| \(\Delta U=Q-P\Delta V\) | \(\Delta U=Q+P\Delta V\) | \(\Delta U=P\Delta V-Q\) | \(\Delta U=Q\), because pressure remains constant |

### Teacher science and uniqueness review

- A constant load and slowly moving frictionless piston define a **quasistatic isobaric expansion** for a closed gas sample. Since \(\Delta V>0\), work done *by* the gas is \(W_{by}=P\Delta V>0\).
- Under the explicitly declared sign convention the First Law requires \(\Delta U=Q-W_{by}\). Constant pressure **does not** mean zero boundary work; the last distractor is therefore false.
- Reversing the work sign or swapping heat input and work output does not obey this convention. **Exactly one listed relation is consistent with the stated conditions**.
- Unlike the publisher's fasting/metabolism analogy, the new question requires no claims about a person's metabolic state. It stays entirely within a defined gas system.
- This logical review is **preliminary**; the independent second reviewer, teacher SLO reviewer and owner release authorization remain pending.

## Explicit acceptance/rejection criteria before student assessment

| Review gate | Candidate A | Candidate B |
|---|---|---|
| Original source stem/options copied? | **No** | **No** |
| Four distinct options written? | Yes | Yes |
| Boundary/model given explicitly? | Insulated, gas fixed, moving piston | Fixed mass, constant pressure, heating/expansion |
| First Law sign convention unambiguous? | \(Q=0\), \(W_{by}<0\) | \(Q>0\), \(W_{by}=P\Delta V>0\) |
| Preliminary single-result review? | Yes — physics review recorded | Yes — physics review recorded |
| Original official candidate SLO | `P-11-C-08`, Summative | `P-11-C-08`, Summative |
| Cognitive demand | Application candidate | Application candidate |
| Independent second human review | **PENDING** | **PENDING** |
| Teacher item-SLO/cognitive authorization | **PENDING** | **PENDING** |
| Teacher-approved answer/explanation | **NOT PREPARED** | **NOT PREPARED** |
| Test Builder scored import | **BLOCKED** | **BLOCKED** |

**Do not treat this review as automatic acceptance of a student-facing key**. The source originals remain blocked as printed regardless of candidate approval status. Keep exact original NBF numbering and clearly identify replacements as *independently authored*, never publisher amendments.

## Technical safeguards and next source-problem batch

V251 adds only a **teacher-review candidate JSON, this explanatory guide, a scientific/structural validator and a GitHub Actions workflow**. No public Unit 8 lesson or Test Builder MCQ is altered. Preserve **2,250** exact pinned Units 1–6 MCQ IDs/options/keys, **59** resources and all Firebase/Auth, teacher/class roles, results and student navigation. Units 7 and 8 continue `status=planned`, `assessmentStatus=not-published`, `questionBankCount=0`, retaining their existing unscored study pages and simulations.

**After merging V251 (review only):** request independent second human/science and precise SLO/cognitive validation for both candidates before moving toward a controlled teacher solution key. Then continue with original source holds **MCQs 9 and 10** in the next equally small batch. Remaining original held MCQs **11, 12, 14, 15** and numericals **8.3, 8.4** stay unapproved and unscored.
