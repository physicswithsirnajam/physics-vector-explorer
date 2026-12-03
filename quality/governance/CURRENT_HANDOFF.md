# Current project state and handoff

**Snapshot prepared:** 3 December 2026 (Pakistan time)  
**Repository:** [physicswithsirnajam/physics-vector-explorer](https://github.com/physicswithsirnajam/physics-vector-explorer)  
**Latest PR verified during this governance preparation:** [V390 / PR #489](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/489), **merged** on 2 December 2026, merge commit `e5a8767d9d14d27c5cec6dab09b160d11e9dc6ce`.

> Read this document as a historical verified checkpoint. At the start of each subsequent technical session, check GitHub `main`, recent PRs, relevant files, CI and actual deployment before claiming that this is still current. This V391 documentation PR is a *proposal* until independently merged.

## Student runtime — source-verified baseline
- Grade XI [manifest](../../question-bank/manifest.json) recorded **2,388 current live browser self-practice MCQs across Units 1–9** at V390. Older historical count snapshots may differ.
- Unit 9 Waves offers **24 original provisional, ungraded** live questions: 16 standalone plus two complete four-question linked situations. The guarded source is [V387 bank](../../question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json); public loader is `shared/practice-bank-unit9-v387-starter24.js`.
- Unit9 is offered individually and in any valid mix with Units1–8 through Build Your Test, subject to actual available questions, group integrity and filters. Unit9 solo 4/10/20 may be offered when eligible; solo 30/40/60 are not available with the current 24. Verify the active UI before making a deployment claim.
- Existing learning catalogue: [portal/learning-catalog.json](../../portal/learning-catalog.json).
- Original NBF Grade XI Unit9 textbook exercise's **11 MCQs** and **202** separately source-indexed original guidebook question positions are **held**, not imported or counted as live original approved items.

## New Unit9 content — status must not be overstated
- [V389 / PR #488](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/488) merged: 16 independently drafted, standalone, **teacher-held** original candidates, IDs Q25–Q40, not available in the public practice bank. [Candidate file](../master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json).
- [V390 / PR #489](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/489) merged: preliminary science/assessment analysis of those 16, with **2 compulsory correction proposals (Q32 and Q39), 9 optional improvements and 5 retain-without-proposed-change**. [Proposed edits](../master-progress/v390-u9-v389-candidate-science-review-proposals.json), [per-question decisions](../master-progress/v390-u9-v389-16-question-science-review-decision-matrix.json).
- **Zero qualified human teacher decisions recorded for the 16 candidates**, and zero official item-level SLO certifications in these records. CI is structural/procedural, not independent academic approval.

## Immediate dependencies, in order
1. **Academic review:** A qualified Physics teacher evaluates all 16 actual stems, 64 answer options and rationales, unique answers, textbook scope, official FBISE topic/cognitive requirements, and the proposed fixes. Record authenticated real outcomes; do not invent approvals.
2. **Selective controlled Unit9 expansion:** Only after appropriate approval, prepare a separate publishing PR for eligible original ungraded self-practice. If all 16 are accepted, Unit9 would become **up to 40** and the overall baseline **up to 2,404**, not an achieved count. Retain the 24 original source identities and two complete scenarios, truthful test-length gates and no cloud score uploads.
3. **Technical regression:** Check desktop/mobile Test Builder, single and arbitrary mixed-unit selection, scenario integrity, navigation, actual live counts, Q119 Unit2 source-context regression, security and CI. Keep published, teacher-held and publisher-owned source content separate.
4. **Governance and reference intake:** Maintain the version-controlled roadmap, decision register, source and human-signoff register and dated handoff; curate actual uploaded NBF and FBISE files without reproducing restricted publisher materials in the public repo.
5. **Later product work:** Topic/SLO-based practice, simulations, accessible projector/mobile UX, content reporting/triage, teacher/student roles and progress tracking—each verified against current implementation before deciding it remains outstanding.

## State classification for all reports
**Proposed / draft / under review / CI tested / merged / deployed / verified student-visible / academically approved / held** are distinct states. For current GitHub state consult the live repo; for site exposure test the deployed URL; for teacher certification require an actual signed reviewer.

**Safe continuation prompt:** “Open `quality/governance/CURRENT_HANDOFF.md` and the linked source records, verify the newest GitHub main and PR, state what changed since this snapshot, then select the smallest coherent next milestone without treating AI QC as teacher approval.”

## 3 December 2026 continuation — V392 verified, V393 proposed
[V391 / #490](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/490) merged at `9252fe757ec14cd88cd893ab47d2ccb1e5341ba3`; [V392 / #491](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/491) merged at `77248cfd716de2877b39127db6003c45fde76575`. V392 prepares one unsigned independent-teacher batch, not certification. V393 proposes the [16 selected AI-QC versions](../master-progress/v393-u9-16-selected-ai-qc-teacher-hold.json) and [exact-version review workflow](UNIT9_SELECTED_REVIEW_V393.md), resolving Q32 and replacing out-of-scope/duplicative Q39 in the proposed content. Seven V390 proposals, eight refinements, one original; 0 human approvals, no student release, 24/2,388 baseline. Check current PR/CI before marking merged. Next: one independent teacher review of exact selected fingerprints; continue source QC and comprehensive-response solution audit in parallel. Explicit release authorization remains separate.

## V393 merged; V394 proposed (3 December 2026)
V393 / [#492](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/492) verified merged at `f4fb8b884a10d7cfa9aa1852738bfd6961c8d972`; selected review package remains unsigned and all 16 held. Main-branch V393 review workflow succeeded. V394 proposes [textbook MCQ scientific audit and comprehensive coverage](UNIT9_TEXTBOOK_EXERCISE_AUDIT_V394.md) across existing 11+11 source IDs, 44 option checks, no new student questions. Remaining 10 SRQs and 7 numericals await detailed audit, then original comprehensive solution preparation. No complete matching guidebook comprehensive answer set established. Check V394 actual PR/CI before marking merged. Live counts 24/2,388 unchanged; no source rights/teacher approval/release.

## V394 merged; V395 proposed (3 December 2026)
V394 / [#493](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/493) verified merged at `6f8e1cde3db2622d8676a2d91d1c175bb254d25e`; its main workflow and deployment workflow succeeded. V395 proposes [10 short-response and 7 numerical source audits](UNIT9_SRQ_NUMERICAL_AUDIT_V395.md), closing the remaining source-position audit gap: 39 textbook positions audited or coverage-mapped, zero full comprehensive solutions yet. Guidebook p361 destructive path condition has an extra half factor; numerical results match intended assumptions and rounding. Next original comprehensive solutions and guidebook QC; V393 held 16 remain awaiting independent review. No release, counts 24/2,388 unchanged. Verify V395 PR/CI/merge before marking implemented on main.

## V395 merged; V396 proposed (3 December 2026)
V395 / [#494](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/494) verified merged at `51dceedf750c91e37519b10887252f77029fcf99`; nine recorded PR workflows succeeded. The current priority under Project instructions v2.0 is Phase A across Grade XI, starting with remaining Unit 9 comprehensive MCQ expansion; then Units 10–14 and reconciliation of 1–8. Preserve V394/V395 later-phase audit work, pending independent reviews and all holds. [Phase workflow](ACADEMIC_PHASE_WORKFLOW.md) and [register](PHASE_PROGRESS_REGISTER.json) set the next task: Unit9 topic reconciliation and 9.1 original MCQ development. V396 adds governance only; verify actual merge and CI. Current manifest 24 Unit9 and 2,388 Grade XI practice; 16 selected originals still held. No student release or human approval.

## V396 merged; V397 proposed (3 December 2026)
V396 / [#495](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/495) verified merged at `d1431c8524a621f5c3f38601540b0d2898dd534b`. Phase A continues Unit 9 intensity: [V397 source audit and first 24 held originals](UNIT9_INTENSITY_PHASE_A_V397.md), 13 direct guidebook positions audited, 30 topic candidates / 27 AI-recommended distinct credits / 53 remaining. No approval or publication; 24/2,388 live counts unchanged. Verify PR/CI before claiming merge. Continue 9.1 original expansion, not later phases.

## V397 merged; V398 proposed (3 December 2026)
V397 / [#496](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/496) verified merged at `26706f684e721b8c9a260e324fc650d75f3f25df`. [V398 second intensity batch](UNIT9_INTENSITY_PHASE_A_V398.md) adds 20 held original MCQs, 18 recommended distinct credits, 50 topic candidates / 45 credits / 35 remaining. Source audits unchanged; preserve all holds, 24/2,388 public provisional counts. Verify actual PR/CI before calling V398 merged. Continue 9.1 within Phase A.
