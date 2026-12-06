# Publication inventory and migration readiness

**6 December 2026, Pakistan time.** Remote `main` is still `21cf9d86d68bc9ca022c2b451669d64e8a456f21`, the baseline of the accepted preparation patch. The rehearsal also uses the unchanged draft PR #548 head `d22c8152d04ebf03aedde032576334649724ae4d`. GitHub reports the existing HTTPS project URL, legacy `main:/` source and no custom domain. The environment API exposes a custom `main` branch rule and administrator bypass. It reports no required-reviewer rule. The live Pages hostname remained behind the workspace proxy's CONNECT 403, so actual public exposure of individual paths and external bookmarks still needs an owner-side check. [Pages settings evidence](https://api.github.com/repos/physicswithsirnajam/physics-vector-explorer/pages) · [Environment evidence](https://api.github.com/repos/physicswithsirnajam/physics-vector-explorer/environments/github-pages)

This report records the original inventory review. The later [draft cutover checklist](CUTOVER_CHECKLIST.md) records the proposed full `quality/` and `docs/` exclusions and the remaining decisions.

## Owner review by resource group

The [machine-readable inventory](publication-inventory.json) assigns all 2,315 tracked files to exactly one group. It lists paths and recommendations without file contents. The classification uses existing website structure, loader calls, catalogue links and recorded release scope. The existing provisional, formative, school-scoring and academic hold rules still apply.

| Category | Count | Recommendation |
| --- | ---: | --- |
| Existing public website resources | 373 | Retain root entry, simulations, unit study and finder routes, media, shared components, blueprint, and referenced browser banks. Keep the linked V338 release-check and Unit 6 figure-verification pages. Preserve public-bank paths, bytes and original release scopes. |
| Public shells with backend-authorized data | 18 | Retain portal and practice entry points, course and secure lesson shells, Firebase Web SDK configuration and browser support modules. Access to protected records depends on Firebase authorization. Keep the project origin and path stable. |
| Development-only | 1 | Exclude the main-tree synthetic emulator client. Keep the mandatory exclusion of the 15 additional files under `local-dev/math-foundation/` when PR #548 is processed. |
| Offline teacher review and academic QC | 834 | Exclude the confirmed offline tools and historical copies in the review policy. Decide as a group whether the remaining 799 QC files should be limited to GitHub source, including working records, source indexes, rights/hold registers and teacher review evidence. |
| Repository infrastructure and tests | 1,070 | Exclude the 1,062 CI, Git, README, server, rules-proposal and test files listed by the policy. Decide whether the eight current engineering/governance docs need Pages URLs. Keep the preparation kit itself out of the future Pages tar. |
| Potentially restricted | 12 | Resolve the audience, rights and authorization of the existing Unit 5 teacher-key and projector route families before any upload. The inventory identifies linked routes, code, style and payload paths only. |
| Uncertain | 7 | Decide the intended audience for the QC dashboard and its two direct data dependencies, the linked keyless exercise-status/worklist pair, and the legacy root manifest and Grade XI Unit 1 bank. Preserve paths while resolving their use. |

### Dependencies that affect the decision

- The Unit 7 browser adapters fetch `unit-07-v303-first30-staged-review.json`, `unit-07-v308-next12-staged-review.json` and `unit-07-v318-next12-original-source-staged.json` and validate the release chain. The Unit 3/4 adapter loads `.b64` bank parts. Keep all these versioned dependencies. The Unit 9 loader uses the QC authorization path as provenance metadata and fetches the approved bank JSON from `question-bank/grade-11/`. [Unit 7 adapters](../../../shared/practice-bank-unit7-v306.js) · [Bank adapter](../../../shared/practice-bank-adapter-v55.js) · [Unit 9 loader](../../../shared/practice-bank-unit9-v387-starter24.js)
- The linked Unit 5 MCQ keys, descriptive teacher page and projector discussion fetch static key banks. The lecturer labels and paced reveal are interface behavior. Any owner decision to keep them in Pages needs recorded permission for public distribution. If the audience is restricted, hold the migration until a separately authorized change handles the linked routes and distributes materials through an authorized service. Removing the JSON alone breaks existing teacher views. The linked Unit 7 worklist is a keyless status tool and needs its own audience decision. [Unit 5 routes](../../../portal/unit-05.html) · [Exam Quick Access](../../../portal/exam-quick-access.html) · [Unit 7 status links](../../../portal/textbook-exercise-status-v216.html)
- The QC dashboard fetches the crosswalk CSV and source-block JSON from its own directory and reads the student course catalogue and bank manifest. The inspected student browser entry points did not fetch `quality/` files. Retiring all QC Pages URLs would also retire the dashboard, old reviewer bookmarks and Pages-hosted source evidence links. If the owner chooses GitHub-only QC, replace the two existing `quality` rules in the review policy with the literal `quality/` subtree. If the dashboard should remain readable on Pages, approve its exact data and dependencies and omit unrelated QC files by exact path or reviewed subtree. [QC dashboard](../../../quality/master-progress/dashboard.html) · [Source and approval register](../../../quality/governance/SOURCE_AND_APPROVAL_REGISTER.md)
- The root manifest and `grade-11/unit-01.json` represent a legacy pair. Its external consumers could not be established. Keep the pair until bookmark and integration review. Current public bank counts derive from `question-bank/manifest.json`. [Legacy manifest](../../../manifest.json) · [Current manifest](../../../question-bank/manifest.json)

