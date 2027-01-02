# Decisions register and future-improvements backlog

**Baseline:** 3 December 2026. A decision here records the repository or the project user's established working rules; it does **not** imply all related implementation is complete.

## Supported decisions
| ID | Decision | Evidence / applicability |
| --- | --- | --- |
| D-001 | Maintain GitHub `main` and merged PR history as the authority for code; review PRs and checks before merges; distinguish merge from deployment | Repository workflow and project working instructions |
| D-002 | Use NBF Physics textbooks and official FBISE frameworks as primary academic authorities; maintain Summative/Formative/PBA distinctions | [Unit9 framework crosswalk](../master-progress/v382-u9-fbise-domain-d-exercise-gates.json) and project instructions |
| D-003 | Treat publisher/guidebook content and answer keys as held until verified/authorized; independently authored provisional self-practice may be released with transparent caveats | [V387 release contract](../master-progress/v387-new-unit-early-selection-and-growth-contract.md) |
| D-004 | Preserve scenario groups, original IDs and reported missing context; validate all four options and unique provisional key | Grade XI practice regression policies, V387/V388 |
| D-005 | Keep school scoring, cloud result saves and sensitive student records behind explicit academic/security authorization | V387/V390 release safeguards, project instructions |
| D-006 | For academic QC, report **amendment candidates first**, label compulsory vs optional and state whether original may remain; do not silently overwrite held history | [V390 review](../master-progress/v390-u9-science-qc-handoff.md) |
| D-007 | Maintain ChatGPT Project instructions, conversations and curated sources, but back them with GitHub version-controlled status, decisions and handoffs | Project setup; these governance documents |
| D-008 | Main portal is authentication and privacy only before active enrollment; grade/course navigation never grants authorizations. Preserve free Grade XI pilot and classify already public material as transitional; no new paid, scoring, role or data activation. | Owner reaffirmation, 20 December 2026; [access architecture and regression gates](PORTAL_ACCESS_ARCHITECTURE.md) |

## Open decisions and approvals — **not yet granted**
- V390's 16 additional original Unit9 questions: teacher disposition for **each** item, particularly mandatory Q32 and Q39 corrections; individual SLO/cognitive review.
- Which specific Unit9 original draft questions, if any, to release next, and what student-visible notice and filter rules will accompany them.
- Security/academic permissions for authenticated classes, score persistence, teacher/admin roles and eventual school-scored assessments.
- Whether new platform features are actually present versus only discussed: inspect repository and deployed site before marking done.

## Backlog of ideas — not commitments or approved releases
- Topic/SLO-guided practice and diagnostic feedback, with claims limited to actually verified per-item metadata.
- Teacher-managed class groups, authorized enrollments and student dashboards after security/privacy architecture.
- Detailed learner progress, misconception hints and personalized recommendations without unauthorized cloud storage.
- Gamification and novel interactive laboratories, accessible and tested on student phones and classroom projectors.
- Versioned source library for each upcoming Grade XI unit; then Grade IX, X and additional courses according to their actual approved frameworks.
- Robust two-way issue reporting and moderation: receive, triage, de-duplicate, remediate and close student-submitted question problems.
- Automated release/governance reports driven from GitHub, with qualified academic approval tracked independently.

### Integration of approved interactive numericals

For each approved interactive numerical, record its grade, unit and existing source identifier. Verify its entry points from the shared Units & Resources menu, the unit Learning Desk, the appropriate worked-example, assignment or end-of-unit numerical section, the Laboratory catalogue and relevant finders. Ordinary learning pages use shared onward and return navigation. Record focused exceptions and test keyboard, mobile, print, presentation and active-test behavior on the actual staged pages. Reuse the shared compact header for standalone simulations. Preserve existing publication, assessment and audience decisions. [Development standard](../../docs/INTERACTIVE_LEARNING_DEVELOPMENT_STANDARD.md)

- Follow-up navigation coverage stays in the platform usability backlog after each release. Manual screen-reader and classroom projector checks remain open. Grade XI MCQ Phase A continues with Unit 7; any new Laboratory unit needs separate scope.


## Brainstorming capture template
Record new ideas with **idea ID, description, academic/source constraints, potential benefit, risk, dependency, proposed owner, priority, next verification and status**. Items begin as *proposals*. Do not mark them implemented without source-controlled and student-facing evidence.

**Project breadth rule:** This backlog is a curated starting point, not a complete recreation of every historical chat. When older project chats reveal a genuine missed requirement, add an evidence-backed entry rather than guessing implementation.

## D-008 — AI-led batch QC, exact-version independent approval
Owner-authorized workflow (3 Dec 2026): multiple scientific/source/option/duplication review passes in coherent batches; escalate real uncertainty or authority gates only. V393 proposed selected packet uses APPROVE_SELECTED tied to exact batch/row fingerprints; V392 decisions cannot be carried over. Human approval remains independent and publication separate. Record answer-order predictability (ABCD repeated) and require validated option/key/rationale permutations before fixed-order release; no runtime changes in this milestone. Continue unrelated academic work while awaiting genuine review.

