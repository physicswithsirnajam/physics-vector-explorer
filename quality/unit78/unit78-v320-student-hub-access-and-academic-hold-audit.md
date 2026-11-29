# V320 — Unit 7 and Unit 8 student access reconciliation

**Scope:** Make existing source-based lessons and unscored activities easy to find. This update is a navigation and student-learning-desk release; it does **not** publish or certify new assessment items, alter original source questions/answers, or grant enrolled/private access.

## Verified from the current public repository

| Inventory | Unit 7 | Unit 8 |
| --- | ---: | ---: |
| Public existing topic lessons | 3 (7.1–7.3) | 10 (8.1–8.10) |
| Mapped simulations | 2 | 4 |
| Provisional public Test Builder MCQs | 54 (including 4 enrichment) | **0** |
| Independently certified official question-level FBISE SLOs | 0 | 0 |
| School-scored assessment and Firebase grade saving | Not released | Not released |

### Public learning desk links (V320)

- `portal/unit-07-learning-desk-v320.html` — one accessible reading pathway to three original portal lessons, two simulations, 54 owner-authorized ungraded browser MCQs, the existing Unit 7 FBISE-parent-outcome guide, and honest original NBF exercise review status. Two teacher-created interactive lesson calculators remain labelled as **teaching work**, not exact printed textbook exercise keys. The existing fixed-load measurement correction and Figure 7.14 caution are shown.
- `portal/unit-08-learning-desk-v320.html` — one reading pathway to all ten already-published source-based teaching adaptations, four simulations, and precise links to the **existing six Example/Assignment pairs** (8.1–8.6). Examples/Assignments link to the original independently authored study lesson; their worked methods are not advertised as authorized publisher marking keys.
- `portal/unit78-learning-desk-v320.css` — original navy-and-gold, mobile, accessible and A4-print-friendly presentation, using the exact existing official PNG logo and shared navigation/print watermark.

### Student entry points made consistent

- `portal/learning-catalog.json`: direct landing desk links added to Units 7 and 8. Historical `learningPreviewHref`, original topic links, status of unpublished banks, resourceIds and counts are preserved.
- `portal/learning-hub.js`: the Unit 7 card and resource search now acknowledge 54 provisional ungraded MCQs, while Unit 8 correctly says its bank is unreleased. In-depth learning desks appear as the main CTA for Units 7 and 8.
- `shared/navigation.js`: unit-aware drawer opens new learning desks and **also keeps the original first lessons 7.1 and 8.1**; no link is displaced or hidden.
- `student-guide.html`, `portal/exam-quick-access.html` and original textbook exercise directory: obvious direct links to the desks; prior deep-link anchors and all ten Unit 8 quick-study links remain. Stale 42-item/198-held Unit 7 phrases are corrected to 54/186 for the current release.

### Source and approval boundaries

- All 240 original Unit 7 topic MCQs are still accounted for: 54 available as provisional ungraded practice; **186 remain unpublished**. The **34 separate original NBF Unit 7 end-exercise items** (10 MCQs, 11 short, 8 comprehensive, 5 numerical) remain teacher-held. NBF printed numerical issues and original Figure 7.14 presentation require separate decisions before official assessment use.
- Unit 8's printed original end exercises start on p.150. The extensive review records and teacher candidate packets are **not** proof of certified original end-exercise answer publication. No Unit 8 MCQs, original end-exercise answer edition, school-scored paper or Firebase grade write is enabled by V320.
- Unit 7/8 learning guides use source-anchored teacher paraphrases and independently worked examples, not publisher scans.
- Static HTML pages are public study resources; catalogue fields are not access-control decisions. No new Firebase permissions, student tracking, credentials or school-grade storage is introduced.

## QA and future work

`scripts/test_grade11_v320_unit78_student_desks_static.cjs` ensures every existing topic is reachable, all targeted self-check IDs exist, all six Unit 8 Example/Assignment pairs resolve to exact existing lesson anchors, simulations and bank counts match the manifest, and no scored Unit 8 route is added.

`scripts/test_grade11_v320_unit78_student_desks_browser.cjs` opens both new pages on desktop and mobile Chromium, verifies official logo and universal science/PDF watermark, navigation, no overflow/404/JS errors, and follows real source self-check / Carnot example links.

The dedicated CI workflow also preserves existing V236 Unit 7/8 learning-discovery checks, V302 no-scored-release checks and V312 original first-42 answer/source regression. The always-on V319 `repository-invariants` check must be green before the protected `main` branch can merge.

**Recommended next narrow release: V321** — extend the read-only textbook exercises and assignments directory to Unit 8, clearly separating the already-published in-chapter Example/Assignment 8.1–8.6 adaptations from the unapproved original printed end-of-unit exercises. Later, proceed in source-verified academic batches through the 186 remaining Unit 7 topic MCQs and Unit 8 original end exercises. Do not publish speculative SLO scores or all pending questions in a single unreviewed PR.
