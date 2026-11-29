# V326 — Grade XI Units 7/8: central Build Your Test provisional ungraded release (source-based)

## Source inventory and provenance

Source files supplied by owner in this conversation on 2026-11-29, reviewed using visible page scans:

- `unit 8 (guide book) 11 physics.pdf` — SHA-256 `343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3`, 29 landscape PDF pages showing double-page spreads (College Physics Federal XI Heat and Thermodynamics). Relevant guide printed pages 264–295 include gas work and laws, thermodynamic first law, cyclic engines, reversible processes, Carnot limits, refrigerator COP and reservoir entropy; scenario/MCQ tables illustrate pedagogical patterns.
- `Unit 8.pdf` — SHA-256 `55348f762723e57568479d60d7d7a843c27b2e71cc44b41d57f5001922e7bf79`, 27 textbook pages, printed NBF XI Unit8 pp.127–153.
- `uni 8 Book 11 Physics.pdf` — SHA-256 `9c5594b75549208eb0ccc90e7244e712642e8fe0e3f9a6343ac261601b05067e`, 14 double-spread textbook scans.

**None of these copyrighted page scans is committed to the public repository.** The 12 new MCQs are independently authored scenarios informed by source *topics*, not transcriptions of the publisher/guidebook original exercise questions. The owner's original publisher key-review holds are preserved.

## What is genuinely live in the provisional browser bank

| Unit | Questions | Source / release status |
| --- | ---: | --- |
| Units1–6 existing | 2,250 | Existing public provisional practice unaffected |
| Unit7 | **54** | Existing V318 original source-matched owner-authorized ungraded MCQs, 4 enrichment |
| Unit8 | **36** | V322 foundational12 + V324 application12, unchanged keyed content, plus 12 new original NBF/guide-anchored scenario MCQs |
| **Total** | **2,340** | Browser-only provisional Build Your Test; no official school-scored release |

The newly authored Unit8 scenarios are exactly **3 intact sets of four questions**:
1. Heated gas with constant external pressure: volume-temperature proportion, boundary work, First Law energy balance and isobaric process classification.
2. Cyclic engine between 600 K and 300 K: observed thermal efficiency, heat rejected, reversible Carnot upper bound and First/Second Law compatibility.
3. Refrigerator between constant 270 K and 300 K reservoirs: hot-side energy balance, cooling COP, entropy generation of both reservoirs and the reversible Carnot COP limit.

The V326 source JSON includes the original independent 24 stems/answers/explanations *unchanged*, the additional 12 original items, all four choices, explanations, topic and source page links, group IDs and provenance. Every new numerical answer and key is separately verified by static QA.

## Actual student routes

- **Central Build Your Test** now permits selection, deep-linking and mixing of Units **1–8** in **Learn & Practise** with a supported count, including ordinary/random and intact grouped/scenario modes. Unit7's 54 prior questions and course lessons remain intact.
- `practice-engine/index.html` uses new V326 data adapter layered after V318, with fail-closed source/flag/count/group validation. Unit8 deep links and complete stimulus displays work in browser-only practice.
- `shared/multi-unit-planner-v56.js` accepts Unit8, while `portal/attempt-sync.js` explicitly blocks Firebase initialization/save for any URL containing provisional Unit7 or Unit8.
- Main global navigation drawer Unit8→Practise, direct quick link, `portal/learning-hub.js`, `portal/unit-08-learning-desk-v320.html`, Exam Quick Access and Student Guide point to Build Your Test with corrected inventory. The original 24 individual self-check pages still work independently.
- No student authentication, Firebase Rules, database writes, school grades, exact per-question FBISE SLO/cognitive tags or external approval are created.

## Academic holds, still strictly enforced

- Original NBF Unit8 **50 end exercises** (18 MCQs, 13 short, 10 comprehensive, 9 numerical) remain HOLD in V290 source tracker.
- All **14** separate unsigned NBF-exercise alternative candidates remain HOLD, even if one has a similar physics context to a newly invented V326 problem.
- **10** original source defects remain flagged, and the official school-scored Unit8 bank `questionBankCount` remains **0**, `assessmentStatus` `not-published`, `examReady` false.
- The original Unit7 **186 unpublished** topic MCQs and **34** distinct NBF end exercises remain held. This release does not import the rest of the Unit7 guidebook or certify all original publisher MCQs.
- All new/public provisional items remain `sloCodes:[]`, `cognitiveLevel:'Unspecified'`, `schoolScoredEligible:false`, `studentScoreCloudSave:false`.
- Students are told that this is not a secure school exam, fully source-validated original publisher question bank or certified official FBISE question-level assessment.

## QA / rollout

- V326 static tests verify 36 IDs, exact first 24 source/option/key carryover, three four-item groups, all answer letters, core physics calculations, ungraded flags, V290 50+14 held records, 54+36 registry count and all navigation entry points.
- V326 Chromium tests open central Unit8 Test Builder on desktop and mobile, verify Unit8 is checked and enabled, test direct Unit8 scenario practice and assert Firebase result saving is disabled.
- The strengthened V319 protected `repository-invariants` guard now checks the exact additional Unit8 source, student routes and hold flags rather than depending on an outdated Unit8-zero-provisional assumption. Official school-scored bank remains zero.
- **No PR merge unless all applicable checks are green.** CI pass is not independent teacher approval. Guidebook MCQs beyond these twelve newly authored scenario items still require individual transcription/key/source QC before public reuse.

## Next batches

1. Review/source-tag original guidebook topic MCQs and scenario tables in small batches, flag ambiguous print/scan keys, and add separate versioned source-backed provisional practice sets. Avoid claiming that every question in the 29-page double-spread guide scan is now uploaded.
2. Complete Unit7 unpublished 186 questions and distinct publisher 34 end exercises through separate review, preferably against the original teacher guide and answer/source files.
3. Complete Unit9 and Unit10 after fresh NBF and guidebook sources are provided, preserving the exact same school-scored/noncertified safeguards.


## V327 addendum — repaired student routes and fully worked browser explanations

After the owner supplied screenshots of the still-unmerged six-unit production site, this PR now includes explicit Unit7/8 filter options and discoverable categorized cards in Exam Quick Access; a deduplicated eight-unit Learning Hub including the Unit8 Build Your Test card; and a corrected global sidebar summary. No live deployment is claimed before the PR passes checks and merges.

All 36 original provisional Unit8 MCQs now have an additional `explanationHtml` field with **two or three formatted, numbered explanation steps** using safe HTML paragraphs, bold labels and mathematical sub/superscripts. The prior 24 questions' canonical stems, four options, `correctOptionId`, and fallback `explanation` strings remain unchanged; the 12 new scenario questions retain the three intact original four-question stimuli and same arithmetic. `practice-engine/index.html` already sanitizes and displays the optional formatted solution. The original NBF exercise review/hold registers remain untouched.

The new `scripts/test_grade11_v327_navigation8_browser.cjs` tests the precise reported user pathways at 1280px and 390px: Exam Quick Access filter contains 1–8, Unit7/8 resource categories appear, the Unit8 link opens the live practice configuration, Select All enables exactly eight units, and the resource drawer indexes Unit7 and Unit8. This browser test is part of the dedicated V326 CI workflow, not a replacement for the existing older QA regressions.

CI status and rollout must be checked against the current **pull-request head SHA**, not an earlier one. Never bypass a failing required check or call this a school-scored release. The remaining guidebook and end-exercise candidates should enter later provenance-linked review batches; the 2,340-count release does not claim a complete guidebook import.
