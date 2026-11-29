# V312 — FBISE Grade XI Unit 7: source-reviewed 12-question ungraded Test Builder release

## Official basis

FBISE *Assessment Framework and Model Question Paper, Physics Grade XI, Curriculum 2022–23 / Inclusive Scheme of Studies 2024* (user-provided source, SHA-256 `b32750bffe85fb1515ab88c97def4bea78a3a5993294bb20c47d266521c05950`). Unit 7 theory SLO rows are on **PDF pages 10–11 / framework printed pages 4–5**. The **seven P-11-B-22 through P-11-B-28 SLOs are summative theory**; parent cognitive levels are: B22 Understanding, B23 Understanding, B24 Application, B25 Understanding, B26 Understanding, B27 Application, B28 Application. The **model paper has 80 MCQs × 0.5 = 40 marks**, half the 80-mark theory paper.

This authoritative source does **not** certify any individual user-authored question or remove the distinction between a summative *SLO* and a provisional self-practice *question*. V312 keeps `sloCodes:[]` and `cognitiveLevel:"Unspecified"` in the live browser runtime, while storing proposed SLO and item-cognitive mappings separately and explicitly as **uncertified** study metadata.

## What the owner authorized

The owner explicitly requested source/framework verification and granted authority to update the portal on **29 November 2026**. The original revised V310 teacher draft was reviewed privately with V311 source fingerprint checks; it records **12 source-key-supported science decisions** and **10 core / 2 enrichment scope recommendations**. The JSON includes private reviewer data and is **not committed**. The original three user-authored keyed Unit 7 Word documents were previously byte-verified against their V154/V168/V173 QC hashes. V308's original 12 stems, A–D choices, keys, explanations and source row SHA hashes are **unchanged**; V309 teacher decision register remains a historical preliminary, pending named independent-science/cognitive certification.

**Authorization scope:** Owner-authorized browser Learn & Practise only. No secure exam, official mastery certification, school-scored eligibility or Firebase result saving. This is not a qualified external science examiner's official certificate.

## Exact release

- Previously live: 2,250 provisional MCQs in Units 1–6 plus **30 Unit 7**, total 2,280.
- Newly available: **12 additional original Unit 7 MCQs**, four from each of Topics 7.1, 7.2 and 7.3.
- New live total after merging: **2,292** MCQs; **Unit 7 = 42**.
- New batch classification: **10 core practice, 2 enrichment**: Topic 7.1 original Q25 and Topic 7.3 original Q26.
- Q26: original source key **A** remains, but no verified specific FBISE SLO; its possible graph relationship is not automatically assigned B25 (experiment) or B27 (work/area).
- Q27: original source key **C** remains; candidate individual MCQ-level **Understanding**, while parent SLO P-11-B-27 is officially **Application**. These are different layers, not conflicting official certificates.
- All additional items are still **ungraded**, **unclassified** for individual SLO/cognitive filters, without grouped scenario sets. The source figure caution remains conspicuous.
- Remaining unpublished Unit 7 **198 original topic MCQs**, plus **34 original NBF end-of-unit exercise items**. Unit 8 MCQ bank remains **zero**.

## Implementation

The original V55 core adapter, V306 Unit 7 first30 adapter and source files are immutable. A **new V312 additive source adapter** loads them first, reads the untouched V308 inactive bank and public redacted V312 receipt, verifies original row fingerprints, exact original item IDs, proposed-vs-certified distinctions and release flags, then exposes only the selected 12 more as provisional browser practice. The V312 receipt publishes no reviewer name or private teacher comments.

The student Test Builder, practice-engine, student guide, sidebar, manifest, catalogue, Unit 7 resource status and learning quick access agree on 42 Unit 7 and 2,292 overall. The portal's new **FBISE Unit 7 SLO guide** distinguishes official parent SLOs from the unofficial item-level study suggestions.

The practice engine clearly labels the two added enrichment questions and highlights the two force–extension axis cautions. Unit7 test sessions continue to suppress cloud grade saves, class tests, named SLO filters and formally scored outcomes. Print/PDF watermarks, case safety and old Unit1/2 progress behavior are retained.

## Final verification and release gate

1. `node scripts/test_grade11_v312_unit7_review12_browser_bank.cjs` proves all 2,292 source questions exist, original first30 are byte-content intact in their fields, all 12 additional keyed original rows match their inactive originals, source option letters are valid and there are no duplicate IDs.
2. Chromium `scripts/test_grade11_v312_unit7_full_browser_release_qa.cjs` performs real 4/10/20/30/40-question Unit7 and mixed tests, feedback, print watermark, mobile, zero cloud saves, and rejects an invalid 60-question Unit7 request plus summative, named SLO, Class Test and Unit8 routes.
3. Historical workflow assertions tied to 30, 2,280 or 210 must be updated with **separate historical-baseline assertions**, not deleted or disabled. Do not merge while any required check remains red.

After merge, student-facing tests are **provisional self-practice only**. Any true secure or officially scored FBISE examination release requires another academic certification and permission workflow.
