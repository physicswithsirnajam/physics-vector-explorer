# V255 — Grade XI Unit 8 independent alternatives for held Numerical Problems 8.3 and 8.4

## Evidence basis and limits

**Continue after verified merged PR #357 / V254.** This stage uses the original-source evidence recorded in previously merged V235, V246, V247 and V250 audits of the owner's NBF Grade XI Physics **printed p.153** (original PDF SHA-256 `00cb6a4ac522ee1819d1b6d2384a152d3bd5b1035e2eb8fe8976e7453070f1fe`). The original PDF itself is not stored in GitHub, and **this V255 stage does not claim a fresh direct visual reinspection of that PDF**. Its assumptions, source issues and publisher-result comparisons are traceable to those earlier recorded audits.

The original numerical questions, publisher wording and printed answer labels are preserved in the owner's primary source; original 8.3 and 8.4 remain **BLOCKED for scored use as printed**. The two new problems are **independently authored practice alternatives awaiting teacher review**, not emendations to the NBF textbook and not approved solved editions.

## Candidate 1 — controlled ideal-gas volume expansion

**Candidate ID:** `U08-V255-CONSTANT-P-IDEAL-GAS-VOLUME-01`. **Original review ID:** `numerical:8.3`.

**New draft prompt:** A sealed sample containing 1.00 mol of ideal gas initially occupies 100.0 m³ at 273.15 K. The gas is heated by 1.00 K while its pressure is held constant by a freely moving piston. Determine the increase in its volume in m³, giving your result to two decimal places.

**Why the original is held:** The publisher supplies V initially as 100 m³ and a 1 K temperature rise but **no numeric initial temperature** and **no statement that pressure is held constant**. Its printed 0.37 m³ does not follow uniquely from the stated source. A symbolic initial pressure P is *not* a constant-pressure condition.

### Internal provisional science check (not an approved student solution)

For a fixed amount of ideal gas at constant pressure,

`V_f/T_f = V_i/T_i`, hence `ΔV = V_i ΔT / T_i`.

With `V_i=100.0 m³`, `T_i=273.15 K`, `ΔT=1.00 K`:

`ΔV = (100.0 m³)(1.00 K)/(273.15 K) = 0.366099… m³`, **0.37 m³ to two decimal places**.

The final volume is `100.366099… m³`. At *300 K* instead, the same fixed-pressure 1 K rise gives `100/300=0.333333… m³`; this is a direct counterexample to a unique numerical result without a stated initial temperature. If pressure varies during heating, neither expression is universally valid. The illustrative original-scale model puts one mole in a very large volume (low initial pressure); it is an ideal-gas thought experiment, not a claimed ordinary classroom setup.

**Official SLO eligibility:** Printed **P-11-C-09 = Summative, Understanding**, qualitative pressure/temperature/volume relations. This does **not directly authorize an Application-level numeric calculation**. Printed **P-11-C-03 = Summative, Application**, ideal-gas equation in molar/molecular forms, is a plausible numerical context, **but whether this particular isobaric volume-ratio item directly tests that outcome remains an item-level teacher decision**. No approved summative mapping yet.

## Candidate 2 — Carnot engine heat from correct reservoir

**Candidate ID:** `U08-V255-CARNOT-HOT-HEAT-CYCLE-02`. **Original review ID:** `numerical:8.4`.

**New draft prompt:** An ideal reversible Carnot HEAT ENGINE runs in complete cycles between a hot reservoir at 600 K and a cold reservoir at 400 K. In each cycle, the engine absorbs 600 J of heat FROM THE HOT 600 K RESERVOIR. Determine (a) the net work delivered by the engine per cycle and (b) the heat rejected to the cold reservoir per cycle.

**Why the original is held:** The publisher actually says a heat engine *absorbs 600 J at the low temperature 400 K*, yet gives **200 J**, which is obtained only when treating 600 J as **hot-source heat input** instead. Treating the original as correct by silently changing that reservoir is academically unacceptable. A device taking heat from the cold reservoir with net work input describes a reversed refrigerator/heat pump, not a forward positive-work Carnot engine.

### Internal provisional science check (not an approved student solution)

