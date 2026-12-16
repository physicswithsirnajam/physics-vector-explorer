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

**Production activation remains closed.** The existing private transport standard permits the owner or a named delegate to hold the release-signing key. Its signature proves authorized transport and release provenance. It does not establish an independent personal exact-version decision. The current transport policy supplies no exclusive owner identity for this second proof; the production reader therefore rejects every successor packet. The disposable test key exercises only the verifier primitive on a fictional statement. No key or owner decision is installed here.

For activation, first establish which existing owner-authenticated evidence mechanism is authorized for this independent role. Verify its identity binding outside the packet and obtain exact approval of the final frozen request. Recheck the authentic content commit, three private input hashes, manifest signature, independent inventory, encrypted restore and both protected environment reviews through the existing release procedure. Retain the historical signed 71 inputs, source, independent ciphertext, inventory and TAR pins. Recover 71 through its original versioned reader and independently restored five files. Recover a future approved 81 only from its own matching source, owner decision, signed inputs and recovery evidence. No recovery mode substitutes for owner proof.
