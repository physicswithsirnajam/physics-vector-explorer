# V378 — First ten Unit 8 independent drafts: option-by-option scientific preflight

**Teacher-only, independent analytical first pass; not a qualified-human review or publisher-source audit.** No question is released to students, and no preliminary SLO mapping becomes official by this analysis.

## Progress and guardrails

- V377 / PR #476 merged after seven successful workflows. V377 is the *historical* 24/34 four-option snapshot; it remains unchanged to keep its regression reproducible.
 - **V378 adds 10/10 independent four-option reviews, 40 explicit choice rationales.** Across V375/V376/V378, **34/34** independent correction drafts now have option-by-option analytical preflights, but **0 qualified-teacher answer/SLO approvals**.
 - The first ten keep their original **five teacher-review candidates and five curriculum/cognitive holds**; combined 34 remain **14 teacher candidates, 20 holds**.
 - Original source guidebook questions and publisher option sets were **not independently rechecked in this batch**. The V371 source page labels are inherited from the existing index, not fresh original-page visual verification.
 - Grade XI browser practice remains **2,364 provisional MCQs**, Unit8 **60**. No scored assessment or cloud saving enabled.

| Draft | Proposed correct answer | Preliminary teacher disposition | Important issue |
|---|---|---|---|
| `XI-U08-V371-DRAFT-01` | B | **HOLD** | The stem already says 'perfectly insulated'; option B is therefore directly supplied by the setup. For better discrimination, independently reword to ask about the heat-transfer definition rather than seeming to imply speed/friction can establish it. |
| `XI-U08-V371-DRAFT-02` | C | Candidate, not approved | The official framework's wording mixes work ON versus BY conventions in surrounding context. Explicitly state BY-system work and heat-positive-into-system on the student item and marking scheme. |
| `XI-U08-V371-DRAFT-03` | C | Candidate, not approved | If teaching entropy location, distinguish contact/surroundings dissipation from heat transfer across the gas boundary. Friction does not automatically prove Q≠0 or a particular temperature change. |
| `XI-U08-V371-DRAFT-04` | B | Candidate, not approved | Avoid asserting a numeric entropy gain or assuming an isolated milk–water system has a universally simple ideal-mixture formula. Focus on irreversibility. |
| `XI-U08-V371-DRAFT-05` | C | Candidate, not approved | Keep the qualifications 'cyclic', 'single reservoir', and 'no other net change' to prevent incorrect blanket claim that heat can never be entirely converted into work. |
| `XI-U08-V371-DRAFT-06` | B | **HOLD** | The question is numerically Application level, while the previously inspected P-11-C-23 framework listing labels Knowledge; no automatic summative certification. |
| `XI-U08-V371-DRAFT-07` | B | **HOLD** | Link to the First Law can be educationally suitable but the exact cyclic state-function inference is not explicitly listed in the checked P-11-C-08 wording. |
| `XI-U08-V371-DRAFT-08` | C | **HOLD** | Physics of the candidate is consistent, but the proposed P-11-C-22 official Understanding SLO is conceptual; numeric Q_rev/T calculation exceeds the documented level/scope. |
| `XI-U08-V371-DRAFT-09` | B | Candidate, not approved | Avoid casually equating 'all reversible processes' with strictly positive entropy generation; emphasize the difference between total entropy change and subsystem entropy change. |
| `XI-U08-V371-DRAFT-10` | A | **HOLD** | The phrase 'proposed cyclic heat engine' must not imply that a positive-work engine could operate with no temperature gradient. Keep 'proposed' or reword to 'formal Carnot upper bound'. |

## Detailed independent physics review (not publisher-option QC)

### 01 · XI-U08-V371-DRAFT-01

**Inherited original source index:** `XI-GB-U08-B09-Q007`, printed page 275; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** A closed gas is compressed slowly by a frictionless piston inside a perfectly insulated cylinder. Which condition makes this particular process adiabatic?

**Preliminary key B** · Proposed SLO `P-11-C-08`, Understanding · **HOLD — curriculum/cognition**

- **A. The piston moves slowly** — Piston movement being slow concerns rate, not whether heat crosses the boundary. A slowly compressed gas can exchange heat in a conducting cylinder.
- **B. No heat crosses the system boundary** — Correct: the defining adiabatic boundary condition is Q = 0. Perfect insulation excludes heat transfer; piston work may still change the gas internal energy and temperature.
- **C. The piston is frictionless** — Zero dry friction helps avoid mechanical dissipation but does not require zero heat exchange. A frictionless conducting cylinder can exchange heat.
- **D. The gas is being compressed rather than expanded** — Compression or expansion specifies the sign of volume change and work, not whether Q is zero. Either direction can be adiabatic or nonadiabatic.

