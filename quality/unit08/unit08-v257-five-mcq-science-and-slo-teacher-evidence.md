# V257 — Teacher evidence packet: five provisionally SLO-compatible Unit 8 MCQ alternatives

## Scope and source limits

**Continuation after confirmed merged V256 / PR #359.** This is a focused **desk review** of five original, independently written Grade XI Unit 8 alternative MCQs: original source-held **2, 3, 9, 14 and 15**. Each is already linked to a source defect from the NBF original exercise and provisionally to an authentic printed **Summative** FBISE HSSC-I outcome at a compatible observed cognitive level. Those facts **do not** establish second-human scientific approval, a final valid official item mapping, a teacher key or owner release.

Evidence: V224 official framework and earlier original NBF printed-page audits, plus the actual candidate JSON and original independent SVGs merged in V251, V252, V254. No original textbook PDF has been freshly reopened in V257, and no new visual screenshot testing of the diagrams has been performed. Computer checks are preliminary and **all five original publisher items remain blocked as scored**, as do all ten replacement candidates.

**V257 identifies no compulsory textual amendment from this *desk pass*.** This is *not* a final clean bill of health. The two diagrams **must** receive human visual/accessibility review and all five questions need independent human physics and direct FBISE framework certification before any scored release. Each below has an optional wording/accessibility improvement that can be considered **without** discarding the source-independent question.

## 1. Original MCQ 2 → V251 adiabatic-compression alternative

**Candidate:** `U08-V251-FL-ADIA-COMPRESSION-01`  
**Summative candidate SLO:** **P-11-C-08** (Knowledge + Understanding + Application); new question observed **Application**. **Teacher direct match: PENDING.**

The draft defines a *fixed amount of ideal gas* under a **movable piston being compressed**, while the cylinder is **thermally insulated**. Therefore **Q=0**, the volume decreases and **W_by<0**, so the First Law gives **ΔU=Q−W_by>0**. Compression is non-isochoric, and heat isolation determines the process to be adiabatic. The three competing process/sign combinations fail at least one of these conditions; this avoids the publisher's old flask-shaking ambiguity.

**Desk amendment recommendation:** **Optional**, not compulsory at this stage. The existing stem can remain; for maximum rigor a teacher could clarify that changes in the gas system's macroscopic kinetic/potential energy are negligible, using the standard closed-system simple-compressible model. This should **not** be added solely to make the distractors easier.

**Compulsory approval gates:** Second reviewer independently checks all four conjunctions and sign convention; teacher verifies direct P-11-C-08 Application fit; sign final key and owner release only in a later stage.

## 2. Original MCQ 3 → V251 isobaric-expansion alternative

**Candidate:** `U08-V251-FL-ISOBARIC-EXPANSION-02`  
**Summative candidate SLO:** **P-11-C-08** (K+U+A); observed **Application**. **Teacher direct match: PENDING.**

The new question uses a freely moving, frictionless piston with constant load, and a gas expanding slowly at **constant P** by **ΔV>0**. Positive work by the expanding gas is **PΔV**; with Q positive *into* the gas, the First Law is **ΔU=Q−PΔV**. Alternative formulas either reverse work/heat signs or omit expansion work. Note that the result is an **expression**, not a numerical `ΔU` value; none can be computed without Q/P/ΔV values.

**Desk amendment recommendation:** **Optional.** The original candidate can remain. If students routinely confuse gas/external pressure, use the phrase **"gas pressure P"** without altering the physical relationship.

**Compulsory approval gates:** Human check of quasistatic pressure equality/work signs; verify all options; exact direct P-11-C-08 assessment fit and teacher sign-off.

## 3. Original MCQ 9 → V252 independent P–V maximum-work comparison

**Candidate:** `U08-V252-PV-MAX-WORK-01`  
**Summative candidate SLO:** **P-11-C-06**, Summative **Application**; observed **Application**. **Teacher direct match: PENDING.**

The question contrasts **three separate gas expansions** over the *same* `ΔV=3−1=2 m³` at respective constant pressures **100,000**, **200,000** and **300,000 Pa**. Each has positive `W_by=PΔV`, leading to **200, 400 and 600 kJ**. More pressure over the same rightward volume interval produces more work; the source's unsafe comparison by *process type alone* is avoided. No claim is made that the distinct isobars have common initial/final pressures.

**Original teacher-review diagram:** `quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg` (independently created, with `<title>` and `<desc>`). Its axis/label text and vector coordinate structure are checked by code; **human visual legibility at 360/390/mobile and projector widths is still PENDING**.

**Desk amendment recommendation:** **Optional.** Preserve the existing question, and add a concise text-equivalent pressure table if human accessibility review asks for one.

**Compulsory approval gates:** Human opens/inspects graph and verifies path-to-pressure correspondence, expansion arrows, P in Pa, V in m³, contrast, reading order and nonvisual equivalent; rechecks the three work magnitudes and P-11-C-06 mapping. Diagram approval is **not** inferred from SVG source parsing.

## 4. Original MCQ 14 → V254 independent isothermal ideal-gas First Law

