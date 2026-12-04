# Physics with Sir Najam — project governance entry point

**Purpose:** A short, source-controlled coordination layer for the Grade XI portal and the longer-term learning-platform program. Created as V391 on 3 December 2026. It **does not replace** historical audits or the source-owned question banks.

## Read in this order for a new conversation or work session
1. [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md) — dated verified checkpoint, blockers, immediate next work and verification method.
2. [MASTER_ROADMAP.md](MASTER_ROADMAP.md) — active workstreams, their real states and dependencies.
3. [DECISIONS_AND_BACKLOG.md](DECISIONS_AND_BACKLOG.md) — decisions supported by project evidence; speculative improvements in a separate backlog.
4. [SOURCE_AND_APPROVAL_REGISTER.md](SOURCE_AND_APPROVAL_REGISTER.md) — academic source pointers, copyright status and approval gates.
5. [RELEASE_HISTORY.md](RELEASE_HISTORY.md) — selected recent PR/merge history, not a replacement for GitHub's full log.

## Existing authoritative evidence — never overwrite for a prettier summary
- [Historical master-progress dashboard](../master-progress/README.md), existing [dashboard.html](../master-progress/dashboard.html), and hundreds of versioned academic QC documents under `quality/`.
- [Grade XI bank manifest](../../question-bank/manifest.json): contains historical fields **and** the canonical current live count; consult `currentLiveBrowserPracticeMcqCount` and overlays rather than stale frozen count fields.
- [Learning catalogue](../../portal/learning-catalog.json): unit-level public navigation and test access.
- [GitHub pull requests](https://github.com/physicswithsirnajam/physics-vector-explorer/pulls), [main branch](https://github.com/physicswithsirnajam/physics-vector-explorer/tree/main) and [GitHub Actions](https://github.com/physicswithsirnajam/physics-vector-explorer/actions).

## Verification contract
The **repository and deployed site** answer what is implemented and public; the **actual FBISE/NBF source documents** answer curriculum and academic content; an identifiable qualified human Physics reviewer answers the question of teacher signoff. AI reviews and passing CI **do not** supply that signoff. Merged ≠ deployed ≠ student-visible ≠ approved exam content. Never describe a proposal as implemented without checking the branch and target.

## Maintenance
Refresh the current handoff after a material reviewed merge or academic release, using exact GitHub evidence; update workstreams and decision entries only when their statuses really change. A dated handoff is a snapshot, not an automatically refreshed dashboard. Keep older release IDs and source provenance intact.

**Security:** This repository is publicly readable. Do not commit credentials, held publisher answer keys, restricted textbooks, confidential teacher material, student identities, grades or private personal records. "Teacher-held" draft status means excluded from the student runtime, **not** private GitHub access. Do not enable school-scored assessments or cloud results without explicit academic and security authorization.

## Unit 9 current review path (V393 proposal)
[V393 exact selected-version workflow](UNIT9_SELECTED_REVIEW_V393.md) supersedes the V392 packet for reviewing the selected batch, while preserving the V392 historical process. Confirm merge/CI before calling V393 implemented.

## V394 proposed parallel source-QC path
[Unit 9 textbook exercise audit](UNIT9_TEXTBOOK_EXERCISE_AUDIT_V394.md) extends V382/V386 without modifying held V393 originals or student runtime. Check current PR/CI before claiming implementation on main.

## V395 proposed continuation
[Short-response and numerical source audit](UNIT9_SRQ_NUMERICAL_AUDIT_V395.md) extends V394; no student release. Verify main and checks independently.

## Current academic phase policy (V396 proposal)
Read [Master Academic Phase Tracker](ACADEMIC_PHASE_WORKFLOW.md) and [machine-readable phase register](PHASE_PROGRESS_REGISTER.json) first for academic continuation; this governs syllabus-wide phase order and overrides older next-task proposals, not their historical evidence. Verify merge and latest main before relying on V396.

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

## V407 merged; V408 proposed (3 December 2026)
V407 / [#506](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/506) merged at `1a5847e8a0307570bfe38acf5247f06dcdabeb60` with 176 checks passed; main release workflow 47159598521 succeeded, Pages 47159593497 queued at capture. 120/2484 integrated, last independently public verified 96/2460. [V408](UNIT9_DOPPLER_PHASE_A_V408.md) proposes 8 source-aligned original additions (6 distinct demands and 2 related variants), including a four-item graph-coordinate scenario. Topic9.2 43/34/9; proposed 128/2492, 11 groups, 16 specific holds unchanged. Actual graph rendering remains separate. Verify CI/merge/Pages/public smoke, then cumulative topic closeout review; Phase A remains active. No publisher, official certification, scoring or cloud changes.

## V408 merged; V409 Doppler closeout proposed (4 December 2026)
V408 / [#507](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/507) verified merged at `d85d45d71cba4653845262fb0df81d4370134c5d`, 177 PR checks passed; Pages 47239735748 succeeded, 128/2492 workflow-deployed, last independent public 96/2460. [V409](UNIT9_DOPPLER_CLOSEOUT_V409.md) adds four remaining original demands, original wavefront/plot graphics, 47 Doppler candidates (38 demands, 9 variants, 4 specific held); revised target 47, closeout proposed pending CI/verified merge. 132/2496 prospective, 11 complete groups, 16 specific holds unchanged. Verify CI, actual graphics/browser, merge and public smoke; then begin 9.3 Superposition in Phase A. No independent certification, publisher release, school scoring or cloud changes.

## V409 merged; V410 Superposition first batch proposed (4 December 2026)
V409 / [#508](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/508) verified merged at `988882d683f33bfa6d3a9db5d67f9e53ebb3bb49`, 178 checks successful, including three restarted jobs. Doppler original-bank closeout verified, 47 originals; V409 Pages queued at capture. [V410](UNIT9_SUPERPOSITION_PHASE_A_V410.md) verifies Topic9.3 source scope, reviews 11 guidebook positions (63 cumulative), reconciles two starters and adds 12 originals (10 demands, 2 variants); 14 topic originals, incomplete. Proposed 144/2508, 12 groups, 16 specific holds intact. Verify CI/merge/Pages/public smoke; continue 9.3 within Phase A. No publisher, official certification, scoring or cloud changes.

## V421 verified merged; V422 Topic 9.3 notes reconciliation proposed (4 December 2026)
V421 / [#520](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/520) verified merged at `fd7a476f1b19ace27677e2a6e7af126c4d9f257f`; 100 returned corrected-head PR workflows passed, including V338. At subsequent capture, 14 of 100 returned main workflows passed, 8 running and 78 queued; Pages/public smoke unverified. Main manifest 465 Unit8 / 144 Unit9 / 2913 Grade XI. All 755 Unit8 supplied identities classified; source-rights, academic certification and specific holds remain. [V422](UNIT9_SUPERPOSITION_NOTES_RECONCILIATION_V422.md) inspects the separate 45-item Topic9.3 notes manifest, 36 original-labelled and 9 guidebook-adapted; preliminary per-ID dispositions, no new runtime content, no distinct-demand credit, no approval. Reopen exact source scans before selection. Phase A Unit9 remains primary.
