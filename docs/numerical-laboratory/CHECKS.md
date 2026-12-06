# Foundation milestone · verification record

**Scope.** Repository base `0f113e57d1370a3c206f2a8ec2c5f4551cb93901` (V444). Eleven existing scripts completed with exit code 0 in a disposable checkout of that revision. Browser tests used local pages, Playwright 1.62.1 and system Chromium 156.0.8078.79 under Node v24.22.3. A temporary Playwright browser path selected Chromium with external requests directed to an unused loopback proxy. Test artifacts stayed outside the project. These are local baseline results. They establish neither remote CI status nor acceptance of a new laboratory.

## Existing checks executed

Run each as `node scripts/<filename>` from the repository root with the test's normal browser prerequisites. The counts in historical tests describe each test's own fixture or scope.

| Script | Observed result |
| --- | --- |
| `test_v391_governance_reference_integrity.cjs` | Passed governance references, local links, historical counts and academic/CI holds. |
| `test_v396_academic_phase_tracker.cjs` | Passed 14-unit phase register, inventory reconciliation, candidate and hold checks. |
| `test_grade11_pinned_review_catalog_v99i.cjs` | Reproduced the 2,250-record pinned catalogue and passed mutation, duplicate and answer-disclosure checks. |
| `test_grade11_math_notation_v131.cjs` | Preserved 2,250 historical source references and identified 304 notation candidates and 1,622 advisory signals. A signal is a review lead. |
| `test_grade11_v444_unit7_recovered_import.cjs` | Passed current additive bank loader, source identity, numerical and rejection checks. |
| `test_unit03_motion_foundations.cjs` | Passed existing kinematic examples, reversal, projectile relations and catalogue checks. |
| `test_grade11_v210_unit1_assignments.cjs` | Passed three teacher-pack assignments, arithmetic and dimensions, sidebar and desktop/mobile checks at 1280, 390 and 320 CSS pixels. |
| `test_grade11_unit1_simulation_empty_state_v120.cjs` | Passed Unit 1 empty-state and return navigation at three widths. Counted 31 standalone and nine enhanced labs. |
| `test_grade11_v133_unit1_mathml_browser.cjs` | Generated 12 question-only screenshots for four IDs at three widths and passed DOM/geometry assertions. |
| `test_vector_notation_v105.cjs` | Passed vector decoration across five existing learning pages and generated the background-off vector formula sheet PDF. |
| `test_grade11_v112_universal_science_print.cjs` | Passed eight groups covering the 146-route inventory, selected browser printing and repeated watermarks on generated PDF pages. |

**Visual spot checks.** Inspected the V133 320-pixel negative-powers sample and page one of the V105 vector formula PDF with background graphics disabled. The negative power was legible in the question. The phone sample's Previous, Next and Submit labels wrapped within words. The PDF page retained the diagonal watermark, vectors and readable formula cards. Use the narrow-screen observation in future control design. The sample inspections cover existing pages only.

## Academic input and documentation checks

- Compared both supplied copies by SHA-256. The saved policy matches the authoritative 18,120 bytes (`60735dd25ab5e23a4ca705c6e00c6c40ab8690b5436fa9567b9a110ae3549844`). Verified the numbered sections 1–28 and ten release checkboxes.
- Ran a read-only Python audit of the private JSON. It rejected duplicate JSON members, counted sections and unique IDs, and checked page-field agreement, solution/formula structure, SLO-to-framework labels, manual grading and holds. It also compared IDs with tracked sources. The [data audit](UNIT_1_AUDIT.md) reports the counts and limits.
- Compared the pilot inputs with indexed NBF textbook text, framework metadata and the existing teacher-pack preview. Independently checked the two models with Python arithmetic, including the circumference and area interval endpoints under the stated bound interpretation. The detailed values and conventions are in the reviewer handoff outside Git.
- Checked local Markdown targets in the new documents and the isolated branch's changed-file inventory. All additions are documentation. The supplied policy includes intentional Markdown hard breaks, preserved byte for byte.

**Pending evidence.** The full workflow suite, production site, account permissions and student records were outside this local run. The proposed renderer, pilot controls, feedback, classroom projection, assistive technology, low-end performance, protected delivery and printed pilot worksheets require a future authorized build. All ten pilot release gates remain open. [Acceptance plan](ACCEPTANCE.md)

## Draft PR verification · 6 December 2026

Codex verified the reviewed foundation commit `d5a0c8df` contained nine added documents and 363 added lines, then rebased the unpublished branch cleanly on `b7e48339` (V445). All eleven scripts listed above were rerun against the rebased application tree and exited 0. The 91 local Markdown references resolved, including the linked HTML anchors. The policy matched the supplied bytes and the root agent instructions matched the reviewed foundation. The complete branch diff contains only the nine named Markdown documents. Private source manifests, keys, scans and the reviewer worksheet are excluded from the change set.

The ten-manifest inventory, comparison with the owner's textbook page images, FBISE classification cross-check and agreement with the private calculation worksheet are findings reported by the owner and ChatGPT. Codex's local PR checks covered repository regressions, documentation and scope. All ten pilot release gates remain open.
