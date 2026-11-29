# V307 — Verify the merged first 30 Unit 7 questions in a real browser

## Purpose and boundary

V306/PR #409 was merged on 29 November 2026. This V307 change **does not import, edit, approve, or publish another MCQ**. It adds a real Chromium automated student-journey regression on top of the source-level V306 check. The first 30 Unit 7 source-matched MCQs remain **provisional, ungraded, and owner-authorized for browser Learn & Practise only**. Neither the remaining 210 Topic 7 MCQs nor the 34 original textbook exercises is included.

## What the test actually performs

- Open **Build Your Physics Test**, select Unit 7 and launch **4, 10, 20 and 30** genuine MCQ sessions, including the 30-question mobile case.
- Confirm the author-source record for the displayed Unit 7 question, the four original selectable choices, correct-option interaction and immediate explanation in the 4-question session, exact report item counts, the Unit 7 independent SLO-warning, and **disabled cloud result saving**.
- Launch two actual mixed practice sessions: **Units 1 + 7 (10 MCQs)** and **Units 1–7 (20 MCQs)**, verify all selected units have report breakdowns, and ensure a Unit 7 session does not fire the progress-sync event.
- Verify the result's **Physics with Sir Najam** print watermark using Chromium print-media styles; inspect horizontal overflow on desktop/mobile.
- Check that **Unit 8 is disabled**, and Unit 7 cannot launch Class Test, summative-only, named individual SLO, invented scenario-only, 40-question or invalid direct-engine requests.
- Store only **keyless evidence.json** with the scenario results, counts and safety gates. No authenticated user, Firestore read/write, school marks, original Word uploads, answer keys, copied copyrighted scans, or student data are saved in the artifact.

## Reading the check

GitHub Actions: **Grade XI V307 Unit7 Live Browser Release QA**. Read the failing assertion and browser stack if red. If green, inspect the artifact **grade11-v307-unit7-live-browser-evidence**. This evidence is a software integration check; it does not independently certify 30 physics answers or FBISE SLO/cognitive labels.

## What comes after

Separately verify the next small set of the remaining 210 original Unit 7 owner-authored MCQs against their exact keyed Word sources, NBF printed pages, existing Unit 7 QC registers, and the official FBISE framework. Do not promote a second public batch without an explicit scope-specific owner release and appropriate academic qualification. Unit 8's ten unscored lessons are already accessible, but its student MCQ question bank remains at **zero**.
