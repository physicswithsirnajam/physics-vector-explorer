# Master roadmap — Physics with Sir Najam learning platform

## Current access-architecture decision · 20 December 2026

Owner-approved direction: a clean signed-out authentication portal; enrolled grade/course workspaces for discovery; backend authorization for protected resource bytes. Correct the login source and protected successor first, then validate the phased migration without withdrawing the existing free Grade XI pilot or expanding public exceptions. [Decision, exposure audit and migration gates](PORTAL_ACCESS_ARCHITECTURE.md).

**Baseline date:** 3 December 2026. **This is a planning/state register, not proof of current deployment.** Status values below are taken from inspected repository records or explicitly labelled unverified ideas; update after checking the real branch and site.

| Workstream | Verified baseline / remaining need | State at baseline | Next gate |
| --- | --- | --- | --- |
| Grade XI practice foundation | Current manifest 2,388 Units1–9 questions; unit-aware Test Builder and arbitrary mixed-unit planning supported | **Repository implemented; browser release based on V387 evidence** | Live deployment/regression spot check |
| Unit9 early-access Waves | 24 independent, original, ungraded questions; 2 intact four-item scenarios | **Student-practice source released** | Expand eligible original content |
| Unit9 additional 16 originals | V389 content records and V390 preliminary option/science review | **Teacher-held; not student-loaded** | Real qualified teacher per-item review, Q32/Q39 compulsory corrections |
| Publisher/source exercise holdings | 202 guidebook source slots + 11 NBF original textbook exercise MCQs source-indexed | **Held**, not additional public approved MCQs | Source rights/key/scientific and academic approval |
| Content issue reporting | Student-reported missing context and Unit2 Q119 runtime display correction with V388 regression | **Q119 regression code exists; broader report operations not certified here** | Verify end-to-end issue intake, triage and closure before claiming completeness |
| Simulations and learning media | Numerous unit links, simulations and resource/navigation surfaces in repo | **Substantial repository content; individual resource QC unverified in this snapshot** | Review scientific correctness, mobile/projector accessibility, broken links |
| Academic review governance | FBISE Unit9 21 outcomes crosswalked (17 Summative, 4 Formative); V390 held review | **Framework crosswalk verified, individual teacher approvals pending** | Record actual human review and appropriate scope |
| Student, teacher and administrator tools | Existing portal and security proposals; authentication/privacy functionality must be inspected live | **Implementation/authorization status not comprehensively reverified for this roadmap** | Security/privacy inventory and least-privilege gap review |
| Personalized progress, class enrollment, authorized school exams | Future vision recorded in project requirements | **Future work, not assumed released** | Academic approval, consent, security architecture and explicit authorization |
| Additional grades, subjects, curriculum units | Long-range platform direction | **Backlog** | Scope and source intake per grade/unit |

## 7 December 2026 release checkpoint

| Workstream | Verified position | Next eligible work |
| --- | --- | --- |
| Grade XI Unit 1 Numerical Laboratory | **Complete for the approved V1.6 scope.** All 15 ungraded Learn and Explore activities remain live after the navigation release. All 411 live hashes matched the release archive. [External verification](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47746058077) | Maintain verified scope and the accessibility backlog. [Release procedure](../../docs/numerical-laboratory/pages-deployment/UNIT_RELEASE_PROCEDURE.md) |
| Universal portal navigation and Laboratory discoverability | **Published and externally verified.** Eight global destinations, 11 Laboratory discovery routes, and responsive focus and drawer behavior. [Coverage audit](../../docs/numerical-laboratory/pages-deployment/NAVIGATION_COVERAGE.md) | Monitor drift and retain the previous 411-file Unit 1 recovery point. |
| Grade XI Units 1–10 Numerical Laboratory | **Authorized parallel workstream.** Unit 2 Vectors is live and externally verified. The cumulative release retains 15 Unit 1 and adds 11 Unit 2 ungraded Learn and Explore activities. [Live verification](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/48600086684) | Continue Unit 3 source reconciliation and held private model review. Units 4–10 retain their academic and rights gates. Grade XI MCQ Phase A stays primary, with Unit 7 next. [Cloud-first publication](../../docs/numerical-laboratory/pages-deployment/CLOUD_FIRST_RELEASE.md) |
| Grade XI syllabus-wide MCQ Phase A | **Open.** The Unit 1 Laboratory milestone does not change MCQ completion, source dispositions or phase gates. | Continue **Unit 7** with exact private source recovery, V447 scenario overlap reconciliation, then loader/browser checks for eligible complete groups. [Phase register](PHASE_PROGRESS_REGISTER.json) |

## Phased delivery order
**Phase A — protect existing:** Runtime tests, academic source integrity, report intake/QC and provenance.  
**Phase B — strengthen Grade XI content:** Unit-by-unit original practice expansion, review of real issues, topic/SLO boundaries, explanations, printable paper formats and honest availability.  
**Phase C — deepen learning:** Interactive simulations, teacher/student feedback, accessibility and unit resources.  
**Phase D — secure school features:** Define roles, approval, secure enrollment, assessment controls, records and verified privacy before handling sensitive student data.  
**Phase E — scale:** Additional physics grades, subjects and services, each with independent frameworks and source registers.

## Ongoing operating rules
- Prefer substantial **coherent and reviewable** PRs; no large unsafe merges or unnecessary tiny PRs.
- Always verify current `main`, relevant files, previous merged PR and CI before new implementation.
- Distinguish **source indexed** from **publicly playable**, **provisional ungraded** from **school-scored**, and **AI preflight** from **qualified teacher signoff**.
- Include source IDs, scenario-set integrity, A–D option validation and evidence links for question-bank changes.
- Record implementation state separately from proposed features. Do not silently change grading/cloud saving/authentication behavior.
- Keep a rolling handoff and register meaningful new brainstorming in the decision/backlog document below.

This roadmap complements, and never replaces, the extensive [versioned academic master-progress dashboard](../master-progress/README.md).

## Unit 9 continuation (V393 proposed)
V392 / #491 merged; V393 consolidates 16 held selected versions and exact-version blank reviewer packet. Q32/Q39 corrections prepared; human independent review and release authorization remain pending. Proceed with source QC of 202 guidebook slots, 11 NBF exercise MCQs and 11 comprehensive-response solution coverage audit independently of the held batch. D-17 photography balance and validated non-predictable option ordering remain downstream improvements. [Workflow](UNIT9_SELECTED_REVIEW_V393.md).

## V394 proposed academic source milestone
V393 merged; 16 exact selected original drafts remain teacher-held. V394 maps 11 textbook MCQ scientific reviews and 11 comprehensive coverage outlines; no publisher keys or full solutions released. Next detailed 10 SRQ/7 numerical audit and original comprehensive solutions; guidebook 202 positions still held for individual QC. [Audit](UNIT9_TEXTBOOK_EXERCISE_AUDIT_V394.md).

## V395 proposed academic milestone
V394 merged; V395 covers remaining 10 SRQs and 7 numericals, yielding all 39 textbook exercise identities audited or coverage-mapped. Original comprehensive solution development and detailed guidebook QC remain next; V393 independent teacher batch remains separate. [Audit](UNIT9_SRQ_NUMERICAL_AUDIT_V395.md).

## V396 syllabus-wide academic phase policy (proposed)
The [academic phase workflow](ACADEMIC_PHASE_WORKFLOW.md) and [phase register](PHASE_PROGRESS_REGISTER.json) define the current academic development sequence A–F, separate from the historical product workstreams above. Phase A comprehensive MCQ banks across all 14 Grade XI units is the primary priority. Do not prioritize numerical/comprehensive solution development until the grade-wide MCQ gate is met, except recorded justified exceptions. Existing later-phase audits remain preserved. Resume Unit9, then 10–14, then close verified gaps in 1–8. Essential fixes and academic review may continue. No change to approval or security gates.

