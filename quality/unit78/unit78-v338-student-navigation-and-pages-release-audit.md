# V338 — Grade XI student portal Units 7–8 accessibility and public release diagnostics

## Problem confirmed from the user's 30 November 2026 screenshots

The screenshots showed Unit 7 and Unit 8 disabled in the Build Your Test unit chooser, while other screenshots displayed Exam Quick Access and the Learning Hub with only Units 1–6, and a source-numerical finder whose dropdown only reached Unit 6. Those are real user-observed problems, **but not necessarily identical root causes**.

Repository source on `main` immediately after V337 merge already contains `const n=i+1,live=n<=8` in the Test Builder, eight-unit options in Exam Quick Access, and `learning-hub.js` code deriving eight active public study/practice units from the catalogue. The student's screenshots therefore appear to be older-than-current HTML/JS, a stale open browser tab, stale cached resources, or a GitHub Pages publishing-source/deployment mismatch. **We cannot claim which until the publicly served production assets are checked.**

Three *other* original source finders were genuinely still restricted to six-unit dropdowns. That is fixed here, but without mislabelling non-approved individual exercises as approved.

## Confirmed root cause of public-site staleness — deployment was failing

After the user reported that the merged Unit7/8 features were still unavailable, the GitHub `pages build and deployment` run **46358793575**, triggered on main at **2026-11-30 05:19 UTC**, was inspected. Its **Build with Jekyll** job failed, and the **deploy job was skipped**. Earlier main runs **46356473536**, **46355812067** and **46355236980** failed the same way.

The decisive Jekyll log shows:

```
Liquid Exception: Liquid syntax error (line 52):
Variable '{{\\rm COP}' was not properly terminated ...
in quality/unit08/unit08-v286-two-p0-work-cop-source-vs-candidates-teacher-guide.md
```

This is **Jekyll/Liquid interpreting mathematical TeX braces in teacher-review Markdown**, not a broken scientific calculation, missing Unit8 browser questions or an account permission error.

**Fix:** V338 adds an **empty `.nojekyll` at the GitHub Pages publishing root (`main:/`)**, preserving mathematical QA records and serving this existing static HTML/CSS/JS/JSON site without Jekyll transformations. GitHub documents this as the supported way to disable Jekyll for a site publishing directly from a branch. No teacher-review wording needs to be altered. The V338 static CI now refuses to pass if the publishing-root marker is missing.

**Acceptance condition:** after V338 is merged and the new main Pages run is triggered, GitHub's `pages build and deployment` must show **success** (not only the code/academic PR checks). Then open `portal/release-check-v338.html` and verify all eight served-file fingerprints. Do not claim the live site was fixed from the marker's presence alone.

## What's now accessible — without claiming textbook-exercise certification

- Build Your Test (merged V334): **Unit 7 = 54 provisional ungraded MCQs; Unit 8 = 48 provisional ungraded MCQs**. Original Unit 8 50 NBF exercises and 14 independently authored alternatives remain held. The separate **Set 4** adds 12 standalone original ungraded questions, **not** 12 more to the central Test Builder.
- Exam Quick Access and Learning Hub (merged V320 onward): source-linked Units 7–8 lessons and practice already exist in current code.
- **V338** extends the three formerly six-unit finders: `textbook-resource-finder.html`, `descriptive-answer-finder.html`, and `slo-study-finder.html` now include Unit 7 and 8 dropdown options plus a dedicated, clearly provisional topic-link section.
- Source-linked Unit 7 stress/strain calculator and Unit 8 independently worked teaching adaptations of Examples 8.1–8.6 are accessible through the numerical finder; source anchors are verified. These are not the original NBF end-of-unit numerical solutions.
- The descriptive finder routes Units 7–8 to authentic concept-study lessons and explicitly states **no individually indexed short or comprehensive textbook question answers are yet approved**.
- The SLO finder routes Units 7–8 to existing topic/formula lessons, not to a falsely certified FBISE per-question SLO or summative derivation list.
- The existing immutable V103 `28` verified source-number links, V104 `64` individually indexed descriptive questions, and V106 `48` verified SLO study links **remain unchanged**; new topic previews are segregated in a visibly different section.
- Dashboard static resource descriptions now say **Units 1–8** with Unit 7–8 provisional/ungraded and preserve the same private student-account safeguards.

## Live website verification

A new public read-only `portal/release-check-v338.html`:
1. Shows direct links to all eight-unit entry points, Unit 7 and 8 learning desks, Set 4 and source finders.
2. Uses only same-origin, credential-free GET requests with `cache:'no-store'` and a release query parameter, testing the actual served HTML/JS files individually.
3. Reports eight separate checks: Build Your Test eligibility; Unit8 Exam Quick Access option; current Learning Hub; current dashboard; all three finder dropdowns; the new shared finder source script.
4. Distinguishes **Latest source detected** from **Older source detected**. This is a *served-file fingerprint check*, not a guarantee of perfect school-level content or account permissions.
5. Describes hard refresh and the GitHub repository **Settings → Pages → Build and deployment** check if the production site serves old content, without claiming we changed Pages settings or forcibly deployed from this chat.

**Important:** A merged GitHub PR does not by itself prove the public Pages deployment is complete. The main branch contains recent eight-unit entry points but live GitHub Pages cannot be directly fetched through the available connector as of this PR. Do not blame a student browser alone; use the new release checker plus Pages settings for an objective distinction.

## Academic, access-control, and data constraints

- Units 7 and 8 remain public **Learn & Practise only**, no new school-scored or secured exam eligibility and no Firebase grade-writing change.
- No original textbook exercise answer or teacher-held alternative is published.
- No per-item certified FBISE SLO/cognitive classification is claimed.
- No login, cloud upload, student answer storage, personal data, analytics event, service credentials, or new Firestore Security Rule is added.
- Original questions and their explanations are preserved exactly; this update is about student navigation, visibility and deployment troubleshooting, not a new question-bank release.

## Tests

The dedicated V338 static test checks the old index files and all academic holds, verifies direct source anchors, confirms new unit filters and separate preview flags, and confirms current central counts **Unit7=54, Unit8=48, total=2,352**.

The dedicated V338 Chromium test checks the three filters and real hyperlinks, Book Example 8.2 and the Unit7 calculator, Unit7/8 selectable checkboxes, Exam Quick Access, and the release checker fingerprints at **1280, 390 and 320 px**. It prohibits unexpected POST requests, JavaScript errors and horizontal overflow.

We also rerun original V103/V104/V106 finder checks, existing Quick Access and Learning Hub browser checks, and protected Unit 7/8 source/scoring regression tests. Do not merge until all applicable checks pass.

## Post-merge field verification

Open the deployed `/portal/release-check-v338.html` and confirm **all eight served-file checks show Latest source detected**. Then open `/build-your-physics-test.html?unit=8` using a newly opened tab and confirm Unit8 is selected and enabled in the ungraded Learn & Practise mode. Repeat Unit7 and the three finder dropdowns. If the release-check page returns 404 or flags older source despite a merged PR, investigate Pages source/deployment settings rather than rewriting the already-current Test Builder source again.
