# Private GitHub repository transport for cumulative Pages staging

Use a dedicated private repository for publication-approved projections. Keep the eleven held Unit 2 records, source PDF, owner review packages, restricted materials and private keys in their existing private review storage. The transport adapter in this proposal invokes the existing cumulative stager. Production dispatch still has its current scopes and both reviewer gates. Real private repository access and a no-deploy runner rehearsal are follow-up steps after owner authorization.

## Feasibility, permissions and cost

| Role | Minimum intended access |
| --- | --- |
| Content maintainer | Write approved files in the one private content repository. Keep repository and visibility administration with the owner. Give staging and deploy no write access to this repository. |
| Release approver and signer | Owner or named delegate who verifies the exact release against recorded academic and rights decisions. Keep an Ed25519 signing key offline or in approved signing hardware. Store its public key in the protected public workflow checkout. Keep signing separate from GitHub App authentication. |
| Private GitHub App | Install only on the one content repository. Use repository **Contents: read** and GitHub's required **Metadata: read**. Give the App zero organization, administration, Pages and Actions write permissions. Mint a short-lived installation token scoped to that repository and Contents read. The default workflow token is scoped to its own repository. |
| Content staging job | Use the App credential only after the existing **pages-content** approval on protected main. A future reviewed change pins the App identity, content repository slug and numeric ID and trusted verification key. Expose the token only to the read step, mask it and revoke it when staging finishes. Upload only the exact verified public TAR. |
| Deployment job | Keep the independent **github-pages** approval and the existing Pages write and OIDC permissions. The job receives the public artifact and has no content App credentials. |

The proposed owner, `physicswithsirnajam`, is a personal GitHub account. GitHub Free supports private repositories under personal accounts and a private App installed on that account. The design uses ordinary Git files, free API operations and existing runner and backup capacity. It needs no private-repository Pages, Actions, LFS or paid service. GitHub Pro is relevant if the owner specifically requires GitHub-enforced branch or tag rulesets on the private repository. The Free alternative uses owner-only write access, full signed commit selection, the protected revocation policy in the public code repository and independent encrypted backups. An archival ref on Free aids retention and can be moved or deleted by someone with write access. The full commit and signed fingerprints bind the bytes, and the independent backup covers availability. Confirm actual account entitlements and backup capacity through the owner's settings before proceeding.

