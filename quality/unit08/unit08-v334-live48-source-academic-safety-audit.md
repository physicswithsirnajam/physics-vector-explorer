# V334 — Unit 8 original 48-item central public ungraded release audit

## Exact release and source identity

V333 preflight is preserved in `shared/practice-bank-unit8-v333-staged.js` and has **not** been silently repurposed. V334 introduces a separate live runtime overlay `shared/practice-bank-unit8-v334-live.js`, loaded AFTER V326 in both `build-your-physics-test.html` and `practice-engine/index.html`.

- Existing 36 V326 independently authored questions: **all retained unchanged** (24 source-linked standalone checks and 12 new original scenario questions in 3 complete four-question groups).
- Twelve further V332 original, source-reviewed guide Topic 8.1 questions: **reused unchanged** from the existing standalone Set 3 JSON; exactly two worked solution steps per question, distributed 3 correct answers for each letter A–D.
- Central Unit 8 practice now: **48 distinct original questions**, 12 original scenario questions in three four-question groups.
- Unit 7 remains **54**; Units 1–6 remain **2,250**. Grade XI central Test Builder public practice total: **2,352**.
- The standalone V332 Set 3 still has its own 12-question learning page, but its questions **overlap** the central 48: it is NOT 12 more unique questions beyond the 2,352 total.
- The new runtime derives *ungraded display items* from a V332 JSON whose historical `testBuilderEligible:false` flag remains untouched. This is an explicitly audited public learning adaptation, NOT publisher answer-key certification or a release of school-scored examinations.

## Provenance

The prior source-inspection and calculation audit used the user's supplied NBF Grade XI Unit 8 printed pp.128–131 and Federal XI College Physics guidebook printed pp.254–259; the V331 teacher-candidate record and V332 student JSON remain unchanged. V334 does not re-transcribe the textbooks, reuse any held original publisher exercise answer keys, or assert independent human signoff.

## Protected academic restrictions (must remain false)

- Original Unit 8 NBF end-of-unit questions **50 HOLD**, separate unsigned authored alternatives **14 HOLD**.
- Unit 7 186 unpublished original topic MCQs and 34 original end-of-unit questions remain held.
- Unit 8 school-scored `questionBankCount=0`, `assessmentStatus=not-published`, `examReady=false`, `cloudResultSaving=false`.
- All 48 rendered items are provisional independent learning checks with no official per-item FBISE SLO/cognitive certification, with `sloCodes:[]`, `cognitiveLevel:Unspecified`, `schoolScoredEligible:false`, `studentScoreCloudSave:false`.
- Unit 7–8 Class Test restrictions and `portal/attempt-sync.js` Firebase grade-save blocks must stay in force. No auth configuration, Firestore rules or private student records are changed.

## Scope and student discovery

V334 updates the central manifest and catalogue, student Build Your Test and practice engine, Student Guide, Learning Desk, Exam Quick Access, global side drawer, Learning Hub, and Set 3's own accurate overlap description. Where the original V326 file still says 36, that describes its **unchanged underlying 36-item source**, not the V334 composite 48.

## Required verification

1. New V334 Node `vm` static test must compose the actual V326+V332 loaders and reject changed IDs, option keys, science/hold flags, duplicate stems, missing two-step solutions, partial scenarios or altered original 36.
2. New V334 Chromium journey must load the actual 48-item runtime with 12 new guide IDs, 12 scenario-linked items, 12 two-step solution records at desktop and mobile 390/320 widths, plus confirm Unit8 direct-link selection, no grade saving, scenario context and no layout overflow.
3. Older V326, V327, V331, V332, V333 source and browser regressions, and the always-on V319 protected merge gate must continue to pass. Older tests are migrated to distinguish **historical immutable source counts** from **current live public counts**, never by deleting or weakening hold assertions.
4. Do not merge while any required/applicable check is failing or pending. A passing automated test is not independent science/teacher/FBISE certification.
5. After a green merge, independently check deployed GitHub Pages (not inferred solely from local Chromium) for `?unit=8`, mixed Unit 7/8 Learn & Practise, direct Set 3 access and navigation on mobile.

## Next academic work

Continue gradual source-first release of original authored guidebook questions across Unit 8 Topics 8.2–8.10, and cautiously revisit Unit 7 held material. Never add original NBF exercise items or school grades without relevant source/teacher approval.