### Proposed exclusions and their URL effects

[exclude.review.txt](exclude.review.txt) records the original local rehearsal. The inactive workflow reads the updated [proposed cutover policy](exclude.txt). Refer to the checklist for its separate verification. Removing a path from Pages removes its corresponding project-relative static URL after propagation. This review could not establish whether the current Pages host already returns 404 for particular dotfiles or infrastructure paths.

| Literal rule | Reason and expected effect |
| --- | --- |
| `local-dev/math-foundation/` | Prototypes, test files and build inputs. Removes the prototype URL family. No student route uses it. |
| `local-dev/topic71-teacher-review-v158.js` | Synthetic loopback emulator client used by a local Node server. Removes the static client URL. Offline server runs from the Git checkout can still load it. |
| `.github/`, `.gitattributes`, `.gitignore`, `AGENTS.md`, `README.md` | Workflow definitions, Git metadata and repository guidance. No student browser dependency was identified. GitHub repository documentation and workflow discovery still use the repo tree. |
| `scripts/`, `server/`, `security-proposals/` | Tests, CI tooling, fixtures, local server code and proposed rules. Removes those raw static URLs only. The test and emulator environment still reads them from Git. The existing Firebase browser modules and protected backend are independent. |
| `tools/grade11-unit7-v316-offline-teacher-review.html`, `quality/unit08/unit08-v325-five-original-mcqs-offline-teacher-review.html` | V112 explicitly treats these two pages as offline review tools. Removes their direct Pages bookmarks. Use the authorized review process outside Pages. [V112 scope](../../../scripts/test_grade11_v112_universal_science_print.cjs) |
| `quality/history/` | Archived HTML, bank and governance snapshots for dated release evidence. Removes historic project URLs, including old portal shells embedded in snapshots. Git history and current student routes remain available in their existing locations. |
| `docs/numerical-laboratory/pages-deployment/` | Preparation scripts, workflow example, inventory and runbooks for repository review. Absent from the audited main tree. This avoids copying the kit into the eventual Pages artifact after an authorized merge. |

A narrow source check found no standard private-key PEM markers or Firebase service-account JSON markers in the audited tracked tree. That check does not certify a privacy or rights review. Public practice keys authorized for their existing purpose are distinct from teacher-only or held materials. Store any confirmed credentials, private answer keys or identifiable student data in authorized storage outside public Git. If a real credential is found, revoke or rotate it with the service owner and assess Git history, forks and caches. For restricted academic or student material, stop publication and have the data/source owner assess the public Git exposure and authorized remediation. Exclusion from Pages cannot revoke access to an existing public Git commit.

## Migration gates for the owner

