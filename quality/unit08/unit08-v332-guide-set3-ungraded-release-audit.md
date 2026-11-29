# V332 — Grade XI Unit 8 / Set 3: first 12 original guidebook-anchored questions as ungraded self-checks

## Release boundary

This is **a separate public, ungraded browser self-check**, not a Test Builder bank import and not a school-scored assessment. It publishes 12 independently authored questions drawn from the V331 source-audited author candidates with their reviewed stems, four answer options, answer keys and **two explicit worked steps each**. The original V331 candidate file remains unchanged in its HOLD review/archive state.

The central Test Builder inventory remains **Units 1–6 2,250, Unit 7 54, Unit 8 36, total 2,340**. This Set 3's 12 items are additional stand-alone practice and **are not counted in the 36 Unit 8 Test Builder MCQs**. Do not claim the central bank now has 48 until a separate integration PR passes.

## Provenance

- Supplied NBF Grade XI textbook, Unit 8 *Heat and Thermodynamics*, printed pages 128–131 (thermal equilibrium, system boundaries, internal energy, kinetic energy of gas molecules, `PV=nRT`, `PV=NkT`, `k=R/N_A`).
- Supplied *College Physics Federal XI* guidebook, printed pages 254–259.
- The source PDFs themselves are not published or committed. Original publisher question wording and existing answer keys are not copied.
- V331 source/QC file: `quality/unit08/unit08-v331-first12-guide-anchored-teacher-qc-candidates.json`. V331 had its own independent numerical/key and source audits; the V332 static test additionally asserts that V332 contains exactly the same 12 stems, options, keys and solution steps.

## Student experience

- New public page: `portal/unit-08-v332-guide-set3-selfcheck.html`.
- New guard-checked JSON: `question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json`.
- Safe JS uses DOM `textContent` for all question content and worked steps; it does not interpret source JSON as HTML.
- Students can choose A–D, reveal a **two-step explanation**, move back and forward, and revisit prior choices during the current page session. No overall score, student account, cloud result, answer upload or persistent state.
- Source lesson link points to Topic 8.1. The wording distinguishes these independently authored questions from the original NBF exercises.
- Added discoverability via Unit 8 Learning Desk, Exam Quick Access unit filter, Student Guide, global Units & Resources menu and Learning Hub.

## Academic holds

- Original Unit 8 NBF end-of-unit exercises (50 questions) and 14 earlier teacher-review alternatives remain HOLD.
- Unit 7's 186 held topic questions and 34 separate original end exercises are untouched.
- No independent qualified human teacher answer-key signoff or official per-item FBISE SLO/cognitive certificate is asserted.
- No changes to `question-bank/manifest.json`, `portal/learning-catalog.json`, shared Test Builder bank loaders, student authentication, Firebase rules or cloud result saving.

## Validation

- V332 static QA validates source continuity, balanced answer keys, four numerical results, unique questions, human-certification claims, original holds, unchanged Test Builder totals and links in all five student entry points.
- V332 real Chromium test checks answer interaction, correct/incorrect feedback, two worked steps, previous/next, final item, desktop/mobile legibility, source links and navigation from Unit 8 Learning Desk, Exam Quick Access and Student Guide.
- Rerun old V331 static science checks, V326 central Unit 8 practice protections, V319 merge invariants, and V327 eight-unit navigation browser tests.
- The CI tests navigate **local checked-out HTML**. They do not prove that an external Pages deployment finished; live-site confirmation must be separate.

**Only merge after applicable GitHub checks are green; a green CI result is not equivalent to formal school-exam certification.**
