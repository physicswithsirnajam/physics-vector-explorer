# Portal navigation coverage and release checks

The baseline is the 411-file Unit 1 archive published at `e6dc2fb2c178170c539f5706d5647adb430bf360`. The external runner matched every file to live Pages. The navigation candidate is based on `f42c5a1d384e70243c0da47c5135fcb3cb40db14`. All 15 post-merge Actions runs retrieved for that baseline passed. [Baseline external verification](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47685325267)

| Published HTML shells | Before | Staged | Coverage |
| --- | ---: | ---: | --- |
| Shared portal navigation script | 91 | 102 | Unit 1 Laboratory, seven Unit 6 topic previews, Unit 6 Figure Verification, Unit 6 balanced practice, Unit 10 ferrofluid formative study added. Portal sign-in and protected components retain their existing visibility and access controls. |
| Shared compact simulation header | 30 | 30 | 25 standalone brand headers and five Unit 6 return headers retained. Conventional simulation launches still open separately to keep the library selection available. |
| Purpose-specific HTML | 4 | 4 | Project-root redirect, Privacy & Account Information with a portal return, V338 release verification with relevant resource links, and the intentionally script-free V90 figure gallery with its existing Learning Hub return. |
| Ordinary study or practice gap | 11 | 0 | The audit counts the 136 HTML files in each controlled inventory. A script reference counts a shell; visibility depends on its context. |

The shared Units & Resources drawer and Learning Hub read the same Lab resource entry from the staged learning catalogue. The release overlay supplies that entry only in **unit1** scope. Exam Quick Access lists the Laboratory under Unit 1 worked calculations. Signed-out portal and dashboard overview, Student Guide, Unit 1 Descriptive and Simulation Library gain direct links. The Unit 1 Learning Desk, Study Guide, Assignments, Worked Numericals, Textbook Resource Finder and SLO Study Finder retain their existing Laboratory links and stable activity IDs. The Simulation Library keeps numerical activities separate from the simulation counts.

The Laboratory header provides breadcrumbs and a same-tab desk return. Presentation hides the primary navigation and keeps Exit presentation and the desk link. Embedded Lab views link to the same activity in a full browser tab. Print hides navigation and retains the branded header and one watermark. The public catalogue contains only the Unit 1 Laboratory and its existing approved records. Shared-navigation links ask for confirmation before leaving an active practice session, including a click on the brand.

## Responsive navigation correction

The merged navigation candidate `64c4427b` served all eight destinations through a horizontal link strip. Chromium showed only two full Laboratory links at 390 px, with no initial scrollbar or partial-link cue. At 320 px, keyboard focus could land on a nearly invisible Student Guide link. Learning Hub was absent from the drawer's direct destinations.

The shared header now displays its complete eight-link row when the header container is at least 84 rem wide. Below that width it exposes the labelled **Units & Resources** button. The drawer derives all eight destinations from the same list as the wide row, including Learning Hub. A visible **Browse Grade XI units** control leads directly to the existing unit stages in the vertically scrolling drawer. Keyboard focus brings links and disclosure controls fully into view. Escape restores focus to the trigger, and the current page or portal section is marked in both views.

The 136 public HTML paths still comprise 102 shared-navigation consumers, 30 compact simulation headers, and four focused pages described above. The signed-out portal and protected shells retain their existing access boundaries. Embedded Laboratory views keep the full-activity link, presentation keeps its exit and desk link, and print keeps the branded header and watermark. Reuse the shared assets for future Laboratory units.

The browser regression covers 320, 375, 390, 768, 900, 1024, 1200, 1280, 1440 and 1920 px on the Laboratory, Exam Quick Access and Student Guide. It checks all destinations, active highlighting, focus order, visible focus, reverse Tab, Escape, drawer scrolling and document geometry. The staged candidate adds only the shared navigation JavaScript, shared navigation stylesheet and Laboratory stylesheet changes to the previous 411-file navigation candidate. The archive path set and academic payload bytes are verified against the approved Unit 1 publication.

## Live closeout — 7 December 2026

The combined release published `1cc044abb614460a60aaf64e64a506996f6c269f` with scope **unit1**. All 411 live HTTP file hashes matched the production tar, including .nojekyll. The comparison with the previous live artifact shows **22** reviewed navigation changes, **389** unchanged files, and zero additions or removals. All 13 restricted URLs and both unpublished Laboratory source paths returned 404. [Production workflow](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47743734545) · [External verification](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47746058077)

The external runner checked all eight destinations, 11 Laboratory discovery routes, same-tab links, the Learning Desk return, breadcrumbs, focused view exits and unsaved-answer confirmation. It ran the ten-width matrix from 320 to 1920 px on the Laboratory, Exam Quick Access and Student Guide, including visible focus, reverse Tab, Escape and focus restoration. Native Chrome zoom passed at 100%, 125%, 150% and 200%. Emulated touch passed at 320, 390 and 768 px. The Learning Hub renderer was exercised with emulated enrollment, while real portal routes retained their signed-out boundaries. [External browser job](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47746058077/job/146388023610)

All 15 approved Unit 1 activities and all 32 Unit 5 feedback records matched the archive. Unit 5 retained 349 questions and 26 groups, and the Units 1 and 5 combined quiz retained 624 eligible items with result saving disabled. The release leaves the approved academic payloads and authentication assets byte-identical to their previous live versions. Keep authenticated testing, manual assistive-technology checks, physical projector checks and Node.js maintenance in the backlog. [Open verification work](../../../quality/governance/DECISIONS_AND_BACKLOG.md)

## Regression instructions

- Run `node scripts/test-portal-laboratory-overlay.cjs` for the fast catalogue, discovery and scope regression. The same check runs in repository-invariants.
- Run `node scripts/test-portal-laboratory-navigation.cjs /path/to/staged/unit1/site /path/to/screenshots` with Playwright available and its Chromium installed. Set `CHROMIUM_PATH` to use system Chromium. The browser test serves the controlled Pages output under the project prefix. It checks navigation links and keyboard/print/presentation behavior, simulates the enrolled Learning Hub renderer locally, and blocks other origins.
- For release, follow [navigation-only publication and recovery](UNIT_RELEASE_PROCEDURE.md). Review normal access, simulations, quiz continuity, approved content hashes and restricted paths against the final merged artifact. Keep publication and live verification separate from PR checks. Test real classroom and assistive-technology use when available.

## Ten-unit successor acceptance

The signed Unit 9 release is the verified live baseline for Units 1–9. The Unit 10 candidate must derive the sidebar, Laboratory quick links and enrolled Learning Hub entries from its protected catalogue, and verify the dashboard, Learning Desks, Simulation Library, Exam Quick Access, Student Guide and the relevant resource finder shortcuts. Test keyboard accessibility, mobile and desktop layouts, unit destinations, and reciprocal paths through the central and per-unit Lab surfaces. Validate the nine approved Electrostatics variants through the four stable group routes; linked modes do not increment the catalogue count.

Existing standalone worked-numerical pages remain in scope where they already exist (Units 1–3). A Unit 10 Learn worked solution is an ungraded original practice tutorial; it must not be inserted as an exact textbook result or an assessed SLO finder result. Use signed-out browsing and an isolated enrollment-rendering fixture before publication, and repeat the applicable checks live after a separate protected release.
