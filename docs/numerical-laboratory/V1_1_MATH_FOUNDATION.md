# V1.1 mathematical rendering foundation

The isolated demonstration uses an invented cart and an ideal resistor. Its 14 notation examples cover the required families, including nested fractions, combined scripts, vector components and products, derivatives, both types of integrals, matrices, determinants and aligned derivations. The resistor model distinguishes linearized power uncertainty from exact endpoints of a bounded current interval. Its 10% limit is an instructional setting for this demonstration.

## Run locally

From the repository root, start `python3 -m http.server 3000 --bind 127.0.0.1` and open `http://127.0.0.1:3000/local-dev/math-foundation/`. The checked-in formula catalogue supports this loopback preview with the external network disconnected. Use a local HTTP origin for testing. The managed browser blocked direct file navigation.

To edit the reviewed formula registry or run the compiler tests, use Node 22.12 or later and Python 3.12. From `local-dev/math-foundation` run:

```sh
npm ci --ignore-scripts
npm run build
npm test
node test-browser.cjs /tmp/math-foundation-evidence
```

The last command uses the repository's Playwright/Chromium test setup and requires Poppler's `pdftotext`. An optional argument selects the screenshot and PDF output directory.

## Author and render

- Add an approved ID, title, restricted TeX and full readable equivalent to [the registry](../../local-dev/math-foundation/formulas.py). Write `@name` for a numerical slot and `{name}` in its fallback. Declare the slot's expected unit. Wrap the complete base in braces for a power applied to a substituted expression. The current catalogue uses revision 1. When replacing a published definition, version the registry entry and its callers together.
- Load `catalog.js` then `math.js` locally. Call `LabMath.render(target, id, revision, values, textOnly)`. Each slot takes `{value, unit, policy}`. IDs, revisions and slot sets must match the compiled registry, and slot numbers must be finite in the expected units. Values stay at full precision when passed from the model.
- `LabMath.format(value, unit, policy)` supports `significant`, `decimal` and `shortest` display modes, digit count and explicit scientific notation. It returns formatted parts and readable text. The display adds an approximation sign when presentation rounding changes the value beyond binary representation noise. Model-level approximation signs are authored separately. Unit identifiers are allowlisted and case-sensitive. Callers supply values already converted into their declared units.
- The DOM renderer constructs MathML nodes from a frozen compiled registry. The MathML feature probe and text selector switch to the authored fallback with the same quantities. Exactly one representation is mounted. The model snapshot supplies the substitution, intermediate and final values, plot and numerical table. Printing freezes the current snapshot and temporarily opens the data table.

## Dependency and integration decisions

KaTeX 0.19.1 and transitive commander 15.1.0 are pinned as MIT-licensed development dependencies with registry integrity hashes. A clean locked install with lifecycle scripts disabled and an npm advisory audit both succeeded. The audit reported zero known vulnerabilities at the time of the run. KaTeX runs locally with trust disabled, strict errors and bounded expansion and sizing. The compiler limits input to a reviewed command and environment list, projects only accepted MathML elements and attribute values, drops TeX annotations, and rejects malformed or unmatched slots. The browser creates elements and text directly from the local catalogue under a CSP with connections disabled. KaTeX, its fonts and commander are absent from the runtime payload.

The practice engine's embedded rich-content sanitizer permits legacy HTML and serves existing question banks. The new compiler keeps its smaller strict projection independent. Native MathML handles fractions, spacing and vector accents. V105 and V112 already avoid decorating existing MathML. The demonstration uses the V112 loader for the existing V70 watermark and opts its math area out of legacy exponent substitutions. The V112 regression now computes the shared script path from the tested page's directory while retaining its existing coverage assertions.

## Verification on main base 21cf9d86

