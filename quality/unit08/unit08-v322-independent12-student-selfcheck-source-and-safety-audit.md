# V322 — Unit 8: twelve independently authored, ungraded, source-linked self-checks

## Scope and source chain

This PR builds a small **student-facing learning supplement** from the **ten existing NBF-textbook-anchored Unit8 lessons**, not from the unapproved original publisher exercise answers. The ten lesson-source audits V225–V234 record the private NBF PDF review of printed pp.128–149. The V224 source baseline records the original textbook and official FBISE Domain C framework and retains the official printed **P-12-C-01** code anomaly rather than silently renaming it. This PR reuses those verified lesson concepts as teaching references; it **does not claim a new direct page-image re-review, independent qualified Physics teacher science signoff or official per-question SLO/cognitive certification**.

## Student activity

- `question-bank/grade-11/unit-08-v322-independent-selfcheck12.json` contains **12 original, independently worded questions** from public study content, covering **all ten topics** from 8.1 through 8.10, including two 8.4 energy-process checks and two 8.10 entropy checks.
- **Three correct options of each letter (A, B, C, D)**. The correct answer and explanation become visible only after the student selects a response and clicks **Check answer & explain**.
- `portal/unit-08-v322-independent-selfcheck.html` uses the actual official logo asset, existing navy-and-gold site styling, source-lesson links, accessible inputs and conditional explanation, and properly marked-up **subscripted physical formulas** in its equation reference. No fabricated NBF source illustrations.
- The small `portal/unit-08-v322-selfcheck.js` controller uses **only in-page memory**, no account login, grade aggregation, cookies, localStorage/sessionStorage, Firestore, Firebase, telemetry or cloud result saving. Refreshing returns to the first unselected question.
- Students reach the new page from **Unit 8 Learning Desk**, **Student Guide** and **Exam Quick Access**. Original 10 lessons, six worked examples, six assignment adaptations and four simulations remain accessible through the existing routes.

## Independently checked numerical reasoning

| New self-check | Physical condition and arithmetic | Correct letter |
|---|---|---|
| 02 · Gas work | Constant pressure 200 kPa; expansion 2 L to 3 L. (W_{by}=p\Delta V=+200\,\mathrm J). | B |
| 04 · First Law | Heat absorbed +500 J, work by gas +200 J. (\Delta U=Q-W_{by}=+300\,\mathrm J). | B |
| 06 · Heat engine | (Q_h=1000\,\mathrm J,\ Q_c=700\,\mathrm J): (W=300\,\mathrm J), efficiency 30%. | C |
| 09 · Carnot | Reservoirs 600 K and 300 K: (η=1-T_c/T_h=50\%\). | B |
| 10 · Refrigerator | (Q_c=240\,\mathrm J, W_{in}=80\,\mathrm J): cooling COP = 3. | C |
| 11 · Entropy | Reversible isothermal **heat loss** −600 J at 300 K: (\Delta S=-2\,\mathrm{J/K}). | A |

The conceptual items also distinguish thermal equilibrium from equal internal energy, Boyle's law under fixed temperature, constant-volume work, cyclic state-function internal energy, Kelvin–Planck's cyclic heat-engine restriction, and **total isolated-system entropy** rather than assuming each subsystem's entropy must increase.

### Separation from original held academic materials

The **original NBF Unit8 end exercises remain held** under V290: 18 MCQs, 13 short responses, 10 comprehensive responses, 9 numericals = 50 original question identities, plus **14 separate independently authored teacher-review candidates**. Ten original source defects require additional source evidence. V322 questions **do not reproduce, replace, correct or approve those originals** and are not those 14 earlier unsigned alternatives. The V224 initial inventory recorded 51 original exercise identities before later V290's 50-item teacher-tracker correction; this PR keeps the **current V290 held register** and does not alter original source records.

- `questionBankCount` for Unit8 remains **0** (the school/official Test Builder bank).
- Unit8 **Build Your Test remains disabled**; V322 lives on a separate read-only-browser self-study page.
- The existing **2,250 Units1–6 + 54 provisional Unit7 = 2,304 published Test Builder** count, school scoring, Firebase rules and all existing original publisher MCQ/source keys are unchanged.
- No board-authenticated per-item SLO tags or examination cognitive classifications are invented. This is **AI-assisted owner-delegated ungraded independent teaching practice**, pending independent human teacher validation for any future scored use.

## Tests and release gate

- `scripts/test_grade11_v322_unit08_independent12_selfcheck.cjs`: all 12 unique IDs, A–D options, balanced correct letters, all ten topic links, exact 6 recomputations, sourced lesson paths, no official Exercise/Test Builder/score-save release and all 50+14 publisher/candidate HOLD states.
- `scripts/test_grade11_v322_unit08_independent12_browser.cjs`: real Chromium on **1280, 390 and 320 pixels**, official logo, site watermark, no horizontal overflow or 404s, correct-answer and wrong-answer explanations, original source lesson navigation, and reset-on-refresh (no saved score).
- Re-run the existing V319 protected `repository-invariants` merge gate, V321 original-exercise source checks and V320 13-lesson navigation checks. No test can be bypassed or ignored due to changes to its expectations.

**Merge only when the V322-specific test and every other applicable PR check are green.** A successful software check is still not a qualified human teacher science signoff.

## Next safe incremental work

Continue with original-source review of Unit7's remaining **186 held topic MCQs** in manageable academic batches; for Unit8, separately gather the missing original exercise-source/signoff decisions. Once independent question-level science and SLO/cognitive review exists, an approved group of practice items can be considered for the actual Unit8 Test Builder under a new, clearly labelled, teacher-authorized release. No implied background work or unreviewed full-book import.
