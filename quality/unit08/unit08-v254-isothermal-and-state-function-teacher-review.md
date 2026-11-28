# V254 — Two independently authored Unit 8 MCQ candidates: ideal-gas isothermal change and state functions

## Source provenance and boundaries

After verified merge of **PR #356 / V253**, the actual owner's NBF Grade XI Physics source (original SHA-256 `00cb6a4ac522ee1819d1b6d2384a152d3bd5b1035e2eb8fe8976e7453070f1fe`) was directly checked again against **printed p.151** (original MCQs 14 and 15, including the publisher's small isothermal graph). Both original items and their publisher options/figure remain **unchanged**, and both continue to be **BLOCKED from scored use as printed**.

The original **MCQ 14** displays a pressure–volume curve marked constant temperature and asks for a change in internal energy, but does **not** identify the material as an ideal gas. A real gas or other substance need not have temperature-only internal energy. A P–V isotherm alone is insufficient for a universal zero-ΔU conclusion. The original **MCQ 15** compares the path-independent internal energy to energy analogies; *both* kinetic energy and gravitational potential energy can have endpoint-dependent changes, so a unique publisher option is not justified by its wording.

These new candidate questions are **original work**, not a reproduction or a correction of the published textbook. This PR records their full teacher-review drafts, independent calculations and safeguards, but **not an approved student answer key**.

## Candidate A — fixed ideal gas on a newly drawn isothermal P–V curve

**Independent ID:** `U08-V254-ISOTHERMAL-IDEAL-GAS-FIRST-LAW-01`.

![Independent P–V isotherm for teacher review](figures/unit08-v254-independent-ideal-gas-isothermal-pv-review.svg)

**Draft stem:** A fixed amount of ideal gas expands slowly from A to B along the curve in the accompanying independently drawn P–V diagram. The curve satisfies `PV = constant`. Let `Q` be heat transferred **INTO** the gas and `W_by` the work done **BY** the gas. Which statement must be true?

| A | B | C | D |
|---|---|---|---|
| \(\Delta U=0\) and \(Q=W_{\mathrm{by}}\) | \(\Delta U=0\) and \(Q=0\) | \(\Delta U>0\) and \(Q=W_{\mathrm{by}}\) | \(\Delta U<0\) and \(Q=-W_{\mathrm{by}}\) |

### First-pass scientific and graphical verification

The new figure deliberately has different geometry from the publisher graphic. It shows **A** at \(V_A=1.0\,\mathrm{m^3}\), \(P_A=400{,}000\,\mathrm{Pa}\), and **B** at \(V_B=2.0\,\mathrm{m^3}\), \(P_B=200{,}000\,\mathrm{Pa}\). Their products are equal, \(P_AV_A=P_BV_B=400{,}000\,\mathrm{Pa\,m^3}\); for a *fixed amount of ideal gas*, \(PV=nRT\) therefore implies the **same absolute temperature** at A and B. The entire new curve is labeled \(PV=\text{constant}\), representing an ideal-gas isotherm rather than simply two equal-product endpoint states.

With fixed ideal-gas composition, internal energy is a function of temperature only, so along this isothermal process **\(\Delta U=0\)**. The stated sign convention is **\(\Delta U=Q-W_{\mathrm{by}}\)**. The gas expands, hence \(W_{\mathrm{by}}>0\), and therefore \(Q=W_{\mathrm{by}}>0\). The exact conditional work for this ideal quasistatic model is \(W_{\mathrm{by}}=P_AV_A\ln(V_B/V_A)=400{,}000\ln2\approx277{,}259\,\mathrm{J}\); this is an internal second check, **not** a required student computation or a publisher-provided value.

The choices are mutually distinct, and only one matches the required **both-zero-ΔU and positive heat/work balance** under the stated model. This uniqueness is **preliminary** and still needs second reviewer approval. The new SVG includes accessible title/description and explicit SI pressure/volume labels and direction, and is **not** copied from the NBF original figure.

**Official framework candidates:** Original **P-11-C-08** is **Summative, Knowledge + Understanding + Application** (First Law signs), and **P-11-C-10** is **Summative, Application** (constant-temperature P–V representation). The observed reasoning is **Application**. This is a *plausible direct match to two genuine official outcomes*, but the final item-level categorization, diagram accessibility and certified scientific answer remain **PENDING teacher approval**. The source's old P-11-C-12 mapping is not silently re-used as automatically approved.

