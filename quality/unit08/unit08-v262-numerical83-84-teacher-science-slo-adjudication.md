# V262 — Grade XI Unit 8: Numerical 8.3 direct-SLO/realism review; Numerical 8.4 Carnot hold

**Teacher-only scientific and assessment review · No approved marking scheme · No student-scored release**

## Authority and retained originals

V261 / PR #364 was verified merged before beginning V262. Our earlier original NBF Grade XI Unit 8 exercise review (page 153), stored in V224, V249, V250 and V255, identifies scientific omissions/errors in **original Numericals 8.3 and 8.4**. Original publisher statements and any printed answers stay **unchanged and source-held**. V262 does not reopen the original textbook PDF; this document relies on our earlier evidence record and the printed official FBISE HSSC-I outcomes recorded in V224. The V260 five-MCQ teacher worksheet has not been completed.

**New in V262:** a *separate*, more physically plausible independent teaching draft for Numerical 8.3, explicit derivation linking it to `PV=nRT`, and a three-case energy-flow audit showing why the **600 J cold/hot** distinction matters in Numerical 8.4. These are internal scientific models and prompts for genuinely independent teacher adjudication—not published official solutions.

## Numerical 8.3 — ideal-gas volume increase

**Original NBF source defect:** initial absolute temperature and constant-pressure process are not adequately specified, so the original stated increase `0.37 m³` cannot be deduced uniquely as printed. This remains **BLOCKED** for scored testing.

The previously independently authored **V255** candidate made the question mathematically determinate using `n=1.00 mol`, `V_i=100.0 m³`, `T_i=273.15 K`, `ΔT=1.00 K`, and constant pressure. Its physical state, however, implies:

[
P_i = \frac{nRT_i}{V_i} = \frac{(1.00)(8.314462618)(273.15)}{100.0}\,\mathrm{Pa}
\approx 22.71\,\mathrm{Pa}.
]

This very low pressure is not mathematically false for an ideal gas, but it is an unnecessarily unusual classroom example without explanation. **The V255 candidate remains untouched.**

### New, distinct proposed V262 teaching candidate

**ID:** `U08-V262-INDUSTRIAL-CONSTANT-P-IDEAL-GAS-01`.

> A large piston–cylinder apparatus contains a fixed amount of ideal gas at an initial pressure of 100 kPa, volume of 100.0 m³ and absolute temperature of 273.15 K. The gas is heated so that its temperature rises by 1.00 K while the piston moves freely and the pressure remains constant. Starting from `PV=nRT`, determine the increase in the gas volume in m³, giving the result to two decimal places.

The pressure/volume specification implies about **4.403 kmol** of gas, physically much more credible than 1 mol in 100 m³ at 22.71 Pa for a large industrial apparatus. This is a *model*, not an actual observed industrial process. Assumptions—fixed `n`, ideal gas, movable boundary and fixed pressure—are explicit, preventing confusion with constant volume.

**Physics desk derivation, not an approved teacher marking scheme:**

[
P_iV_i = nRT_i,\qquad P_fV_f = nRT_f,\qquad P_f=P_i=P,\quad n=\mathrm{constant}.
]

Thus `V_i/T_i=V_f/T_f=nR/P` and `T_f=T_i+ΔT`, hence

[
\Delta V=\frac{V_i\Delta T}{T_i}
=\frac{(100.0\,\mathrm{m^3})(1.00\,\mathrm{K})}{273.15\,\mathrm{K}}
\approx 0.36610\,\mathrm{m^3}
\approx 0.37\,\mathrm{m^3}\ \text{(two decimals)}.
]

Unit check: `PV` has units `Pa·m³=J`, as does `nRT`; `V_iΔT/T_i` gives `m³`. The round-off instruction is intentional to avoid interpreting the result as 0.4 m³ to one significant figure or printing extra significant digits.

**Authentic framework:** **P-11-C-03**, Summative **Application**, is recorded in V224 as *ideal-gas equation in molar and molecular forms*. Explicit `PV=nRT` usage improves the case for a **direct** item-level link. However, **this is not yet teacher-certified**; the actual printed wording and how the derived constant-pressure ratio is assessed must still be reviewed. **P-11-C-09** is qualitative **Understanding**, not a blanket permission to score this numerical.

