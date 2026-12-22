# One-resource hosted entitlement acceptance plan (not activated)

**Decision requested now: none.** Continue using the isolated local Auth and
Firestore emulators. Do not use production, create a hosted project, enable
billing or move the live sheet. This document defines what to approve and
verify once a genuinely isolated, existing environment is identified. A
preview channel or a client-side flag in the production project is not
isolation.

## Smallest acceptable first hosted candidate

Reuse the Firebase Authentication and Firestore model already exercised
locally. In a separately approved test project, store **only a newly authored
synthetic worksheet** for one course/resource in one private document. A
public, generic HTML shell may be reachable without an account, but must
contain zero worksheet bytes or ungranted metadata. Fetch the document with
the signed-in user's context using a **server read**, not an offline Firestore
cache or an Admin-backed anonymous HTML fallback. Protect the backing
document endpoint, not merely the menu, including any dependent content.
Use an independently read-back generation and blob fingerprint; the readback
is governed by the same provider permission model as the actual delivery.

Provider reference: Firebase's [Firestore rules guide](https://firebase.google.com/docs/firestore/security/get-started)
explains enforcement for client users and why Admin/server-library IAM
access is separate. [Firebase Auth session management](https://firebase.google.com/docs/auth/admin/manage-sessions)
covers account/session revocation. [Firebase Auth session cookies](https://firebase.google.com/docs/auth/admin/manage-cookies)
are a future option for a true HTML delivery origin; a cookie-powered server
does not inherit Firestore client rules when using Admin. It must independently
authorize every resource and enforce scoped IAM. Don't add that server,
persist sessions or assume a billing-free hosting option for this pilot.

## Acceptance matrix on the actual test provider

Use synthetic accounts only. Save observed status, denial code, payload hash
(authorized case only), environment-scoped rule revision and an opaque test
case identifier. Never put tokens, cookie values, student data, screenshots of
credentials or role-writing permissions in CI. Use normal authorized client
flows and least-privilege, distinctly scoped grants.

| Test | Required provider behavior |
|---|---|
| Anonymous, unverified, authenticated without enrollment, and wrong grade | Known document resource denied; no resource data in HTML, static bundles or public metadata |
| Active verified learner for the exact course | Content from server matches the approved synthetic fingerprint; no client write permission |
| Learner of another course, or teacher outside the exact grant | Denied even when signed in; role name by itself does not grant content |
| Scoped educator | Allow only the specifically authorized course resource; no privileged grant mutation via learner/educator session |
| Expired/revoked enrollment or content grant | First fresh server read after effective revocation denied using the same user session; do not rely on waiting for ID token refresh |
| Revoked or disabled account | Ordinary provider invalidation path is tested separately from grant removal; document the exact provider behavior and timing before proposing cutover |
| Provider outage, stale/cached state, or mixed revisions | No restricted fallback bytes. A generic retry notice is allowed. Cached UI is not evidence of access |
| Preview five discovery paths | Exam Quick Access, Unit 2 concept lab, Unit 2 desk, catalogue and verified SLO index resolve an authorized destination and correct return path. Fragments/history never carry private bytes or credentials |
| Restore and recheck | Rehearse rollback to reviewed generic shell or last authorized private worksheet version; grant revocation remains in effect and no restricted bytes return to the public origin |

Keep roles separate: the synthetic learner and educator cannot write grants;
test-only provisioning uses a separately controlled approved operator and
project. Prefer explicit course/resource identifiers and current grant state
with effective/expiry/revocation fields. Complimentary, institutional or future
paid entitlements are just policy inputs later; **no payment or new storage
authorization is implied**. Real devices, browser/service worker caches and
direct provider endpoints require independent checks. Previously delivered
bytes and public Git/Pages history cannot be recalled by adding authorization.

## Publication prerequisites and rollback

1. Confirm project isolation and zero additional cost, as well as the exact
   approved provider origin, IAM/Rules reviewers, existing legitimate
   enrollment behavior and a working independent audit path. If none is
   available, stop at emulator validation without owner interruption.
2. Run the matrix on synthetic hosted content only with separately approved
   existing infrastructure. Do not include the real Unit 2 sheet, public
   cutover or learner data in that decision.
3. For a separate future cutover review, compare all five dependent routes and
   run the read-only `static_cutover.py` tripwire on the candidate. Also inspect
   rewritten equivalents, archives, service workers/CDN and aliases; the
   tripwire cannot prove their absence. The signed 459-file Run #14 intentionally
   fails it because the original formula sheet remains public.
4. Until separate production approval, keep the live free Grade XI experience
   untouched. If a future authorized cutover fails, restore the last reviewed
   private version or withdraw the protected route with a generic explanation.
   Never silently restore a public copy of newly restricted material.
   Public origin and archived copies of previously published content must
   remain documented as such.

Issue #577 owner approval, offline signatures, independent recovery and
protected publication are unchanged and are not learner access controls.

### R6 local cutover and rollback rehearsal

The pinned Run #14 archive contains **ten** references across the five
known sources, not the previously counted nine. The fifth SLO index
fragment (`#traps`) was explicitly reconciled. R6 updates only the five
discovery documents, replaces the legacy public bytes with a generic
account-entry route outside its old URL, preserves all five contextual
fragments, and independently checks sign-in continuity, zero local legacy
references/copies, wrong-grade denial, source grant revoke and provider
unavailability via local HTTP. The paused rollback keeps those protections
and ordinary learning, and never puts the bytes back in the public tree.

R6 calls the unchanged provider-shaped R4/R5 server adapter with synthetic
identity and storage doubles. R5's emulator suite remains the separate
provider-shaped local proof; neither result validates a hosted origin.
No new provider provisioning, investment or production activation. See
`local-dev/math-foundation/entitlement-preflight/README.md`.