The [cutover and rollback runbook](README.md#owner-controlled-cutover) gives the order of operations. The following are release gates for this inventory review.

1. **Resolve the groups before setting a digest.** Record authorization for the exact public audience and scope of the linked Unit 5 materials. Choose the QC dashboard and docs disposition and check the legacy manifest and teacher-worklist bookmarks. Rehearse the resulting policy against the exact, owner-approved cutover commit. The review tar still contains unresolved paths and is for local verification only. Keep its inventory digest out of the repository variable.
2. **Verify settings with an admin account.** In **Settings → Environments → github-pages**, confirm **Selected branches and tags** permits exactly branch `main` and no tag rule. Add an authorized **Required reviewer**, turn off **Allow administrators to bypass configured protection rules**, and enable **Prevent self-review** when a second authorized operator is available. Check that the reviewer has repository access and can act separately from dispatch where configured. In **Settings → Rules → Rulesets** or **Branches**, inspect active enforcement on `main`, required reviews/checks and bypass actors. Require review of workflow and policy changes. In **Settings → Actions → General**, check workflow/action permissions and allow the pinned GitHub actions used in the example. In **Settings → Secrets and variables → Actions → Variables**, confirm who may change the approval variable. Confirm the owner controls or delegates these roles explicitly. The public API only established the existing environment branch rule and bypass. Branch-protection and Actions-permission reads returned 403. [Environment controls](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
3. **If the reviewer or equivalent protection is unavailable**, keep the legacy publisher and leave PR #548 in draft. Resolve plan, organization and repository settings with an administrator. An alternative for a later review is a supported server-enforced environment protection rule with a distinct authorized approver, branch restriction and audited bypass behavior. Verify it separately before authorizing cutover. A manual-only workflow, Actions variable or informal second person does not provide the environment protection by itself.
4. **Bind dispatch and approval to the same revision.** After approved activation and Pages source switch, dispatch on `main` with the full reviewed `expected_sha`. The stage job compares it to the run SHA before checkout. It checks the expected Pages configuration, validates the tar and requires the inventory digest before upload. The reviewer checks the run SHA, inventory and tar SHA-256, then approves the environment deployment. Cancel queued and pending runs when approval changes. Updating the variable alone does not revoke an already staged run. GitHub concurrency permits one running and one pending run and can replace a pending run, so confirm the displayed run ID before approval.
5. **Use a reviewed recovery path.** Record the known-good source and artifact digests before cutover. Prefer an Actions recovery of the known-good public tree through a reviewed main revert while keeping the current isolation policy. Build and approve the revert commit's digest, then dispatch with its full SHA. Use legacy branch fallback only if the entire fallback root has been approved for legacy publication. A fallback branch containing previously excluded or restricted material must stay out of legacy Pages. Confirm rollback URLs and 404s from an external network and close out temporary branch rules and approval state.

### Workflow review

The inactive template uses manual dispatch, canonical repository and `main` checks, full run-SHA input verification and a Pages-source/URL guard. Staging gets only `contents: read` with checkout credentials disabled. Deployment receives `pages: write` and `id-token: write` only and references the protected environment. The stage verifies the commit, explicit exclusions, path completeness, blobs, tar contents and the approved inventory. Missing or stale approval stops before upload. The pinned upload action sends one ordinary `artifact.tar` in the `github-pages` artifact, preserving `.nojekyll`, and deploy-pages uses the artifact of that run. The local tar and workflow lint were checked. GitHub runner execution, artifact ingestion, environment review and production rollback were outside this rehearsal. Recheck active runner and action compatibility with the owner before installation. [Pages workflow artifact contract](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Scaling future releases

Require classification when new grades, subjects, simulations or labs are added. Keep synthetic development materials under explicit, bounded development subtrees and keep protected materials in authorized storage. Put approved portable browser assets alongside the relevant runtime. Add exact exclusions to the reviewed policy and gate new or moved paths against a versioned publication inventory. Review dependencies, rights, links and learner exposure when promoting a prototype. Preserve the established publication and academic gates.

The digest changes with every different commit even if the published bytes are identical. In practice it needs refreshing **once per published SHA**, so batch compatible approved changes and skip unnecessary deploys of source-only commits. A later CI improvement can generate a local or access-controlled review summary of added, removed and changed public paths by category, along with the candidate digest and route smoke results. Keep full archives and unreviewed payloads out of review artifacts. Owners can review changes to existing approved groups together and give explicit decisions on new or reclassified groups. An authorized operator then sets the exact digest and a reviewer approves the matching deployment. No automatic approval or replacement of the current gate is proposed in this milestone.

## Local verification

| Rehearsal input | Retained | Omitted |
| --- | ---: | ---: |
| `main` with the proposed rules | 1,217 | 1,098 |
| Draft PR #548 with the same rules | 1,218 | 1,113 |
| `main` with optional GitHub-only QC | 415 | 1,900 |

The two primary rehearsals matched Git, output directory and final tar inventories. The PR excludes 15 additional prototype files and retains every path retained on main. Both passed Chromium 156 at 1,280 px and 390 px with the project URL prefix, Unit 7+8 builder readiness with all 567 eligible questions, shared assets, navigation, simulations, protected route shells and repeated branding on all three PDF sheets. Both returned HTTP 404 for representative proposed exclusions and the prototype. The GitHub-only QC variant also passed the smoke test and returned 404 for the dashboard and its crosswalk. That variant demonstrates student-route compatibility with QC removed and is not the proposed default.

Missing approval, a digest for a different commit and a digest for a different policy each failed before generating a promoted bundle. The correct local rehearsal digest yielded a byte-identical tar. The inactive workflow passed actionlint 1.7.7. A shell check of the dispatch guard accepted the exact reviewed SHA and rejected a different or empty SHA. V319 merge safety, V446 Unit 7 additive release, V338 finder/release checks, V391 governance and V100-M source/mock App Check checks passed. The browser smoke blocked external requests and write methods. Production Auth, Firestore, App Check and student records were outside the tests.

To reproduce the initial inventory coverage against the named revision, run from the repository root with Git and jq:

```sh
kit=docs/numerical-laboratory/pages-deployment
rev=$(jq -r .revision "$kit/publication-inventory.json")
diff -u <(git ls-tree -r --name-only "$rev" | sort) \
        <(jq -r '.groups[].paths[]' "$kit/publication-inventory.json" | sort)
scratch=$(mktemp -d)
python3 "$kit/stage.py" . "$rev" "$scratch/main" --policy "$kit/exclude.review.txt"
python3 "$kit/smoke.py" "$scratch/main/site" \
  --expect-absent local-dev/topic71-teacher-review-v158.js \
  --expect-absent scripts/test_grade11_v319_merge_guard.cjs \
  --expect-absent tools/grade11-unit7-v316-offline-teacher-review.html \
  --expect-absent quality/history/v400-pre-release/portal/index.html
```
