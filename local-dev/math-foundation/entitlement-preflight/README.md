# One-resource entitlement cutover: local static projection tripwire

This adds a dry-run check after the five-entry emulator rehearsal, without
changing that guard, Firestore rules, the published formula sheet or existing
source. The check rejects a known old URL still present in the local candidate
output or any exact duplicate of the prior public bytes within that output.
It is not a release script and does not mutate anything.

Run `python -B -m unittest -v test_static_cutover.py` from this directory.
Against extracted Run #14 (459 files), the Unit 2 formula sheet SHA-256 is
`e2a8b2363a0582d49abfdf006bdde36f00091764407eed0dc464f65f9fa7d580`;
the tripwire is expected to fail because `portal/unit-02-formula-sheet.html`
is still public.

Before real cutover, require a separately approved provider test origin,
check authenticated and revoked/direct requests plus the five entry paths
against actual provider responses, review CDN/alias and static history
exposure, and ensure only the approved resource is moving. No local negative
result can establish removal of Git history, old artifacts, cache copies or
public mirrors. If provider validation fails, abort cutover or return to the
last authorized state without introducing an unauthenticated copy in the
new enforcing origin. Keep Run #14 unchanged until the applicable decisions.

The read-only dependency audit complements the content tripwire: use
`python dependency_audit.py STAGED_ROOT unit2-discovery-manifest.json` from
this folder. It checks declared HTML links and nested JSON metadata against
the known legacy route. On Run #14 all five discovery sources still refer
to the old public sheet (ten references, including the SLO #traps anchor), so the local migration gate
correctly reports remaining exposure. A no-match local outcome is not
evidence of provider enforcement, deployed origin changes or cache removal.

## Coordinated R6 local rehearsal

Run `python prepare_private_cutover.py RUN14.tar NEW_OUTPUT > cutover.json`,
then `PSN_PRIVATE_CUTOVER_ROOT=NEW_OUTPUT PSN_PRIVATE_CUTOVER_MANIFEST=cutover.json node --test test_private_cutover.mjs`.
The builder rechecks the exact 459-file archive, keeps the sign-in bytes,
rewrites ten references across all five known entry sources, preserves all five
SLO bookmark fragments, removes the public legacy copy and creates a generic
no-payload entry. It builds a second **paused** rollback state: no API
delivery, no public payload, and unrelated learning remains available.
The R4/R5 adapter is reused byte-for-byte (SHA-256
`a956bd5456747b29ad24115dcbe269221a0cb867f84ffcad2a2504bab5be3b9f`).
R6 exercises local HTTP backend authorization with disposable identity
and storage doubles. R5 is the existing separate Firebase emulator
evidence. Neither supplies hosted enforcement proof or production authority.
The first inventory said nine; exact SLO input has five rather than four,
including the already published `#traps` link. All ten are now covered.

Verify the paired local trees with
`python -B verify_cutover_mirror.py NEW_OUTPUT cutover.json`.
The verifier requires the full 459-file receipt for each mode, rejects symlinks,
and confirms that paused versus cutover differs only at the generic entry.
This compares local artifacts and does not measure provider authorization,
cache/certificate settings or historical exposure on the public origin.
