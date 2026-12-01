# V344 — Master progress dashboard and source-to-portal crosswalk

This is a **read-only editorial dashboard**, not a teacher-login rollout or a learning resource with official approval. No student accounts, personal records, teacher names, private source scans or copyrighted question stems/answer keys are published by this feature.

## Where to find it

- [Dashboard (live manifest-backed)](./dashboard.html)
- [317-row guidebook source-ID crosswalk](./guidebook-crosswalk-v344.csv)
- [Preliminary guidebook source-block inventory](./guidebook-source-blocks-v344.json)
- CI: `scripts/test_grade11_v344_master_progress_static.cjs` and `scripts/test_grade11_v344_master_progress_browser.cjs`

The HTML is self-contained; when hosted from the repository root (for example by GitHub Pages) it reads `../../question-bank/manifest.json` and `../../portal/learning-catalog.json` at page load. **Live MCQ counts are not copied into an offline spreadsheet or hardcoded into the dashboard.** A manifest/catalog mismatch produces an error instead of a believable but wrong total.

## What is and is not counted

- Grade XI **2,364 current central provisional practice MCQs** at V344 creation: original core Units1–6 = 2,250; Unit7 = 54; Unit8 = 60. After later approved releases, the dashboard automatically reads the new counts.
- Grade IX has **nine placeholders** for the future SSC-I production workflow. 'Not connected' does **not** mean its existing Word/PDF notes are missing or that its underlying MCQ bank contains zero items.
- Production stages are tracked across every unit (1) MCQ bank, (2) end-unit numericals, (3) examples/assignments, (4) SRQ, (5) ERQ, (6) simulations/interactive numerical labs, (7) topic SLO notes/derivations. Only central MCQ-release counts and catalog simulation counts are currently machine verified; other stages say 'Not audited'.
- Initial visual guidebook count (not independently certified) for the **separate** Unit7 and Unit8 guidebook scans: Unit7 = 88 straight/end-unit + 28 scenario = 116; Unit8 = 149 straight/end-unit + 52 scenario = 201, together **317 source slots**. These do NOT equal publisher-original NBF exercise counts or the existing independently authored MCQs in the public portal.
- Every guidebook slot has its own stable source ID in the CSV. All 317 initial `portal_match_status` values are `not-audited`; all portal IDs are empty. A conceptual near-match, unmatched source question, prior source-bank item, or scenario group cannot be mislabeled an exact match. **No guidebook MCQ is declared imported by this PR.**
- Unit8 guidebook printed pp. 267 and 274 have five apparent missing label positions. Please independently inspect high-resolution scans before certifying the final source total; do not create phantom question rows based on answer-key numbers.

## Future crosswalk states and signoff

Each source item will progress through: visually confirmed printed locator → transcribed/teacher-owned adaptation with reproduction-rights check → manual exact-match/near-match/unique-gap classification → scientific key/explanation/diagram audit → FBISE item/SLO and cognitive audit → qualified human teacher signoff. The crosswalk format intentionally reserves `portal_question_id` for a real inspected record.

A proposed new central question must have a unique source ID, four valid options, explained answer, complete scenario linkage if relevant, academic status and copyright-safe provenance. Do not publish original NBF end exercises or held alternatives simply to increase displayed totals. Existing held original exercise counts are protected by independent release tests.

## Interface and trust constraints

- The master progress HTML is **not linked into student navigation** and contains no account management. GitHub Pages may expose the file publicly if the site serves repository root; the file therefore contains only aggregate non-sensitive content.
- It cannot issue teacher approvals, update unit catalogs, change public MCQ counts or perform Firebase writes; all progress changes require reviewed source commits and release CI.
- V343 Unit6 mixing and full-length selection QC is a separate PR. A passing V344 does not imply V343 is merged, nor does a PR merge prove live Pages deployment.
- Personalized saved attempts, private progress and teacher dashboards remain behind the separately approved authenticated security roadmap.
