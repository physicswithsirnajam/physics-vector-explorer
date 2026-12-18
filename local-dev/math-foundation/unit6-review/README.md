# Unit 6 private review profile

This sidecar prepares and serves a **loopback-only, not-for-publication**
candidate. It is not imported by the numbered-review or protected publish
readers, uses no credential or signing path, and does not produce a publication
manifest or deployment artifact. There are no activity scenarios, reviewed
Learn input values, privately held outputs, publisher content, or real source
fixtures in this directory. Keep all external manifests, scenarios, generated
trees, private tests and screenshots outside Git and in authorized storage.

## Reproduce

Use Python 3.10+ and the existing Node runtime. The retained 81 basis is the
approved artifact from [run 50207244508](https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/50207244508)
at source `9c71a7eed75f58af03a404a249e719e9b49582b3`. The profile checks fixed
source, ZIP, inventory, TAR, stage-proof and approved-activities fingerprints
and checks all 416 staged file hashes before extracting the deliberate runtime
allowlist. That allowlist is not a complete portal mirror. It includes the
public print and notation assets needed by the private Laboratory route.

The Actions wrapper expires. Before expiry, retain the verified wrapper or its
three **exact regular files**: `artifact.tar`, `inventory.json` and
`stage-proof.json`. A directory input must contain only these three files;
their byte hashes are fixed in the profile code, not supplied by the caller.
Do not recreate or re-sign the old deployment. No publication trust is
granted by the archive replay.

    python3 -B review_profile.py prepare \
      --stage /private/reviewed-public-stage.zip \
      --five-manifest /private/held-five.json --five-sha256 <independently-reviewed-pin> \
      --followup-manifest /private/held-followups.json --followup-sha256 <separately-reviewed-pin> \
      --site /private/fresh-isolated-review
    python3 -B review_profile.py serve --site /private/fresh-isolated-review

The follow-up manifest and pin must both be present or both omitted. Both
manifest paths are authorized external inputs. Exact reviewed private envelopes
use `psn-lab-unit6-private-review-v1`, scope `unit6-five-originals-v1` or
`unit6-two-followups-v1`, and exact keys `schema, scope, base, provenance,
status, waterCondition, records`. `base` equals the fixed `BASE` in
`review_profile.py`; provenance is `independently-authored-only`, status
`pending-private-review`. Each list item contains an explicit `classification`
and `record`. Source matching, exact ordered ID/model/version registration,
required state/schema and no assessed/published scope are enforced. Base batch
sets exact private fluid-reference parameters; follow-ups cannot overwrite
them. The renderer’s historical `synthetic_fixture` type is deliberately
non-publishing; the independent-original designation is asserted only by the
separately pinned review manifest. The wrapper’s status is not teacher or
rights approval. A system-issued external pin is not a substitute for human
provenance checks.

Default listener address is exactly `127.0.0.1`; do not proxy or tunnel it.
The server enforces the actual Host/port, rejects explicit cross-site
fetches, denies embedding, serves only its verified route set, returns no
directory lists, and does not serve its manifests or checksum marker. The
original 81 activity script remains byte-identical. The private override is
separate and failed validation cannot emit a usable site.

## Safe tests and boundaries

    python3 -B test_review_profile.py \
      --stage /private/reviewed-public-stage.zip \
      --legacy-reader ../interface/release-overlay.cjs

The test uses fictional records in an operating-system temporary directory
and the retained public 81 artifact. It tests exact source and IDs, tamper
rejection, output/read boundaries, the exact durable file trio, the complete
retained-plus-held runtime registration, both independent manifest digests,
and refusal by the unchanged historical reader. Real candidate visual,
scientific review, rights and exact teacher-approval evidence are separate
and must stay private. This is a research/review workflow only. No production
reader, key, old release proof, approval, policy or environment is changed.