Sources: [GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), [installation tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app), [repository Contents API](https://docs.github.com/en/rest/repos/contents#get-repository-content), [ruleset availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets).

## Exact release binding and normal operation

1. Build the same release twice from the exact clean public code commit with the owner-approved cumulative inputs. Record its inventory and TAR hashes. Keep the full previous release and the current legacy recovery pair.
2. Prepare five regular files at the root of the private repository. The three inputs are `unit5.json`, `unit1.json` and `expansion.json`. The other two are the signed raw `release.json` and its binary 64-byte Ed25519 signature `release.sig`. The manifest fields are `schema: psn-pages-cumulative-v1`, `source_revision` with full code SHA, `inventory_sha256` and `inputs` mapping exactly those three filenames to their SHA-256s. Sign the exact manifest bytes with `openssl pkeyutl -sign -rawin -inkey KEY -in release.json -out release.sig`. Retain the reviewed artifact and fingerprint records separately.
3. Commit those files and retain a protected archival ref where available. The only content selector per release is the resulting full 40-character private Git commit. Neither its branch nor a release tag is an accepted selector. The signed manifest verifies source revision, all input bytes and inventory. The immutable private commit identifies exactly the five bytestrings fetched. Independent authorization to use that commit comes from the existing staging reviewer. The Git commit is selected after signing to avoid a self-referential manifest.
4. In a separately authorized live workflow change, pass the private commit and expected code SHA at dispatch. Keep the private repository identity and public trust key in reviewed workflow code or equally protected staging configuration. The adapter checks private visibility and numeric identity. It reads the fixed JSON projections through the raw Contents API at the full commit. For the binary signature, it resolves the exact commit and root tree, requires one regular 64-byte signature blob, and decodes its bounded Git Blob API JSON response. It verifies the Git blob identity and still requires OpenSSL signature verification against the protected key. It refuses redirects, limits Unit 1 and Unit 5 legacy inputs to 192,000 bytes each and the cumulative expansion input to 4 MiB, verifies the detached signature and hashes before staging, and deletes its temporary files. Use the raw response mode above 1 MiB. Verify that mode with the synthetic 2 MiB rehearsal before activation. Record byte sizes and review a split before the cumulative expansion reaches 3 MiB. The 4 MiB ceiling remains enforced locally in both transport and stager. The existing stager still decides publication eligibility, enforces complete approved units and exclusions, and promotes output only at the signed inventory digest. No release can be authorized by writing new content alone.
5. Verify the actual TAR and independent publisher gate before publication as in the [release procedure](UNIT_RELEASE_PROCEDURE.md). Keep previous release pointers and fingerprint evidence for rollback. Do not log raw API responses, credentials or inputs.

## Retention, revocation and recovery

- Keep the current and at least one preceding verified publication in both protected Git refs and an independent encrypted backup with exact projections, manifest, signature, trusted public key, source revision, inventory and published TAR. Keep the pre-expansion 411-file archive and its environment-secret reconstruction inputs. Decide the longer retention window and who can access the backups before production use. A full commit enforces immutability of the selected bytes. Git retention and the reviewer's right to use a commit are separate controls.
- For content revocation, mark the exact private commit as revoked in the owner release register, reject its reviewer approvals and cancel any pending runs that reference it. The rehearsal command now requires a protected policy. Run the adapter with `--policy-only` against the selected commit before minting the App token in any future workflow. The adapter repeats this check before reading private content and checks the signed manifest digest before reading projection bytes. A revoked manifest fails even at a different content commit. If a key is compromised, suspend cumulative staging, reject queued work, remove the old trust key from protected configuration and re-sign only independently reauthorized releases with a new key. Rotate or uninstall the App to revoke repository access and cancel active runs. A key rotation does not change historical backup contents.
- Prefer the most recent authorized compatible cumulative recovery. If the private GitHub repository becomes unavailable, the existing environment-secret Unit 1 recovery scope remains usable with its already verified exact inputs. Once later units are live this fallback is an explicitly approved narrower release. Rehearse a separate cumulative offline recovery from the encrypted backup before activating the new scope. All recovery publication requires current authorization and both review gates.

## Evidence and next activation gate

Synthetic tests exercise repository identity, full-commit API requests, redirect and size refusal, signature and revision binding, duplicate and unexpected fields, per-input digest mismatch, verified handoff to the stager and fail-closed cleanup. The actual stager rejects invalid synthetic inputs even when the transport signature is valid. Production exclusions, Unit 2's empty production allowlist, the existing secret-based scopes and both approval environments are unchanged.

The owner must select the private repository owner, plan, content maintainer, offline signing authority and retention policy. Then authorize a dedicated App and a read-only synthetic rehearsal. Verify the actual token can read the selected private repository, cannot write and cannot read a second private repository. Verify a blocked request outside the staging environment, valid and denied signed manifests, deterministic published paths, and both backup recovery paths. Real Unit 2 content and production dispatch need separate exact academic, rights, workflow and reviewer authorization.

## Owner procedure for one non-publishing rehearsal

1. **Owner, once after authorizing setup**
   - Open [GitHub billing and plans](https://github.com/settings/billing/summary) and confirm the account plan. Open [New repository](https://github.com/new), select owner **physicswithsirnajam**, enter **physics-approved-content**, select **Private**, leave initialization unchecked, and choose **Create repository**. The repository link will work for authorized users after creation. [Private content repository](https://github.com/physicswithsirnajam/physics-approved-content)
   - In the new repository, open **Settings → Actions → General → Actions permissions**, select **Disable actions** and save. Leave Pages unconfigured. Check **Settings → General → Danger Zone** for private visibility without opening a change dialog. Confirm the numeric repository ID once in an authenticated owner session with `gh api repos/physicswithsirnajam/physics-approved-content --jq '{id,full_name,private}'`. [Actions settings](https://github.com/physicswithsirnajam/physics-approved-content/settings/actions) · [Pages settings](https://github.com/physicswithsirnajam/physics-approved-content/settings/pages) · [General settings](https://github.com/physicswithsirnajam/physics-approved-content/settings)
   - Decide who holds the offline Ed25519 signing key and encrypted backups. Retain the current and immediately preceding approved release as the minimum, in separate storage from GitHub. Use a separate disposable signer for this rehearsal. Keep all private keys outside repositories and chat.
2. **Owner, create and install the repository-scoped reader**
   - Open [New GitHub App](https://github.com/settings/apps/new). Enter a unique name and use the [public code repository](https://github.com/physicswithsirnajam/physics-vector-explorer) as the homepage URL. Leave callback and setup URLs blank, switch off **Webhook → Active**, and leave user authorization and event subscriptions disabled. Under **Repository permissions**, set **Contents → Read-only** and confirm **Metadata → Read-only**. Leave the other permission categories at **No access**. Under **Where can this GitHub App be installed?**, choose **Only on this account**, then choose **Create GitHub App**. [Official registration instructions](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app)
   - From [GitHub Apps settings](https://github.com/settings/apps), select the new App, choose **Install App → Install** beside **physicswithsirnajam**, and select **Only select repositories → physics-approved-content**. Verify the exact repository under [Installed GitHub Apps](https://github.com/settings/installations). Under the App's **General → Private keys**, generate a key only for the authorized rehearsal and store it in the owner's restricted key store. Record the App ID and installation ID as non-secret setup metadata. Revoke the rehearsal credential after the test if the App will remain idle.
   - For the rehearsal, mint a short-lived installation token with its request restricted by `repository_ids` to the one numeric repository ID and `permissions.contents` to `read`. Check the minted permissions and list the installation repositories using the token. The sole repository must be the new private repository. Use an environment variable in a restricted operator session. Keep tokens out of shell tracing, arguments, logs and PRs. Revoke the token when testing is complete. [Mint installation token](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app) · [List token repositories](https://docs.github.com/en/rest/apps/installations#list-repositories-accessible-to-the-app-installation) · [Revoke installation token](https://docs.github.com/en/rest/apps/installations#revoke-an-installation-access-token)
3. Use a disposable **rehearsal** signing key and fixture outside the code checkout. The following creates synthetic data and binds it to a reviewed public source revision. It intentionally uses an invalid inventory and invalid site inputs. Verify-only mode checks the transport and creates no Pages TAR.

   ```sh
   umask 077
   mkdir -m 700 fixture
   openssl genpkey -algorithm Ed25519 -out rehearsal-private.pem
   openssl pkey -in rehearsal-private.pem -pubout -out rehearsal-public.pem
   python3 - "$PUBLIC_SOURCE_SHA" <<'PY'
   import hashlib, json, sys
   from pathlib import Path

   root = Path("fixture")
   data = {
       "unit5.json": b'{"synthetic":true}',
       "unit1.json": b'{"synthetic":true}',
       "expansion.json": json.dumps({"synthetic": "x" * (2 * 1024 * 1024)}).encode(),
   }
   for name, raw in data.items():
       (root / name).write_bytes(raw)
   manifest = {
       "schema": "psn-pages-cumulative-v1",
       "source_revision": sys.argv[1],
       "inventory_sha256": "0" * 64,
       "inputs": {name: hashlib.sha256(raw).hexdigest() for name, raw in data.items()},
   }
   (root / "release.json").write_text(json.dumps(manifest), encoding="utf-8")
   PY
   openssl pkeyutl -sign -rawin -inkey rehearsal-private.pem -in fixture/release.json -out fixture/release.sig
   ```

4. Commit only the five fixture files to the private repository. Record the full content commit SHA. Create a rehearsal policy separate from that repository and from the fixture. Production policy must come from the **current protected public workflow configuration**, even when recovering an older release. Pin the key hash and repository ID. The policy fields are shown below. Substitute the real numeric ID and the SHA-256 of `rehearsal-public.pem`. The owner manages production revocations through reviewed changes to the protected policy and rejects any pending approval against revoked content.

   ```json
   {
     "schema": "psn-pages-transport-policy-v1",
     "repository": "physicswithsirnajam/physics-approved-content",
     "repository_id": 0,
     "trusted_key_sha256": "<SHA-256 of the trusted public PEM>",
     "revoked_commits": [],
     "revoked_manifests": []
   }
   ```

5. Run the command below with `--policy-only` in place of `--verify-only` before minting a token. Then set `PAGES_CONTENT_READ_TOKEN` through the private shell session. Run the command below with the exact source and content SHAs. Expect the verify-only confirmation. Repeat with `--backup fixture` and the token unset to exercise the same verification offline. After confirming both paths, exercise the negative cases and retain status-only evidence. The synthetic projections deliberately fail if the standard artifact builder is invoked.

   ```sh
   python3 -B "$CODE/docs/numerical-laboratory/pages-deployment/content_repository.py" \
     physicswithsirnajam/physics-approved-content "$CONTENT_REPOSITORY_ID" "$CONTENT_COMMIT" \
     rehearsal-public.pem "$CODE" "$PUBLIC_SOURCE_SHA" --policy rehearsal-policy.json --verify-only
   ```

   | Negative case | Required result |
   | --- | --- |
   | Missing, expired or revoked token | Private repository read denied. |
   | Same token against a designated second private repository | Read denied. Confirm the repository exists separately with owner access. |
   | Token permission introspection | Contents read only. Verify an empty grant for write in the token mint response and installation settings. Avoid a write attempt against actual release data. |
   | Wrong repository ID, mutable ref, wrong key, altered signature, source SHA or projection bytes | Verification fails, with no artifact created. |
   | Commit revoked in policy | Fails before the adapter connects to GitHub. |
   | Manifest digest revoked after copying it to a new commit | Fails before projection download, including during offline verification. |
   | Oversized expansion or missing offline backup member | Fails before staging. |

6. Before requesting a production activation review, rehearse a full cumulative recovery: decrypt the approved backup into an access-restricted temporary directory, load the **current** trust and revocation policy, and checkout the exact trusted source and transport code from the release. Use `--backup` with a fresh staging output directory in place of `--verify-only`. Compare its inventory and TAR against the previously published fingerprints. For the first cumulative release, compare against its independently reviewed candidate fingerprints before activation. Retain and re-verify the existing Unit 1 secret-based recovery separately. No approved cumulative production recovery exists yet. Both reviewer gates remain required for any future publication.

The local automated rehearsal covers synthetic revocation, altered inputs, offline verification, restricted inherited environment and the 4 MiB boundary. Real provider access, the large raw response, token isolation on GitHub and a full approved cumulative restore remain owner-authorized rehearsal checks.


### Routine work and owner decisions

The adapter already checks policy before connecting, verifies the bytes and cleans up its temporary inputs. A future reviewed workflow can automate the pre-token policy check, scoped token minting and revocation, verified staging, digest comparison and status-only evidence. Reuse the App and trusted signer across releases and dispatch with the exact public source SHA and private content commit. Keep setup, signing authority, policy changes and key rotation under owner control. Continue to require explicit academic and rights decisions, offline signing of exact content and both existing environment approvals. This draft leaves production workflow configuration unchanged. [Current deployment workflow](../../../.github/workflows/deploy-pages.yml)
