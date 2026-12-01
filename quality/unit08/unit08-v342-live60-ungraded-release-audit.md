# V342 — Controlled release of Unit 8 central 60 original ungraded MCQs

## Goal and current student scope
Add the **12 previously authored V337 Set 4 original Topic 8.2–8.3 questions** to the existing central 48-question Unit 8 test builder via the separate new live adapter `shared/practice-bank-unit8-v342-live60.js` (not the archival V341 staged adapter).

After approval and successful Pages deployment: central Grade XI self-practice **2,364** (core Units1–6: 2,250; Unit 7: 54; Unit 8: 60). Unit 8 consists of V326 36, V332 Set3 12, and V337 Set4 12, with four complete 4-question linked scenarios = 16 scenario MCQs. V332 and V337 standalone sets reuse already counted items, not extra unique questions.

## Unchanged academic holds
The NBF original Unit 8 end-exercise **50** and independent alternatives **14** remain teacher HOLD. V337 source and its V335 keyless / V336 keyed held review files are unmodified. Original 48 mapped questions remain byte-identical; V342 adds only 12 original authored questions with existing provisional answer keys, checked formula calculations and two explanatory steps. All question-level official FBISE SLO/cognitive certifications and qualified independent human signoff are still pending. No school grades, secure exam release, Firebase grade recording, account management changes, or original-publisher key import.

## Student consistency
The change updates the Test Builder and Practice Engine, manifest, catalog, Unit8 desk, Learning Hub, sidebar, Exam Quick Access, student guide, homepage count and standalone Set3/Set4 cross-reference language. The server-side report event remains guarded for any practice containing Unit 7 or 8, and score syncing is still blocked. Build Your Test supports either unit or their mix, grouped tests keep all four new/existing complete four-item scenarios intact.

## Verification
- New V342 static test: exact 60 original IDs and unique stems, original 48 byte-identical, four linked four-question scenarios, source metadata, 50+14 protected source holds, uncertified tags, no cloud or official scoring
- New V342 Chromium test on 1280, 390 and 320px: real loader, 16 scenario-only questions in four intact groups, result with no save event; also one full 60-MCQ grouped practice at 390px, and Set4 standalone link still available
- Historical V319–V341 source tests updated only where they compare present-day public release counts; original V333 staged48, V334 mapped48, V335 keyless and V336 keys/steps continue their historical source tests
- Public release-check page extended from 11 to **13** source fingerprints with no account reads or POSTs; a green source fingerprint is not substitute for the post-merge live practice check

## Before merge
Do not merge until **all** applicable required CI (including Merge Safety Gate, dedicated V342 static/browser, historical tests, and 13-fingerprint V338 browser) is green. After successful GitHub Pages deployment, open `/portal/release-check-v338.html` and verify 13 green source checks, then actually start a Unit8 60-question grouped practice, a 16-question scenario-only practice, and a mixed 7+8 test. All must be ungraded. Preserve a clear NO-GO on any failed check.