For a **reversible** heat engine, `η = 1−T_C/T_H = 1−400/600=1/3`.

Since `Q_H=600 J` is explicitly absorbed at **600 K**, `W_by=ηQ_H=(1/3)(600 J)=+200 J`.

From the complete-cycle energy balance, `Q_C=Q_H−W_by=600−200=400 J` **rejected to the cold reservoir**. Positive (Q_C) here denotes its **outgoing magnitude**; signed heat *into* the engine from the cold reservoir would be `−400 J`. The reversible ratio `Q_C/Q_H=T_C/T_H=2/3` independently agrees.

Do not conflate these alternatives:
- If a forward reversible engine **rejects 600 J to the cold 400 K sink**, then `W_by=600(600/400−1)=300 J`.
- If a **reversed** Carnot refrigerator **absorbs 600 J from 400 K**, the required **work input** is `W_in=300 J`.

Neither gives +200 J net work for the source's originally worded cold-side *absorption*. The **new** problem explicitly changes the physical data relationship and does not assert the original NBF source was correct.

**Official SLO eligibility:** Printed **P-11-C-23 = Summative, Knowledge**, Carnot efficiency limit; **P-11-C-16 = Summative, Knowledge + Understanding**, Carnot-engine working principle. The new numerical calculation and conservation-of-energy application demand **Application**. A direct official summative Carnot numerical Application outcome has **not** been authenticated. Do **not** publish as a scored FBISE-aligned item without independent item-level outcome approval or a reworked Knowledge/Understanding-level scored question. A general First Law item does not automatically validate the complete Carnot numeric demand.

## Consolidated academic register: 8 MCQs + 2 numericals

The accompanying `unit08-v255-consolidated-ten-source-hold-candidate-register-no-keys.json` lists **ten original source-held items**:
- Eight original MCQs (2, 3, 9, 10, 11, 12, 14, 15) with *two independently authored candidates per V251–V254*.
- Two original numerical problems (8.3 and 8.4) with *two independently authored candidates in V255*.

**A candidate exists does not mean its original has been repaired or its use approved.** Each of the ten **original** publisher items remains unchanged, and both original and substitute are excluded from scored release until individual teacher science, approved solution, official assessable SLO/cognitive mapping and owner release decisions.

## Teacher acceptance matrix

| Gate | Numerical 8.3 candidate | Numerical 8.4 candidate |
|---|---|---|
| Original publisher item preserved unchanged | YES | YES |
| Correct physical assumptions explicitly stated | Fixed ideal-gas amount, numeric T_i, constant P | Reversible heat engine; heat absorbed from HOT source |
| First-pass scientific consistency | PRELIMINARY | PRELIMINARY |
| Units, sign and precision | m³; two decimal places | J; +work by engine; Q_C outgoing magnitude |
| Source original as printed scored? | BLOCKED | BLOCKED |
| Direct summative Application-level SLO certified? | PENDING; P-11-C-03 requires direct-match confirmation | NOT ESTABLISHED; Knowledge vs Application mismatch |
| Independent second human reviewer | PENDING | PENDING |
| Teacher scientific and final worked solution approval | PENDING | PENDING |
| Teacher FBISE SLO and cognitive approval | PENDING | PENDING |
| Owner student scored release | HOLD | HOLD |

## Portal and regression safeguards

No student-facing HTML, original NBF textbook figure/stem/answer, approved numerical solution, public Test Builder item, Firebase/Auth/teacher roles, class rosters, results, navigation or student grades change in V255. Preserve:
- Exactly **2,250** pinned original Units 1–6 MCQs with their IDs, options and keys.
- **59** catalogued portal resources.
- Units 7 and 8 `status=planned`, `assessmentStatus=not-published`, `questionBankCount=0` while retaining the existing unscored lessons and simulations.
- Historical V224–V254 science and source audits.

**Keep pull request DRAFT until the latest-head CI is successful, then perform a human code/review-only audit before merging.** Passing CI does **not** approve new student content, a key, the original publisher items, or an FBISE summative assessment.

**Next suggested V256:** teacher-facing ten-item source-hold candidate crosscheck and item-level disposition triage, explicitly separated into source-science, framework-assessability and release readiness; do not silently unlock any scored bank.
