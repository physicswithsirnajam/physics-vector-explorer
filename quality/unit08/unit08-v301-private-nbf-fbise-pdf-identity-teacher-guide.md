# V301 — Offline source PDF identity check, before any academic approval

**V300 merged**. V301 provides an executable local preflight. It does not inspect original questions, verify teacher signatures, authenticate FBISE full SLO wording or approve any student scores.

## What the original repo records actually establish

**NBF Grade XI textbook**: V224 recorded SHA-256 `00cb6a4ac522ee1819d1b6d2384a152d3bd5b1035e2eb8fe8976e7453070f1fe`. The Unit 8 original exercise pages are 150–153. A byte-for-byte match proves identity relative to that recorded PDF, NOT that a teacher reviewed every question, figure, all options or the publisher's printed answers.

**FBISE HSSC-I PDF**: V224 names `11_Physics_HSSC_I_model_paper_50_percent(10).pdf`, with relevant PDF pages 12, 13 and 14. It does **not** store an independently trusted SHA for the PDF. Basic PDF structure and a SHA calculated from an unverified candidate file are not evidence of official FBISE identity. Preserve the as-printed `P-12-C-01` code anomaly.

## Run privately from your cloned project

Store your actual textbook and official framework PDFs in an access-controlled directory **outside the GitHub checkout**. Example Windows commands (replace these with real paths):

```powershell
node scripts/grade11_unit08_v301_private_pdf_preflight.cjs --verify --book "D:\TeacherPrivate\NBF Grade XI Physics.pdf" --framework "D:\TeacherPrivate\FBISE HSSC-I Physics Model Paper.pdf"
```

When no independently authenticated framework hash is provided, the output is `PDF_STRUCTURE_ONLY_UNANCHORED_OFFICIAL_IDENTITY`, which is deliberately NOT a pass for official identity.

If a trusted, independently obtained 64-hex official document hash is already available, optionally run:

```powershell
node scripts/grade11_unit08_v301_private_pdf_preflight.cjs --verify --book "D:\TeacherPrivate\NBF Grade XI Physics.pdf" --framework "D:\TeacherPrivate\FBISE HSSC-I Physics Model Paper.pdf" --framework-sha256 TRUSTED_OFFICIAL_SHA256
```

To calculate your *local candidate* FBISE PDF hash for comparison with a separately trusted source (this alone authenticates nothing):

```powershell
node scripts/grade11_unit08_v301_private_pdf_preflight.cjs --fingerprint-framework "D:\TeacherPrivate\FBISE HSSC-I Physics Model Paper.pdf"
```

No PDF bytes, file paths, source images, private reviewer names, key/rubric material or page content are sent to GitHub. The code reads PDFs in bounded chunks and checks shallow `%PDF-` and `%%EOF` markers, not page counts or source contents. Symlinked routes into the repo are refused. No network service or external package is used.

## Still requires real qualified human review

After verifying file identities, a qualified Physics teacher must actually inspect the original printed NBF pages **150–153**, and complete official FBISE HSSC-I PDF pages **12–14**, including precise Summative theory, formative/PBA and item cognitive level. A second qualified reviewer must independently check the physics, every question and options/subparts, original source defects, and separately authored alternatives. Signed teacher solutions/keys and individual owner release decisions must be stored in controlled private storage, not GitHub.

The existing V299 review scope is **50 textbook originals plus 14 independent candidates = 64 identities**; the earlier V291 workflow has **168 gates: 144 academic pending, 24 owner HOLD**. No new actual textbook/FBISE files or teacher signatures were provided in V301. There are still zero approved Unit 8 scored questions.

All current **2,250 Grade XI Units 1–6 MCQs** and **59 resources** remain intact, as do sidebar, Build Your Test, Firebase/auth, teacher roles and saved student results. Units 7/8 remain `planned`, `not-published`, zero scored.

**V302 should require actual teacher-verified official source provenance and independent human evidence before any academic publishing.** Further green CI checks alone are not academic approval.