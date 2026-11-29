# V302 — Real Unit7–8 lesson discovery and the newly supplied Unit7 guidebook

## Source receipts, inspected now
- Teacher supplied scanned **College Physics Federal XI / Chapter 7 Physics of Solids** guidebook, 19 photographed double-page spreads, with Chapter7 printed pages about **213–252**; SHA-256: `b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a`.
- Two independently supplied NBF original Unit7 textbook scans, 15 pages each: `0f6f5d63c26e44d49ada6eef730ea73e99e3bd2331324701953683644125b8d9` and `08e20e2e3768134cf2eecd5379aa175f9777d1f0efcf18ea984cd8ad2c80d892`.
- These were read privately for page-level comparison. **No scans or publisher text are copied into GitHub.** Guidebook is a secondary reference, not a substitute for NBF original and official FBISE SLOs.

## Specific mathematical discrepancies, teacher attention mandatory
| Original NBF exercise | Guidebook pages | Source-grounded finding | Teacher decision |
|---|---|---|---|
| Numerical 7.1 | guide p250 | Guide calculates 13.0 kg using the prompt's 2.0×10^11 Pa value, but **5.2 kg** using its separately discussed textbook Table 7.1 shear modulus of 8.0×10^10 Pa. Diagram/physical nail-bending model requires qualification. | PENDING |
| Numerical 7.2 | guide p250–251 | Guide rounds to 2.3 mm; original answer hint 2.29 mm; consistent at stated precision. | PENDING formal signoff |
| Numerical 7.3 | guide p251–252 | Guide uses **0.91×10^11 Pa** for brass in its numerical substitution despite the printed prompt's 1.0×10^11 Pa, and a displayed line mistakenly shows **1.5 m for brass** despite the 1 m prompt. Based on the original given data, total extension ≈2.695×10^-4 m and strain energy ≈0.01086 J. Guide reports ~2.8×10^-4 m and 0.01117 J, original printed hints differ too. | COMPULSORY independent corrected working |
| Numerical 7.4 | guide p252 | Guide gives **60.75 J** for A=90 mm², L=3m, σ=300 MPa, Y=200 GPa, consistent with U=(σ²/2Y)AL. Original printed hint 121.5 J is inconsistent by factor two. | COMPULSORY source answer-hint clarification |
| Numerical 7.5 | guide p252 | Guide gives about **2.55×10³ Pa** for 500 N and **diameter 50 cm**; original hint ~2.5×10⁵ Pa is inconsistent by a factor ~100. Confirm source literal diameter; do not silently change centimetres to millimetres. | COMPULSORY source answer-hint clarification |

Guide p244 short-answer discussion says "stress and strain are all positive quantities" in deriving energy. This is not a generally valid sign statement for compression. The usual linearly elastic stored energy is nonnegative for matched signed stress/strain, but the guide's explanation needs qualification. Additional page-level answer validation remains PENDING. The guidebook is largely readable at the numerical/exercise pages; ask for targeted recapture if exact symbols/options cannot be resolved, rather than demanding the entire chapter be rescanned.

## Student-facing fix — V302
Current public source lists Unit7 three HTML lessons (7.1–7.3) and Unit8 ten lessons (8.1–8.10), with two and four simulations respectively. However Learning Hub and five-stage global drawer had still listed them under "Upcoming". V302 derives **study-only** resources from already grounded `learningPreviewHref` and `additionalLearningPreviews`, including the real per-topic URLs; Unit7/8 now receive their own discoverable unit panels.
These are **not approved automated assessments**; keep `status=planned`, `assessmentStatus=not-published`, `questionBankCount=0` for both. Test Builder retains Units1–6 and **2,250** MCQs. The 59 global catalog resource records stay unchanged. No Firebase, student results, keys, source MCQ stems, rights or teacher role changes.

## Next practical stage
- Verify teacher's original separate keyed Unit7 Topic7.1, 7.2, 7.3 80-question sources and exact documented compulsory errors; prepare an importable scientifically reviewed subset with original figure/stimulus intact, full answer checking and direct FBISE summative theory SLO mapping. Unit7's 240 authored MCQ first-pass queue and 34 textbook exercise records are NOT yet a released bank.
- Build Unit8 student MCQ coverage across all 10 topics; its 50 original textbook exercises + 14 unapproved independent alternatives do not amount to a complete broad topic MCQ bank.
- Give teachers an honest distinction between available public lessons and still-withheld scored Test Builder bank. Academic signoff must be real, not inferred from green CI.


## Confirmed guidebook identity and future reference tag
Official bibliographic metadata from the separate 13-page front-matter/cover scan: **All in One College Physics 11 (Federal & AJK)**; authors **Rao Asif and Imran Abid**; publisher **College Publications, Pakistan**; **12th Edition (2026)**, identified on PDF page 3. Register it under **`GUIDE-PHY11-CP-2026-12E`** in `quality/reference-sources/physics11-college-publications-allinone-2026-ed12.json`. The 13-page scan's SHA-256 is `9f4ec1cb61b935e3aa64a57a081170280858dc3af05c6c336c85c6d4267a5a31`.

Retain the original NBF textbook as primary source and a separately authenticated FBISE framework as official assessment source; this commercially published guide is secondary evidence only. Its reproduced/advertised 2026 50% MCQ/50% descriptive model-paper pages are publisher assertions, not independent official FBISE approval. Do not commit uploaded guidebook page images or copy publisher question sets.
