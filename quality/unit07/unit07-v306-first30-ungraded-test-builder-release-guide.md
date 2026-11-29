# V306 — First 30 Unit 7 MCQs in Build Your Physics Test

**Owner permission:** On 29 November 2026, the owner explicitly authorized release of the 30 source-screened Unit 7 MCQs for provisional, ungraded student self-practice, including use in the Build Your Test data bank. This is **not** independent qualified physics review, official FBISE item-level SLO/cognitive certification, secure exam approval or school-scored release.

## What is new

- **Actual live Unit 7 practice bank:** Topics 7.1, 7.2, 7.3 each contribute ten original keyed MCQs. New `shared/practice-bank-unit7-v306.js` wraps the **unchanged V55** central adapter; it validates the unchanged V303 staging bank and separate explicit V306 release receipt, then activates exactly 30 original source-matched questions **only in browser self-practice**. Original key letters, options, stems, explanations and source identifiers are preserved. It does not rewrite staged material or unreviewed originals.
- **Build Your Test and real practice-engine routes:** Select Unit 7 only or any mixed selection of Units 1–7. Unit 7 is eligible only in **Learn & Practise**, using **All learning outcomes**, **Unclassified in source**, no specific SLO, and a feasible number of questions. Question counts 4, 10, 20, 30 work for Unit 7 alone in ordinary random mode; its current 30 are independent, not shared-stimulus groups. Mixed-unit planner now accepts Unit 7 while preserving complete groups from earlier banks.
- **2,280 published provisional MCQs total:** Original 2,250 Units 1–6 unchanged, 30 newly included from Unit 7. Unit 8 remains 0. Source inventory retained: remaining 210 of the 240 Topic7.1–7.3 bank and 34 end-of-unit exercise questions are **unpublished**.
- **Academic honesty:** Unit 7 questions keep `sloCodes:[]`, `cognitiveLevel:Unspecified`, `assessmentClassification:summative-topic-provisional`, `boardEligible:false`, `schoolScoredEligible:false`. Summative-only/formative-only and named SLO filters **do not falsely treat** the 30 as verified question-level SLO items. Standalone questions do not pretend to be grouped scenarios.
- **Cloud-grade restrictions:** Sessions including Unit 7 do not dispatch a `psn:practice-finished` event and do not import the Firestore `attempt-sync.js` module; its existing allowlist remains Units 1–2 only. Results are local browser learning feedback/print view, **never a school-scored exam or cloud record**. The optional existing browser recent-question-ID feature remains a repetition aid, not a grade record.

## Before merge

CI must pass **Grade XI V306 Unit7 First30 Owner-Authorized Pilot** and the repository's inherited **App Check reporting launch lock**, plus any other required checks. V306 CI loads actual source banks through the old central adapter and new overlay, verifies 2,280 unique IDs, original 30 source keyed rows, mixed planner counts, no cloud saving and expected SLO filters. It is code-level regression and Node source tests; manual browser verification is still worthwhile.

## Teacher browser smoke-check after deployment

Open **Build Your Physics Test**. Select Unit 7 and Learn & Practise / All outcomes / Unclassified. Start 4, 10, 20, and 30 questions, checking explanations and Unicode symbols. Repeat with Units 1 + 7, and Units 1–7 (at least 10 questions), ensuring every selected unit appears and no orphan shared-situation questions arise. Verify that Unit 7 is absent from the launchable **Class Test** and official/full modes, Unit 8 remains disabled, specific SLO/summative-only filters cannot show unverified Unit 7 MCQs, and Unit 7 progress has **no Firebase Save**. Check print watermark and mobile layout.

**Next:** expand Unit 7 in small keyed/science-screened batches from the remaining 210, check 34 original NBF exercises separately, and prepare an authentic Unit 8 source bank. Do not label unreviewed source items “approved” merely because an import test passes.
