# V1.1-D cutover checklist

Draft for owner review. The workflow is supplied as a [reviewed installation proposal](deploy-pages.yml.example) under `docs/`. A separately authorized change would install it at `.github/workflows/deploy-pages.yml`. This preparation can be reviewed while the live portal continues using the branch publisher.

## Proposed publication scope

The [literal exclusion policy](exclude.txt) keeps the full `quality/` and `docs/` trees, development prototype and emulator client, repository configuration, CI, scripts, offline teacher tool and server/proposal sources out of the Actions tar. After cutover, the QC dashboard, archived reports and engineering documentation would use GitHub source URLs. Preserve `.nojekyll`, relative URLs, shared assets and runtime browser banks, including the Unit 7 source banks and Units 3/4 encoded banks. Keep `manifest.json` and `grade-11/unit-01.json` until their legacy integration is verified. Public Git source visibility is separate from Pages visibility. Keep genuinely confidential records, keys and credentials outside public Git and workflow artifacts.

**Audience decisions are open.** Preserve the existing linked Unit 5 teacher pages and static payloads and the Unit 7 keyless teacher worklist in the local compatibility rehearsal. Their continued presence is not audience or publication approval. Resolve rights, audience and dependent links before approving any upload. If restrictions require a change, handle it as a separately authorized change to access and routes.

## Before switching

- [ ] Confirm the current live URL and known-good rollback revision externally. The owner review screenshots confirmed legacy `main:/`, HTTPS enforcement, no custom domain, and `github-pages` scoped to exactly `main` with no tags. Confirm that baseline again when scheduling the migration.
- [ ] In **Settings → Environments → github-pages → Deployment protection rules**, enable **Required reviewers** and select an authorized reviewer. Uncheck **Allow administrators to bypass configured protection rules**. Keep the branch allowlist at exactly `main` with no tags. The screenshots show reviewers available, reviewer protection disabled, administrator bypass on, and no environment secrets or variables.
- [ ] Assign a separately authorized reviewer and enable **Prevent self-review** when independent review is required. If a single maintainer both dispatches and is the only eligible reviewer, enabling **Prevent self-review** leaves nobody able to approve that run. Arrange an eligible second reviewer or defer cutover. Disabling self-review prevention would allow the same maintainer to approve and requires an explicit governance decision if considered. Administrator bypass is not a substitute.
- [ ] Resolve both open audience decisions and confirm the approved publication scope and legacy bookmarks. Authorize the workflow installation separately. Verify required repository checks, the exact staged files and deployment protections. In **Settings → Secrets and variables → Actions → Variables**, set the repository variable `PAGES_APPROVED_INVENTORY_SHA256` only after approving the final main revision and its inventory. No environment secret is needed.

## Switch and verify

1. Follow the [full owner runbook](README.md#owner-controlled-cutover). In **Settings → Pages**, select **GitHub Actions** only when ready to publish. Preserve the existing project URL and HTTPS. Plan for propagation or temporary errors.
2. Dispatch on `main`, enter the full reviewed commit SHA in `expected_sha`, and compare the workflow's revision and tar SHA-256 to the locally verified bundle. The job checks the run SHA and requires the exact inventory digest before upload. An eligible reviewer approves the `github-pages` deployment. Cancel queued or pending runs if approval changes.
3. From an external connection, verify root redirect, navigation, simulations, practice, shared assets, logged-out protected route shells and direct 404s for the approved exclusions. Confirm continuity at the existing URL before ending the release pause. Review PR #548 separately after isolation is confirmed.

## Roll back

1. Stop dispatches, cancel queued runs and deny pending approvals. Record which run and SHA actually reached Pages.
2. Prefer an Actions recovery. Revert the affected website changes on `main` through review, retaining the staging policy. Rebuild, verify and approve the new SHA and inventory digest, then dispatch and approve that exact recovery run.
3. If Actions itself is unusable, use **Deploy from a branch → approved rollback branch → / (root)** only after confirming its entire root is authorized for legacy publication. Never restore a root publisher to a branch containing the prototype or unapproved material. Follow the [runbook's environment and cleanup steps](README.md#rollback-and-recovery) and verify the public URL and exclusions from outside the workspace.

## Draft verification

The proposed policy retained the same 407 paths with identical file hashes from `main` (`21cf9d86`, 1,908 omitted) and PR #548 (`d22c8152`, 1,924 omitted). The additional 16 omissions are the 15 prototype files and the prototype report under `docs/`. The existing browser banks, shared assets, legacy Unit 1 pair, and unresolved teacher resources remained byte-identical. Chromium at 1,280 px and 390 px passed the project-prefix route smoke on both trees, including the Unit 7+8 builder's 567 eligible MCQs, navigation, simulations, portal shells and the watermark on all three generated PDF pages. Representative excluded URLs returned 404 locally.

The exact approval produced a byte-identical tar. Missing approval and stale digests for another revision or policy failed before staging output was promoted. The inactive workflow passed actionlint. V319 merge safety, V446 Unit 7 release, V338 finder/release, V316 offline review, V391 governance and V100-M source/mock App Check checks passed. These checks ran locally. GitHub deployment and production Firebase were outside their scope.
