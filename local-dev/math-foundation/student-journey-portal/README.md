# Local actual-portal Student Journey mount

The Waves vertical slice mounts within the real Grade XI Revision and
Challenges panel using the existing enrollment render state. That flag is
presentation only, not a server authorization. Serve this candidate only
in the isolated review harness. The real repository portal does **not**
load these excluded assets in production.

Apply `local-mount.patch` to a disposable exact portal/index.html, and
serve it as the review override with these JS and CSS assets. Use
`PSN_REVIEW_ROOT` (contains `psn-v1-next` and the independently verified
`run14-fixture`), `PSN_REVIEW_OVERLAY` (holds disposable portal file and
assets at their relative paths), and the existing local Playwright
Chromium. `verify.cjs` intercepts Firebase SDK responses with synthetic
accounts and refuses writes; it does not prove hosted entitlement.

Evidence is in-memory only: prediction/observation, valid numerical
solve, explanation and transfer. It unlocks nonofficial recognition and
targeted revision, not grades, credential issuance or data collection.
Clear on reset, sign-out, loss of the enrollment view and pagehide; test
back/forward-cache event semantics. Exercise owner-approved student data,
provider auth, or production launch only under separate authorizations.