**Independent physics check:** For the specified perfectly insulated closed cylinder, Q=0 regardless of piston speed or ideal frictionlessness; first-law change can still be ΔU = −W_by.

**Assumptions:** The insulated boundary genuinely prevents heat crossing; work crosses through the moving piston. Adiabatic does not mean isothermal, reversible or necessarily fast.

**Editorial caution:** The stem already says 'perfectly insulated'; option B is therefore directly supplied by the setup. For better discrimination, independently reword to ask about the heat-transfer definition rather than seeming to imply speed/friction can establish it.

**FBISE mapping caution:** P-11-C-08 is verified as summative in prior framework metadata but Q=0 as a standalone adiabatic-definition question is only a partial fit; hold pending exact scope check.

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 02 · XI-U08-V371-DRAFT-02

**Inherited original source index:** `XI-GB-U08-B09-Q008`, printed page 276; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** A closed gas system loses 240 J of internal energy while doing 240 J of boundary work on its surroundings. There are no other energy transfers. With heat positive into the gas, how much heat crosses its boundary?

**Preliminary key C** · Proposed SLO `P-11-C-08`, Application · Candidate for teacher review

- **A. −480 J** — −480 J double-counts the 240 J loss of internal energy and the 240 J of work output as if both were energy removed by heat, violating the stated first-law sign balance.
- **B. −240 J** — −240 J equates the heat transfer with ΔU and ignores 240 J of work done by the system; in a closed first-law balance both terms must be included.
- **C. 0 J** — Correct: ΔU = Q_in − W_by, so Q_in = −240 J + 240 J = 0 J. The internal energy loss is completely accounted for by work done on the surroundings.
- **D. +240 J** — +240 J would be obtained by ignoring the negative ΔU or applying a mismatched sign convention; it does not satisfy ΔU = Q_in − W_by.

**Independent physics check:** Numerical balance: ΔU = −240 J, W_by = +240 J, Q_in = ΔU + W_by = 0 J. With no other transfers, the system is adiabatic for this process, but not necessarily isobaric.

**Assumptions:** Closed gas, work positive when performed BY the gas, heat positive INTO the gas; no mass flow or other energy transfers.

**Editorial caution:** The official framework's wording mixes work ON versus BY conventions in surrounding context. Explicitly state BY-system work and heat-positive-into-system on the student item and marking scheme.

**FBISE mapping caution:** Direct proposed application of P-11-C-08; individual item still lacks qualified teacher signoff.

**Numerical preflight:** `{"deltaU_J":-240,"workBy_J":240,"heatInto_J":0}` (not independently teacher-signed)

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 03 · XI-U08-V371-DRAFT-03

**Inherited original source index:** `XI-GB-U08-B13-Q001`, printed page 281; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** A gas is compressed by a piston that slides with appreciable dry friction. Which statement is necessarily supported by the presence of that friction?

**Preliminary key C** · Proposed SLO `P-11-C-14`, Understanding · Candidate for teacher review

- **A. The process is thermodynamically reversible** — Dry friction is dissipative and produces entropy, so a process that includes it cannot be fully thermodynamically reversible even when piston motion is slow.
- **B. The temperature must remain constant** — Frictional mechanical energy dissipation alone does not impose constant gas temperature; the temperature history depends on energy balance and heat exchange.
- **C. The process includes an irreversible dissipative mechanism** — Correct: appreciable dry friction gives irreversible dissipation of mechanical work and entropy generation, preventing complete reversal without net changes.
- **D. The cylinder must be perfectly thermally insulated** — Friction at the moving contact does not imply thermal insulation. A cylinder with friction can be insulated or thermally conducting.

**Independent physics check:** Friction is a genuine irreversible mechanism; reversibility of the complete gas–piston–surroundings system fails even if heat transfer Q across a chosen gas boundary happens to vanish.

**Assumptions:** Appreciable dry friction is present at the sliding mechanical interface. The claim is about the overall process, not a numeric rate of entropy generation inside the gas specifically.

**Editorial caution:** If teaching entropy location, distinguish contact/surroundings dissipation from heat transfer across the gas boundary. Friction does not automatically prove Q≠0 or a particular temperature change.

**FBISE mapping caution:** P-11-C-14 Understanding appears directly related, but teacher must confirm precise textbook treatment and wording.

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 04 · XI-U08-V371-DRAFT-04

