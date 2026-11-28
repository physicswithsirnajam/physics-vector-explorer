# V259 — Unit 8 original MCQ 9 independent P–V graph: proposed 10-pixel axis-zero alignment correction

## Basis and scope

**Continuation after verified merged V258 / PR #361.** V258 found a small but measurable graphical alignment issue in the separately authored three-isobar P–V diagram for the independent candidate replacing original NBF Unit 8 **MCQ 9**. The **original NBF printed question** remains preserved, and so does the existing V252 independently authored SVG. **V259 introduces a new, distinct corrected SVG** and provides before/after review evidence. It does **not** silently overwrite a source, approve a key, or import a question into scored Unit 8 practice.

**Reference lineage:** original source-review record in V250; independent MCQ draft and original SVG in V252; direct provisional SLO/cognitive classification in V256–V257; numerical and accessibility issue in V258. The original owner-supplied NBF PDF has not been freshly reinspected in V259; those earlier audits remain the basis.

## Exact mandatory geometric correction

The old diagram’s vertical pressure axis crosses the horizontal volume axis at **SVG x = 130** pixels. Three equal-spaced volume ticks are labelled `1` at **x=340**, `2` at **x=540**, and `3` at **x=740**. Their uniform scale is therefore **200 SVG pixels per m³**, which mathematically implies:

[
x(V)=140+200V,qquad V=(x-140)/200.
]

The drawn x=130 zero mark in V252 gives a **10-pixel inconsistency**. The proposed V259 variant repairs the diagram without changing plotted scientific values:

| Figure feature | Retained V252 | Proposed V259 |
|---|---:|---:|
| Vertical-axis x-coordinate | 130 | **140** |
| Horizontal-axis left start x | 130 | **140** |
| Horizontal pressure guide starts | 130 | **140** |
| Left pressure tick starts/ends | 122 → 130 | **132 → 140** |
| Printed volume-zero label x | 120 | **133** |
| Volume tick x at 1, 2, 3 m³ | 340, 540, 740 | **unchanged** |
| Three path start/end x | 340 → 740 | **unchanged** |
| Path pressure levels and y | 100/200/300 kPa; y=350/260/170 | **unchanged** |
| V252 original file | Preserved | **Still preserved** |

**Original retained:** `quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg`  
**New proposed figure:** `quality/unit08/figures/unit08-v259-proposed-corrected-three-isobaric-paths-review.svg`

The V259 visible SVG footer/title/description clearly distinguish the review variant from the V252 original. The three colored paths, rightward arrowheads and axis units remain unchanged. **Do not redirect any student MCQ graphic to this new file until teacher approval.**

## Scientific recheck — no answers/key changed

The new figure depicts **three separate quasistatic constant-pressure expansions**, not an arbitrary real-gas path ranking. All share volume start/end **1 → 3 m³**, so `ΔV=+2 m³` and work by the gas is `W_by=∫P dV=PΔV`. The unchanged physical values are:

| Path | Constant P | Positive `W_by` |
|---|---:|---:|
| I | 100,000 Pa | 200,000 J |
| II | 200,000 Pa | 400,000 J |
| III | 300,000 Pa | 600,000 J |

This is preliminary independent physical reasoning in the teacher review record, **not** a published answer-letter key. Original NBF source MCQ 9 remains blocked as printed; independent V252 candidate stays teacher-review-only. The most direct authentic proposed outcome is **P-11-C-06, Summative, Application**, but exact item-level official FBISE mapping and cognitive review are still **PENDING**. Do not claim this numerical/figure repair is itself curricular approval.

## Human-first accessibility and visual validation

V258 found that shrinking a native **960px** wide diagram to a 360px phone produces text as small as **4.9px** for a 13px footnote. V259 does not claim to solve that by resizing the SVG artwork. Instead it creates a **non-public HTML template** with two separate, keyboard-focusable **960px horizontal-pan views**, one per variant, and a table with all pressures and work values. The HTML is deliberately saved with **`.html.template`**, not `.html`, to avoid the public site-wide V112 print/notation loader guard that protects real HTML routes.

In GitHub Actions, a Python/CairoSVG job packages an **offline `index.html`**, both SVGs, and **eight actual raster PNG comparisons**: each source variant at **360, 390, 960, and 1280 pixels** wide. Its PNG dimension/PNG-signature checks do **not** establish that actual browser text is legible or accessible. **Human viewport, keyboard/touch navigation, screen-reader and projector checks remain PENDING.**

### Teacher review procedure

1. Open the V259 GitHub Actions workflow after all required checks are green, and download the **`grade11-unit08-v259-mcq09-axis-comparison`** artifact. Open **`index.html`** from inside the extracted folder.
2. At **360px and 390px**, use the native-width horizontal pan (touch and keyboard) and read the full table. Do **not** use the full-width shrunken PNG as a model for legible student content.
3. At **960px and 1280px** on desktop/projector, compare V252 against V259. Check pressure/volume tick fidelity, lines, left axis, markers, colors, labels, and no overlap/clipping.
4. Confirm the proposed V259 pressure axis lies at x=140, while 1/2/3 m³ are at 340/540/740, so the **zero-alignment residual is exactly 0 pixels**, not merely less than 10.
5. Independently confirm positive `W_by=PΔV` magnitudes and that the three paths are separately specified examples.
6. Use a screen reader to check heading hierarchy, `alt` descriptions, table caption and headers; confirm tab/scroll works.
7. As teacher, explicitly approve or request changes in physical science, graphic appearance, accessibility and direct **P-11-C-06 Application** fit. Separately approve any future teacher answer key and scored release with the owner.

### Decision matrix (not signed)

| Approval gate | Status |
|---|---|
| Machine-check corrected x-axis zero alignment | FIXED-IN-PROPOSED-VARIANT |
| Original V252 figure retained | YES |
| Original publisher question retained | YES |
| Recomputed work/scale values | PRELIMINARY CONSISTENT |
| Actual phone/projector visual acceptance | PENDING HUMAN |
| Touch, keyboard, screen-reader checks | PENDING HUMAN |
| Independent human physics reviewer | PENDING |
| Official FBISE direct SLO/cognitive approval | PENDING |
| Teacher question/key approval | PENDING |
| Owner student scored-release authorization | **HOLD** |

## Invariant and scope protection

No public HTML, textbook question/figure, original V252 SVG, V254 ideal-gas isotherm SVG, existing question options, key, Test Builder bank, Firebase/Auth/teacher accounts, saved test result, gradebook, navigation or class roster changes in V259. All **10** original publisher source-held items and their alternative candidates remain blocked as scored. Units 7 and 8 remain `status=planned`, `assessmentStatus=not-published`, `questionBankCount=0`; **2,250** original Units1–6 MCQs and **59** portal resources are protected.

The V259 workflow runs its own axis/label/whole-file transform assertions, builds the offline evidence bundle, then executes **V258–V224** source/academic regressions and the pinned MCQ bank guard. **Green CI is not an academic sign-off**.

**After merging V259:** V260 can focus on structured human teacher decisions for the five direct-provisional MCQs (2,3,9,14,15), prioritizing a documented human visual sign-off for both P–V figures before any independent teacher marking scheme or scored bank release.
