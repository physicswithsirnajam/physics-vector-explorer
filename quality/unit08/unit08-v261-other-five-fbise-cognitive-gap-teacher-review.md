# V261 — Resolve the remaining five Unit 8 source holds without inventing summative SLO permission

## Scope and source provenance

This follows **verified merged V260 / PR #363**. Five previously source-held original publisher exercise items remain unresolved: **MCQs 10, 11, 12 and Numerical Problems 8.3 and 8.4**. Their old V252–V255 alternatives have plausible preliminary scientific models but unresolved official summative cognitive eligibility. The 23 original *printed* FBISE HSSC-I Domain C outcomes recorded in V224 provide the only outcome codes used here. **This is a provisional desk curriculum fit check, not a fresh look at the user-owned original textbook PDF or a new qualified human review.** The official framework's anomalous printed `P-12-C-01` must continue to be preserved as printed, without unauthorized correction.

**Meaningful change in V261:** two genuinely new, independent conceptual **MCQ** alternatives, authored for original MCQs **10** and **11**, target the authentic summative **Understanding** and **Knowledge** outcomes rather than trying to authorize numerical **Application** questions via a looser topical connection. The other three holds are explicitly tracked and are not artificially resolved.

No original publisher stem/options or any prior independently authored candidate is overwritten. The new drafts and all other source-held items remain **BLOCKED for scored use**.

## Five-item academic disposition

| Held original | Prior independent alternative | Exact relevant authentic printed outcome | Cognitive issue | V261 recommendation |
|---|---|---|---|---|
| MCQ **10** | V252 refrigerator COP inversion | **P-11-C-17**, Summative **Understanding**: refrigerator as reverse heat engine | Prior numerical COP inversion demands Application; no directly authenticated Application outcome | **New conceptual Understanding-level draft**, independently verify and seek teacher certification; keep old COP numerical unscored |
| MCQ **11** | V253 efficiency ratio after doubling `T_H` | **P-11-C-23**, Summative **Knowledge**: Carnot efficiency-limit expression | Ratio calculation is Application, despite closest Knowledge outcome; P-11-C-16 is only K+U | **New formula-recognition Knowledge-level draft**, independently verify and seek teacher certification; keep old numeric ratio unscored |
| MCQ **12** | V253 broad definition of thermodynamics | **No verified direct summative definition outcome** among the original V224 printed 23 | Knowledge of subject scope does not equal First Law/cognitive SLO directness | Retain as **unscored enrichment** or exclude unless a new authenticated official direct outcome is supplied |
| Numerical **8.3** | V255 constant-pressure ideal-gas `ΔV` | **P-11-C-03**, Summative **Application** (ideal-gas equation); P-11-C-09 only Understanding | Possible direct ideal-gas-equation derivation but still requires exact item-level mapping | **Potential** direct P-11-C-03 if teacher confirms use of `PV=nRT`; verify values, units, realism and worked solution; do not score yet |
| Numerical **8.4** | V255 reversible Carnot engine heat/work | **P-11-C-23**, Summative **Knowledge**; **P-11-C-16**, Summative K+U | Multi-step numerical engine efficiency and work = **Application**; no direct authenticated Carnot numeric Application SLO | Keep as **unscored worked example**, or await actual official Application evidence; do not recast generic First Law as blanket authorization |

### New independent conceptual alternative: MCQ 10

**Draft ID:** `U08-V261-REFRIGERATOR-REVERSE-ENGINE-CONCEPT-01`  
**Printed candidate SLO:** **P-11-C-17**, Summative **Understanding**; observed demand **Understanding**; **human item-level fit PENDING**.

The new question asks students to explain how a refrigerator transfers heat from a cooler cabinet to a warmer kitchen while using electrical work input. The four independently authored options contrast the physically valid cold-side heat removal, warm-side heat rejection and work consumption against three different reverse-engine misconceptions. The review-only scientific model uses a cyclic energy balance `Q_hot = Q_cold + W_in`. **It does not ask students to calculate** COP, cabinet temperature, or reversible efficiency, so a cognitive mismatch is not imported from V252.

