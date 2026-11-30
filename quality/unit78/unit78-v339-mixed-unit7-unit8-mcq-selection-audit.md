# V339 — Grade XI Unit 7 + Unit 8 combined MCQ practice, source and scoring-safe fix

## User-observed defect

On the live site after V338 Pages deployment, the owner verified that selecting **Unit 7 and Unit 8 together** did not produce an expected working joint test, even though both units are independently available. This is a legitimate regression gap: earlier tests mostly checked each unit separately; **no dedicated end-to-end browser test covered the exact 7+8 selection through quiz completion.**

Source inspection also exposed a concrete bug in the shared allocator: in `shared/multi-unit-planner-v56.js`, the planner demanded `dp.get(count+':1')` (at least one shared-scenario group) in **grouped mode** as well as scenario-only mode. The same requirement in the *single-unit* group planner prevented a grouped Unit 7 test from starting, although Unit 7 legitimately contains independent questions and no complete scenario. For a four-item quick check across 7 and 8, a full four-item Unit 8 scenario would consume all available slots, leaving zero from Unit 7, so previous grouped mode incorrectly rejected the **valid** two-and-two independent-question allocation.

This differs from **scenario sets only**: Unit 7 has zero complete scenario groups. It is academically impossible to build a genuine scenario-only test that includes both units. That mode must fail with a clear, actionable explanation; it must NOT invent linked scenario context for Unit 7, or silently ignore the selected unit.

## Fix design

1. **Shared allocator:** treat a grouped test as "preserve all scenarios you actually choose" rather than "must choose a scenario". Prefer an allocation with a full U8 scenario whenever the question count fits, but permit scenario-free independent MCQs when no full group can fit while including every unit. Scenario-only remains strictly locked if a unit has no complete scenario groups.
2. **Single-unit planner in both Builder and Engine:** permit zero chosen scenario sets for `grouped` arrangement, so a Unit 7-only grouped request also works; scenario-only still requires a complete group.
3. **One-click preset:** Add **Mix Units 7 + 8** to the builder. It selects exactly Units 7 and 8, default 20 MCQs, ungraded Learn & Practise mode, `All outcomes`, grouped with intact scenarios, balanced allocation, no individual SLO filter, and all cognitive levels enabled (including `Unspecified`). It does not alter official board/class-test release controls. A direct `?units=7%2C8` URL remains supported without requiring the button.
4. **Score-save safety:** Prevent the practice-finished event even for tests containing provisional Unit 8 alone, as well as those containing Unit 7. The Firebase result-save adapter separately retains its own exclusion of 7 or 8. This change is defence in depth and does not alter existing Units 1–6 rules.
5. **Source preservation:** None of the 54 V318 Unit7 or 48 V334 Unit8 bank questions are edited. V337's extra twelve Set4 remain standalone, not in the central Test Builder. Original NBF 50 Unit8 end exercises and 14 independently authored alternatives stay HOLD. Central total remains **2,352**, not 2,364.

## Verification requirements

- Dedicated Node planner test: 7+8 random/grouped 4/10/20/60 questions, mixed 1+7+8, Unit 7 alone grouped, expected per-unit contributions, no duplicate or partial scenario group, explicit 7+8 scenario-only impossibility, unchanged question-bank and original-exercise HOLD counts.
- Dedicated full-browser 1280/390/320px journey: direct `?units=7%2C8`, preset button (20 MCQs), grouped allocation, Start practice, iterate twenty questions, confirm both units in the test, complete Unit 8 scenarios of four, submit and read per-unit results, zero cloud-save eligibility and **zero `psn:practice-finished` events**.
- Four-question grouped quick test must include Unit 7 and 8 independent items without breaking a four-question Unit 8 scenario.
- Unit7-only grouped questions must begin.
- Scenario-only selection with Unit 7 must be clearly rejected with a suggested usable mode.
- Existing multi-unit V56 (Units 1–5), V327 navigation, V334 Unit 8 practice, V337 Set4, V338 source and V319 merge-safety regressions must stay green.
- No added school-scored release, official per-item SLO/cognitive certification, new question IDs, secure keys, Firebase writes or student account changes.

## Expected results after merge and deployment

1. Open `/build-your-physics-test.html?units=7%2C8`, confirm **both** units checked and **102 eligible MCQs** with All outcomes + all cognitive levels (54+48).
2. Click **Mix Units 7 + 8** and confirm a ready **20-MCQ ungraded combined test**.
3. Click Start MCQ Practice, complete or submit; the final per-unit report must show both Unit 7 and Unit 8, with no cloud-save button.
4. Confirm `?unit=7` and `?unit=8` still operate individually.
5. If a browser shows older behavior, use Ctrl+Shift+R and `/portal/release-check-v338.html`. Distinguish a passing GitHub PR from an actual successful Pages deployment before declaring it live.

The user-requested "both units" means a **joint test with questions from both units**, never passing an academic hold by emitting only Unit 8 scenarios and omitting Unit 7.
