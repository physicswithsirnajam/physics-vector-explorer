# V319 — GitHub merge protection and CI queue reliability

## Findings verified from GitHub (29 November 2026)

- PR #421 (V318) is merged and `main` at merge commit `aaec666b5302c8e0b7c9baceafcb25f2b4b6240d`.
- GitHub REST reported `branches/main.protected = false` and repository rulesets returned an empty list.
- After that merge, GitHub had **126 post-merge workflows queued**; across other recent commits, **more than 1,700 workflows were queued** and about 140 were in progress. These are a backlog, NOT evidence that V318 passed.
- Existing browser result feedback in `practice-engine/index.html` still said **42 Unit 7 MCQs and 2 enrichment**, while the merged manifest, adapter and guide had **54 and 4**. V319 corrects that result-page note.

These are observations of a particular moment, not a promise about future check counts.

## What V319 changes (only after green checks and merge)

1. Introduces **Grade XI Merge Safety Gate / repository-invariants**, triggered on **every pull request** and **every push to main**, without `paths` restrictions. Its lightweight check verifies:
   - current Unit 1–6 core total, Unit 7 provisional count, Grade XI public total, source registry and catalogue agree;
   - latest Unit 7 adapter is loaded in actual builder AND engine;
   - student guide totals, resource drawer eligibility and in-test academic caution match current release;
   - retained original NBF exercises, separate Unit 8 lesson-only state, and student safety restrictions;
   - Unit 7 Class Test, official individual SLO certification and Firebase grade saving stay disabled;
   - Topic 7.3 original Q29 source-preserving derived fixed-load correction is still present;
   - V318 source-key runtime/numerical checks and V312 historical first42 integrity are still passing.
2. Adds workflow-level `concurrency` to **ten** repeatedly triggered high-impact Unit 7, navigation and science/PDF workflows. For a new commit to the **same PR**, prior in-progress PR runs can be cancelled. For main pushes, the group preserves currently running validations while avoiding a series of obsolete pending runs. This is **not a blanket disablement of browser or science tests**; the same tests still execute on the newest revision.
3. Repairs the stale live Unit 7 student-result caution to **54 provisional MCQs including four enrichment**, with the corrected Q29 repeated-extension principle.

### What is not changed

- No question stems, source keys, answers, scientific calculations, SLO mappings or Firebase security policy are amended by V319.
- The academic/source distinctions remain: 2,250 Units1–6 + 54 provisional Unit7 = **2,304** published browser-practice items; 186 original Unit7 topic questions and 34 original NBF exercises still held; zero graded Unit7 or released Unit8 question bank.
- Concurrency does **not** retroactively cancel all earlier queued runs. It starts applying as updated workflow versions are scheduled. More workflows can be optimized in separately reviewed, smaller batches after this gate is established.

## Important: the owner must enable GitHub branch protection once

The GitHub connector available to this assistant **cannot write GitHub branch-protection or repository-ruleset settings**. A read attempt on `GET /branches/main/protection` returned **403 Resource not accessible by integration**; an unrelated file commit would NOT create real protection. No private access token should be pasted into ChatGPT.

**After V319 is merged and its new workflow has produced a successful check**, the GitHub repository administrator should:

1. Visit <https://github.com/physicswithsirnajam/physics-vector-explorer/settings/branches>.
2. Select **Add classic branch protection rule** (or its equivalent in current GitHub UI).
3. Set branch name pattern **`main`**.
4. Enable **Require a pull request before merging**. For a sole contributor, **do not** initially require approving reviews from someone else, which would block self-authored PRs.
5. Enable **Require status checks to pass before merging**; locate and select the GitHub Actions check named **`repository-invariants`**, under workflow **Grade XI Merge Safety Gate**. This is the *only* new always-on check required initially. Add other checks only when they really run on **every PR** (path-filtered checks can become permanently pending on unrelated PRs).
6. For additional safety, **prevent force pushes**, **prevent branch deletion**, and use **Do not allow bypassing the above settings** (or equivalent administrator enforcement).
7. In the initial high-queue environment, leave **Require branches to be up to date before merging** unchecked unless there is a specific compliance need; otherwise frequent updates can trigger additional expensive validation cycles. This is a throughput choice, not weaker source-key integrity testing.
8. Select **Create** or **Save changes**. GitHub should thereafter show `main` as protected. Verify on the next test PR that the merge is blocked while `repository-invariants` is pending or failing.

In **Settings → Actions → General**, inspect any existing execution/billing or repository policy restrictions if runs remain queued unexpectedly. Do not change broad permissions simply to clear the queue. When a run fails, inspect its logs and fix the genuine issue.

**Security note:** protection does not replace scientific accuracy review. Only the user can actually save the repository's administrative settings through GitHub's Settings UI or an independently authorized GitHub administrative tool. Assistant claims of protection must be verified with the GitHub branch metadata; do not mistake a workflow file for an enforced branch rule.

## Release handoff and required check

V319 should not merge until its own **repository-invariants** check and all other applicable checks are green. The pull request's new always-on check may first appear after GitHub processes the queued PR workflow. The user should send a screenshot if the branch-protection rule options differ, rather than sharing account secrets.

Reference: GitHub documentation on [branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule) and [GitHub Actions concurrency](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency).
