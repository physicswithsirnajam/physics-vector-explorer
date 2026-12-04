# V416 — Remaining Unit 8 topic integration

V415 / #514 verified merged at `a09d07148cf1756b5a7e3bed143cc0bc532fea9f`; repository count 122 Unit8 / 2,570 Grade XI. Deployment verification is separate.

This proposal integrates 81 selected owner-notes originals across Topics 8.4–8.10. All ten topic headings are represented by reconciled notes additions. Prior 122 items and all specific publisher/teacher holds remain. Proposed 203 Unit8 / 2,651 Grade XI; 22 complete four-question groups (88 scenario questions). Unit9 remains 144 and primary Phase A. No grading, cloud saving, official per-item certification or human signoff.

|Topic|Selected|Standalone|Scenario questions|Source-guided held|Original-labelled retained for further QC|
|---|---:|---:|---:|---:|---:|
|8.4 First Law of Thermodynamics|10|6|4|32|70|
|8.5 Heat Engine|15|7|8|14|65|
|8.6 Reversible and Irreversible Processes|10|6|4|8|70|
|8.7 Second Law of Thermodynamics|8|4|4|7|20|
|8.8 Carnot Engine|12|4|8|10|40|
|8.9 Refrigerator|10|6|4|7|32|
|8.10 Entropy|16|8|8|15|36|

[Identity dispositions and selected bank fingerprints](../master-progress/v416-u8-topics84-810-release-qc.json). All selected items carry option-specific scientific rationales and retained keys; clarifications are recorded. This is not a declaration of whole-bank academic completion. Required CI, merged-main and Pages/public smoke are separate gates. No direct merge.

## Required CI correction (4 December 2026)

[Merge Safety Gate run 47312968353](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/47312968353), job 144972724615, passed V319 repository invariants but failed the V413 regression at `scenario.possible`. It requested all 88 scenario questions in one session; the existing shared planner, builder and engine cap individual sessions at 60. The bank is not capped at 60. The revised regression independently checks all 22 groups, proves every group can be selected in a four-question session, verifies supported scenario-only sessions and available inventory, and rejects incomplete groups and over-limit requests. No question bank, runtime planner, security gate or supported session limit changes. New required CI must pass before merge.
