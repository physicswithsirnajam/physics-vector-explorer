# V260 — Five Unit 8 MCQs: independent teacher sign-off preparation (NO approvals or answer keys)

## Purpose and boundaries

This is a **human-review packet**, not a teacher-certified question bank. It continues after **V259 / PR #362** was verified merged. Grade XI NBF Unit 8 end-exercise **original MCQs 2, 3, 9, 14 and 15** remain source-held and preserved. Five independently authored alternatives from V251/V252/V254 have **provisional** direct official summative SLO and compatible cognitive levels. V260 collects the specific questions and evidence a qualified human physics reviewer, school teacher and owner must evaluate. It does **not** pretend the user or an independent reviewer has completed any sign-off.

Source basis: earlier original NBF pages 150–151 audit (V224/V249/V250), verified framework entries in V224, five alternatives' full stems and four choices (V257), diagrams' source/accessibility audit (V258), and **separate proposed** corrected MCQ 9 figure (V259). V260 does **not** reopen/reinspect the original owner PDF, and GitHub does not contain the original book PDF.

**There are no final approved answer letters or published marking schemes in this packet.** Independent scientific reasoning recorded in earlier desk checks is study evidence, not a human reviewer verdict. Passing CI or merging this PR cannot promote anything into Grade XI scored practice.

## What a human teacher needs to decide

| Held original | Independent candidate | Printed Summative SLO and cognitive | Observed new question demand | Special approval gate |
|---|---|---|---|---|
| MCQ 2 | `U08-V251-FL-ADIA-COMPRESSION-01` | **P-11-C-08**, K + U + A | Application | Confirm insulated compression `Q=0`, `W_by<0`, `ΔU>0`; reject other choices independently |
| MCQ 3 | `U08-V251-FL-ISOBARIC-EXPANSION-02` | **P-11-C-08**, K + U + A | Application | Confirm gas pressure and boundary work `PΔV>0`; `ΔU=Q−PΔV` under stated sign convention |
| MCQ 9 | `U08-V252-PV-MAX-WORK-01` | **P-11-C-06**, Application | Application | Review three positive works **200/400/600 kJ** and the *proposed* V259 geometry repair against original V252 figure |
| MCQ 14 | `U08-V254-ISOTHERMAL-IDEAL-GAS-FIRST-LAW-01` | **P-11-C-08**, K + U + A (potential graph context P-11-C-10, Application) | Application | Verify ideal-gas-only `ΔU=0`, `Q=W_by>0` and human legibility of V254 graph |
| MCQ 15 | `U08-V254-FIRST-LAW-PATH-INDEPENDENT-DELTA-U-02` | **P-11-C-08**, K + U + A | Understanding | Validate same endpoint equilibrium states and state function `ΔU` versus path-dependent `Q, W_by` |

K = Knowledge; U = Understanding; A = Application. **A plausible SLO code is not an approved direct mapping.** The printed actual outcome description, summative/formative/PBA-only classification, cognitive level and exact question demand all need separate qualified teacher review.

## Review workflow

### Stage 1: independently review the physical model and each choice

For every candidate, an independent reviewer should read the **original new stem and four options** from V251/V252/V254 or V257 without treating the provisional source notes as an authorized key. The reviewer must calculate or reason out the result, then **challenge each alternative** rather than merely confirm the anticipated option. Record ambiguities, assumption gaps and a recommendation to **retain, optionally amend, rewrite, use only as unscored enrichment, or exclude**.

- **MCQ 2:** Thermally isolated piston compression means adiabatic `Q=0`; using work **by** gas, `W_by<0` and `ΔU>0` if the standard closed simple-compressible model applies. Check whether an added negligible bulk-energy qualifier is necessary; V257 suggested it as **optional**, not compulsory.
- **MCQ 3:** A slow frictionless piston carrying constant load gives near-mechanical equilibrium and positive constant-pressure expansion work. Check P refers to gas-side pressure; an explicit phrase `gas pressure P` was an **optional** improvement, not automatically required.
- **MCQ 9:** Three **separate** isobars at `P=100,000/200,000/300,000 Pa` all run `V=1→3 m³`. Work equals area under each horizontal path, `W_by=P(3−1)=200,000/400,000/600,000 J`. Avoid implying three different pressures for one shared thermodynamic state.
- **MCQ 14:** Fixed amount of **ideal gas** follows `PV=constant`: at `A=(1 m³, 400kPa)` and `B=(2 m³, 200kPa)`, both products are 400,000 Pa·m³; `ΔU=0` and `Q=W_by>0`. Do **not** generalize this to any substance at constant temperature.
- **MCQ 15:** The same closed gas sample has the same equilibrium endpoints along two paths. `ΔU` is a state-function **difference**, so fixed by endpoints. Heat and work generally depend on path; independently test whether the maximum intermediate temperature could differ along the two processes.