## Candidate B — state-dependent ΔU versus process-dependent heat and work

**Independent ID:** `U08-V254-FIRST-LAW-PATH-INDEPENDENT-DELTA-U-02`.

**Draft stem:** A closed gas system goes from the same initial equilibrium state A to the same final equilibrium state B by either of two different processes. Using the First Law with \(\Delta U=Q-W_{\mathrm{by}}\), which quantity **MUST** have the same value for both processes?

| A | B | C | D |
|---|---|---|---|
| The change in the gas's internal energy, \(\Delta U\) | The heat transferred into the gas, \(Q\) | The boundary work done by the gas, \(W_{\mathrm{by}}\) | The highest temperature reached anywhere along the process |

### Independent physics and distractor review

Internal energy **\(U\) is a state property**. When both paths have identical initial and final equilibrium states, the state difference \(\Delta U_{AB}=U_B-U_A\) is necessarily identical. Heat \(Q\) and work \(W_{\mathrm{by}}\) are **process energy transfers** and generally differ between two paths; they are not extra stored energy state functions. Nor must the *highest intermediate temperature* reached along two different paths coincide merely because their starting and ending temperatures do.

An independently chosen check illustrates the First Law without relying on the original publisher answers: **Path I** may have \(Q=500\,\mathrm{J}\), \(W_{\mathrm{by}}=300\,\mathrm{J}\), and **Path II** \(Q=700\,\mathrm{J}\), \(W_{\mathrm{by}}=500\,\mathrm{J}\). In both cases \(\Delta U=200\,\mathrm{J}\) while heat/work differ. These are example bookkeeping values only, **not evidence that every arbitrary heat/work pair is a physically feasible trajectory**. A teacher must confirm the illustrative context if included in any later answer explanation.

The new options exclude the original source's competing kinetic-energy and gravitational-potential-energy analogies entirely. Only one option names a quantity **guaranteed** by the same equilibrium endpoints; the others are path-specific. The observed demand is **Understanding**.

**Official framework candidate:** New independent item is deliberately tied to the First Law, **P-11-C-08**, verified as **Summative** with Knowledge/Understanding/Application. This is a *new provisional direct mapping*, **not a retroactive approval** of original MCQ 15 (which had no validated direct summative outcome). Final item-level alignment and teacher solution/marking sign-off remain PENDING.

## Teacher release decision table

| Required gate | Candidate A — ideal gas isotherm | Candidate B — state function |
|---|---|---|
| Original publisher MCQ retained unchanged | Yes (14) | Yes (15) |
| New independently authored stem and options | Yes | Yes |
| Four distinct alternatives | Yes | Yes |
| Scientific single-result preliminary check | Pass | Pass |
| Model/boundary clearly defined | Fixed ideal gas, quasistatic isothermal expansion | Same closed sample, identical equilibrium endpoints |
| Independent source-safe graphic | Yes, original SVG, review pending | Not required |
| Candidate summative SLO | P-11-C-08; graphical P-11-C-10 | P-11-C-08 |
| Item cognitive candidate | Application | Understanding |
| Independent second human reviewer | **PENDING** | **PENDING** |
| Teacher science/SLO/answer-key approval | **PENDING** | **PENDING** |
| Owner scored Test Builder publication | **BLOCKED** | **BLOCKED** |

### Student and repository safeguards

This V254 PR adds only a **new original SVG, a candidate JSON, this academic guide, test script and validation workflow**. It does not alter any original publisher stem/option/graph, public portal page, student data, teacher permissions, Firebase rules, existing approved question bank or saved assessment scores. Preserve the exact **2,250** pinned Units 1–6 original MCQ IDs/options/keys and **59** catalogue resources; Units 7 and 8 continue `status=planned`, `questionBankCount=0` and `assessmentStatus=not-published`, while all existing unscored lessons and simulations remain accessible.

**Human science certification: PENDING. Official item-level summative and cognitive approval: PENDING. Approved teacher answer edition: NOT-PUBLISHED. Owner release: HOLD.**

**Next V255:** with source-level replacements now drafted for all eight disputed publisher MCQs (2, 3, 9, 10, 11, 12, 14, 15), proceed to the two remaining original held numerical problems **8.3 and 8.4**. Draft fully conditioned, independently authored problems in a separate teacher-only QC batch, retain both publisher stem contradictions without silent edits, and require numerical/SLO sign-off before any scored release.
