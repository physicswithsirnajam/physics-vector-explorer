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

## Regression instructions

- Run `node scripts/test-portal-laboratory-overlay.cjs` for the fast catalogue, discovery and scope regression. The same check runs in repository-invariants.
- Run `node scripts/test-portal-laboratory-navigation.cjs /path/to/staged/unit1/site /path/to/screenshots` with Playwright available and its Chromium installed. Set `CHROMIUM_PATH` to use system Chromium. The browser test serves the controlled Pages output under the project prefix. It checks navigation links and keyboard/print/presentation behavior, simulates the enrolled Learning Hub renderer locally, and blocks other origins.
- For release, follow [navigation-only publication and recovery](UNIT_RELEASE_PROCEDURE.md). Review normal access, simulations, quiz continuity, approved content hashes and restricted paths against the final merged artifact. Keep publication and live verification separate from PR checks. Test real classroom and assistive-technology use when available.
