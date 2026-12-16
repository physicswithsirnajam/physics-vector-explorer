# Unit 5 exact successor rehearsal

The selected order is the 71 issued runtime records, followed by ALT03, 04, 06, 07, 08, 09, 10, 11, 05 and 12. The last two form a separate ungraded supplementary navigation group. ALT07 and ALT09 are ungraded textbook enrichment. All four carry empty SLO arrays. The direct mappings and all academic content come from the reviewed records at `dea111c37a59f791510d6a0d9448c3e7598d9469`.

`fingerprints.json` binds each reviewed candidate, normalized held record, proposed projection and proposed student runtime record. Normalization adopts the existing original-exercise shape and inapplicable printed locators. The projection adds the classification and existing provisional ungraded display status. These transformations can be inspected before any owner decision. The renderer adds the approved method code and styling to existing assets in memory, preserving inventory paths. The intended source SHA binds those assets.

## Reproduce

From the repository root:

```sh
node local-dev/math-foundation/unit5-successor/test_profile.cjs
CHROMIUM_PATH=/usr/bin/chromium node local-dev/math-foundation/unit5-successor/test_desk.cjs
node scripts/test-multi-unit-laboratory.cjs
```

For the complete rehearsal, use the retained71 tree from the existing read-only acceptance harness. If reconstructing it from the public catalogue, use a fresh directory outside Git:

```sh
node scripts/stage-unit5-acceptance.cjs "$PUBLIC_SNAPSHOT" "$SCRATCH_STAGE"
node local-dev/math-foundation/unit5-successor/rehearse.cjs "$SCRATCH_STAGE/retained71" --request
node local-dev/math-foundation/unit5-successor/rehearse.cjs "$SCRATCH_STAGE/retained71"
```

The request includes all 81 ordered runtime IDs and digests, the ten projection digests and roles, the frozen review and release source SHAs, the hashes of all seven changed staged assets, repository and intended use. The rehearsal requires the original 71-record aggregate digest and preserves each record and its order. The loopback URL opens the Unit 5 student desk. Use a clean checkout of the exact source to reproduce a request for owner consideration. A request printed on a development commit is specific to that commit; a different frozen release source requires a new decision.

## Owner authentication and recovery

The proposed expansion schema is `psn-lab-expansion-unit5-81-v1`. Its exact fields are schema, revision, baseProjectionSha256, units (the legacy 71 contract's expansion units), additions (the ten normalized projections), and ownerProof. The existing signed private manifest must still bind the expansion's bytes, source revision and independent inventory approval. The predecessor reader reconstructs and validates the old unit contracts. After assembly, the successor compares the independently authenticated decision with the ordered runtime and source it actually produced.

The separate exact decision verifier accepts an Ed25519 detached signature over the ASCII prefix `PSN:exact-owner-decision:v1`, LF, the lowercase canonical SHA-256 of the complete expected statement, and LF. Canonicalization uses the existing recursive object-key ordering and preserves array order. The signature is standard base64. Approval intent, exact scope and both revisions are inside the statement. The verification identity must come from a separately authenticated owner binding. A key, identity, approval boolean or decision digest supplied by the packet cannot establish the owner.

**Without an enrolled owner public key, production remains closed.** Only the fixed, reviewed source file `owner-approval-trusted.pem` can anchor the owner signature. The verifier rejects the protected transport key for this role, even if its PEM line endings change. The transport key may belong to a named delegate; it continues to sign the existing manifest and never substitutes for exact owner approval. A public production source key is not itself a release decision. No private key belongs in this checkout. The test key is disposable and exercises a fictional decision.

### Prepare the real frozen release (authorized private operator only)

Follow the [owner and publication handoff](../../../docs/numerical-laboratory/pages-deployment/UNIT5_PROTECTED_DEPLOYMENT_GUIDE.md). The 81 packet is not authorized by a rehearsal. After the reviewed owner public binding is merged, use a clean checkout at the actual frozen protected main. Below, `private` is a fresh authorized working directory outside Git, `restored71` is the authenticated five-file backup from the retained release, and the `prior_*` values come from the verified release/restore record, not from a new build. Run on the private Linux coordinator; Windows is needed only for the owner-local steps.

```sh
set -eu
d=docs/numerical-laboratory/pages-deployment
l=local-dev/math-foundation/unit5-successor
source=$(git rev-parse HEAD)
hash() { sha256sum "$1" | cut -d ' ' -f1; }
python3 -B "$d/rebind_unit5_retained.py" "$restored71" "$prior_source" "$prior_content_commit" "$prior_inventory_sha256" "$private/retained-inputs"
stage() {
  inputs=$1
  PAGES_UNIT5_FEEDBACK_SHA256=$(hash "$inputs/unit5.json") \
  PAGES_UNIT1_PROJECTION_SHA256=$(hash "$inputs/unit1.json") \
  PAGES_LAB_EXPANSION_SHA256=$(hash "$inputs/expansion.json") \
    python3 -B "$d/stage.py" "$PWD" "$source" "$2" \
      --unit5-feedback "$inputs/unit5.json" --unit1-projection "$inputs/unit1.json" --lab-expansion "$inputs/expansion.json"
}
stage "$private/retained-inputs" "$private/stage-71"
node "$l/rehearse.cjs" "$private/stage-71/site" --request > "$private/decision.json"
node "$l/rehearse.cjs" "$private/stage-71/site" --preimage > "$private/unit5-owner-decision.bin"
```

Send the owner the reviewed decision summary, exact request/preimage, and verified fingerprints. Once the owner returns the detached signature for that exact input:

```sh
mkdir -m 700 "$private/successor-inputs"
cp "$private/retained-inputs/unit1.json" "$private/retained-inputs/unit5.json" "$private/successor-inputs/"
node "$l/prepare.cjs" "$private/stage-71/site" "$private/retained-inputs/unit1.json" \
  "$private/retained-inputs/expansion.json" "$private/unit5-owner-decision.sig" "$private/successor-inputs/expansion.json"
stage "$private/successor-inputs" "$private/stage-81"
stage "$private/successor-inputs" "$private/stage-81-repeat"
cmp "$private/stage-81/inventory.json" "$private/stage-81-repeat/inventory.json"
cmp "$private/stage-81/artifact.tar" "$private/stage-81-repeat/artifact.tar"
python3 -B "$d/cumulative_release.py" prepare-manifest "$source" "$private/stage-81/inventory.json" \
  "$private/successor-inputs" "$private/successor-inputs/release.json"
```

Then use the **existing separate offline transport signature**, independent recovery, protected dispatch and live verification. Retain the historical signed 71 inputs, source, independent ciphertext, inventory and TAR pins. Recover 71 through its original versioned reader and independently restored five files; recover the 81 only from its own matching source, owner decision, signed inputs and recovery evidence.