**Candidate:** `U08-V254-ISOTHERMAL-IDEAL-GAS-FIRST-LAW-01`  
**Summative candidate SLO:** **P-11-C-08** (K+U+A), secondary **P-11-C-10** (Application); observed **Application**. **Teacher direct match: PENDING.**

The draft states a *fixed amount of ideal gas* expands slowly along **PV=constant**. Thus from the ideal-gas equation temperature is constant; internal energy of an ideal gas depends only on temperature, so **ΔU=0**. With the gas doing positive work, the First Law requires **Q=W_by>0**. This conclusion is **not true for arbitrary real substances merely because they undergo an isothermal process**.

The independent graph gives **A: (V=1 m³, P=400,000 Pa)** and **B: (V=2 m³, P=200,000 Pa)**. Both products equal **400,000 Pa·m³**. The plotted hyperbola should be checked visually for readable A/B labels, correct directional arrow and no clipping. The previous internal optional work estimate is `W_by=400,000 ln(2)≈277,259 J`; that numerical value is **not** requested by the MCQ and should not be imported into its options or assumed as a required student computation.

**Original teacher-review diagram:** `quality/unit08/figures/unit08-v254-independent-ideal-gas-isothermal-pv-review.svg`. It has a textual SVG description, but **no human mobile/projector screenshot sign-off yet**.

**Desk amendment recommendation:** **Optional.** Retain the question; include a text equivalent describing the endpoints and `PV=constant` for accessible display if required.

**Compulsory approval gates:** Human physics review of ideal-gas specificity, diagram readability and work/heat signs; direct P-11-C-08 and possibly P-11-C-10 item-level assessment review; no public/scored key yet.

## 5. Original MCQ 15 → V254 state-function versus path question

**Candidate:** `U08-V254-FIRST-LAW-PATH-INDEPENDENT-DELTA-U-02`  
**Summative candidate SLO:** **P-11-C-08** (K+U+A); observed **Understanding**. **Teacher direct match: PENDING.**

The question concerns the **same closed gas system** moving from the **same initial** to the **same final equilibrium state** by two processes. The internal-energy **difference** is uniquely determined by endpoints, while heat into and boundary work by the system can vary with the process. Maximum temperature anywhere along the path is an intermediate-path property, not an endpoint state function. The original publisher's kinetic/gravitational potential-energy analogy distractors are deliberately **not reused**.

As a preliminary bookkeeping illustration, two processes can have `(Q,W_by)=(500,300) J` and `(700,500) J`, so both yield `ΔU=200 J`. That example is a **First-Law accounting illustration, not a complete constructive proof** that an arbitrary pair of paths is physically realizable under all constraints; a qualified reviewer should check feasible process counterexamples.

**Desk amendment recommendation:** **Optional.** The original candidate can remain; adding **"the same fixed amount of gas"** may strengthen the same-system condition for students.

**Compulsory approval gates:** Second human review of unique state-function conclusion and distractor logic; teacher checks directness of P-11-C-08 for this state-versus-path distinction and formally approves the final question/answer separately.

---

## Summary of review decisions

| Source item | Desk physics assessment | Candidate text correction | Additional required checks |
|---|---|---|---|
| MCQ 2 | Plausible unique under model; **not human-certified** | Optional clarity only | Second-review physics and SLO approval |
| MCQ 3 | Plausible unique under model; **not human-certified** | Optional clarity only | Sign convention and SLO approval |
| MCQ 9 | Conditional work comparison consistent; **diagram not human-certified** | Optional accessible table | Diagram legibility/accessibility, physics, SLO |
| MCQ 14 | Conditional ideal-gas First Law consistent; **diagram not human-certified** | Optional text alternative | Diagram legibility/accessibility, physics, SLO |
| MCQ 15 | Endpoint state-property distinction consistent; **not human-certified** | Optional same-system wording | Path counterexample, physics, SLO |

**No compulsory textual revisions identified by this desk pass** is **not permission to merge approved answers or publish**. Required review acts are separate. All five original NBF questions and all five alternative drafts stay **BLOCKED for scored use**.

## The other five flagged originals remain held

V257 does **not** modify the standing framework and academic holds for original **MCQs 10, 11, 12 and Numericals 8.3, 8.4**, or their independent alternatives. MCQs 10/11 and Numerical 8.4 still lack authenticated direct numeric Application-level summative outcomes; MCQ 12 lacks a direct authentic definition outcome; Numerical 8.3 has a possible P-11-C-03 Application alignment that remains unconfirmed. Keep these as separate workstreams.

## Release and future process

The new JSON holds the five copied draft stems and their four original options for **teacher-only desk scrutiny**, but does **not store any approved answer-letter key**; all human approval decisions remain `PENDING`. No changes to publisher PDF, student pages, scored Unit 8 bank, Firebase/teacher roles or test results. Protect **2,250** pinned Grade XI Units 1–6 MCQ identities/options/keys and **59** existing catalog resources. Units 7 and 8 remain `status=planned`, `questionBankCount=0`, `assessmentStatus=not-published` while unscored simulations/lessons remain accessible.

**V258 proposal:** Prepare a narrowly scoped teacher-facing independent diagram legibility and accessibility checklist/results workflow for MCQs 9 and 14, then seek human approval of these five drafts and exact framework suitability before any student-scored release.
