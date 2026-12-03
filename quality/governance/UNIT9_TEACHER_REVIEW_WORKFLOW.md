# V392 — Delegated qualified Physics-teacher review, one batch (Unit 9)

**Scope:** The sixteen **independently authored** Unit 9 Waves MCQ candidates Q25–Q40 already held in V389/V390. This procedure is not a new MCQ bank and does not alter student practice, question counts, source keys, Firebase, accounts or assessment permissions.

## Why this process exists

The reviewer should **not** have to interact with the owner's ChatGPT conversation for each question. The project prepares **one offline, complete question packet** and **one blank 16-row decision spreadsheet**. An independent, actually qualified Physics teacher can review the whole batch using actual NBF and FBISE source documents. The returned file can be structurally validated in one operation.

The assistant can perform scientific preflight, source comparison, four-option checking, numerics, distractor improvements and technical validation. It **cannot** impersonate a human, independently authenticate a teacher, digitally sign on their behalf or infer qualified-human approval from passing AI checks.

## What is already available

- Original candidates: [V389 teacher-held original bank](../master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json).
- Proposed corrections: [V390 proposed revision register](../master-progress/v390-u9-v389-candidate-science-review-proposals.json).
- Existing unapproved review decisions: [V390 decision matrix](../master-progress/v390-u9-v389-16-question-science-review-decision-matrix.json).
- Academic classification: [V382 FBISE Unit 9 SLO crosswalk](../master-progress/v382-u9-fbise-domain-d-exercise-gates.json).

**No academic teacher signed off on the sixteen candidates at this baseline.** The live starter remains 24 provisional, ungraded original MCQs; the publisher guidebook/textbook original source MCQs remain held.

## Step A — Prepare the package automatically

The V392 GitHub Actions check generates a downloadable artifact called **V392-Unit9-Waves-16-Teacher-Review-Batch**, containing:

1. `Unit9_Waves_16_MCQs_Teacher_Review_Packet.md` — all 16 original stems and A–D options, original provisional answers and rationales, every V390 proposed amendment and rationale, cited topic leads, cognitive proposals and specific reviewer cautions.
2. `Unit9_Waves_16_MCQs_Blank_Teacher_Decisions.csv` — one spreadsheet with 16 stable source IDs, source fingerprints, blank decision cells and evidence notes.

The packet is generated **without any real teacher names, approval decisions, private credentials or restricted textbook scans**. The repository is public, as are action artifacts, so do not place private teacher returns in the repo or its CI.

Equivalent offline generation from a checked-out repository on Node 24:

```bash
node scripts/grade11_unit09_v392_teacher_batch.cjs test
node scripts/grade11_unit09_v392_teacher_batch.cjs generate --out /absolute/path/to/new-private-folder
```

The output folder must be **outside** the public repository, must not exist yet, and should be treated as a private working folder.

## Step B — Delegate the package ONCE to a genuine qualified teacher

- Select an identifiable, consenting reviewer who is academically qualified to review Grade XI Physics and independent of AI-generated answer suggestions.
- Provide the packet, blank CSV and legitimately accessible NBF Unit 9 textbook plus official FBISE assessment framework. Respect copyright and access restrictions: do not send a publisher's textbook or guidebook to an unauthorized recipient.
- The teacher independently checks every key, all four alternatives, mathematical/scientific explanation, actual official SLO/cognitive scope and source page evidence. The teacher may complete all 16 in a single session.
- In CSV, fill `reviewDecision` using exactly **APPROVE_ORIGINAL**, **APPROVE_PROPOSED**, **REVISE_AGAIN**, or **HOLD**; set `allFourOptionsChecked` and `officialScopeAndCognitiveChecked` to **YES** only if actually checked; provide `sourceEvidence` and corrective notes as needed.
- Q32: original permits zero difference and requires compulsory wording correction. Q39: near-duplicate with Q37; proposed Rayleigh/90-degree question must be independently confirmed within the required NBF/FBISE learning scope.
- Separately collect a **private, verifiable human attestation** stating the reviewer name, actual qualification, date, reviewed item IDs, independence, and explicit decisions, through an authenticated external channel (e.g. a known school/institution address, signed physical form or trusted verified identity). Merely typing a name into a CSV does not authenticate a teacher.
- The owner need only identify/authorize this reviewer **once for the batch** and decide on the final deployment at the appropriate later release gate, not answer 16 per-question chats.

## Step C — Validate returned decision data, never falsely auto-approve

After saving the teacher's edited CSV **outside** the repository:

```bash
node scripts/grade11_unit09_v392_teacher_batch.cjs validate --input /absolute/private/path/teacher-decisions.csv
```

The report checks 16 expected stable IDs, each original/proposal fingerprint, recognized decisions, per-item A–D checks, FBISE scope checks and evidence. It rejects structural tampering and flags:
- Approving original Q32 or Q39 despite compulsory defects.
- Choosing a proposed variant for items that have no V390 proposed revision.
- Approving the Rayleigh/90-degree Q39 proposal without source citations.
- Missing reasons for HOLD/REVISE_AGAIN, incomplete review rows or missing QC checkboxes.

**Even a fully complete valid CSV produces `verifiedIndependentHumanTeacherSignoff=false`**: the file is not an authenticated human signature. A separate trusted-identity check and human academic review of exceptional cases must occur before changing official approval records.

## Step D — After verified return

1. Independently confirm the teacher's actual identity, expertise, decisions and source scope; keep the private attestation outside public GitHub and student records.
2. Update the authoritative item-level decision register in a **separate reviewed GitHub PR**, referencing a non-sensitive evidence locator or verified reviewer ID with consent; preserve V389/V390 historical immutable records.
3. If any item is revised again or held, leave it out of student practice. Proceed only with eligible independently authored originals, subject to explicit owner release authorization.
4. Run all question-bank, test-builder, scenario-group, source provenance, mobile and security regressions. Update live counts from the actual runtime, not from teacher-review draft totals.
5. Continue Unit 10 content-development preparation independently of this hold; do not freeze unrelated work.

## Status and security

V392 is an **automation of the preparation and verification workflow**, not proof of a qualified reviewer being appointed or a student-visible academic release. Do not put reviewer names, credentials, signed files, confidential feedback or student data in a public pull request. AI-only review remains labelled `AI-preflight`; the teacher decision and authorized publication are separate gates.
