# Issue #577: release pathway refinement for the Unit 7 pilot

**Candidate only.** Nothing here authorizes a production deploy, changes an
approval, creates a trust identity, or changes a deployment workflow.

## Verified starting point

[Unit 6 production run](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/50310460298)
published 88 activities from `3d0c46ce12df68e8ec635101fa31761e2cc45d55`.
The independent closeout matched 418 live byte hashes to the recovered and
published archive, confirmed the retained 81 records and all 15 tested denials,
and replayed the published archive in Chromium. Seven additions include two
ungraded supplements; 11 variants are not catalogue entries. All 19 exact
textbook positions remain private. The owner confirmed the manual release switch
was reset. Merge-to-live took 4h48m, down from 34h08m for Unit 5; Windows handoffs,
two signatures, recovery and configuration still required owner attention.

## Two lanes, one reviewed release contract

- **Ordinary public:** start with an existing, independently reviewed public-only
  path. Confirm protected-main ancestry, exact approved delta, current live
  parent and exclusions; carry every unmodified byte forward, including the
  cumulative Lab. The no-deploy rehearsal changed one exact public HTML path
  and retained the other 417 files, including all 88 Lab activities. Packaging
  twice gave the same TAR. Source and artifact guards reject out-of-scope
  paths and changes not visible in the archive (such as workflow changes).
  Content and rights review must still exclude private or teacher material
  from the approved public page itself; byte pins do not classify content. Do not route an ordinary change through the legacy
  recovery publisher. Changes to Lab projections, eligibility, assessment
  data, auth, security policy or workflow code are not this lane. Before
  automatic publication, prove a human-reviewed merge is authoritative,
  attach that decision to the unchanged reviewed tree and publish only the
  exact verified Pages artifact. No private input or signing credential is
  needed for an ordinary build.
- **Protected cumulative:** build from frozen main and pinned private inputs.
  Reuse the existing stage/packer, exact manifest, sign/verify primitives and
  separate restricted Drive custody. Retain academic and rights holds;
  authenticate the owner's exact decision separately from transport provenance.
  Require separate signing and recovery authorization; preserve the existing
  signed predecessor. A clean verifier must restore fresh ciphertext from
  restricted Drive, authenticate it, and independently rebuild matching
  inventory and TAR before arming production. The receipt helper verifies
  the stage and restore outputs and derives exact dispatch fields, but does
  not prove how or where the restore happened. The public audit helper needs
  only the approved inventory/TAR; it cannot dispatch or change settings.

## Single security decision, before activation

Recommend a **separated-principal online approval pilot**, not accepting a
same-account action as human proof. The previous
[synthetic owner-gate run](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/48980963608)
proved that GitHub records the owner approval against an exact run; it did not
prove that a connected agent could not act as that user. GitHub permits deployment
review through an API under appropriate credentials. First inventory and
separate delegated capabilities: the owner-only GitHub identity may approve
and merge, but automation must use narrowly scoped app identities and must
not inherit an owner credential or any ability to approve, merge as owner,
or edit protections. Confirm this with actual permission inspection and a
disposable, no-deploy dry run. Show one link tied to the reviewed commit,
candidate/inventory/archive fingerprints and intended scope. Reject stale
main, mixed lanes, changed bytes, reruns or ambiguous/missing authorization.

For protected releases, use a fresh, separately authorized Ed25519 transport
identity, not the existing offline private key. Its execution boundary must
be private, not the public Actions workflow. Keep signing, backup/recovery
and deployment rights separate; keep the Drive recovery secret apart from
ciphertext and validate a full-size fresh readback with independent access.
Existing transport signing and both Pages protections remain effective until
an equivalent separation of authority is demonstrated and approved. Do not
grant repository-wide administrator authority simply to flip release variables.
After activation, prefer per-run authorization scoped to the exact receipt
or a broker with only the needed rights, bounded concurrency, automatic
disarm and no automatic repeat deployment.

**Stop/rollback:** If actor isolation, a private zero-cost signing boundary,
or independent unattended restore cannot be demonstrated, do not activate.
On mismatch, stale source, failed recovery or unexpected settings, stop
before publication. Disable automation and revoke its new authority if needed;
retain the current owner keys, predecessor backup, manual path and both existing
gates. Never roll back by using an unverified TAR or the legacy publisher for an
88-plus site.

Acceptance for Unit 7: review-ready academic candidate, negative test evidence
for each automated boundary, separate owner policy decision where needed, actual
verified student-facing release, and measured owner steps and merge-to-live.
Healthier workflow simulation alone is not delivery.
