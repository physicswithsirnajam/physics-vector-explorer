# V325 — Original NBF Unit 8 first five held MCQs: offline teacher evidence packet

## Purpose
After V324, Unit8 has **24 independently authored ungraded learning questions** available in two separate sets, but its authentic original NBF textbook end exercises cannot enter the official Test Builder without original-source verification and teacher science/SLO review. Rather than adding more self-study items or silently releasing unreviewed originals, V325 makes the **first small original-source review group actionable**.

## Selection: existing V290 evidence register (not a new source examination)
The V290 tracker identifies precisely five original MCQs under `P3-STANDARD-TEACHER-SIGNOFF`:

| Original NBF exercise ID | Printed source page | Topic recorded in V290 |
| --- | --- | --- |
| mcq:1 | 150 | Ideal-gas approximation |
| mcq:4 | 150 | Rigid-volume container and energy input |
| mcq:5 | 151 | Isobaric gas-work calculation |
| mcq:6 | 151 | Entropy change in phase transitions |
| mcq:16 | 151 | Boltzmann constant relationship / subscript caution |

They remain **HOLD**, not teacher-approved or released. The other thirteen original Unit8 MCQs comprise **eight P0 original-source holds** and **five P1 SLO/cognitive reviews**. The full Unit8 source register comprises 50 original end exercises, including 10 P0 holds across all categories. Fourteen independent alternative candidates also remain held.

## What teachers receive
`quality/unit08/unit08-v325-five-original-mcqs-offline-teacher-review.html` is a **standalone, self-contained offline HTML file**. It lists original identity, textbook pages and existing science/reproduction cautions, but intentionally contains **none of the original publisher question text, printed A–D options, keyed letters, answer explanations, copyrighted page images or scans**.

Teachers can open it in a browser and individually record only whether they have:
1. Consulted their own original textbook page/image;
2. Matched the four original choices and mathematical notation exactly;
3. Independently checked the science and key;
4. Examined the actual printed FBISE theory SLO and cognitive fit.

They may enter a provisional disposition and evidence note. The draft can be **exported to a JSON file on the teacher's device**, and imported later to continue reviewing. The download contains only IDs, booleans, provisional decision and a short note; no original answer key, source text, grades or student identity.

The default is a blank draft, with `HOLD_FOR_REVIEW` for every row. Choosing `KEEP_AS_REVIEW_CANDIDATE` is **not approval**. The JSON always encodes:
- `schoolScoredReleaseAuthorized: false`
- `studentPracticeReleaseAuthorized: false`
- `independentTeacherScienceSignoffVerified: false`
- `officialFbiseItemLevelCertificationVerified: false`

No draft file is submitted automatically to GitHub or Firebase. The page has a restrictive Content Security Policy, no external assets, no network calls, and no localStorage/sessionStorage.

## Academic boundaries
- **No publisher answer key approved, no original question released.**
- Original NBF Unit8 **50 exercises and 14 authored candidates stay HOLD**.
- Unit8 Build Your Test remains at **0 MCQs**. Existing Grade XI Test Builder count remains **2,304 (2,250 existing + 54 provisional Unit7)**.
- V322/V324 combined 24 independent ungraded self-checks remain separately available and unaltered.
- All 186 unpublished Unit7 original topic MCQs and 34 Unit7 NBF end exercises remain held.
- No login, student grades, marking scheme, official cognitive certifications, science signoff or publisher images are fabricated.

## Access after PR checks pass
1. From the V325 PR, open **Actions** and select the completed V325 workflow.
2. Under **Artifacts**, download `grade11-v325-unit08-first-five-original-mcq-offline-review`.
3. Extract the ZIP and open the HTML file locally in a browser. It needs no installation or internet.
4. Consult NBF Grade XI textbook pp.150–151 and the exact FBISE HSSC-I framework before ticking any evidence statements.
5. Export a **draft JSON** locally. Import the same JSON to continue the review. Share it explicitly for later analysis; do **not** treat the draft as a signed original exercise key.
6. Future release requires separately documented, source-exact teacher/owner science + FBISE scope decisions, a distinct approval PR and passing required checks.

## QA
The V325 Node test verifies the five IDs are **exactly** the original P3 cohort in the unchanged V290 CSV, original held states and Unit8 question counts. Real Chromium at 1280/390/320 tests import/export, rejects a tampered `schoolScoredReleaseAuthorized:true` draft, asserts no network calls or persistent student results, and checks mobile overflow. Earlier V324–V319 gates and protected `repository-invariants` remain active.

**Merge only after all applicable checks have passed.** Passing CI is not human teacher approval.

## Sitewide print QA compatibility (V112)

The historical V112 test enumerates every tracked HTML file and requires the public science/print watermark runtime. V325 is **not** a public/student route: it is a deliberately isolated offline review page containing no source question text or student result. This PR adds an **exact-path-only exception** for this standalone file, matching V112's pre-existing V316 offline teacher reviewer pattern. The V112 test explicitly checks the V325 page's strict no-network CSP, absence of public-loader links and unapproved-draft/no-release flags before allowing the exception. All existing public/student routes remain covered and continue to be audited. No blanket directory exclusion or weakening of scientific notation/print QA was introduced.