**Inherited original source index:** `XI-GB-U08-B13-Q002`, printed page 281; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** Warm water and colder milk are allowed to mix spontaneously in a thermally insulated cup. They approach one common temperature. Which description fits the overall process?

**Preliminary key B** · Proposed SLO `P-11-C-14`, Understanding · Candidate for teacher review

- **A. It is completely reversible without any compensating changes** — Spontaneous mixing of initially different substances and equilibration across a finite temperature difference cannot be undone with no compensating changes elsewhere; thus it is not completely reversible.
- **B. It is irreversible because mixing and finite-temperature equilibration generate entropy** — Correct: mixing and spontaneous thermal equilibration between warm water and colder milk in an insulated overall cup increase entropy of the isolated combination.
- **C. It is a complete thermodynamic cycle** — The final mixed, equilibrated state differs from the initial separated, different-temperature state, so there is no return to the same thermodynamic state and thus no full cycle.
- **D. Its total entropy production must be zero** — For spontaneous mixing and finite-temperature heat exchange within an isolated combination the total generated entropy is positive, not zero.

**Independent physics check:** The finite-temperature difference and spontaneous intermixing of water and milk are irreversible. In an isolated combined system, the Second Law requires positive entropy production in the stated spontaneous process.

**Assumptions:** Cup contents are the overall insulated system; species initially distinct and finite initial temperature contrast; no external work or unmixing procedure.

**Editorial caution:** Avoid asserting a numeric entropy gain or assuming an isolated milk–water system has a universally simple ideal-mixture formula. Focus on irreversibility.

**FBISE mapping caution:** Proposed P-11-C-14 Understanding direct content fit; certified item-level mapping remains pending.

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 05 · XI-U08-V371-DRAFT-05

**Inherited original source index:** `XI-GB-U08-B14-Q002`, printed page 283; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** An inventor claims that a cyclic machine receives 450 J of heat from a single reservoir and delivers 450 J of net work, with no other net change anywhere. Which statement prohibits the claim?

**Preliminary key C** · Proposed SLO `P-11-C-15`, Understanding · Candidate for teacher review

- **A. The Zeroth Law of thermodynamics** — The Zeroth Law concerns consistency of thermal equilibrium and temperature, not whether a cyclic device can turn all single-reservoir heat into work.
- **B. The First Law of thermodynamics alone** — The First Law alone permits Q_in = W_out when net ΔU over a cycle is zero; it cannot exclude the proposed device despite the unrealistic physical claim.
- **C. The Kelvin–Planck statement of the Second Law** — Correct: Kelvin–Planck rules out a cyclic engine whose sole net effect is absorbing heat from one reservoir and converting all of it to work, with no other net changes.
- **D. The ideal-gas equation of state** — The ideal-gas equation of state relates pressure, volume, amount and temperature, not the Second-Law ban on a single-reservoir cyclic heat engine.

**Independent physics check:** Numerical energy conservation holds: 450 J in − 450 J out = 0 net cyclic ΔU. Kelvin–Planck of the Second Law forbids the stated sole net effect.

**Assumptions:** Machine is cyclic, one reservoir supplies heat, no second reservoir or any other external net effect; claim is 100% conversion across a cycle.

**Editorial caution:** Keep the qualifications 'cyclic', 'single reservoir', and 'no other net change' to prevent incorrect blanket claim that heat can never be entirely converted into work.

**FBISE mapping caution:** P-11-C-15 Understanding is a preliminary direct summative candidate subject to exact framework and teaching validation.

**Numerical preflight:** `{"heatIn_J":450,"netWorkOut_J":450,"netCyclicDeltaU_J":0}` (not independently teacher-signed)

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 06 · XI-U08-V371-DRAFT-06

**Inherited original source index:** `XI-GB-U08-B15-Q007`, printed page 287; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** A reversible Carnot engine operates between a hot reservoir at 650 K and a cold reservoir at 260 K. What is its maximum theoretical thermal efficiency?

**Preliminary key B** · Proposed SLO `P-11-C-23`, Application · **HOLD — curriculum/cognition**

- **A. 40%** — 40% is T_c/T_h = 260/650 = 0.40, the ratio subtracted from unity in the Carnot expression; it is not the theoretical efficiency.
- **B. 60%** — Correct: η_C = 1 − T_c/T_h = 1 − 260/650 = 1 − 0.40 = 0.60, hence 60%.
- **C. 65%** — 65% does not follow from the Carnot reservoir-temperature ratio; the absolute value 650 K is not an efficiency percentage.
- **D. 100%** — 100% would require T_c = 0 K in the ideal formula, which is not the 260 K cold reservoir specified; with positive T_c, η_C < 100%.

