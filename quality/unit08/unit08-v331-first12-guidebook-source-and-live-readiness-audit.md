# V331 — Unit 8 guidebook source review (first 12) + merged portal navigation regression

**Scope:** first source-backed review batch only; not a student question-bank release. The existing Unit 7 **54** and Unit 8 **36** provisional Test Builder questions remain published, for a total of **2,340**. This PR adds no new scored questions or textbook-original exercise answers.

## Source files verified visually

Both source PDF scans were supplied by the owner and are retained outside the public GitHub repository. The page images were reopened and compared on 2026-11-29:

| Source | Uploaded file | SHA-256 | Exact pages inspected |
|---|---|---|---|
| NBF Grade XI Physics, Unit 8 *Heat and Thermodynamics* | `Unit 8.pdf` | `55348f762723e57568479d60d7d7a843c27b2e71cc44b41d57f5001922e7bf79` | Printed pp. 128–130, PDF pages 2–4: thermal equilibrium, closed/open/isolated boundaries, molecular internal energy, mean kinetic energy, ideal gas equation `PV=nRT`, `PV=NkT` and `k=R/N_A` |
| College Physics Federal XI guidebook, Chapter 8 | `unit 8 (guide book) 11 physics.pdf` | `343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3` | Printed pp. 254–259 (PDF double spreads 2–4): chapter 8.1 practice, internal-energy/zeroth-law MCQ tables, ideal gas and molecular constants |

The guidebook's published options/answers were inspected as **source context**, not transcribed into this file. The 12 new questions use original stems, scenarios, distractors, numerical choices and stepwise reasoning. This source verification does not establish independent human teacher signoff or official per-item FBISE assessment certification.

## Twelve new held questions and instructional audit

| Candidate | Topic | Source knowledge checked | Correct | Status |
|---|---|---|:---:|---|
| C01 | 8.1 | Zeroth Law transitivity and equal temperature | B | Hold |
| C02 | 8.1 | Net hot-to-cold heat transfer prior to equilibrium | C | Hold |
| C03 | 8.1 | Closed boundary: heat allowed, mass excluded | A | Hold |
| C04 | 8.1 | Ideal isolated boundary: no mass or energy crossing | D | Hold |
| C05 | 8.1.1 | Average molecular translational kinetic energy proportional to T in kelvin | C | Hold |
| C06 | 8.1.1 | Isothermal ideal gas; state-function internal energy unchanged | B | Hold |
| C07 | 8.1.1 | Hammer work converted to microscopic/internal energy | D | Hold |
| C08 | 8.1.1 | Path independence of change in internal energy | A | Hold |
| C09 | 8.1.2 | `PV=nRT`: 0.50 mol × 8.314 × 300 K / 0.0125 m³ = 99.8 kPa | B | Hold |
| C10 | 8.1.2 | `k=R/N_A`: 8.314 / (6.022×10²³) = 1.38×10⁻²³ J/K | D | Hold |
| C11 | 8.1.2 | `N=PV/(kT)`: 1×10⁵ × 0.024 / (1.38×10⁻²³ × 300) = 5.80×10²³ molecules | A | Hold |
| C12 | 8.1.2 | `⟨K⟩=3kT/2`: 1.5 × 1.38×10⁻²³ × 300 = 6.21×10⁻²¹ J | C | Hold |

Answer distribution is deliberately balanced A/B/C/D = 3 each. Each question has four distinct options and two explicit worked teaching steps. Beware unit conversions (Pa versus kPa, kelvin not Celsius, number of molecules versus moles), and preserve the word *ideal* when stating that internal energy is a function only of T.

## Existing student/public routes verified in repository

All post-V326 routes are retained and read by V331 QA. The dedicated Chromium checks use a local HTTP server to open actual HTML files and verify Unit 8 preselection in Test Builder, Unit 7–8 Exam Quick Access filters, full 1–8 selection, a complete four-question Unit 8 scenario, and sidebar links in desktop and mobile viewports. The historical V326 / V327 tests run as independent regression gates; **this is not equivalent to a live public GitHub Pages deployment check**.

A public deployed URL could not be independently fetched in the current environment. Sitewide deployment verification remains a separate, explicit next step, and should not be described as completed.

## Academic and student-data release boundaries

- Original NBF Unit8 **50 end exercises** and the earlier **14** teacher-review alternatives remain **HOLD** in the unchanged V290 source registers.
- Original Unit7 **186** unpublished topic MCQs and **34** NBF end questions are unchanged.
- The 12 V331 items are stored **only** at `quality/unit08/unit08-v331-first12-guide-anchored-teacher-qc-candidates.json` with `status=HOLD_FOR_SEPARATE_UNGRADED_RELEASE_QC`. They are not linked from student pages, not imported by the practice engine, not in `question-bank/manifest.json`, and not counted in 2,340.
- No new teacher certification, official item-level SLO/cognitive label, answer-key approval, school score, Firestore result, authentication/authorization change or copyrighted PDF scan is published.
- V331 CI specifically checks that the new draft bank ID and question IDs are absent from student-facing HTML/JS.

## Next safe release

A subsequent small PR may publish these 12 as **additional ungraded self-study questions**, after teacher science and source-QC checks and successful browser tests. A later, separate Test Builder integration will require manifest/counter and historical CI reconciliation to prevent a repeat of V326's 143-check migration. Continue original-source review batches by topic; do not claim complete Unit 7/8 guidebook coverage from this first set.

**Do not merge this PR unless the V331 test, preserved V326/V327 browser tests, repository-invariants and all applicable checks pass.**
