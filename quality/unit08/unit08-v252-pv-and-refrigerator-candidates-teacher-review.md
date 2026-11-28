# V252 — Independent Unit 8 MCQ replacements for original 9 and 10: teacher review only

## Provenance and release boundaries

**PR #354 / V251 was confirmed merged.** The owner's original NBF Grade XI Physics textbook **printed page 151** was directly inspected again for original MCQ 9 and 10. The PDF's SHA-256 is `00cb6a4ac522ee1819d1b6d2384a152d3bd5b1035e2eb8fe8976e7453070f1fe`, matching original V224 and V235 source inventories.

- Original **MCQ 9** states only a universal "maximum work" process comparison, lacking comparable pressure–volume paths or other controls. Its correct answer cannot be inferred universally from a process name.
- Original **MCQ 10** states a refrigerator COP of five at unspecified "room temperature"; without a numerical temperature and ideal reversible model, it has no uniquely determined cabinet temperature.
- **Both original publisher stems, options and any markings remain untouched in the textbook. Both remain excluded from scored use as printed.**
- The following are **new, independently authored draft questions** for teacher and second-reviewer scrutiny, not corrected publisher items or approved model answers. The separate, **original SVG diagram is not a publisher figure**.

## Candidate A — three explicitly defined (P)–(V) paths (original review MCQ 9)

**Candidate ID:** `U08-V252-PV-MAX-WORK-01`.

![Independent three-path P–V diagram for teacher QC](figures/unit08-v252-original-three-isobaric-paths-review.svg)

**Draft stem:** The accompanying independently drawn P–V diagram shows three separate, slow expansions of gas samples from (V=1.0\,\mathrm{m^3}) to (V=3.0\,\mathrm{m^3}). Each expansion takes place at the constant pressure shown for its path. Which path produces the greatest positive work done **by the gas**, and what is that work?

| A | B | C | D |
|---|---|---|---|
| Path I; 200 kJ | Path II; 400 kJ | Path III; 600 kJ | All three produce equal work because their volume changes are equal |

### Preliminary scientific audit

- Three **separate** gas expansions are compared. They share (V_i=1\,\mathrm{m^3}), (V_f=3\,\mathrm{m^3}), and (\Delta V=+2\,\mathrm{m^3}). They do **not** pretend to have an identical initial pressure or final thermodynamic state.
- Path I: (P_I=100{,}000\,\mathrm{Pa}), so (W_{\mathrm{by},I}=P_I\Delta V=200{,}000\,\mathrm{J}=200\,\mathrm{kJ}).
- Path II: (P_{II}=200{,}000\,\mathrm{Pa}), so (W_{\mathrm{by},II}=400{,}000\,\mathrm{J}=400\,\mathrm{kJ}).
- Path III: (P_{III}=300{,}000\,\mathrm{Pa}), so (W_{\mathrm{by},III}=600{,}000\,\mathrm{J}=600\,\mathrm{kJ}).
- Since (W_{\mathrm{by}}=\int_{V_i}^{V_f}P\,dV) for each quasistatic path, the uniquely greatest positive work is produced by the **highest constant-pressure path**. The equal-\(\Delta V\) distractor is false because pressure differs.
- (\mathrm{Pa\,m^3}=\mathrm{J}); axis labels are **P (Pa)** vertically and **V (m³)** horizontally. Each path runs rightward from 1 to 3 m³. The three horizontal-line heights represent the three stated pressures, not any original textbook plot.
- **FBISE printed summative candidate:** **P-11-C-06 — constant-pressure (P\Delta V) work**, official cognitive **Application**. This is a strong *provisional direct match*. A teacher must check the final figure, accessibility, distractor quality and exact assessment mapping before approval.

**Preliminary teacher-QC finding:** The four offered responses are distinct and only one meets the stated **maximum-work and magnitude** requirement. No approved option-letter key is stored.

## Candidate B — ideal Carnot refrigerator, explicitly conditioned (original review MCQ 10)