## V396 merged; V397 proposed (3 December 2026)
V396 / [#495](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/495) verified merged at `d1431c8524a621f5c3f38601540b0d2898dd534b`. Phase A continues Unit 9 intensity: [V397 source audit and first 24 held originals](UNIT9_INTENSITY_PHASE_A_V397.md), 13 direct guidebook positions audited, 30 topic candidates / 27 AI-recommended distinct credits / 53 remaining. No approval or publication; 24/2,388 live counts unchanged. Verify PR/CI before claiming merge. Continue 9.1 original expansion, not later phases.

## V397 merged; V398 proposed (3 December 2026)
V397 / [#496](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/496) verified merged at `26706f684e721b8c9a260e324fc650d75f3f25df`. [V398 second intensity batch](UNIT9_INTENSITY_PHASE_A_V398.md) adds 20 held original MCQs, 18 recommended distinct credits, 50 topic candidates / 45 credits / 35 remaining. Source audits unchanged; preserve all holds, 24/2,388 public provisional counts. Verify actual PR/CI before calling V398 merged. Continue 9.1 within Phase A.

## V398 merged; V399 proposed (3 December 2026)
V398 / [#497](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/497) verified merged at `38aae4c247bbf00211b44d04a4d4c690a8ea4cfb`. [V399 third intensity batch and foundational audit](UNIT9_INTENSITY_PHASE_A_V399.md) adds 16 held originals, 14 distinct AI-recommended credits, 66 topic candidates / 59 credits / 21 remaining. Eight introductory guidebook positions reviewed separately; 21/202 guidebook individual source reviews. Keep 80 target pending cumulative depth review, no approval/release, 24/2,388 live counts unchanged. Verify V399 PR/CI/merge before treating as main. Continue 9.1 within Phase A.

## V399 merged; V400 proposed release workflow (3 December 2026)
V399 / [#498](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/498) verified merged at `c66a731e74b6a9b0020b01e1a5a809f9b62dfd30`, Pages run 47059060235 succeeded. [V400 academic content release workflow](ACADEMIC_CONTENT_RELEASE_WORKFLOW_V400.md) reconciles 100 originals, 24 integrated, 60 conditionally ready under one explicit owner policy decision, 16 specific independent-teacher hold. No new release authorized or deployed; 24/2,388 current counts. Rehearse 84/2,448 only in loopback; maintain exact source and approval gates. Resume Topic 9.1 at 59/80 recommended credits, 21 remaining. Verify actual V400 PR/CI/merge separately.

## V400 merged; V401 authorized release proposed (3 December 2026)
V400 / [#499](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/499) verified merged at `52751157bae0c469ca286263c90423e5fc6b6b33`; main CI and Pages run 47087654557 succeeded. The owner expressly authorized the standing AI-QC provisional original-only release policy including the exact 60 V400 selected candidates. [Authorization](V401_PROVISIONAL_ORIGINAL_RELEASE_AUTHORIZATION.json) and [V401 release implementation](UNIT9_PROVISIONAL_RELEASE_V401.md) preserve specific V393 teacher hold, all publisher and official assessment restrictions, no school scoring or cloud saving, no auto-publication or direct merge. Proposed runtime 84 Unit9 / 2,448 Grade XI, 16 held, 0 qualified-human approvals; last verified deployment remains 24/2,388. Verify V401 actual PR/CI, merge and Pages plus student-visible behavior separately. Future eligible original batches use same-PR integration under standing permission; no routine per-item owner authorization. Resume Topic9.1 at 59/80 credits, 21 remaining, after release verification.

## V401 merged; V402 proposed (3 December 2026)
V401 / [#500](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/500) verified merged at `c8f871471d72d3cdd763fefe019c299d4e91ebd0`, all 174 PR checks and merged-main release job 47092100219 passed. 84 Unit9 / 2,448 Grade XI integrated; Pages 47092094749 queued at capture, public student visibility unverified. [V402 coverage and deployment checkpoint](UNIT9_COVERAGE_AND_DEPLOYMENT_V402.md): all 66 intensity candidates reconciled, 59/80 recommended credits, 21 remaining; no new runtime change, teacher hold 16 preserved. Verify Pages and public smoke; continue Phase A original development with same-PR release under standing authority. No independent approval or publisher/scoring change.

V401 deployment evidence update: [Pages run 47092094749](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47092094749) succeeded for exact V401 main. Public student smoke pending; no claim of independently verified student-visible count.

## V402 merged; V403 same-PR original release proposed (3 December 2026)
V402 / [#501](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/501) verified merged at `30869e4027d74264cb1008b88929c38283ed23ec` (15 checks passed); public browser job [144207018535](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47093127816/job/144207018535) confirmed 84/2448, 7 intact groups and zero cloud events. [V403](UNIT9_INTENSITY_PHASE_A_V403.md) proposes 12 originals under standing policy, 10 distinct credits, Topic9.1 69/80, 11 remaining; 96/2460 prospective integrated, 16 specific teacher holds unchanged. Last verified deployed 84/2448. Verify actual PR, CI and new Pages/public smoke before treating release as live. No human certification, publisher release or scoring changes.

## V403 merged; V404 academic closeout and permanent planning policy proposed (3 December 2026)
V403 / [#502](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/502) verified merged at `0c812a04183947a7c3756dd73f860ecd9397db09`, 173 PR checks passed, main release/browser and Pages 47143361733 succeeded. [V404 evidence-led Topic 9.1 closeout](UNIT9_INTENSITY_CLOSEOUT_V404.md) rechecks 78 actual originals, 69 distinct assessment-demand credits and 9 related/supporting variants; revised planning target 78, no quota-driven additions. Owner-authorized permanent policy: 80 indicative only, neither minimum nor maximum, source/SLO coverage and cumulative QC govern completion, revised targets below/above documented across all grades/subjects. No runtime changes: 96/2460 workflow-deployed, independent current public smoke pending, 16 specific V393 holds intact. Verify V404 actual PR/CI/merge then continue 9.2 within Phase A; print/graph and teacher approval remain separate. No direct merge, scoring or publisher changes.

## V404 merged; V405 Doppler first-batch same-PR release proposed (3 December 2026)
V404 / [#503](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/503) verified merged at `b32b600edbbf16f2e4c3297a4d2ad3cdf2d72481` with 16 checks passed; main public smoke [144395953181](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47146530885/job/144395953181) verified 96/2460, 8 intact groups, zero cloud events. Intensity original-bank closeout complete; print/graph/independent approvals separate. [V405](UNIT9_DOPPLER_PHASE_A_V405.md) reconciles 11 existing Doppler originals and 31 guidebook positions (52 cumulative individually audited), adds 12 originals under standing release policy, 23 topic candidates (20 assessment-demand credits and 3 related variants), 108/2472 prospective integrated, 16 specific holds unchanged. 80 indicative benchmark only, no quota. Verify actual PR, CI, merge, Pages and public browser before treating new items as live. Continue Topic 9.2 D04 application and remaining D02/D03 coverage. No human certification, publisher release or scoring changes.

## V406 merged; V407 proposed (3 December 2026)
V406 / [#505](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/505) merged at `f2b1559eb988de7818c19a5beaa7016a4268d4ef`, 6 checks passed, draft only. V405 Pages succeeded, 108/2472 workflow-deployed; last public browser verified 96/2460. [V407](UNIT9_DOPPLER_PHASE_A_V407.md) exact source reinspection, 12 selected originals proposed, 8 distinct demands and 4 related variants; Topic9.2 35/28/7 incomplete; 120/2484 prospective, 10 intact groups, 16 specific holds intact. Verify CI/merge/Pages/public smoke; continue Phase A 9.2. No independent certification, publisher or scoring changes.

## V407 merged; V408 proposed (3 December 2026)
V407 / [#506](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/506) merged at `1a5847e8a0307570bfe38acf5247f06dcdabeb60` with 176 checks passed; main release workflow 47159598521 succeeded, Pages 47159593497 queued at capture. 120/2484 integrated, last independently public verified 96/2460. [V408](UNIT9_DOPPLER_PHASE_A_V408.md) proposes 8 source-aligned original additions (6 distinct demands and 2 related variants), including a four-item graph-coordinate scenario. Topic9.2 43/34/9; proposed 128/2492, 11 groups, 16 specific holds unchanged. Actual graph rendering remains separate. Verify CI/merge/Pages/public smoke, then cumulative topic closeout review; Phase A remains active. No publisher, official certification, scoring or cloud changes.

## V408 merged; V409 Doppler closeout proposed (4 December 2026)
V408 / [#507](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/507) verified merged at `d85d45d71cba4653845262fb0df81d4370134c5d`, 177 PR checks passed; Pages 47239735748 succeeded, 128/2492 workflow-deployed, last independent public 96/2460. [V409](UNIT9_DOPPLER_CLOSEOUT_V409.md) adds four remaining original demands, original wavefront/plot graphics, 47 Doppler candidates (38 demands, 9 variants, 4 specific held); revised target 47, closeout proposed pending CI/verified merge. 132/2496 prospective, 11 complete groups, 16 specific holds unchanged. Verify CI, actual graphics/browser, merge and public smoke; then begin 9.3 Superposition in Phase A. No independent certification, publisher release, school scoring or cloud changes.

## V409 merged; V410 Superposition first batch proposed (4 December 2026)
V409 / [#508](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/508) verified merged at `988882d683f33bfa6d3a9db5d67f9e53ebb3bb49`, 178 checks successful, including three restarted jobs. Doppler original-bank closeout verified, 47 originals; V409 Pages queued at capture. [V410](UNIT9_SUPERPOSITION_PHASE_A_V410.md) verifies Topic9.3 source scope, reviews 11 guidebook positions (63 cumulative), reconciles two starters and adds 12 originals (10 demands, 2 variants); 14 topic originals, incomplete. Proposed 144/2508, 12 groups, 16 specific holds intact. Verify CI/merge/Pages/public smoke; continue 9.3 within Phase A. No publisher, official certification, scoring or cloud changes.

## V410 verified merged; V411 focused CI maintenance proposed (4 December 2026)
V410 / [#509](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/509) verified merged at `4b34d434d7cf0554f4fdc24ad59f8960bf96a51c`, 179/179 checks successful, two reruns passed. V410 main local browser smoke passed; Pages queued at capture. [V411](CI_BROWSER_INSTALL_RELIABILITY_V411.md) addresses five observed legacy Chromium installation cancellations with a shared bounded installer, real-launch probe and conditional native dependencies, preserving every regression command. No academic data/runtime change: 144/2508 integrated, 160 developed, 16 holds. Topic9.3 remains active (14 originals); resume source-based development after verified maintenance merge. Full CI pending.

## V421 proposed — Unit8 supplied-notes disposition closeout (4 December 2026)

[Unit8 notes disposition](UNIT8_NOTES_DISPOSITION_V421.md): V420 / #519 verified merged; V421 proposes 40 final selected MCQs from the remaining 203 retained records. All 755 supplied source identities classified with 405 selected notes originals, 149 private overlaps, 193 source-provenance holds and eight other holds; proposed 465 Unit8 / 2913 Grade XI. No arbitrary quota or whole academic-phase completion. Verify CI, merge and deployment; resume Unit9 Topic9.3 as the primary Phase A academic development milestone. Preserve source, teacher and scoring gates.

## V421 verified merged; V422 Topic 9.3 notes reconciliation proposed (4 December 2026)
V421 / [#520](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/520) verified merged at `fd7a476f1b19ace27677e2a6e7af126c4d9f257f`; 100 returned corrected-head PR workflows passed, including V338. At subsequent capture, 14 of 100 returned main workflows passed, 8 running and 78 queued; Pages/public smoke unverified. Main manifest 465 Unit8 / 144 Unit9 / 2913 Grade XI. All 755 Unit8 supplied identities classified; source-rights, academic certification and specific holds remain. [V422](UNIT9_SUPERPOSITION_NOTES_RECONCILIATION_V422.md) inspects the separate 45-item Topic9.3 notes manifest, 36 original-labelled and 9 guidebook-adapted; preliminary per-ID dispositions, no new runtime content, no distinct-demand credit, no approval. Reopen exact source scans before selection. Phase A Unit9 remains primary.

## V422 verified merged; V423 source-reconciled Superposition release proposed (4 December 2026)
V422 / [#521](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/521) verified merged at `28dc5ff77c45fdc97cf87784e82f7a86dc03d5d1`; 19 returned PR and 20 returned main workflows passed; V421 100 returned main workflows passed. Exact guidebook re-upload SHA-256 matched; pp324–325 reinspected, alternate NBF pp161–162. [V423](UNIT9_SUPERPOSITION_SOURCE_RECONCILIATION_V423.md) proposes four reconciled notes originals and four original spatial-graph scenario items, five distinct demands and three related variations. Topic9.3 22 originals / 17 demands / 5 variants; 152 Unit9 / 2921 Grade XI prospective, 13 intact scenarios. S1/S2 and nine guidebook adaptations held, S3 retained; specific teacher and publisher holds, scoring and cloud safeguards preserved. Verify actual PR CI, merge, Pages and public smoke. Cumulative Topic9.3 closeout remains pending.

## V423 verified merged; V424 Topic 9.3 original-bank closeout proposed (5 December 2026)
V423 / [#522](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/522) independently verified merged at `806eefecb65cb300e32bdd6917563212c1e7e4a8`; 100 returned PR workflows passed, main workflows initially queued, public deployment separate. [V424](UNIT9_SUPERPOSITION_CLOSEOUT_V424.md) reinspects alternate NBF printed pp161–162, exact guidebook pp324–325 and official framework D07/D14, reconciles all 22 prior Topic9.3 originals and proposes four additional vector/overlap/coherence questions. Proposed original-bank closeout at 26 originals (20 distinct assessment demands and six related variations, 18 standalone and eight grouped in two complete scenarios), not a mandatory 80. Unit9 156 / Grade XI 2925 prospective, 13 complete unit scenarios, 16 specific teacher holds preserved. Verify full PR CI, owner merge and deployment separately; then resume Phase A Topic9.4 Interference. Publisher rights, independent teacher and official certification, printed deliverables and school scoring/cloud remain separate.

## V424 verified merged; V425 Topic 9.4 Interference first batch proposed (5 December 2026)
V424 / [#523](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/523) verified merged at `240617883bd2f89e6b47516905e0a57edbd8c159`; 100 returned PR workflows passed including Merge Safety Gate and original-bank closeout; V423 100 returned main workflows passed; V424 main initially queued/running. Topic9.3 original-bank development closeout verified (26 originals). [V425](UNIT9_INTERFERENCE_PHASE_A_V425.md) opens 9.4 using actual alternate NBF pp162–164, exact guidebook pp326–329 and FBISE D08/D09 Summative Understanding. 20 guidebook positions individually audited (83 cumulative), including resonance scope caution; all publisher holds preserved. Reconciles 48 supplied notes identities (40 original-labelled, eight adaptations); selects eight independent rewrites, retains complete scenarios and adaptation holds. Topic9.4 10 originals; 164 Unit9 / 2933 Grade XI prospective. Full CI, owner merge and deployment pending; Phase A continues, no school scoring/cloud/official or independent certification. Prior textbook exercise audit preserved, crosslinks not yet reinspected.

## V425 verified merged; V426 Interference scenario additions proposed (5 December 2026)
V425 / [#524](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/524) independently verified merged at `ed4dfabd9c2243921b04689a4ae43a852afb9424`; 100 returned PR workflows passed, V424 100 returned main workflows passed, V425 main initially queued. [V426](UNIT9_INTERFERENCE_SCENARIOS_V426.md) reinspects actual NBF exercise pp180–181, links direct MCQs 2 and 8, preserves stationary-wave crosslink 7 and later-phase SRQs without double-counting. Reconciles twelve further notes originals (four standalone, complete S1 and S3 groups), seven distinct demands and five variants. Topic9.4 proposed 22 originals (14 standalone, eight scenario), Unit9 176 / Grade XI 2945, 15 complete Unit9 groups. All 48 notes dispositions preserved; remaining S2, 11 standalone candidates, five related overlaps, eight guidebook adaptations retained. 16 specific teacher holds, publisher rights, independent academic approval, school scoring and cloud safeguards unchanged. Full CI, owner merge and actual public deployment separate. Continue Phase A Topic9.4.

## V426 verified merged; V427 Interference sound-path additions proposed (5 December 2026)
V426 / [#525](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/525) verified merged at `0a50f6d98191321c71cba3e0d6ee042ab27f6828`; 100 returned PR workflows passed, V425 100 returned main workflows passed, V426 main initially queued. [V427](UNIT9_INTERFERENCE_SOUND_PATHS_V427.md) reopens NBF pp163–164, guidebook pp328–329 and complete 48-item notes manifest. Six further notes originals (Q17, Q28 and complete S2 Q33–36), plus two independently developed intensity/phase-condition items; five distinct demands and three related variations. All 48 notes identities dispositioned: 20 previously merged, six proposed, 14 related retained, eight adaptations held. Topic9.4 30 originals / 22 demands / eight variants, 18 standalone and 12 grouped; Unit9 184 / Grade XI 2953 prospective, 16 complete Unit9 groups. Cumulative source-based closeout review remains; full CI, owner merge and actual deployment separate. All 16 specific teacher holds, source rights, school scoring and cloud safeguards unchanged.

## V427 verified merged; V428 Topic 9.4 original-bank closeout proposed (5 December 2026)
V427 / [#526](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/526) verified merged at `519818e195c2b0fb51678d25b38a863b6ed0e279`; 100 returned corrected-head PR workflows passed (including V401, V404, V409, V427 and Merge Safety Gate); V426 100 returned main workflows passed; V427 post-merge initially queued/running. Scenario-capacity test repair retained, no production session-cap change. [V428](UNIT9_INTERFERENCE_CLOSEOUT_V428.md) reopens NBF pp162–164, exact guidebook pp328–329 and framework printed p9, preserving earlier pp326–327 and exercise audits. Reviews all 30 prior originals and proposes four more (three distinct demands, one useful variant). Proposed 9.4 original-bank closeout at 34 originals (25 demands, nine variants, 22 standalone, 12 grouped in three intact scenarios; 25 D08/9 D09 provisional topic links). All 48 notes dispositions preserved: 26 verified merged, 14 related retained, eight adaptations held. Unit9 188 / Grade XI 2957 prospective; 16 intact Unit9 groups and 16 specific teacher holds unchanged. Full CI, owner merge and actual public deployment separate; then Phase A Topic9.5 Beats. No publisher release, independent/official certification, scoring, cloud changes or printed deliverable completion claimed.

## V428 verified merged; V429 Topic 9.5 Beats first batch proposed (5 December 2026)
V428 / [#527](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/527) verified merged at `5b724652a2b915eb35685f7d27a169022e62be6a`; 100 returned PR workflows passed, including Merge Safety Gate, V401 and V402; V427 100 returned main workflows passed. V428 main initially one passed, 98 queued, one running. Topic9.4 original-bank closeout verified (34 originals). [V429](UNIT9_BEATS_PHASE_A_V429.md) reopens actual NBF pp165–166,180–181, exact guidebook pp329–333 and FBISE framework p10 (D15 Summative Knowledge/Understanding; D16 Summative Understanding/Application). Example9.3 arithmetic error in both sources (printed 380 Hz; correct 360 Hz) recorded for later numerical QC. 17 guidebook positions accounted for, nine individually reviewed (92 cumulative), eight scenario positions partly obscured and not fully counted. Reconciles 44 notes identities (32 original-labelled, 12 adaptations held); proposes eight independent rewrites, seven distinct demands and one variant, no activation of eight specific Beats holds. Topic9.5 16 candidates including eight held and eight prospective integrated; Unit9 196 / Grade XI 2965 prospective, all 16 specific holds unchanged. Full CI, owner merge, actual deployment, printed deliverables and independent/official approval separate; Phase A continues.

## V429 verified merged; V430 source-JSON-first workflow and Beats direct import proposed (5 December 2026)
V429 / [#528](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/528) verified merged at `b145bc1ecf79c9473a48e4a17beca20412114b62`; all 100 returned PR workflows passed; V429 main initially queued. Owner requested faster topic-by-topic import using existing solved portal JSON rather than recreating validated questions. [V430](UNIT9_BEATS_DIRECT_IMPORT_V430.md) proposes 13 direct notes originals, preserving all stems/options/keys and 12 explanations, clarifying Q27 and S1 audible matched resultant only. Two intact original scenarios, five standalone; no newly authored MCQs. All 44 notes IDs dispositioned, 21 proposed integrated and eight specific teacher-held candidates, 12 adaptations and source-proximity/overlap records retained. Unit9 209 / Grade XI 2978 prospective, 18 complete Unit9 groups. All 16 specific holds, rights and scoring/cloud safeguards unchanged. Existing Unit9 topic JSON manifests 9.5–9.10 located, plus Units8–10 provenance inventory. Direct import first, focused QC and only necessary amendments, one coherent topic PR when practical. Initial Units1–10 content milestone then UI/UX improvements at owner's request; Grade XI has 14 tracked units, so this does not close syllabus-wide Phase A or authorize later academic phases. Full CI, owner merge, deployment, source clearance, independent approval and printed deliverables separate.

## V430 verified merged; V431 Stationary Waves direct import proposed (5 December 2026)
V430 / [#529](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/529) verified merged at `8cbe61780d19d93a4cfff27ac1c39b0205e70369`; 100 returned PR workflows passed, V429 100 returned main workflows passed, V430 main initially queued. [V431](UNIT9_STATIONARY_WAVES_DIRECT_IMPORT_V431.md) continues source-JSON-first workflow: 48 supplied Topic9.6 records reconciled, 28 direct originals (16 standalone, 12 in three intact scenarios), one existing overlap, seven source-proximity holds and 12 adaptations held. Exact 28 stems/options/keys, 27 explanations and all three stimuli retained; Q22 explanation distinguishes travelling components from stationary modes. Actual NBF pp166–170 and exercise p181, guidebook pp333–339 and official D11/D12 Summative Understanding compared; guidebook transcription crosslink p345 separately, no fresh full publisher audit count. Numerical Application practice not certified Understanding-level match. Topic9.6 proposed 29 integrated, Unit9 237 / Grade XI 3006, 21 intact Unit9 scenarios. Beats compact review records 21 verified integrated, eight specific held, all 44 notes dispositioned, graph/application and source-option visibility follow-up before Unit9 closeout; no false topic completion. Preserve all 16 specific holds, publisher rights, scoring/cloud and certification safeguards. Full CI, owner merge, deployment and printed deliverables separate. Next direct import Topic9.7 from existing JSON; targeted 9.5/9.6 gaps remain tracked within active Phase A.

## V431 verified merged; V432 Air Column direct import proposed (5 December 2026)
V431 / [#530](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/530) verified merged at `ad147da94e5a336deda0fecbde78d659d2d58eb8`; 100 returned PR workflows passed, V430 100 returned main workflows passed, V431 main initially 99 queued and one running. [V432](UNIT9_AIR_COLUMN_DIRECT_IMPORT_V432.md) reconciles all 44 existing Topic9.7 records: 18 direct originals (14 standalone plus one intact four-question scenario), two existing overlaps, 13 source-proximity holds including complete S2/S3, three scope-clarification holds, eight publisher adaptations held. 17 stems exact, all 18 options/keys/explanations and selected scenario context exact; Q22 adds unchanged end conditions. Actual NBF pp170–175, guidebook pp339–346 spreads and transcription U09-GB-136–157, official D12 Summative Understanding/D10 Formative Application inspected. Closed-open textbook second/third allowed modes have harmonic orders 3/5, not 2/3; correction documented for later phases. Direct pressure-pattern questions held for scope, resonance experiment retained for later activity phase. No new complete publisher-option audit count. Topic9.7 20 proposed integrated, Unit9 255 / Grade XI 3024, 22 intact Unit9 scenarios. All 16 specific holds, publisher rights, scoring/cloud and certification safeguards preserved. Full CI, owner merge, deployment and printed deliverables separate. Next direct import Topic9.8; targeted 9.5–9.7 follow-up remains within Phase A.

## V432 verified merged; V433 Polarization direct import proposed (5 December 2026)
V432 / [#531](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/531) verified merged at `2370985922d0756c29a3b02a4e765fabeb76683e`; 100 returned PR workflows passed, V431 100 returned main workflows passed, V432 main initially 88 queued, 10 running, two passed. [V433](UNIT9_POLARIZATION_DIRECT_IMPORT_V433.md) reconciles all 44 existing Topic9.8 records: 25 direct originals (17 standalone, eight in two intact scenarios), three existing overlaps, one source-proximity hold, one related retained, two related-specific-held retained, four in intact overlapping S3, eight publisher adaptations held. All 25 stems/options/keys/explanations and two scenario contexts exact; no new authoring. Actual NBF pp175–178 and guidebook pp347–351 visually inspected, p352 transcription-only, U09-GB-158–180 compared; framework pp9–10 D05/D06/D17 Summative Understanding. Malus I0 is already polarized incident intensity; D06 unpolarized-input calculation not required. Four D17 subsection9.8.3 specific holds retained; all 16 Unit9 specific holds unchanged. Topic9.8 27 prospective integrated plus four specific held, Unit9 280 / Grade XI 3049, 24 intact scenarios. Full CI, owner merge, public deployment, source rights and independent approval separate. Next 9.9 direct import; targeted 9.5–9.8 follow-up remains within Phase A.

## V433 verified merged; V434 Diffraction direct import proposed (5 December 2026)
V433 / [#532](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/532) verified merged at `e785125ca9664d21b2e3bc4080cb9d24fb710122`; 100 returned PR workflows passed, V432 100 returned main workflows passed, V433 main initially 98 queued and two running. [V434](UNIT9_DIFFRACTION_DIRECT_IMPORT_V434.md) reconciles 36 existing Topic9.9 records: 15 direct originals (11 standalone and four in one intact scenario), four related retained, nine source-proximity holds including complete S1, eight adaptations held. 13 stems exact, all 15 options/keys/explanations and selected scenario context exact; Q10 specifies a wave quantity and Q25 clarifies hearing versus seeing. No new authoring. NBF p178 Figs9.12/9.13 (p179 begins next topic), guidebook pp352–355 and transcription U09-GB-181–198, official D13 Summative Understanding reviewed. Qualitative diffraction scope, no quantitative minima formula expansion; sound and comparison examples supporting context. Remaining optical-fringe/graphical coverage and source review documented. Topic9.9 16 proposed integrated; Unit9 295 / Grade XI 3064, 25 complete Unit9 scenarios. All 16 specific holds, publisher rights and scoring/cloud safeguards preserved. Full CI, owner merge, deployment and independent academic approval separate. Next 9.10 direct import, then tracked follow-up before Unit9 closeout.

## V435 preflight merged; V436 Gravitational Waves release proposed (5 December 2026)
V435 / [#534](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/534) verified merged at `452378d2e036a43803ae72a9f7b29371f5caa337`; preflight only, no runtime import. V436 reopens the exact re-uploaded Unit9 guidebook (matching SHA-256) pp356–358; four additional source positions reviewed (96 cumulative), one summative D18 definition and three formative items. [V436 QC record](../master-progress/v436-u9-gravitational-waves-release.json) reconciles 21 supplied identities, proposes 16 originals (eight straight and eight in two intact scenarios), retains four overlapping/enrichment items and one publisher adaptation; seven original records have targeted clarifications. No new authoring. Proposed 17 Topic9.10 / 311 Unit9 / 3080 Grade XI, 27 intact Unit9 scenarios, 16 specific teacher holds unchanged. Unit9 targeted 9.5–9.9 coverage/source review and academic closeout still pending; no whole-unit completion claim. Owner requests Unit10 first eligible batch activation in parallel within Phase A. All five Unit10 notes JSONs (216 questions), separate 120-position guidebook manifest and actual 17-page guidebook scan now recovered. Next: focused Topic10.1 original-only QC, first-bank integration, single/mixed builder regression and reviewed release. Unit10 is not yet live. No publisher release, official/independent approval, school scoring or cloud changes. Verify V436 CI, reviewed merge and deployment separately.

## V436 verified merged; V437 Unit 10 Coulomb's Law early access proposed (5 December 2026)
V436 / [#535](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/535) verified merged at `2d06dac53d1d8be41eabb1737604976ed65271a0`; all 100 retrieved PR workflows passed. Unit9 311 originals / 27 scenarios, 16 specific holds preserved; prior Grade XI subtotal 3080. Unit10 source-grounded first release: [V437 QC record](../master-progress/v437-u10-coulomb-first-activation.json) reconciles 44 Topic10.1 notes entries: 23 selected originals (15 straight, eight in two intact scenarios), 13 retained originals including full S1, eight publisher adaptations held. NBF pp185–188 and guidebook pp373–379; E07 free-space Application and E05 external spherical conductor Knowledge. No publisher items or keys released, no school scoring, cloud saving, item certification or independent teacher approval. Proposed Unit10 23, Grade XI 3103 across 10 practice units. Existing bank chain, shared planner, single/mixed builder, public navigation, catalogue and phase register updated; actual CI/merge/deployment separate. Unit9 targeted closeout remains pending alongside Unit10 work. Next direct-import Topic10.2, then 10.3–10.5 with formative boundaries preserved; no phase advance or quota filler.

## V437 verified merged; V438 Topic 10.2 direct import proposed (5 December 2026)
V437 / [#536](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/536) independently verified merged at `b81e2af01c6ef48eb34f19a444a0da0555763dee`; all 182 retrieved PR workflows passed. Post-merge workflow capture was incomplete; deployment not yet independently confirmed. Repository baseline 23 Unit10 / 3103 Grade XI. V438 reopens NBF pp186,188–189, guidebook pp379–383 and official E01/E02/E05/E08; [QC record](../master-progress/v438-u10-field-intensity-direct-import.json) reconciles 44 notes entries, proposes 19 originals (11 straight, two intact four-item scenarios), retains 17 original-labelled candidates and eight adaptations. Existing V437 records and all other units remain unchanged. Proposed Unit10 42 / Grade XI 3122, four intact Unit10 scenarios. Same fail-closed loader with separate hashes, no new unit architecture. No publisher keys, official certification, independent teacher approval, school scoring or cloud saving. Unit9 closeout remains tracked. Next: Topic10.3 direct import after verified checks and reviewed merge. Phase A unchanged.

## V438 verified merged; V439 Topic 10.3 direct import proposed (5 December 2026)
V438 / [#537](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/537) independently verified merged at `32268cc07589b664ada80f00273aa3a88b97b4be`; 179/179 retrieved PR workflows successful. Post-merge checks initially still running; deployment not independently confirmed. Baseline 42 Unit10 / 3122 Grade XI. V439 reopens NBF pp190–191, guidebook pp383–385 and framework E03 Summative Understanding; [QC record](../master-progress/v439-u10-field-lines-direct-import.json) reconciles 44 supplied identities, proposes 12 originals (8 straight and one complete four-item scenario), retains 24 original-labelled candidates including S1/S3 intact and holds eight publisher adaptations. Selected S2 is self-contained text; Q29 is a documented simultaneous-doubling variant to distinguish it from the source midpoint item. Five other selected stems/options clarified. Proposed 54 Unit10 / 3134 Grade XI, five Unit10 scenarios. Existing V437/V438 questions preserved; reusable append function separately verifies all three banks and rejects partial/tampered loads. Coverage follow-up for uniform-field, fringing and nonintersection demands remains explicitly pending, as do source rights and independent teacher review. No official certification, publisher key publication, school scoring or cloud saving. Unit9 outstanding closeout retained. Next: Topic10.4 after required CI, reviewed merge and deployment verification; Phase A unchanged.

## V439 verified merged; V440 Topic 10.4 and Faraday cage proposed (5 December 2026)
V439 / [#538](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/538) independently verified merged at `2036ff5744d2832d76e6dc695edc9d616bf94c30`; 180/180 retrieved PR workflows successful. Post-merge checks initially still running; deployment not independently confirmed. Baseline 54 Unit10 / 3134 Grade XI. V440 reopens NBF pp191–194, guidebook pp386–393 and framework E02/E04/E06; [QC record](../master-progress/v440-u10-potential-gradient-direct-import.json) reconciles 44 supplied identities, proposes 13 notes originals (9 straight and one complete four-item scenario), retains 23 original-labelled candidates including S1/S2 intact and holds eight publisher adaptations. E06 Faraday cage is summative despite textbook information box; zero E06 questions in supplied notes, so four independently composed gap items are separately identified and hash-locked. S3 nonrelativistic perpendicular-entry extension is supported by guidebook p389; negligible fringe field, no collision and no outside force specified. Proposed 71 Unit10 / 3151 Grade XI, six intact scenarios. All earlier banks preserved; separate provenance and exact fingerprints for five banks. Targeted coverage follow-up and independent academic review remain pending. No publisher keys, official item certification, school scoring or cloud saving. Unit9 outstanding closeout retained. Next: Topic10.5 formative source review and explicit separation from summative assessment; Phase A unchanged.

## V440 verified merged; V441 mixed Topic 10.5 notes reconciliation proposed (5 December 2026)
V440 / [#539](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/539) independently verified merged at `2e52c2ebdaae49b35008411d7cedda6cb3be29d1`; 181/181 retrieved PR workflows successful. Post-merge checks initially running; deployment not independently confirmed. [V441 QC](../master-progress/v441-u10-ferrofluid-reconciliation.json) reopens NBF pp193–194 and guidebook pp393–394; compares GB092–096 and 105–112, using previously inspected Faraday pages. The 40 supplied identities actually contain 18 ferrofluid and 14 Faraday originals plus eight adaptations. Two revised Faraday originals (Q22/Q24) join Topic10.4, Q24 key changes with rewritten options; 12 related/source-proximate Faraday originals retained, including S2 intact. V440 gap supplement was based on Topic10.4 only; mixed Topic10.5 source now reconciled, all four V440 originals preserved without double credit. Ten original ferrofluid items (six straight plus complete S1) form a separate formative study resource with no scores, not part of central Test Builder; eight retained. Preserve P-09-E-09 exactly as printed in HSSC-I framework, Formative Understanding, not final exam. One guidebook-supported enrichment item explicitly labelled. Proposed 73 Unit10 / 3153 Grade XI central questions, six central scenarios, plus 10 separate formative study items. All eight adaptations held. No publisher key release, independent approval, official item certification or cloud/school scoring. Initial reconciliation across all five notes manifests is not Phase A completion; targeted gaps, source audits, Unit9 closeout and approvals remain. Next: targeted coverage and source audit, then next unfinished unit according to tracker. Required CI, merge and deployment separate.

## V442 verified merged; V443 original field-line figure gap supplement proposed (5 December 2026)
V442 / [#541](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/541) independently verified merged at `f8d32a980c8ab54f483baf82534161a88253c99c`; 19/19 retrieved PR workflows successful. [V443 QC](../master-progress/v443-u10-field-lines-original-gap-release.json) reopens exact re-uploaded 17-page guidebook (SHA-256 matches prior) pp383–386, including Scenario6 on p386. 20 direct guidebook positions screened, 16 fully visible option sets and four partial; no publisher keys or figures copied. Five independently authored questions (one standalone, four in original diagram scenario; three distinct demands, two related variations), F03 revised to distinguish component fields from resultant rather than near-direct nonintersection recall. Alternate NBF pp190–191 hash mismatch retained honestly. Proposed 78 Unit10 / 3158 Grade XI central, 50 straight, 28 scenario items in seven groups; ten formative ferrofluid unchanged. Prior 73 questions and six bank hashes preserved. CI, owner-reviewed merge, actual browser/print and deployment pending. No school scoring/cloud saving/official item or independent teacher approval. Topic10.3 cumulative closeout and remaining Unit10 source audit, Unit9 closeout remain. Phase A unchanged.

## V443 verified merged; V444 priority Unit7 source reconciliation and additive release proposed (5 December 2026)
V443 / [#542](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/542) independently verified merged at `5dc825074ef41be026cbc85f6a9d6882b350b132`; 100 retrieved post-merge workflows successful. Owner requested Unit7 immediate priority before other Phase A tasks. [V444 audit](../master-progress/v444-u7-recovered-manifest-reconciliation.json) records four recovered manifests, exact 250 Word-table stem/option/key/explanation matches, historical row fingerprints for all 80 Topic7.1 despite changed Word-file hash, and exact Topic7.2/7.3 original file hashes. All 240 owner original IDs reconciled: 54 preserved, 30 proposed, 156 retained; 10 NBF MCQs separately held, plus 24 non-MCQ original exercises (historical 34 total). No shared stimulus groups are present in original banks. Proposed 84 Unit7 / 3188 Grade XI central, 4 prior enrichment; 16 explicit assumption/precision stem variants preserve original wording and key in provenance; Q29 fixed-load correction retained. No new publisher keys, school grades, cloud saving, official certification or independent approval. V444 technical CI/count regression and actual browser/deployment still pending; no merge before verification. Unit10 and Unit9 closeout and Units11–14 remain in Phase A.

## V445 verified merged; V446 reviewed Unit7 originals proposed (6 December 2026)
[#544](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/544) independently verified merged at `b7e48339a13cac76fb8061a50c09903782b8e3ad`: 19/19 pre-merge and 21/21 post-merge workflows successful including Pages; live public browser not independently opened. V445 was keyless audit only; no MCQ count change. [V446 QC](../master-progress/v446-u7-18-original-additive-release.json) verifies all 25 private packet source rows against exact recovered manifests and retains 7 near-equivalent or source-proximate items. 18 proposed original additions (7/3/8 by topic, 8 core/10 enrichment), all four-option rationales and source fingerprints. Guidebook comparison uses 117 previously direct-scan indexed conceptual positions; exact original scan not recovered, no fresh option/wording audit claimed. All 84 prior preserved; proposed 102 Unit7/3206 GradeXI, 14 enrichment and 138 originals retained; 10 NBF MCQs and 24 other exercises remain held. Additive overlay after full V444 chain; independent source-derived live inventory and historical tests, plus new V446 regression. No school scoring/cloud, official item certification or independent teacher approval. Required CI, reviewed merge and actual deployment check pending; Phase A Unit7 priority unchanged.

## V446 verified merged; V447 Unit7 shared-scenario draft and retained inventory proposed (6 December 2026)
[#545](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/545) independently verified merged at `28517c332b250eaaac7ae063788a47c82b032f82`; 100/100 retrieved pre-merge workflows passed. At capture 99/100 retrieved main runs queued and one running; Pages and public browser not independently verified. Manifest confirms 102 Unit7 / 3206 Grade XI central, 14 enrichment and zero Unit7 shared scenario groups. [V447 keyless ledger](../master-progress/v447-u7-shared-scenario-draft-and-hold-ledger.json) preserves all 138 retained original identities and prior dispositions, and records a private independently authored 12-MCQ draft in three complete scenarios (one per topic). Alternate NBF printed pp113–123 visually reopened; exact prior extract hash not reverified and exact guidebook scan remains missing. No new distinct-demand credit, no public keys, no runtime changes or new approval. Draft structure and arithmetic locally checked; runtime/schema/browser integration not tested. Next: recover exact guidebook and private source manifests, finish overlap QC and integrate only eligible complete groups after full tests and owner review. Phase A Unit7 remains active.


## 12 December 2026 — Unit 3 Laboratory scope live; next academic source work

Unit 3 exact print reconciliation covers seven worked examples, five assignment prompts (four assignment numbers), and eight numerical exercises: 20 prompts, 19 source identities, 16 derived interactive records covering 17 prompts, three study-only positions. The 16 chapter-derived records received exact qualified owner academic approval but remain held for rights. The 16 independent alternatives are public provisional AI-reviewed ungraded practice, not textbook transcriptions or independent teacher approval. The live release is complete for that selected scope only. Unit 4 is next in the authorized parallel Laboratory stream: 17 already prepared notes-derived positions (four examples, four assignments, nine exercise numericals); verify actual NBF May 2025 second-edition printed pp. 53–76 and source mapping before declaring textbook completeness. Unit 5 retains 11 notes-derived positions (two examples, two assignments, seven exercise numericals); printed pp. 77–87 are needed. Reuse existing private work and original-practice policy, do not reopen completed Unit 3 checks unless the inputs change. Grade XI MCQ Phase A remains primary, Unit 7 next. The owner should close the temporary cumulative publication switch; do not infer its state without settings evidence.

See [current handoff](CURRENT_HANDOFF.md) and [readiness register](../../docs/numerical-laboratory/pages-deployment/UNIT_READINESS_REGISTER.md) for verified release details. Cloud development/testing has passed synthetic signing, owner approval, private runner and encrypted storage proofs; permanent production identity remains inactive pending isolation and separate approval. Avoid further synthetic-only loops; use the existing reviewed release path until a safe alternative is available.


### 13 December 2026 — owner-directed physical-model quality correction and complete source-position workflow

Unit 4 cumulative protected publication [49056100440](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/49056100440) succeeded at source `d6e1039b7c6ece3808dac098ed47fc2c0a151a14`; independent external audit 49056552238 verified 416/416 live file hashes, 59 unique activity IDs and 13/13 restricted URL denials. Inventory SHA-256 `5911221d5c8718c1ab1b178b795d491e8903f2b007b81eba82b3450416f6fd8e`, TAR `247d8180e8a270db044c9ca5d35e77567c3fa633985caa133d21cdf3094f4391`. Preserve all earlier recovery points. No fresh interactive live browser pass claimed. Exact live catalogue audit from that TAR: Unit 1 has 4 numbered examples, 3 assignments, 8 exercise numericals; Unit 2 has 3 numbered examples, 3 assignments, 5 exercise numericals. Units 3 and 4 have 16 and 17 independent originals respectively, all classified as original practice in the UI, not published textbook positions. The separate 16 chapter-derived Unit 3 records and 17 notes-derived Unit 4 records remain private; Unit 3 exact print inventory 20 prompts/19 identities with three study-only dispositions, Unit 4 exact printed chapter reconciliation still open. Never count original alternatives as complete textbook coverage.

Owner requires every unit to reconcile within-unit examples, assignments and end-of-unit numericals as part of the unit milestone, not after the ten-unit sequence. Maintain per-source identity, printed page, solution, SLO, applicability of an interactive model, rights, academic and public status. Retain noninteractive study-only positions with explicit justification; where rights prevent publication, preserve held records and add original practice without claiming the held positions are live. Exact printed chapters and source rights still needed for Units 4–10 where unverified. No change to standing owner original-practice policy or protected publication gates.

Owner additionally requires a scientifically meaningful physical Model Setup for each situation/activity, distinct from the analytical graph, synchronized to the same validated calculation state. Model-specific drawing must show the geometry, directions, quantities/units, assumptions and state changes that aid understanding; explicitly identify illustrative/non-scale elements; avoid misleading motion, magnitude arrows, decorative graphics or graphs substituted for the setup. Provide accessible descriptions and labels, mobile/projector/print and keyboard usability, visible reset, invalid state behavior, and consistent visual hierarchy. Meaningful animations only when justified; schematic or mathematical models for abstract problems are appropriate. Test baseline, parameter variation, limits, zero and impossible states, synchronized equations/graphs, switching records, reset, layout/text bounds, and actual staged routes. Reuse shared model/rendering architecture. Per-activity visual QA is a gate, not an incidental check.

Actual interface audit found `schematic.hidden = Boolean(extension)`; newer adapters suppress the generic model illustration and provide calculations/graphs without a consistent physical setup. This is a substantive UI/UX gap, not a production deployment failure. First remediation draft adds an optional shared physical-setup SVG hook and 17 Unit 4-specific physical diagrams using unchanged pinned calculation states. Local component tests passed 107 baseline and one-at-a-time boundary states including finite geometry, visible label bounds and accessible descriptions; reviewed representative mobile crest and conservation screenshots. Local staged-route navigation was blocked by the environment; full hosted route, mode, reset, invalid-input, switch, visual and production regressions are still required. No new release or human approval claimed. Audit/improve Units 1–3, add the same setup standard to Unit 5, and finish remaining source inventory work before marking unit completion. Batch visual corrections with the next eligible release rather than re-signing each small fix. Current student-visible baseline remains 59. The owner-directed Numerical Laboratory-first execution exception remains; MCQ Phase A Unit 7 stays open.

### 20 December 2026 — owner-directed portal renovation

The next platform delivery priority is a comprehensive audit and private renovation pilot, not Unit 11 or further Numerical Laboratory expansion. Use the original Unit 1 interface as the benchmark and Units 7 and 9 as the first prototypes. Preserve the live catalogue, stable activity IDs, source/rights and approval holds, and the separate Grade XI MCQ Phase A commitments. Outstanding Units 1–4 coverage is tracked; 112 published activities do not establish syllabus completeness.

Make independent visual review, educational usefulness, scientific visualization, responsive/projector and keyboard accessibility, and observed student journeys formal release evidence alongside academic, functional, rights and security gates. Recover the existing master strategy and classify what is already implemented, approved in principle, backlog, or newly proposed. Student engagement proposals do not authorize scoring, production student records, public leaderboards, certificate issuance or security-policy changes.

[Audit findings and prioritized renovation roadmap](PORTAL_RENOVATION_ROADMAP.md), review-only. See [Unit 10 retrospective](https://github.com/physicswithsirnajam/physics-vector-explorer/issues/577#issuecomment-7880194749).

### 21 December 2026 · Protected Run #14 and Renovation V1

Run #14 remains the only production baseline for this milestone: 459 signed
files, 112 Laboratory activities and 3,206 provisional MCQs. Renovation draft
#589 extends the seven-destination navigation to three standalone Unit 2/3
labs and corrects Unit 6 printed local review. Keep the scoped [V1 acceptance
register](PORTAL_V1_ACTIVITY_REGISTER.csv), [renovation
roadmap](PORTAL_RENOVATION_ROADMAP.md) and private evidence separate from
production readiness. No data persistence, school scoring, signing or
publication change. The one-resource formula-sheet access rehearsal is local;
public/static exposure and hosted enforcement are separate open gates.
Independent signing, recovery and owner authorization remain in force.
Unit 11 is on hold.

The [hosted formula-sheet acceptance plan](HOSTED_FORMULA_SHEET_PILOT_PLAN.md)
defines a synthetic, isolated provider rehearsal and secure rollback after
emulator validation only. No provider is provisioned, and production access
or publication remains unauthorized. The private local Unit 6 worksheets run
through the existing preview server on the canonical route; they do not
replace Run #14. The prior exact draft b36436fac5293 had all 137 hosted workflow
records verified (135 successful, two expected scope skips).

The exact preceding renovation draft fb59d3aaa758 had 147 successful
and two expected scope skips across 149 hosted workflow records, including
V121, V337 and V140. The next integrated private candidate reconciles the
Unit 4–5 evidence and runs their eight overlays through the canonical
workbench. The [112-row technical register](PORTAL_V1_ACTIVITY_REGISTER.csv)
and [human review pathway](PORTAL_V1_HUMAN_REVIEW_PATHWAY.md) separate
modernization from syllabus-wide curriculum and examination development.
Existing approved provider requirements, direct-public exposure, rollback and
protected signing/recovery remain separate.

The 37 private Laboratory technical dispositions are now reconciled in the
canonical workbench draft, with evidence receipts and independent teacher /
real-device acceptance gates unchanged. This is separate from syllabus-wide
academic progress. The V98-K Unit 5 historical source guard continues to
enforce its original fingerprint while individually checking the exact two
new compact-navigation includes and retaining its six-width regression.

Prior exact draft 536186bb4b89 now has terminal hosted evidence: 148 passed
and two expected skips across all 150 workflows, including V98-K, V121,
V337 and V140. The following canonical private milestone integrates the
six previously verified Units 3 and 9 and clears the receiver worksheet,
bringing the technical register to 44. These are different from academic
curriculum coverage, qualified-teacher approval and production publication.

### Canonical Unit 2 and Charge Survey follow-on

The private draft now records 49 of 112 independently checked technical
dispositions, including four previously reviewed Unit 2 activities and the
two-mode Unit 10 Charge Survey (one activity). The remaining 63 have not
passed all private technical gates. See the [exact integration and hosted
regression receipt](V1_UNIT2_VOLTAGE_AND_HOSTED_QC.md). These dispositions
are not syllabus-wide completion, qualified-teacher signoff, rights
clearance, hosted enforcement or protected release approval. Run #14
remains the unchanged production baseline.

### Unit 7 and Electrostatics integrated cohort

The current work records **51 of 112** private technical-ready activities:
39 on canonical private workbench surfaces and 12 separate technical
candidates. Five Unit 7 classic records moved to the canonical private path
without being counted again; Force and Uniform added two technical
dispositions. The [exact technical and hosted receipt](V1_UNIT7_UNIT10_INTEGRATION_RECEIPT.md)
preserves the protected production baseline, existing provisions for
enrollment, independent evidence, academic and rights gates. The new
spring challenge remains tab-only, ungraded, and review-only. Syllabus-wide
academic coverage and provider authorization are separate.

### Canonical private launch and 55 technical dispositions

The [integrated cohort and workstream receipt](V1_CANONICAL_55_RECEIPT.md)
records a single loopback launch, 55 of 112 technical-ready activities
on canonical private paths and 57 remaining. The 12 retained records
were integrated without double counting. Functions tested outside the
Laboratory include three Learning Desk compact menus, the tab-only My
Progress challenge summary, the local enrollment migration checks and
read-only CI job evidence. No syllabus-wide academic, physical-device,
hosted authorization, rights or deployment status is upgraded.

### Vector products, projectiles and private cutover checkpoint

**64 of 112** privately technically ready, all on the one canonical private
launch. The [workstream and exact verification receipt](V1_VECTORS_PROJECTILES_AND_CUTOVER_RECEIPT.md)
records nine new technical dispositions, retained Run #14, the Unit 10
compact navigation, six session-only learning journeys, the coordinated
rehearsal of ten legacy discovery references, and durable checkpoint practice.
This is not a syllabus-wide academic milestone, hosted enforcement, rights
clearance or release approval.

### Unit 2 canonical closure and programme checkpoint

The [programme register](V1_PROGRAMME_PROGRESS.json) and
[technical receipt](V1_UNIT2_COMPLETE_AND_PROGRAMME_RECEIPT.md) record
70 private technical dispositions, 42 open, Unit 2 at 11/11, complete
compact drawer coverage of the 20 catalogue entry surfaces, and a
separate Unit 7 Phase A source recovery. Hosted validation, qualified
teacher, physical accessibility/print and protected publication are
explicitly open. Run #14 and syllabus-wide live counts are unchanged.


## 21 December cohort update

The [programme register](V1_PROGRAMME_PROGRESS.json) and [cohort receipt](V1_MECHANICS_WAVES_ACADEMIC_RECEIPT.md) track 81 of 112 technically ready in the canonical private Laboratory, seven ungraded tab-only challenges, standalone navigation coverage, local entitlement fixtures and exact hosted evidence separately. Grade XI Unit 7 Phase A is open: V447-R1 screened against 240 exact prior originals and the recovered guide; 102 live Unit 7 items and 3,206 Grade XI items remain unchanged. No approval or deployment follows.

### Independent rotation and energy integration

The [91-activity evidence receipt](V1_91_ACTIVITY_INTEGRATION_RECEIPT.md) and
[programme register](V1_PROGRAMME_PROGRESS.json) record Unit 5 at 12/12 and
Unit 4 at 13/25 for canonical private technical evidence. Teacher and physical
review remain separate. The same private workspace now connects tab-only
learner progress to companion resources. Phase A remains open with a separate
Unit 7 demand matrix and four held diagnostic drafts; no count credit, provider
authorization or student-visible deployment is inferred.

### Dimension, radial motion and curve integration

The [101-activity receipt](V1_101_ACTIVITY_INTEGRATION_RECEIPT.md) records
Unit 1 at 11/15, Unit 4 at 18/25 and 86/124 compact navigation contexts.
Eleven technical dispositions remain. The eight-topic Student Journey and
separate Phase A diagnostics do not change academic or release authority.

### 22 December: R6 consolidation and integration preparation
The fingerprinted R6 private visual baseline is open for owner review; retain the
separate original 112-activity/16-batch acceptance build. The local 11-path
source integration candidate ports all ten tab-only ungraded challenges using
the existing real enrollment presentation lifecycle, with fixtures outside
candidate source. Complete V343 local regression passed. The separate 462-file
unsigned compositional rehearsal against Run #14 retains exact activity records,
banks, identity and authorization source. The full protected Lab workbench
selection, exact successor profile, signatures and independent encrypted recovery
remain separate gates. Hosted enrollment enforcement is not verified; legacy
Unit 2 formula sheet exposure remains a release blocker. At that local checkpoint draft PR #589 had not changed remotely; its hosted
152+2 result applies only to the prior exact head. See the programme and academic registers. Unit 7 Phase A has 33 private
held repairs within unchanged 240/102/138 counts; no new scored item, distinct
demand credit or syllabus phase completion. Retain qualified-teacher, device,
rights and protected publication judgments separately. Unit 11 remains on hold.

### Prior local integrated milestone

The protected workbench presentation was adapted to neutral assets and combined
with the R6 source candidate and exact standalone return corrections in a
497-file unsigned local rehearsal. All 112 records retained; targeted numerical,
route, mobile, projector and print evidence is kept separately from formal
scientific/human/rights acceptance. V343 full local verification and 80 simulation
route-width checks passed. Hosted enforcement and independent encrypted recovery
remain unverified; this was not a release authorization. Unit 7 repair total
33 at this checkpoint.

### Draft integration scope
The 44-path source candidate plus one targeted historical branding-check correction retains the original academic holdings and
publication boundaries. The latest targeted assessment selection and enrolled
Progress layout changes are presentation-only. Any synchronized draft revision
requires its own exact hosted verification; production Run #14 and all signing,
recovery, teacher, rights and hosted enrollment gates remain unchanged.

The latest private Phase A cohort adds six independently reviewed repairs to
the same held originals: 39 repaired, 99 other held, with 240 original IDs,
102 provisional and 138 held unchanged. No credit, activation or release.