**Independent physics check:** T_h=650 K and T_c=260 K with 0 < T_c < T_h. The reversible Carnot limit is exactly 0.60.

**Assumptions:** Reservoir temperatures are absolute kelvin, ideal reversible Carnot limit; actual irreversible engines yield less.

**Editorial caution:** The question is numerically Application level, while the previously inspected P-11-C-23 framework listing labels Knowledge; no automatic summative certification.

**FBISE mapping caution:** Maintain framework/cognitive HOLD unless an explicit Application SLO is found or the question is independently reworked to the listed cognitive level.

**Numerical preflight:** `{"hot_K":650,"cold_K":260,"efficiency":0.6}` (not independently teacher-signed)

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 07 · XI-U08-V371-DRAFT-07

**Inherited original source index:** `XI-GB-U08-B15-Q012`, printed page 287; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** An ideal-gas working fluid completes a four-stage heat-engine cycle and returns exactly to its starting thermodynamic state. What must be true?

**Preliminary key B** · Proposed SLO `P-11-C-08`, Understanding · **HOLD — curriculum/cognition**

- **A. Its internal energy equals zero throughout the cycle** — Returning to the starting state requires U_final = U_initial, not U = 0 at every point; the absolute internal-energy value is not constrained to zero.
- **B. Its net internal-energy change over the full cycle is zero** — Correct: internal energy is a thermodynamic state function, so over a complete closed cycle ΔU_cycle = U_final − U_initial = 0.
- **C. No net work can be delivered in a cycle** — A cycle can deliver net work to its surroundings while receiving net heat; ΔU_cycle=0 implies Q_net = W_net, not W_net=0.
- **D. Its internal energy is constant at every point along the cycle** — The internal energy may increase and decrease during different legs and only needs to recover its initial value at the end of the complete cycle.

**Independent physics check:** State-function identity ΔU_cycle=0 for a completed cycle. This does not mean U is zero or constant during every intermediate state, and does not forbid work output.

**Assumptions:** The same working fluid returns exactly to the same thermodynamic state, including temperature and amount; completed four-stage cycle.

**Editorial caution:** Link to the First Law can be educationally suitable but the exact cyclic state-function inference is not explicitly listed in the checked P-11-C-08 wording.

**FBISE mapping caution:** Retain partial-content SLO HOLD until qualified review of actual C-08 summative scope.

**Numerical preflight:** `{"netDeltaU_cycle_J":0}` (not independently teacher-signed)

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 08 · XI-U08-V371-DRAFT-08

**Inherited original source index:** `XI-GB-U08-B17-Q006`, printed page 295; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** An ideal gas expands reversibly and isothermally at 300 K while absorbing 600 J of heat from a reservoir at the same temperature. What is the entropy change of the gas?

**Preliminary key C** · Proposed SLO `P-11-C-22`, Application · **HOLD — curriculum/cognition**

- **A. 0 J/K** — Zero pertains to entropy generation of the combined ideal reversible gas-plus-reservoir process; the gas itself absorbs reversible heat and gains entropy.
- **B. −2 J/K** — −2 J/K is the reservoir entropy change when it gives up 600 J at 300 K, not the entropy change of the heat-absorbing gas.
- **C. +2 J/K** — Correct: ΔS_gas = Q_rev/T = 600 J / 300 K = +2 J/K. The gas gains entropy even though the composite reversible process produces no net entropy.
- **D. +600 J/K** — +600 J/K ignores division by the absolute temperature of 300 K; the numeric heat in joules is not equal to entropy in J/K.

**Independent physics check:** At equal transfer temperature 300 K, ΔS_gas=+2 J/K, ΔS_reservoir=−2 J/K and ΔS_total=0 J/K for an ideal reversible transfer.

**Assumptions:** Ideal reversible, isothermal heat exchange from a reservoir at matching 300 K; specified absorbed 600 J is positive Q_rev for the gas.

**Editorial caution:** Physics of the candidate is consistent, but the proposed P-11-C-22 official Understanding SLO is conceptual; numeric Q_rev/T calculation exceeds the documented level/scope.

**FBISE mapping caution:** Maintain explicit HOLD for numerical entropy calculation; a qualitative independently authored alternative may be suitable after scope checks.

