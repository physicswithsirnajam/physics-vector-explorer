# V258 — Unit 8 P–V diagram geometry, mobile legibility and accessibility: teacher-only audit

## Source and authorization boundary

This continues after **V257 / PR #360** was independently confirmed merged. Target only the two **independently authored** SVG review figures in the repository:

- Original held **MCQ 9** → `U08-V252-PV-MAX-WORK-01`: `quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg` (**960 × 560** SVG canvas).
- Original held **MCQ 14** → `U08-V254-ISOTHERMAL-IDEAL-GAS-FIRST-LAW-01`: `quality/unit08/figures/unit08-v254-independent-ideal-gas-isothermal-pv-review.svg` (**960 × 600** SVG canvas).

**Neither SVG is edited in V258.** They are not copies of the textbook. The original NBF publisher questions and all source-review holds are preserved. Earlier official summative-cognitive mappings are still **provisional**. Neither CI nor the raster artifact is a substitute for **human visual testing** and **independent teacher approval**.

## What the source inspection found

### MCQ 9 — Three separate horizontal isobars

The three expansion paths cover the same volume interval: `V=1.0 → 3.0 m³`, so `ΔV=+2.0 m³`. Source SVG text `<title>` and `<desc>` explicitly label paths I, II and III; path arrows point to increasing volume; axes are marked **P (Pa)** and **V (m³)**. Independent arithmetic:

| Path | Constant pressure | Positive work by gas, `W=PΔV` |
|---|---:|---:|
| I | 100,000 Pa | 200,000 J (200 kJ) |
| II | 200,000 Pa | 400,000 J (400 kJ) |
| III | 300,000 Pa | 600,000 J (600 kJ) |

**Specific geometry issue identified — for correction/teacher adjudication before scored release.** The graph's drawn horizontal axis meets the vertical axis at **x=130** SVG pixels, while its labeled 1, 2 and 3 m³ tick/grid positions are at **x=340, 540, 740**. These three consecutive positions have **200 pixels per m³**, meaning that consistent extension to volume zero would put the tick at **x=140**. The illustrated axis origin is **10 pixels left of that extrapolated zero**. This is a small **scale/origin alignment discrepancy**, not a change to the interval 1–3 m³ or its work calculations. Preserve the source SVG now, then fix in a separate reviewed diagram copy or explicitly adjudicate before student assessment use.

Line/large-path-label colors on white are approximately **4.51:1** for Path I blue, **4.26:1** for Path II green and **4.86:1** for Path III purple. The green is under **4.5:1** for ordinary *small* text, but path II's SVG label is **22px bold** at native size (large-text threshold 3:1), and line paths count as nontext contrast (3:1). Accessible path names and a non-color-only table are provided. Actual projector/mobile color recognition remains for a human reviewer.

### MCQ 14 — Fixed-amount ideal-gas isothermal hyperbola

Point A is **(1.0 m³, 400,000 Pa)** at SVG coordinates **(380, 160)**; B is **(2.0 m³, 200,000 Pa)** at **(630, 310)**. The SVG plot's straight axes have a consistent **250 pixels/m³** horizontal scale, while both pressure products are:

[
P_A V_A = P_B V_B = 400{,}000\,\mathrm{Pa\,m^3}.
]

The plotted curve decreases in pressure as gas volume increases; its arrow points toward B. A fixed amount of **ideal gas**, not an arbitrary material, at constant temperature has **ΔU=0**. During its slow expansion, **work by the gas is positive and heat enters the gas** in equal magnitude. The arrow's gold against white has a calculated contrast ratio of approximately **3.14:1** (meets 3:1 non-text contrast), although actual recognizability is **NOT human-tested**. Native `<title>` and `<desc>` describe the model and endpoints.

**Human reviewer must still confirm** hyperbola curvature, direction, clipping/overlap, annotation placement and distinguishable arrow at different viewports. No diagram is approved for scored use in this version.

## Critical mobile finding: a full-width downscaled SVG is not readable

At 360 CSS pixels, scaling a **960-pixel-wide** SVG into the full phone width yields factor **0.375**. At 390px, factor **0.40625**.

| Source minimum native annotation | Full shrink at 360px | Full shrink at 390px |
|---|---:|---:|
| MCQ 9: 13px footnote | **4.88px** | **5.28px** |
| MCQ 14: 14px footnote | **5.25px** | **5.69px** |