**Candidate ID:** `U08-V252-CARNOT-REFRIGERATOR-COP-02`.

**Draft stem:** An ideal reversible (Carnot) refrigerator works between a warm room at (T_H=300\,\mathrm{K}) and a cooler cabinet at (T_C). Its cooling coefficient of performance is (\mathrm{COP}_C=Q_C/W_{\mathrm{in}}=5). What is the cabinet temperature (T_C)?

| A | B | C | D |
|---|---|---|---|
| 225 K | 240 K | 250 K | 275 K |

### Preliminary scientific and assessment audit

- Only an **ideal reversible refrigerator** has the temperature-only relation (\mathrm{COP}_C=T_C/(T_H-T_C)); a real refrigerator does not generally attain this ideal bound.
- Algebraically (T_C=\mathrm{COP}_C\,T_H/(1+\mathrm{COP}_C)=5\times300/6=250\,\mathrm{K}), which is lower than the specified room temperature. The four candidate values are distinct; one gives exactly (\mathrm{COP}_C=5).
- The heat-energy balance for a cyclic refrigerator is (Q_H=Q_C+W_{\mathrm{in}}), with (Q_C\) a positive magnitude of cold-side heat removed; (Q_H\) is the positive heat rejected to the hot side. A COP greater than one does **not** violate energy conservation.
- **Crucial FBISE restriction:** V224 verifies summative **P-11-C-17**, *refrigerator as a reversed heat engine*, official cognitive **Understanding**. That outcome is a legitimate **contextual** match, but does **NOT** directly authenticate an **Application-level numerical Carnot COP inversion**. **P-11-C-23** covers the Carnot heat-engine efficiency limit, not an automatic license for refrigerator COP calculations. **NO DIRECT COP-CALCULATION SUMMATIVE OUTCOME HAS BEEN ESTABLISHED IN THE VERIFIED INVENTORY.**
- Therefore **the candidate is suitable only for teacher-reviewed unscored enrichment unless the actual official framework authorizes its numerical objective and cognitive level**. No graded release based solely on the presence of P-11-C-17.

**Preliminary teacher-QC finding:** Under the stated reversible-model assumptions the numerical result is unique. Academic **grading eligibility remains ON HOLD** even if the calculation itself is correct.

## Comparison and approval matrix

| Gate | PV maximum work | Ideal refrigerator COP |
|---|---|---|
| Independently authored stem/options | Yes | Yes |
| Original publisher item preserved unchanged | Yes | Yes |
| Four distinct choices | Yes | Yes |
| Initial and boundary conditions explicitly stated | Yes | Yes |
| Preliminary unique scientific result | Yes | Yes |
| Independently original diagram | Yes, SVG teacher preview | Not applicable |
| Printed official summative outcome candidate | P-11-C-06 | P-11-C-17 (context only) |
| Observed cognitive level | Application | Application |
| Direct summative outcome authenticated for precise item | **Provisional direct**, teacher sign-off pending | **NO** — separate SLO review required |
| Diagram/accessibility second review | **PENDING** | Not applicable |
| Teacher science / framework / approved key | **PENDING** | **PENDING** |
| Student Test Builder scored import | **BLOCKED** | **BLOCKED** |

## Non-negotiable protection and next step

V252 contains **five review-only files**: the new source-independent (P\)–(V\) diagram, two-candidate draft JSON, this teacher review, the scientific/structural test and its workflow. It modifies **no student-facing page, no approved answer keys, no original NBF publisher items and no Test Builder item bank**. Preserve all **2,250 pinned Units 1–6 MCQ IDs/options/keys** and **59 resource records**; Unit7/Unit8 continue at `status=planned`, `questionBankCount=0`, `assessmentStatus=not-published`, with available unscored lessons and simulations intact.

**Independent second review PENDING; teacher science, direct SLO and key approval PENDING; owner scored release HOLD.**

**Next V253 after teacher review:** address two further held original MCQs, **11** (no universal efficiency multiplier) and **12** (no original option defining thermodynamics), without inventing a direct summative framework match for the definition item.
