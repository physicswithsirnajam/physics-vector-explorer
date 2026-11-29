# V300 — Unit 8 local-only private teacher review receipts

This is a real OFFLINE local workflow for safely preparing evidence receipts, not another school-approved answer key and not another 168-row duplicate of V291.

V299 has exactly **64 Unit 8** separate review identities: 50 original NBF exercises and 14 separately authored alternatives. V291's **168** human gates include **144** academic PENDING and **24** owner HOLD. All 64 scored releases remain held.

## Local teacher steps
Open the cloned project in a terminal. First create a private, access-controlled folder OUTSIDE the GitHub repository. Replace the example path with your own absolute private location, and run:

~~~bash
node scripts/grade11_unit08_v300_private_receipts_offline.cjs --init "/absolute/private/folder/grade11-unit08.teacher-private.json"
node scripts/grade11_unit08_v300_private_receipts_offline.cjs --audit "/absolute/private/folder/grade11-unit08.teacher-private.json"
node scripts/grade11_unit08_v300_private_receipts_offline.cjs --self-test
~~~

On Windows use a valid absolute path outside your repository, such as D:\TeacherPrivate\grade11-unit08.teacher-private.json. Create that private directory first. Init refuses to overwrite existing files and uses owner-only 0600 permissions where supported. The command refuses init/audit paths inside GitHub, including symlinked parent paths. Do not store actual private reviewer evidence in the public code repository; encryption and OS folder security are still your responsibility.

The private template begins with **4 shared bundles** and one record for each of **64 items**, each with 6 initially null evidence fields (**384 slots**). The six fields represent: full original NBF or separately authored question; full actual FBISE theory Summative SLO and cognitive text; qualified Physics teacher scientific check; independent second human scientific check; exact signed source-exclusion ruling or candidate solution/marking; and separate owner item-release decision.

If a real record exists in secure storage, a reviewer may enter only its private reference. The local --audit validates the 64 stable source/candidate IDs, fingerprint, four bundles, six-field whitelist, and provenance. It prints aggregate counts only and NEVER logs private paths, evidence reference strings, student information, reviewer identities, signatures, scan contents, or teacher keys. Even all six fields filled DOES NOT authenticate a teacher, scientific correctness, official outcome, or owner approval. No student scoring or publishing command is available.

Only original publisher items may have a non-scored source disposition: RETAIN_UNSCORED, DISCUSSION_ONLY, or EXCLUDE_AS_SCORED. Independent authored candidates cannot change the original source disposition. Forged approval status, answer letters, unknown cases, duplicate or missing items, changed candidate/source relationships and a wrong source PDF SHA all fail closed.

The full original NBF printed pages 150–153 and actual complete FBISE outcome texts have NOT been freshly reopened in V300; prior audits inform the queue. Preserve the printed FBISE P-12-C-01 anomaly as printed, not an unverified correction. Qualified human science, direct authentic theory Summative/cognitive eligibility, independent second review, exact signed key and owner decision remain essential. A GitHub CI green result does not provide them.

New public files: contract, this guide, offline CLI, synthetic local tests, inherited GitHub Actions, and Git ignore patterns for teacher-private names. Git ignore helps avoid accidental commits but is not a guarantee against forced adds. CI tests fake temporary receipts outside the repository and deletes them; no real private teacher file is imported or uploaded.

Unchanged: 2,250 pinned Grade XI Unit1–6 MCQs, 59 learning resources, sidebar, Build Your Test, Firebase/auth, teacher roles and student results. Units 7 and 8 remain planned and not-published with zero scored questions.

Proposed V301: request actual qualified source/page/framework/reviewer proofs privately, if available, before making any academic release decision. Do not mistake additional automated paperwork for human review.
