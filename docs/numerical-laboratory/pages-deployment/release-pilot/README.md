# Issue #577: disposable release-mechanics rehearsal

The scripts are a **non-deploying prototype** for the existing protected
Numerical Laboratory release. They are not a substitute for the current
PowerShell signer, local owner passphrase prompts, independent encrypted custody,
fresh verified download, private re-stage, or the two owner-controlled
protected GitHub environment approvals. They never contact a network, use a
production credential, dispatch, enable production publication, or approve.
The mock flag exists only in the fixture directory.

Run the Windows-native fixture through the same script entry point used for
each rehearsal action:

    pwsh -NoProfile -File ./Test-ReleasePilot.ps1

It uses the already available PowerShell 7.4+ and OpenSSL with Ed25519 support.
It generates two separate ephemeral disposable keypairs under a fresh system
temp folder, signs fictional bytes, checks missing or changed inputs, verifies
resumption using a new PowerShell process for each action, and removes the
temporary fixture. It does not generate or read a production key.

A disposable run starts from:

    pwsh -NoProfile -File ./Testable-ReleasePilot.ps1 -FixtureDirectory <fixture> -PlanSha256 <independent-fixture-plan-pin>

Run that same command again to resume. Do not edit its checkpoint.
It names the fresh ciphertext destination as retrieved/backup.zip.gpg and
stops if the file is missing or altered. It rechecks restored paths, the
distinct canonical public keys, both signatures and the whole verifier
receipt. It refuses unexpected transport files. The durable, single-writer
local journal is atomically replaced per instruction; it blocks duplicate
mock dispatch, and only resets the mock switch for the bound mock run after a
recognized terminal result. Mock success additionally checks exact staging
proof. Mock tests do not validate a real dispatch lease, real credentials or
an authorized binary Drive transfer. Use the current consolidated protected
UI fallback for Unit 6 absent a separately validated and authorized real
adapter.

## Feasibility and fallback for the first Unit 6 release

The current Pages workflows are manually dispatched and both require the
existing `pages-content` and `github-pages` reviews. The legacy recovery
publisher is not an ordinary release route and can replace the cumulative site.
Do not enable it on merge. GitHub's merge-trigger support can automate exact
candidate preparation, but does not satisfy either protected reviewer gate.

A disposable ordinary-content test applied one allowlisted public-file-only
change over the verified 81-activity public artifact. All other 415 files and
the approved catalogue remained byte-identical, two independent packs agreed,
and changed or missing Lab content and an added restricted path were refused.
This is a safe preparation lane, not authority to deploy. Before a real
merge-triggered publisher, independently authenticate the human approval and
bind it to the exact reviewed tree, artifact eligibility and actual merged
revision. Keep the predecessor recovery readable; stop on stale source,
ineligible bytes or unverifiable output. Never authorize deployment from the
same owner-account identity check that an operator tool could satisfy.

The existing private Drive connector also completed a fresh byte-identical
readback of a 10 MiB disposable binary in the owner-only recovery folder. The
test file was removed from that folder. Confirm the plan's exact Windows
ciphertext path and verifier input access before any real handoff. Never send
the plaintext backup, decryption passphrase or signing keys to public CI or
chat. Keep authenticated independent retrieval, owner-local decrypt and the
private rebuild separate. Windows handoff automation is not yet validated.

Until a separately authorized equivalent security design is implemented, keep
separate exact owner and transport signatures, independent recovery, and both
reviewer gates. Use the existing authorized manual GitHub fallback for the
three variables/dispatch operations if there is no verified narrow API access.
Mock verification has no permission to update any production state.
