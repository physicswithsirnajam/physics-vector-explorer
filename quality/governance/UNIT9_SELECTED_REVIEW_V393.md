# V393 — exact selected Unit 9 teacher-review package

Status: AI-preflight implementation proposed for review; no human approval or publication. Verified parent V392 / PR #491 merged 3 December 2026 at 77248cfd716de2877b39127db6003c45fde76575. V389, V390 and V392 historical records remain intact.

## Scientific QC consolidation

[Selected record](../master-progress/v393-u9-16-selected-ai-qc-teacher-hold.json) contains all sixteen stable IDs, selected stems, A–D options, provisional keys, explanations, each option rationale, source evidence, SLO and proposed cognitive demand. Seven V390 proposals (25,28,29,31,32,36,37), eight further refinements (26,27,30,33,35,38,39,40), one V389 original (34). The previous review covered 64 original, 44 V390 proposed and 32 further-refined option instances. All 16 selected items remain held; 14 proposed Understanding and 2 Application (34,36). D-04, D-15, D-16, D-17 are Summative in the supplied framework PDF pp.14–16; no individual certification asserted.

Q32 requires a nonzero frequency difference; at equality no periodic beat maxima exist. Q39 replaces the original Q37 near-duplicate and excludes the V390 Rayleigh/90-degree proposal because the actual NBF p.177 and D-17 do not establish that geometry as required. New item assesses analyzer rotation at fixed load, explicitly described by the NBF stress-analysis section. Q30 includes possible exact cancellation; Q27 supplies beam alignment; Q38 uses textbook-level terms; Q40 distinguishes interpreting fringe concentrations from the mechanism, exact stress or guaranteed failure. Q26/33/35 improve distractors. Q29's cancellation may be partial or complete. Source evidence includes verified PDF hashes and exact printed and PDF page numbers. No original publisher stems or answer keys imported.

The source keys repeat ABCD four times. Keep source IDs stable in the academic review; future fixed-order presentation requires a validated permutation that maps text, correct option and rationale together. V393 tests all 24 permutations for each of 16 items (384), rejects non-bijective orders and tampered mapped keys; this is a test helper only, not an actual runtime change or released answer key. D-17 has one photography and three stress items; future distinct photography coverage remains a backlog.

## Current review workflow

The historical V392 packet and validator remain accessible for audit; **do not use V392's APPROVE_PROPOSED or APPROVE_ORIGINAL to approve V393**. V393 uses APPROVE_SELECTED, REVISE_AGAIN or HOLD, a batch SHA-256 and a per-selected-row SHA-256 covering exact content, source metadata and option order. Any change to the selected batch invalidates older CSV fingerprints. A reviewer may only approve the displayed selected version, not an alternative. Any further edits require a new version/fingerprint and independent review of the changed item.

Run on Node 24 from a repository checkout:
```sh
node scripts/grade11_unit09_v393_selected_batch.cjs test
node scripts/grade11_unit09_v393_selected_batch.cjs generate --out /absolute/new-private-directory
node scripts/grade11_unit09_v393_selected_batch.cjs validate --input /absolute/private-return.csv
```
The new GitHub Actions workflow uploads **V393-Unit9-Waves-16-Selected-Teacher-Review-Batch**, containing the exact selected Markdown packet and blank CSV. Give these and legitimately accessible textbook/framework to an identifiable qualified independent Physics teacher in one batch. Reviewer checks all four options, source pages, exact official SLO and proposed cognitive demand, adds specific evidence, and supplies separately authenticated private attestation with qualification, date, fingerprints and decisions. HOLD/REVISE_AGAIN requires a note and never becomes approval. A syntactically valid CSV is not a signature. Validator returns false for verified human signoff, official certification, publication, school scoring and cloud saving even for a structurally complete return. Private inputs remain outside repository; no names, actual decisions, attestation or sensitive student information in public CI. Only unsigned original material is exported.

## Release and continuation gates

No student bank, manifest, learning catalogue, runtime loader, publisher keys, authentication, school scoring or result-saving changes. 24 Unit9 and 2,388 Grade XI current provisional counts remain unchanged in this milestone. 202 guidebook positions and 11 NBF MCQs remain held. Independently verify returned teacher decisions and trusted private identity, then use a separate owner-authorized release PR for eligible exact versions. Validate remapped presentation and runtime counts before any publication. Continue detailed source QC, comprehensive-response coverage audit and independent content preparation in parallel. CI validates structure and regression invariants, not scientific truth or human authorization.