| Check | Result |
| --- | --- |
| Compiler and catalogue | Passed semantic grouping, version and reproducibility tests. Rejected malformed TeX, unsupported commands/environments, foreign nodes and unexpected attributes. |
| Models and formatter | Passed independent numerical oracles, zero and invalid input checks, the synthetic uncertainty boundary, signed numbers, unit validation, scientific notation and rounding. |
| Chromium 156 with Playwright | Passed 1280, 320, 390, tablet, landscape and enlarged viewport checks. Tested 2× page scaling, 200% text size, focus and keyboard sliders, fallback selection and simulated MathML failure. The accessibility tree exposed 16 MathML roots in the starting view, with readable text exposed in fallback mode. |
| State and offline | Passed 80 rapid edits, table/graph/substitution agreement, invalid-state clearing, reset and print snapshot restoration. The initial loopback load attempted zero external requests. Both models remained interactive after the browser context switched offline. |
| PDF | Generated and visually inspected two A4 pages each with backgrounds on and off. Verified nested fractions, vector accents, scripts, notation page break, readable units and a repeated watermark. Extracted text confirmed 37.5 W and exact interval endpoints of 33.135 W and 42.135 W. |
| Existing repository checks | V105 vector notation, V112 science print, V131 notation audit, V133 Unit 1 MathML, V319 merge guard and V391 governance all passed. |

A representative loopback run loaded approximately 2.77 MB of resources, of which 2.73 MB is the existing official logo. The six demo assets total about 34 KB before compression. The test recorded approximately 590 ms to load and 89 ms for 80 synchronous edits on this cloud instance. Low-end hardware and real classroom conditions remain unmeasured. The Firefox installation was blocked by HTTP 403 on the browser download hosts. Cross-engine rendering, human screen-reader operation and physical projection remain open. The synthetic demonstration provides technical evidence for review. All applicable academic and student-facing release gates remain open.

## Change inventory

- [Development directory](../../local-dev/math-foundation/) contains the authoring registry, compiler, locked development dependencies, generated catalogue, renderer, model and demonstration files, three test scripts and local ignore rules.
- [Architecture](MATHEMATICS.md) now points to the evaluated implementation.
- [V112 regression](../../scripts/test_grade11_v112_universal_science_print.cjs) verifies the relative shared loader at any tested directory depth.

## Independent-review refinements

Kinetic energy defaults to fixed axes of 0–12 m/s and 0–720 J, covering the supported cart masses. A dashed curve and square show the 2.4 kg reference. The solid curve and circle show the current cart. Both markers evaluate the same selected speed. The optional automatic vertical scale fits both curves and announces the scale change. The table includes the reference column and the selected speed. At zero speed both energies are zero and their ratio is undefined.

The resistor view distinguishes the nominal point and exact endpoint markers, labels its zoomed current axis and reports the separate first-order result within the teaching range. Larger governing equations and typed intermediate steps preserve the text fallback. The scientific-notation fixture uses current I in milliamperes. The printed Given and conditions section uses the frozen model values. A prototype-only print style lightens the watermark and keeps the official logo and two-page A4 layout.

The compiler, model and Chromium assertions passed locally. They cover fixed-scale stability across masses, automatic scaling, zero-speed ratio, comparison data, signed scientific notation, uncertainty markers and frozen printed givens. Chromium exported two A4 pages per variant, with backgrounds enabled and disabled. Visual inspection confirmed readable equations and watermark on each page. V112 science-print, V319 merge safety and V391 governance regressions also passed. Firefox, human screen-reader testing, low-end-device testing and physical projector testing remain open. All applicable student-facing release gates remain open.

## GitHub Pages merge blocker

The GitHub Pages API reports a public legacy branch build from `main:/`. Its latest completed build was at `21cf9d86`. That tree has a root `.nojekyll`, and the repository has no custom artifact-upload deployment workflow. The current publication source would include the tracked files under `local-dev/math-foundation/` after a merge. Navigation and crawler directives do not control direct access. Direct HTTP probes of the live Pages host were blocked by the environment proxy, so no live response status was verified. Public GitHub source visibility applies separately.

Use an explicitly staged static Pages artifact with the existing root and URLs preserved. The staging rule must exclude exactly `local-dev/math-foundation/`. A local archive rehearsal used the command below and compared archive members against the tracked path list. The prototype was absent and all other tracked paths were present, including `.nojekyll`, the home and portal routes, shared print assets and the sibling teacher-review development file.

```sh
git archive HEAD -- . ':(exclude)local-dev/math-foundation'
```

Activating this proposal requires a separately authorized change to the Pages source and deployment workflow. Preview the staged artifact, assert exclusion before upload and verify representative public routes plus the prototype's absence after an authorized cutover. Keep PR #548 in draft while the root branch publisher is active. No production settings or workflow files changed in this refinement.
