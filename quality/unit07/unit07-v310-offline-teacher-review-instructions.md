# V310 — Offline teacher review packet: 12 NEW Unit 7 staged MCQs

V309 (PR #412) is merged. The 12 V308 source-matched questions (four each Topics 7.1–7.3) remain **inactive, unpublished and awaiting independently recorded teacher approval**. V310 creates a *real self-contained HTML teacher packet*, not a public student website page or a revised question bank.

## How to review without installing software

1. Open the V310 PR’s **Actions** run after all checks are green.
2. Under **Artifacts**, download **grade11-v310-unit7-12-offline-teacher-review**.
3. Unzip, then open **unit07-v310-teacher-review.html** in an ordinary web browser (including without internet).
4. For each of 12 original questions, inspect all four options, click **Show original source answer and explanation**, review the preliminary V309 recommendation and textbook page reference, and select a science/key decision, scope recommendation, proposed cognitive level and any SLO/teacher note.
5. Choose **Export local draft decisions (JSON)**. This creates **unit07-v310-teacher-draft-decisions.json** on the teacher’s device. The file contains original source IDs and row fingerprints plus manually selected recommendations; it does *not* contain answer keys, original stems or explanations.
6. The exported file is **explicitly not approval**. It does not upload, save results to Firebase, issue certificates, sign off source questions, or publish student MCQs. For a later formal decision, the teacher/owner must independently review the completed draft, any requested amendments and SLO evidence before a separate controlled release PR.

The default packet is *not a signed checklist*: all 12 decisions start blank. Teacher name/date are optional for draft export. Source keys are deliberately hidden until clicked. Offline review file generation is restricted to a path **outside** the deployable repository; the GitHub workflow artifact expires after 30 days.

## What the V310 packet preserves

- **12 original** source question IDs, stems, original A–D option wording, source author answer letters and explanations as stored in V308 (no silent changes).
- Topic and printed NBF textbook page references. Each question carries the archived exact row fingerprint, without bundling private Word or textbook scans.
- All **eight optional teaching/wording refinements** from V309, and **two mandatory teacher-facing cautions** concerning printed Figure 7.14’s inconsistent force–extension axes.
- Explicit *pending* school-scored, teacher-science and official SLO/cognitive decisions. The optional V309 cognitive candidate is only a proposed label, not certified.

## Security and release gates

Build Your Test remains at **2,280** provisional MCQs (2,250 Units 1–6 + first 30 Unit 7). Unit 8 remains at **zero live MCQs**. This PR does not modify the original V308 staged question bank, V309 QC register, V306 live practice adapter, manifest, catalogue, Firebase, accounts or student history.

CI validates exact source fidelity (12 IDs, 48 original options, original keyed explanations), proper HTML escaping, absence of remote dependencies, refusal to write into the website checkout, and genuine Chromium interaction: topic filtering, hide/reveal source keys, recording decisions, local draft JSON export, mobile overflow and print styling.

**Next:** a qualified human teacher’s decisions on all 12 source questions, textbook scope and individual SLO/cognitive classification. Only separately and explicitly authorized, academically reviewed questions may enter a future new provisional **ungraded** practice release. School-scored/official certification is a distinct gate.