The full new stem and four options are recorded in `unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json`; they are **not an approved answer key or scored bank**. Human reviewers must still check the exact reverse-heat-engine SLO, uniqueness of the full options and age-appropriate wording.

### New independent conceptual alternative: MCQ 11

**Draft ID:** `U08-V261-CARNOT-EFFICIENCY-LIMIT-RECOGNITION-02`  
**Printed candidate SLO:** **P-11-C-23**, Summative **Knowledge**; observed demand **Knowledge**; **human item-level fit PENDING**.

The new question only asks students to *recognize the symbolic Carnot heat-engine efficiency-limit formula* for `T_H>T_C>0` in Kelvin. It does **not** compute an efficiency ratio or two temperature scenarios. Model-side desk science is the standard limit `η_C = 1−T_C/T_H`; letter of the anticipated option is deliberately **not stored as an approved key**. The question is about a reversible **heat engine**, not a refrigerator COP. A human science reviewer must still confirm unique distractor logic and the exact Knowledge outcome before any teacher assessment sign-off.

### Why Numericals 8.3 and 8.4 receive different treatment

**Numerical 8.3** has a meaningful possible summative path, **P-11-C-03 Application**: for constant `n` and `P`, the ideal-gas equation `PV=nRT` implies `V/T=nR/P`, so `ΔV=V_iΔT/T_i`. Under the new draft's explicitly stated `V_i=100.0 m³`, `T_i=273.15 K`, `ΔT=1 K`, the increase is approximately **0.3661 m³** (two decimals: **0.37 m³**). The original publisher stem had lacked numeric initial temperature and constant-pressure stipulation, so it stays held. The new physical scenario is mathematically ideal but exceptionally dilute for 1 mol occupying 100 m³; a teacher should assess that realism and the precise *direct* use of the printed ideal-gas equation outcome, not assume it is already approved.

**Numerical 8.4** needs both the Carnot efficiency relation and its application to heat/work, and its model has `T_H=600K`, `T_C=400K`, heat absorbed **from hot** reservoir `Q_H=600J`, `W_by=200J`, rejected heat `Q_C=400J`. These are coherent *preliminary* physics values, but the authentic Carnot outcome **P-11-C-23** is **Knowledge**, not a numerical Application approval. **P-11-C-16** is K+U. Its existing alternate V255 draft remains unscored regardless of arithmetic correctness.

### Explicit guards and next necessary human actions

For the new conceptual MCQs, the next human reviewer must evaluate (a) exact official outcome fit, (b) option-by-option unique scientific defensibility, (c) whether the stem implies the correct physical model without hidden assumptions, and (d) any compulsory versus optional change; then a teacher may independently approve a later answer key. A **new qualified human science and summative cognitive review is not recorded in V261**.

For Numerical 8.3, teacher review of direct **P-11-C-03** and the proposed model/solution remains essential. MCQ 12 and Numerical 8.4 remain unscored enrichment/worked-example choices unless an **authentic matching SLO** appears in the official framework. We do not invent codes or relabel cognitive demands to improve coverage.

The original five conceptual/First-Law MCQs **2, 3, 9, 14, 15** still need the separate human evidence worksheet prepared in V260; the V259 diagram correction is a **proposed** independent variant, not a sign-off. No original NBF book, student-facing site HTML, Test Builder bank, keys/graded results, Firebase/Auth/teacher roles, unit navigation, or approved teacher decision changes in this PR. Preserve **2,250** Grade XI Units 1–6 live MCQs and **59** catalog resources, and keep Units 7/8 at `status=planned`, `assessmentStatus=not-published`, `questionBankCount=0`.

**V262 direction:** review Numericals 8.3 and 8.4 under separately authenticated SLO/realism versus enrichment decisions and collect actual qualified teacher evidence for the new conceptual MCQs; make no scored release until independent teacher and owner approvals exist.
