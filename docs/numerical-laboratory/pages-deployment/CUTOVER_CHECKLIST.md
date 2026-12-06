# Controlled Pages cutover checklist

## Before the first release

1. Record the qualified academic and publication-rights decisions for the Unit 5 Set A/B feedback. Keep accepted private material and identifiable records outside public Git. Independently verify required checks and the public artifact. Agree how to handle the already-public restricted source separately from the Pages exclusions.
2. Review [#549](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/549) and the dependent [workflow installation](../../../.github/workflows/deploy-pages.yml), then build from the exact resulting main revision. Keep [#548](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/548) and [#550](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/550) out of main through the portal-only cutover. Verify recovery before switching.
3. In [Settings → Environments](https://github.com/physicswithsirnajam/physics-vector-explorer/settings/environments), configure **pages-content** and **github-pages**. Add the owner as a required reviewer. Leave **Prevent self-review** off per the owner’s single-maintainer decision, turn administrator bypass off and allow exactly the **main** branch and no tags. The [preflight](preflight.py) blocks staging when these protections cannot be verified.
4. In **pages-content**, set **UNIT5_STUDENT_FEEDBACK** to the exact approved compact JSON. For the **unit1** scope, set **UNIT1_STUDENT_PROJECTION_PART_1** and, if needed, **UNIT1_STUDENT_PROJECTION_PART_2** from consecutive UTF-8 portions with no added separator. Remove a stale second part. Follow GitHub’s 48 KiB limit per secret. Keep both inputs outside Git. Set the matching **PAGES_UNIT5_FEEDBACK_SHA256** and, for the Unit 1 release, **PAGES_UNIT1_PROJECTION_SHA256** through [Actions Variables](https://github.com/physicswithsirnajam/physics-vector-explorer/settings/variables/actions).
5. In a clean checkout at the reviewed SHA, export the applicable pinned content digests and stage the public bundle. Use an existing external output parent and a fresh output path.

       python3 -B docs/numerical-laboratory/pages-deployment/stage.py . "$REVIEWED_SHA" "$OUTSIDE_OUTPUT" \
         --unit5-feedback "$APPROVED_UNIT5_FILE"

   For Unit 1, add **--unit1-projection "$APPROVED_UNIT1_FILE"**. Verify the exact inventory and browser routes locally. Set **PAGES_APPROVED_INVENTORY_SHA256** from **inventory.sha256**. Rebuild with **--require-approval** to confirm the artifact and record its SHA-256. Retain the approved input bytes and recovery recipe privately.

## Switch, dispatch and verify

1. With owner authorization, go to [Settings → Pages](https://github.com/physicswithsirnajam/physics-vector-explorer/settings/pages), change the source to **GitHub Actions**, and keep the existing HTTPS project URL. The first deployment can cause a temporary interruption.
2. Open [Publish approved GitHub Pages artifact](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/workflows/deploy-pages.yml). Select **main**, the full approved main SHA and scope **portal** for cutover. Approve **pages-content** for that run. Compare the staging log’s commit, inventory digest and tar SHA-256 with the approved local values before approving **github-pages**. Deny or cancel any mismatch.
3. Verify [the live portal](https://physicswithsirnajam.github.io/physics-vector-explorer/) from an external connection. Check the redirect, bookmarks, approved study and practice routes, 349 Unit 5 questions and 26 groups, all 13 exclusion URLs returning 404, the prototype exclusion and the logged-out protected shells. Production authentication verification requires a separately authorized test account.
4. After portal continuity is confirmed, approve and land #548, retarget #550 to main, and review its exact diff before landing it. If #548 was squash-merged or rebased, replay the single #550 code-only change on resulting main and review the resulting diff. Obtain qualified academic and publication-rights approvals for all 15 records. Rebuild and approve the exact final main inputs and inventory. Dispatch scope **unit1** under separate authorization and verify all 15 activity routes and their links.

## Recovery

Stop dispatches, cancel queued runs and deny pending reviews. Record the actual deployed revision. For a regression after the Unit 1 release, prefer the previously verified 411-file Unit 1 archive and matching approved inputs. If the publisher requires current main, review a revert of the faulty changes and rebind both approved envelopes to the resulting main SHA. Verify the staged file hashes against that Unit 1 recovery inventory. The portal-only scope removes the Laboratory and requires a separate owner decision. For a portal regression, prepare a reviewed revert that retains the approved exclusions. Rebind approved inputs to the new recovery commit, generate and approve new digests, and dispatch the exact SHA with the same two reviewer gates. Verify the original URL and required screens again.

A branch fallback requires an independently verified whole branch root with the same publication boundary and separate owner authorization. A legacy root containing the prototype or restricted content is ineligible. Keep the production source and protections unchanged until the intended cutover is authorized.
