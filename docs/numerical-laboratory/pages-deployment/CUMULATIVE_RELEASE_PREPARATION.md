# Cumulative release preparation

This is a code-only proposal. The live workflow still offers its existing portal and Unit 1 scopes. This tool has no publication operation and the production candidate admits only the eleven exact approved Unit 2 activity IDs.

## Operator sequence

1. Resolve rights and qualified human academic decisions against exact activity fingerprints. Keep held entries out of all approved projections. Obtain separate authorization for the workflow change and for eventual publication. Keep the independently encrypted recovery gate open until restoration from independent storage is verified.
2. After exact-version decisions, review the corresponding allowlist change. Privately prepare the three exact revision-bound inputs and reproduce the cumulative inventory and TAR twice with the existing stager. Compare the inventory and archive with the independently reviewed pins.
3. Prepare the manifest with `python -B docs/numerical-laboratory/pages-deployment/cumulative_release.py prepare-manifest SOURCE_SHA inventory.json INPUT_DIR release.json`. INPUT_DIR contains the existing exact `unit1.json`, `unit5.json` and `expansion.json`. The generated manifest is canonical UTF-8 and binds the three byte hashes to the exact source and staged inventory. Select only the protected signing key used by the release policy.
4. Sign offline on the owner's existing Windows machine. Use OpenSSL with Ed25519 support, such as the OpenSSL bundled with an existing Git for Windows installation, in the private folder. The public verification key may be shared through reviewed policy. Keep the signing key and passphrase local. GnuPG remains suitable for encrypted backups and its detached signatures do not implement the Ed25519 raw-byte contract used here.

   ```powershell
   $openssl = (Get-Command openssl -ErrorAction SilentlyContinue).Source
   if (-not $openssl) { $openssl = "$env:ProgramFiles\Git\usr\bin\openssl.exe" }
   $key = Read-Host 'Local path to the offline Ed25519 signing key'
   & $openssl pkeyutl -sign -rawin -inkey $key -in .\release.json -out .\release.sig
   if ($LASTEXITCODE -ne 0 -or (Get-Item .\release.sig).Length -ne 64) { throw 'Expected a valid 64-byte release signature' }
   & $openssl pkeyutl -verify -pubin -inkey .\trusted-public-key.pem -rawin -in .\release.json -sigfile .\release.sig
   if ($LASTEXITCODE -ne 0) { throw 'Signature verification failed' }
   ```

   If the protected Ed25519 key does not exist yet, establish its permission and trust separately before production. An existing authorized OpenSSL installation can generate it offline with `openssl genpkey -algorithm ED25519 -out signing-key.pem` and export its public key with `openssl pkey -in signing-key.pem -pubout -out trusted-public-key.pem`. Do not add the private key or a passphrase to any repository.
5. Later, under separate authorization, pin the five reviewed inputs in an exact private Git commit. Wiring for a future protected workflow can invoke `cumulative_release.py stage` only after the existing `pages-content` approval. Use the existing repository-scoped read-only App and recheck current trusted main and protected policy before minting. Supply the exact source SHA, separately pinned content commit and independently approved inventory digest. The stager validates the Ed25519 signature, content and policy before atomically promoting a private bundle. Keep the App token in the staging step only and revoke it on exit. Recovery can use the exact approved local inputs via `--backup` in an offline rehearsal. A future publishing workflow must keep this recovery override out of its dispatch input surface.
6. Carry the stage-proof SHA-256 through authenticated staging-job outputs separate from the artifact. A fresh protected **github-pages** job must run `cumulative_release.py recheck` against the just-verified current main and current revocation policy, the same independent source/content/inventory pins, and the trusted proof pin. It recomputes the artifact and inventory hashes and rejects revoked or superseded stages. The workflow must source current main from GitHub or equivalent protected provenance. Never use a dispatch-supplied claim as `--current-main`. Capture fresh policy again at the final publication boundary and cancel affected pending runs on a revocation or key rotation. Retain both gates and the browser-verified secret-based Unit 1 and portal recovery scopes. No deployment logic is added here.

Run `cumulative_release.py stage --help` and `cumulative_release.py recheck --help` for exact argument names. Stage and recheck require the same `--source`, `--content-commit`, `--inventory-pin`, `--content-repository`, `--repository-id`, `--policy` and `--public-key`. Only the stage reader needs a token.

## Subsequent Units 3–10

Reuse the catalogue/overlay and introduced unit contracts. Snapshot and independently fingerprint each unit before owner review, preserve earlier approved units in each cumulative envelope, then extend the exact reviewed allowlist only after separate academic and rights decisions. Recheck navigation, release models, archive inputs and recovery for every addition. Phase A remains the primary workstream, with Unit 7 next.

## Activation verification

Before a later authorized deploy workflow change, simulate stale protected refs, revoked commits and manifests, mismatched independent pins, wider App grants, token cleanup, tampered artifacts, both bypass attempts, and the legacy recovery path. Perform prepublication scope verification from the exact offline restored candidate, including all 15 Unit 1 activities, retained feedback, protected routes and exclusions. Alter no scoring or protected data. The provider and local encrypted-restore rehearsals are closed. Independent disaster recovery and a first signed cumulative restore remain open.

## Inert workflow candidate and exact projection

The [production activation PR candidate](../../../.github/workflows/deploy-cumulative-pages.yml) prepares the manual cumulative hook. It is disabled by default and shares the legacy Pages concurrency group, without replacing the legacy workflow. Do not merge it as an activation or set enablement or recovery variables before the exact academic and rights decisions, independent recovery and owner authorization. The recovery inventory pin must independently match the approved inventory, both before any scoped token is minted and again at the final verification. The reviewed policy and public key, exact inventory and protected App binding are separate owner-controlled settings. Keep the Ed25519 private signing key offline.

Use `prepare_projection.py --help` in a clean checkout of the exact eventual release source. Supply the unchanged manifest and its verified fingerprint, the final private decision file and its independent hash, and the exact hashes and paths of the retained Unit 1 and Unit 5 envelopes. Each decision row requires the exact source ID and record hash, separate academic and rights status, named appropriate authority, decision date and evidence. The tool requires all eleven decisions to be represented, selects only items with both approvals and verifies that the selection exactly matches the separately reviewed production allowlist. With today's empty allowlist it refuses output. The projection retains content and alters only release status fields and revision bindings. Run the existing stager before signing and approve the inventory independently. Authority and proof references remain private and never enter the student envelope.

Use `Sign-CumulativeRelease.ps1` with the reviewed manifest and protected public-key fingerprints. It initializes an encrypted Ed25519 key locally or signs the exact approved bytes and verifies a detached 64-byte signature before writing it. OpenSSL prompts for the passphrase. The existing GnuPG tool serves encrypted backup and restore, while the publisher's raw signature contract remains unchanged.

For no-cost independent recovery, use an existing owner-controlled phone or spare drive with an offline copy of the **already encrypted** archive. Disable any sync for that copy, keep the passphrase separate, compare the encrypted hash after copying and restore from that independent copy. Validate the restored ZIP against the approved hash. A separately authorized private storage location already available to the owner is another option. The local Windows restore passed earlier. The independent copy and restore remain open.

The PR checks exercise the workflow's manual trigger, default-disabled controls and independent job gates, simulated scoped App issuance/revocation, stale revision and staged-proof rejection, exact fingerprint selection and refusal of held input. Production environment and provider behavior are unchanged. The previously closed live provider and local restore rehearsals do not need repeating.