**Numerical preflight:** `{"temperature_K":300,"heatIntoGas_J":600,"gasEntropy_J_per_K":2,"reservoirEntropy_J_per_K":-2,"totalEntropy_J_per_K":0}` (not independently teacher-signed)

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 09 · XI-U08-V371-DRAFT-09

**Inherited original source index:** `XI-GB-U08-B17-Q007`, printed page 295; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** A complete isolated composite system undergoes a thermodynamic change. Which statement is consistent with the Second Law?

**Preliminary key B** · Proposed SLO `P-11-C-15`, Understanding · Candidate for teacher review

- **A. Its total entropy change is always negative** — Negative total entropy change for a complete isolated system would violate the Second Law for the stated thermodynamic process.
- **B. Its total entropy change is nonnegative, with equality possible in the reversible limit** — Correct: the total entropy change of an isolated composite is ΔS_total ≥ 0; equality may occur in the reversible ideal limit, while irreversible evolution produces ΔS_total > 0.
- **C. Its total entropy change is exactly zero for every process** — Exact zero applies only in the ideal reversible limit, not in every irreversible process such as spontaneous equilibration or frictional dissipation.
- **D. Its total entropy change must be strictly positive even for an ideal reversible change** — Strictly positive excludes the reversible limit. The Second Law gives nonnegative total entropy change, so equality is permitted for ideal reversible processes.

**Independent physics check:** For a complete isolated system, entropy does not decrease; reversible processes allow equality in the ideal limit and irreversible processes increase total entropy.

**Assumptions:** Entropy total refers to the entire isolated composite, not just one subsystem that can exchange energy or entropy internally.

**Editorial caution:** Avoid casually equating 'all reversible processes' with strictly positive entropy generation; emphasize the difference between total entropy change and subsystem entropy change.

**FBISE mapping caution:** Preliminary direct P-11-C-15 Understanding candidate; confirm the textbook and framework include this qualitative entropy form of the Second Law.

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

### 10 · XI-U08-V371-DRAFT-10

**Inherited original source index:** `XI-GB-U08-B17-Q011`, printed page 296; publisher page/keys not freshly inspected in V378.

**Independent question (teacher-only):** A proposed cyclic heat engine can exchange heat only with two reservoirs maintained at the same absolute temperature, 320 K. What is its maximum Carnot efficiency?

**Preliminary key A** · Proposed SLO `P-11-C-23`, Application · **HOLD — curriculum/cognition**

- **A. 0%** — Correct: T_h = T_c = 320 K gives η_C = 1 − T_c/T_h = 1 − 1 = 0, so no positive work output can be sustained as a heat engine without a temperature gradient.
- **B. 25%** — 25% would require T_c/T_h=0.75, but the given reservoirs have equal absolute temperatures and ratio 1.
- **C. 50%** — A 50% Carnot efficiency requires T_c/T_h=0.50, meaning a cold reservoir at half the absolute temperature of the hot reservoir; both given baths are at 320 K, so their temperature ratio is 1 and the ideal bound is zero.
- **D. 100%** — 100% would require T_c=0 K with finite T_h, not equal reservoirs at 320 K. Thermal energy cannot produce cyclic positive work from reservoirs at equal temperature.

**Independent physics check:** Formal Carnot upper bound with equal-temperature reservoirs: η_C=1−320/320=0. A physically operational positive-work engine cannot run between equal-temperature baths.

**Assumptions:** Ideal Carnot relation as a limiting upper bound; 320 K is absolute kelvin on both sides. This is a degenerate limiting case, not a real work-producing Carnot engine.

**Editorial caution:** The phrase 'proposed cyclic heat engine' must not imply that a positive-work engine could operate with no temperature gradient. Keep 'proposed' or reword to 'formal Carnot upper bound'.

**FBISE mapping caution:** Numerical substitution requires Application but P-11-C-23 was marked Knowledge in prior official framework inspection; retain HOLD or independently rewrite to Knowledge.

**Numerical preflight:** `{"hot_K":320,"cold_K":320,"efficiency":0,"positiveWorkHeatEnginePossible":false}` (not independently teacher-signed)

**Still required:** qualified teacher verify all four options, answer, actual original page and source issue, summative SLO and cognitive scope, and rights/independent wording. **No student release.**

---

## Next decision process

The complete 34-item V377 register remains historically unchanged. Qualified teacher decisions, documented actual source-page inspection, copyright permissions, and an independent publication pull request are still required. Automated four-option preflight is **not** academic certification and does not authorize formal exam questions. Any signoff should be captured through an authenticated review workflow rather than manually changing booleans in a public repository.