## V394 proposed source-QC decisions
Preserve source variants separately under existing IDs; source option inspection does not authorize publication. Require adjacent-node wording and incident polarization conditions; distinguish perception heuristic and official cognitive scope. Dedicated comprehensive answer coverage is not proven by topic explanations. Keep V393 unsigned independent review separate; no publisher source release.

## V395 proposed source science decisions
Correct extra half factor in guidebook destructive interference expression, distinguish spreading/damping, specify incident polarization and radial observer assumptions; preserve source originals. Numeric agreement does not establish exam scope. Keep D-10 formative, D-12 Understanding and D-06 plane-polarized calculation limits; document Celsius model and tolerance. No publisher key/solution publication.

## D-008 — Syllabus-wide academic phases (V396 proposal)
User-adopted Project instructions v2.0 prioritize Phase A (comprehensive MCQ banks) across Grade XI before numerical, descriptive, derivation, practical/visual and full assessment phases. 80 independently authored meaningful MCQs per substantive topic is the target, separate from textbook/guidebook positions; credit reconciled originals, document justified shortfalls. Use direct schema-compatible JSON; maintain [phase register](PHASE_PROGRESS_REGISTER.json) and follow [workflow](ACADEMIC_PHASE_WORKFLOW.md). Preserve completed later-phase work and all approval/release safeguards.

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

## Open after the V1.6 Laboratory release

- **Accessibility:** Retain manual screen-reader and keyboard task coverage, touch-device checks, low-end device performance and physical projector testing. The combined release passed automated live MathML/text, focus checks at 320–1920 px, native Chrome zoom through 200%, and emulated touch. Keep assistive technology and hardware verification separately tracked.
- **Maintenance:** Rerun exact artifact and browser checks for changes to Pages actions, GNU tar, the mathematical renderer, portal overlays or the approval schema. Monitor broken links and deployment drift. Retain the exact recovery tar, inventory and authorized inputs privately. [Unit release procedure](../../docs/numerical-laboratory/pages-deployment/UNIT_RELEASE_PROCEDURE.md)
- **Historical Git exposure:** All 13 restricted Pages URLs returned 404. Retain the separate owner-controlled repository-history exposure review for already exposed paths, old copies and forks. Do not republish withdrawn material or rewrite repository history without separate owner authorization.
- **Authenticated Firebase:** Test protected routes and authorized record access in a separately authorized test arrangement. Live verification covered the signed-out boundary and used emulated enrollment for the Learning Hub renderer.
- **Node.js maintenance:** Audit pinned Actions that declare Node.js 20, including the checkout action reported by the external runner. Move to reviewed supported pins and repeat deterministic staging, read-only continuity and rollback checks in a separate maintenance change.
- **Multi-unit Laboratory:** Obtain approval of the first unit, exact public content and implementation scope before starting. Keep this proposal separate from Grade XI MCQ Phase A and its Unit 7 continuation. [Readiness assessment](../../docs/numerical-laboratory/pages-deployment/MULTI_UNIT_READINESS.md)

### 20 December 2026 — owner-directed portal renovation

The next platform delivery priority is a comprehensive audit and private renovation pilot, not Unit 11 or further Numerical Laboratory expansion. Use the original Unit 1 interface as the benchmark and Units 7 and 9 as the first prototypes. Preserve the live catalogue, stable activity IDs, source/rights and approval holds, and the separate Grade XI MCQ Phase A commitments. Outstanding Units 1–4 coverage is tracked; 112 published activities do not establish syllabus completeness.

Make independent visual review, educational usefulness, scientific visualization, responsive/projector and keyboard accessibility, and observed student journeys formal release evidence alongside academic, functional, rights and security gates. Recover the existing master strategy and classify what is already implemented, approved in principle, backlog, or newly proposed. Student engagement proposals do not authorize scoring, production student records, public leaderboards, certificate issuance or security-policy changes.


## Issue #617: four-grade reusable portal infrastructure (2 January 2027)
Owner-authorized sequencing exception after verified Run #27: reusable grade IX/X/XI/XII infrastructure and actual single-grade FBISE enrollment take delivery priority; no comprehensive academic completion or new content approval is implied. Grade XI retains 3,206 provisional public and 342 eligible protected ungraded MCQs (3,548 total), 31 standalone simulations, 9 enhanced labs and 112 Numerical Laboratory activities. All 364 Grade XI component identities and Phase A policies remain.
Review-only infrastructure candidate: one grade-bound catalogue, five-section unit desks, provider-verified enrollment gating, preserved public exceptions. New grades may show verified roster and Coming Soon for unpublished resources only; no empty tests, invented counts, or grade reassignment. The exact enrollment security rules, protected release, and each ordinary production learner journey remain separately gated. Do not close Issue #617 until all deployed grade-specific acceptance checks and authoritative roster evidence pass.
