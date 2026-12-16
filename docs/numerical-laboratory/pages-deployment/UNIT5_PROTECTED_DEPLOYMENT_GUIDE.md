# Unit 5 protected handoff: 81 activities

Scope: retain the 71 released activities in order and unchanged at record level. Add ALT03, ALT04, ALT06, ALT07, ALT08, ALT09, ALT10 and ALT11, plus ALT05 and ALT12 in a separate ungraded supplementary group. ALT07/09 are textbook enrichment. These four have no direct assessed SLO. All 11 exact textbook positions remain private under separate academic and publication-rights gates. EX02 and NP07 remain partial method matches in the [coverage crosswalk](UNIT5_ACCEPTANCE_CROSSWALK.md).

## 1. One-time owner-only key setup on Windows (before merge)

Use the existing PowerShell 7.4 and OpenSSL tooling. Work in a locally controlled folder outside Git and cloud sync. Do not use the existing offline transport-signing key: it can be held by a delegate. Do not add another GitHub login, GitHub SSH credential, Actions secret or review environment.

From the reviewed repository checkout in PowerShell, set `$ownerDir` to a local folder. The existing helper prompts directly for the key passphrase. Use a new passphrase and keep it local. Do not type a passphrase on a command line or send it anywhere.

```powershell
$ownerDir = Join-Path $env:LOCALAPPDATA 'PSN-OwnerApproval'
New-Item -ItemType Directory -Path $ownerDir -Force | Out-Null
$ownerKey = Join-Path $ownerDir 'unit-approval-private.pem'
$ownerPub = Join-Path $ownerDir 'unit-approval-public.pem'
$signer = '.\docs\numerical-laboratory\pages-deployment\Sign-CumulativeRelease.ps1'
& $signer -Initialize -KeyPath $ownerKey -PublicKeyPath $ownerPub
```

Return **only** `unit-approval-public.pem` and the printed public-key SHA-256 in the verified private owner conversation. Keep `unit-approval-private.pem` offline under your exclusive control. Do not upload or copy the private key into Chat, Drive, GitHub, a browser or a runner. The operator compares the public-key fingerprint with the owner's value and proposes only the public identity in the existing review. No packet, workflow variable, transport signer or test fixture can supply production approval authority. If the key is lost or compromised, stop new dispatches and separately review removal or replacement of its public binding; recovery never substitutes for exact approval.

## 2. Review and merge the code only

Keep [PR #576](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/576) draft and unmerged until the owner public pin, exact reviewed head, required green checks and owner authorization to merge are confirmed. Compare the public key fingerprint before merging. The content selection and 71/79/81 rehearsals do not themselves approve a production version. Only the owner merges through GitHub without bypass. Record and freeze the actual protected **main SHA** after merge; it is not the draft head. Retain the existing 71 recovery point. If anything relevant changes after freezing, prepare a fresh request for the new source.

## 3. Owner approves the exact frozen student release

In the authorized private workspace, reconstruct the retained stage from the authenticated 71 transport inputs, rebinding the envelopes to the frozen source without changing their reviewed contents. Compute the exact successor request from that stage, not from a review-only package. Confirm the ordered 81 record digests, the ten projection fingerprints and classifications, seven changed runtime assets, actual protected main, and scope **Public ungraded Learn and Explore only**.

The owner receives the exact decision request, its digest, the short binary-safe signing input and its separate SHA-256, together with the frozen source. Sign the supplied input bytes, **not** the JSON review document, through the existing Windows helper with the dedicated owner key. Use the input hash and the enrolled public-key fingerprint from the verified handoff; do not calculate the expected values from an unreviewed file and treat that as approval.

```powershell
& $signer -KeyPath $ownerKey -PublicKeyPath $ownerPub `
  -Manifest '.\unit5-owner-decision.bin' -ManifestSha256 '<verified input SHA-256>' `
  -TrustedPublicKeySha256 '<reviewed owner public PEM SHA-256>' `
  -Signature '.\unit5-owner-decision.sig'
```

Return only the detached approval signature through the verified owner channel. This exact academic/public-use approval is not the existing offline signature on `release.json` and does not authorize dispatch. The reader must verify the owner signature and independently recompute the complete decision from the actual assembled release; fail closed on any difference.

## 4. Existing transport, recovery and publication gates

1. Prepare the three revision-bound release inputs in authorized private storage. With the exact owner decision, build twice using the real stager, compare inventory and TAR fingerprints, validate the 81 records and exclusions, and have the existing offline transport signer sign the exact `release.json` manifest. Put only the five authorized transport files (`unit1.json`, `unit5.json`, `expansion.json`, `release.json`, `release.sig`) in the existing authorized private repository. Capture the exact content commit. The owner approval proof travels within `expansion.json`; it adds no transport file.
2. Retain the verified old 71 recovery. For 81, obtain independent encrypted custody, fresh retrieval and real restore, then independently rebuild from the restored exact inputs and compare inventory/TAR fingerprints. Follow [cloud-first release and recovery](CLOUD_FIRST_RELEASE.md) and [transport details](PRIVATE_CONTENT_TRANSPORT.md). A synthetic rehearsal is not this evidence. Never put private content, keys, access tokens or recovery secrets in public CI, public issues, commits or chat.
3. Only with separate authorization and the independently matching inventory, update `PAGES_CUMULATIVE_INVENTORY_SHA256` and `PAGES_CUMULATIVE_RECOVERY_INVENTORY_SHA256`, and enable cumulative publication for the authorized window. Do not change the existing offline trust policy, environments, independent custody requirements or private repository permissions.
4. Dispatch **Publish approved cumulative Numerical Laboratory** on **main**, with `expected_sha` = protected main and `private_content_commit` = verified private content commit. Apply both existing separate approvals, **pages-content** then **github-pages**, only against those fingerprints and evidence. Stop on any mismatch, unexpected reviewer, or failed verification; do not bypass or auto-retry. Return temporary enablement to its prior state after the approved window.

## 5. Independent closeout after publication

Verify the actual Pages run, live asset hashes, all 81 exact records, unchanged 71 record order and routes, ten Unit 5 links and classifications, and all protected paths. Record evidence and keep the old 71 recovery point. Before Unit 6 starts, report elapsed time, owner interventions, rework, execution usage actually known, automated checks, what students received, and specific process improvements. Until that live verification Unit 5 remains open and Unit 6 remains held.