This is an arithmetic **readability risk**, not measured visual evidence. Even main numeric ticks around 19–21 native pixels become only around 7–8px at a 360px full-image shrink. It would be misleading to declare mobile-optimized just because an SVG is vector artwork.

**Solution implemented for teacher review only:** The offline `unit08-v258-pv-diagram-teacher-preview.html.template` retains each actual SVG at **960 CSS pixels** inside a **keyboard-focusable horizontal-scroll region** (touch panning supported by browser), offers a **direct open/zoom link**, and presents native HTML **captioned tables and explicit image `alt` text** conveying all numeric graph data. This avoids tiny downscaled labels and avoids relying only on line colors. Browser/screen-reader QA still needs a human.

## Generated raster evidence artifact

The V258 GitHub Actions workflow uses Python + CairoSVG to rasterize **both original unchanged SVGs** at exactly **360, 390, 960 and 1280 pixels** wide; this produces **eight comparison PNGs**, then packages a browsable offline **`index.html`**, both original source SVGs and a JSON output manifest. This is a **CI artifact**, not a committed public student page. The 360/390 PNGs intentionally illustrate why *whole-image shrinking* is unsuitable; use the 960px horizontally-pannable HTML viewer for actual mobile review.

The build checks the raster PNG signatures, dimensions and nontrivial file sizes, but **it does not mechanically certify the absence of clipped letters or screen-reader/keyboard usability in an actual browser**. Human inspection must establish that.

### Human acceptance checklist (pending)

1. Download the V258 workflow's teacher-diagram artifact and open **`index.html`** offline.
2. On a real phone/simulator at **360px** and **390px**, swipe the figure region sideways and verify that neither graph's important labels disappear or become impossible to find. Ensure native text-table equivalents are readable.
3. On desktop using keyboard only, press **Tab** to focus the scroll region, scroll it horizontally, and follow its separate SVG open/zoom link. Confirm focus outline is visible.
4. Use a screen reader to check descriptive alt text, headings, table captions and row/column headers and reading order. Do not assume a nested SVG `<desc>` inside an `<img>` is voiced automatically; HTML `alt` and the tables are intentionally redundant.
5. At **960px** desktop and **1280px** projector, examine full source SVG **and** raster examples for label overlap/cutoff, grid accuracy, contrast and directional markers.
6. Confirm the MCQ 9 x-axis zero discrepancy is corrected or specifically signed off in a follow-up review, with scientific **P–V scale fidelity** maintained.
7. Independently validate both diagrams' physics and question unique answers, followed by authenticated direct **P-11-C-06** (MCQ 9) and **P-11-C-08/P-11-C-10** (MCQ 14) SLO/cognitive review.
8. Only after teacher solution/key and owner authorization can a separate, deliberate public implementation be proposed. **No gradebook, student Test Builder, catalog or Firebase settings may be changed now.**

### Teacher sign-off (do not prefill)

| Verification | MCQ 9 | MCQ 14 |
|---|---|---|
| Source-independent diagram and correct model | PENDING | PENDING |
| Numeric axes/scale and area/PV conservation | **Origin offset needs review** | PENDING HUMAN |
| Touch and keyboard horizontal panning | PENDING | PENDING |
| 360/390 mobile and 960/1280 desktop/projector appearance | PENDING | PENDING |
| Screen-reader alt text and data tables | PENDING | PENDING |
| Independent scientific reviewer | PENDING | PENDING |
| Teacher authentic Summative SLO/cognitive approval | PENDING | PENDING |
| Teacher approved answer key | PENDING | PENDING |
| Owner approval to publish a scored item | **HOLD** | **HOLD** |

## Safety and regression

V258 changes **only teacher-review documents, preview HTML, CI, and supporting tests/raster generation script**. The original V252/V254 SVG files are unchanged. Preserve the **10 original source-held exercises**, the **5 other teacher-review cases**, all **2,250** Grade XI Units 1–6 pinned MCQ identities/keys, **59** catalog resources, and Units 7 and 8 `status=planned`, `assessmentStatus=not-published`, `questionBankCount=0`. No student score, public question, original NBF publisher figure or Firebase/role change is allowed.

**V259 candidate next step:** source-independent corrected coordinate variant of MCQ 9's axis-zero alignment plus figure accessibility/visual teacher verification, and then continue five-question academic sign-off. Do not silently replace the existing figure or publish a key.