### Stage 2: human acceptance of the two P–V figures

**MCQ 9** retains two independent SVGs:
- **Original V252 figure (unmodified):** `quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg`. V258 confirmed a 10 SVG-pixel axis-origin offset.
- **Proposed V259 corrected figure (unapproved variant):** `quality/unit08/figures/unit08-v259-proposed-corrected-three-isobaric-paths-review.svg`. Its x-axis zero is now 140 pixels, aligned with volume ticks 1/2/3 at x=340/540/740. All pressure paths are unchanged. **Do not repoint the current candidate or publish the new figure until a teacher separately signs off.**

**MCQ 14** retains `quality/unit08/figures/unit08-v254-independent-ideal-gas-isothermal-pv-review.svg`, with a hyperbolic A-to-B curve. A teacher must visually inspect the text labels, scale, arrow direction and preservation of the ideal-gas model.

For both figures, use the earlier V258/V259 *GitHub Actions artifacts* to inspect 360px/390px mobile comparisons, 960px desktop and 1280px projector output. The offline viewer retains native 960px horizontal scrolling and accessible numeric tables. Human checks for **touch, keyboard, actual screen reader, overlap, clipping and contrast** are still mandatory. CI-generated PNG files alone cannot certify those checks.

### Stage 3: independently authenticate SLO/cognitive eligibility

Read the **original FBISE HSSC-I assessment framework**, not just a table with an inferred topic match. Make sure the new independent candidate directly tests the **printed** summative outcome at the observed cognitive level. For MCQs 2/3/14/15 proposed primary P-11-C-08 supports Knowledge + Understanding + Application, but the directness of the *specific item* remains a teacher decision. For MCQ 9, P-11-C-06 is Summative Application and numerically compares constant-pressure work. For MCQ 14, teacher may review additional graph-based P-11-C-10 Application as a supporting outcome, not substitute for direct primary certification. No SLO is automatically approved by this GitHub version.

### Stage 4: retain a separate teacher key and owner release decision

Even after science, option uniqueness, figure review and SLO verification are independently signed, a teacher must approve a separate final answer key/marking scheme **outside V260**. Only **explicit owner authorization** can permit a future bank import/student publication. All original publisher source holds stay blocked. Do not populate the worksheet with a guessed reviewer name, date, approval or answer-letter key.

## How to use the editable worksheet

File: `quality/unit08/unit08-v260-five-mcq-human-signoff-worksheet.csv`.

There are **40 rows** — eight gates for each of five independent candidates — with initial verdicts:
- `PENDING` for **32** substantive checks,
- `NOT_APPLICABLE` for **3** diagram checks where the candidate has no image,
- `HOLD` for **5** explicit owner scored-release gates.

A qualified reviewer may **download a separate copy of the CSV** and enter evidence, exact printed SLO justification, requested amendments, name/date and proposed disposition. **Do not edit the source CSV in this pull request as though it were reviewed;** it is an uncompleted template. Share the completed copy as a new review input to be analyzed in a future version with a clear distinction between teacher statements and automated checks. Recording a positive proposed disposition **does not alone create an approved key or publish a question**.

The corresponding JSON `unit08-v260-five-mcq-human-signoff-preparation-no-keys.json` links each item's actual question, original defect, primary SLO/cognitive level, evidence challenge, diagram status and all `PENDING/HOLD` decisions. The original candidate option texts remain in V257 evidence; V260's records purposely do **not** store approved answer letters.

## Other five holds remain out of scope

Original MCQs **10, 11, 12** and Numericals **8.3, 8.4**, together with their independently authored substitutes, remain separately tracked and **blocked**. Numeric Carnot/refrigerator cognitive gaps, unverified thermodynamics-definition SLO and candidate Numerical 8.3 direct P-11-C-03 Application suitability have **not been fixed or silently remapped**.

## No publishing or repository permission change

This stage adds only a teacher review JSON, blank worksheet CSV, human-readable guide, test script and GitHub workflow. **No original textbook source, V252/V254/V259 diagram, student page, catalog, Test Builder question, score, approved correct-letter key, teacher/Firebase setting or login behavior is modified.**

Preserve the **2,250 pinned Grade XI Units 1–6 MCQs** and **59 portal resources**. Units 7 and 8 remain `status=planned`, `questionBankCount=0`, `assessmentStatus=not-published`. The workflow checks V259–V224 academic regressions and the new gates; **a green check never constitutes human approval**.

## Next V261 suggestion

After merging V260, gather actual qualified teacher input on the **five candidates** using the 40-row worksheet, first prioritizing both graphics. If the owner supplies signed conclusions/evidence, a later version can adjudicate them and propose scientifically necessary amendments; do not fabricate signatures or prematurely make scored content public.