**Teacher questions:** Is an industrial `100.0 m³` moving-piston apparatus suitable for Grade XI? Is the link from `PV=nRT` to `V/T` a direct, defensible Application assessment for P-11-C-03, not solely a qualitative gas law? Should a smaller-scale, separately authored numerical be preferable instead? If the teacher changes it, that is a **new proposed variant**, not a retroactive correction of the NBF original.

## Numerical 8.4 — Carnot hot/cold heat placement

**Original NBF source defect:** says a heat engine *absorbs* 600 J at the **colder** 400 K reservoir while reporting the positive-work output appropriate to 600 J **from the hotter** 600 K reservoir. This conflates incompatible forward/reverse device operation and is held.

The existing independently authored V255 substitute explicitly describes an **ideal reversible Carnot HEAT ENGINE** absorbing **600 J from the hot 600 K source**, rejecting heat to 400 K. Its values are science-consistent; the question is still **unscored** because its multistep numerical demand is **Application**, while verified Carnot-related SLOs are **P-11-C-23 Summative Knowledge** (Carnot efficiency limit) and **P-11-C-16 Summative Knowledge + Understanding** (Carnot engine principle). An unstated Application code must not be fabricated.

### Three distinct, physically coherent interpretations

| Physical model | The 600 J figure means | Energy direction | Preliminary calculation |
|---|---|---|---|
| **Forward reversible Carnot engine** | Heat **absorbed from hot 600 K source** | Heat in from hot; work out; heat rejected to cold 400 K | `η=1−400/600=1/3`; `W_by=200 J`; `Q_c,rejected=400 J` |
| **Forward reversible Carnot engine** | Heat **rejected to cold 400 K sink** | Heat in from hot; work out; heat rejected cold | `Q_h=600×(600/400)=900 J`; `W_by=300 J` |
| **Reverse Carnot refrigerator** | Heat **absorbed from cold 400 K source** | Work IN; heat drawn from cold; heat expelled to hot | `W_in=600×(600/400−1)=300 J`; `Q_h=900 J` |

All use `T_h=600 K`, `T_c=400 K`, but represent **different questions**. For the forward engine `Q_h=W_by+|Q_c|`, whereas for the reverse device `Q_h=Q_c+W_in`. With signed heat into the system, heat rejected from the engine is negative; in the table, the cold heat figures are reported as **positive magnitudes** where indicated.

**Important curriculum distinction:** physics correctness of the V255 200-J calculation is **not** permission to assess it as a scored FBISE numerical. The nearest authentic Carnot outcome **P-11-C-23** is Knowledge; **P-11-C-16** is Knowledge + Understanding. General First Law **P-11-C-08** has an Application component, but **does not automatically authorize** a multistep Carnot calculation without direct, documented item-level fit. Teacher-facing **unscored worked-example enrichment** remains the appropriate conservative disposition pending authenticated evidence.

## Human review worksheet and release gates

The V262 CSV teacher-review worksheet contains **14 rows**: seven gates each for 8.3 and 8.4, with **12 PENDING** and **2 HOLD**. No reviewer identity, signature, approval date, proposed disposition or approved answer letter is invented. The two numericals require:

1. Independent physical assumption/model and competing-interpretation scrutiny.
2. Independent SI dimensional and arithmetic check, including round-off.
3. Confirmation that both original NBF items and the earlier V255 independent drafts remain intact.
4. **Direct** printed Summative SLO/cognitive assessment, not inferred general topic relevance.
5. A human decision on apparatus realism, student wording and necessary amendments.
6. Independently performed qualified physics teacher validation and separately controlled marking scheme.
7. **Explicit owner approval** in a later publication PR before any scored question release.

**No source NBF PDF is newly analyzed in this version**, and no user-completed reviewer evidence has been received. The source record still contains ten publisher-original held exercises and ten prior independent alternative candidates; the V261 conceptual MCQ 10/11 drafts and V260 five-MCQ human signoffs remain unapproved.

## Preservation and tests

Only internal review JSON, this guide, blank CSV worksheet, dedicated regression test and GitHub Actions workflow are added. No student pages, scores, teacher assignment or Firebase roles/rules are changed. Units 7 and 8 continue `status=planned`, `assessmentStatus=not-published`, `questionBankCount=0`. The **2,250 original pinned Grade XI Units 1–6 MCQs** and **59 resource catalog items** are protected. Running and merging CI is not a human sign-off or authorization.

**V263 possible next:** gather the actual teacher review of V262 and V260 items, or continue curriculum-source verification on MCQ 12 and remaining withheld exercises while waiting for evidence. Do not invent approvals or publish answer keys.
