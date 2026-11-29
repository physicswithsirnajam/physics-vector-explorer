# V304 — Actual interactive Unit 7 MCQ practice preview for teacher review (not a student release)

## What the teacher can do now

The GitHub Actions workflow produces one self-contained **unit07-v304-teacher-preview.html** browser file, containing all 30 source-matched V303 MCQs (10 each from 7.1, 7.2, 7.3), four selectable original options for every question, on-demand source-key/explanation feedback, topic filtering, and 4/10/20/30 question display settings. The default ten-question view cycles through the three topics for a balanced first look. The source options, keyed letters, and explanatory text are taken from V303 without rewording or shuffling. Screen/mobile/print CSS uses legible mathematical Unicode and does not download fonts, load libraries or access the internet.

**Open directly:** On V304's pull request, wait for both required checks to finish green. Open its **Actions** workflow run, scroll to **Artifacts**, download **grade11-v304-unit7-offline-teacher-30-mcq-preview**, unzip it, and open **unit07-v304-teacher-preview.html** on a laptop or mobile browser. The file is a GitHub workflow artifact for local review, **not** an uploaded or linked student portal page. The workflow artifact is retained for 30 days. If the run lists artifact access restrictions, use a logged-in GitHub account with access to this repository.

**Local alternative:** With Node installed and the repository cloned, run `node scripts/grade11_unit07_v304_local_teacher_preview.cjs --output /ABSOLUTE/OUTSIDE/CHECKOUT/unit07-review.html`. The output directory must already exist, must be outside the checkout even through symlinks, and the output filename must not exist. On Windows, an example is `node scripts/grade11_unit07_v304_local_teacher_preview.cjs --output "C:\Users\YOUR_USER\Downloads\unit07-review.html"` (choose an unused path). No manual commands are required if using the workflow artifact.

## The safety/academic release line

- **V303 bank remains `active:false`; public Unit 7 and Unit 8 Test Builder counts stay zero.** Exactly 2,250 original Units 1–6 live provisional self-practice items remain untouched; lesson navigation for Units 7/8 from V302 stays available.
- This preview is for the teacher to inspect all 30 source questions and their original author keys; it is **not** independent scientific key validation, official per-item FBISE SLO/cognitive certification, or school-scored exam approval.
- No Firebase changes, score saving, browser local storage, enrollment changes, central adapter/manifest changes, publication links, or hosted preview files are introduced. The generated file is emitted outside the checkout; it is never committed under `portal/` or included as a public website page.
- **Next activation PR only after the owner explicitly authorizes provisional ungraded public Unit 7 self-practice.** That PR should add central loader/Build Your Test integration for the reviewed 30 while retaining school-scored and official-SLO filters as HOLD, and test 4/10/20/30 Unit 7 plus Units 1–7 mixes. Independent academic approvals remain a separate gate before any formal scoring.
- Other 210 source Topic 7.1–7.3 questions, 34 textbook exercises, and all unreviewed Unit 8 original/candidate MCQs remain separate follow-up work, not implied approved by this preview.
