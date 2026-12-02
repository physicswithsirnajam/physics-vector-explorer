# V387 — Early activation contract for every new Grade XI unit

**User-requested behavior:** Whenever a new NBF Grade XI unit is added to the source/study pipeline, enable its unit selector and all discovery surfaces immediately, then grow its student bank with independently reviewed original items through separate short merge batches.

## Two distinct thresholds; no fake counts or approved publisher keys

1. **Source-only intake and visible progress.** When textbook/guidebook intake starts, publish the chapter's Learning Desk/progress badge, sidebar and Exam Quick Access directory, and show the new unit as **in preparation** with an accurate count of **0 student-bank MCQs** until any suitable independent MCQs are authored. Such a selection must explain why a test cannot start; a mixed request must **not** silently omit the empty unit. Indexed publisher question positions are **not** public practice MCQs.
2. **First original practice publication.** Once a small truly original bank has undergone science/choice rationale and curriculum boundary QC, enable its runtime loader and **checked unit selector**, including single-unit and arbitrary mixed combinations (not just adjacent chapters). Mark **Learn & Practise only, ungraded, provisional**, and show the actual bank length; do not mark official per-item summative approval.
3. **Incremental growth.** Each new approved-for-public-self-practice (not school-scored) batch increases the runtime count and shows in the sidebar, Learning Hub, Exam Quick Access and Builder without waiting for completion of all exercises. The builder may offer 4/10/20/30/40/60 request options, but launches only supported test sizes; if a unit has fewer MCQs than the requested count or too few complete stimulus sets, it displays a **specific capacity explanation** rather than inventing questions.
4. **Every combination tested.** The planner must require **at least one eligible MCQ from every chosen unit**, including the troublesome Unit 6 in mixed practice. If selected-unit count exceeds requested MCQ count, fail closed. Test the unscored browser practice engine, source-context integrity, older unit combinations, and mobile/desktop views with every addition.
5. **Separate authority:** Qualified human teacher science signoff, publisher rights clearance, official individual-SLO certification, school scoring and cloud result saving are distinct future gates. Never infer these from a merged GitHub PR or the existence of a reference index.

## V387 current state (an additive original Waves starter)

| Inventory | Count | Source / eligibility |
|---|---:|---|
| Unit 1–8 live provisional browser bank (legacy V386 baseline) | 2,364 | Preexisting public self-practice |
| Unit 9 **new independent authored** provisional live practice | **24** | 16 standalone + two full four-item scenarios, all with four-option rationales |
| Current live Grade XI total | **2,388** | Runtime counts; not necessarily certified FBISE examination items |
| Unit9 guidebook visually indexed publisher MCQ source positions | 202 | Original source IDs only; **not published as practice** |
| Unit9 original textbook end-exercise MCQs | 11 | Separate publisher items; **not published in new starter** |
| Unit9 official Domain D SLO metadata reviewed | 21 (17 Summative, 4 Formative) | Metadata verified; **zero individual item certificates** |
| New school-scored or Firebase-reported question outcomes | 0 | Explicitly blocked |

The historical `grades[11].totalPublicBrowserPracticeMcqCount=2364` and frozen `provisionalBrowserPracticeAdditions` list in `question-bank/manifest.json` are retained as the *V386 snapshot* because dozens of past source-only regression tests intentionally check it. From V387 onward, `grades[11].currentLiveBrowserPracticeMcqCount=2388` and `liveEarlyAccessOverlays` are the active additive runtime count contract. The live builder counts Unit9's fetched questions rather than trusting a hard-coded display number. Older tests must not be rewritten into false statements about what was live at V386.

## Acceptance tests for V387 and future Unit10 activation

- Unit 9 deep links `build-your-physics-test.html?unit=9` and `?units=6,8,9` open with the correct checked boxes and the **actual 24-question count**.
- All nine selected chapters are visible and selectable; twenty questions can include all nine; four questions **cannot** fairly cover nine units and must not launch.
- Unit9 alone supports 4/10/20 original MCQs; 30/40/60 remain visible choices but return an honest "insufficient" message until the bank grows; no repeat/fabricated questions.
- A four-item scenario request keeps the entire common situation and all questions together. A scenario-only mix that includes Unit6 is blocked because no complete Unit6 scenario set has been released.
- A test containing Unit9 **never emits an authorized cloud-save event**; browser result feedback/print is not an official school grade.
- The Waves Learning Desk, Unit9 Exam Quick Access entry, Learning Hub card and common resource drawer link are all public and relevant.
- Original NBF textbook/guidebook source MCQ stems, options, publisher key letters and protected scanned pages remain outside the independent public starter bank.

**Next action:** Increase Unit9 bank count with independently authored, choice-audited straight and scenario questions, then apply the same *source-progress-first, original-bank-when-ready* activation model to Unit10 as soon as the user provides its full source files. Do not wait until the unit's entire question bank is completed.
