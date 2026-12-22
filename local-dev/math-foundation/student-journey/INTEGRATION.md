# Student Journey: private source review

**Status:** local integration candidate only, not a published surface, production patch, assessment engine, analytics feature, or release-gate change.

## Files and boundary

- `index.template` (served as HTML by the private browser harness or exported to an offline review file) and `journey.css`: the R3 layout, same-session tabs and branchable unit-aware navigation. External local assets with a deny-by-default CSP; no network connections or form submissions.
- `journey-ui.js`: R3 synthetic seeds, prompts, physical input states, graphs, feedback, accessibility and optional print. It handles only this tab and does not write any browser storage.
- `learning-rules.js`: deterministic rules with no DOM, storage, clock or networking. Stable prompt IDs deduplicate latest responses; recommendations require two distinct prompts. Dismissal changes only what is suggested. Low-repeat favors unseen, then least recent. Predict → settings 2 & 4 → explanation → new case controls evidence points and badges once per evidence type.
- `check-rules.cjs`, browser testers and `export-preview.py`: repeatable review and optional standalone export. The original PSN brand PNG is read but not copied into Git or modified.

The source is deliberately placed in **existing excluded `local-dev/math-foundation/`**. No modifications to global nav, live URLs, Firebase, auth/roles, collection, production bank, protected stage/profile, GitHub workflows, or release controls. Neither development files nor the standalone review HTML are proposed for public deployment.

## Proposed integration contract (future authorization only)

If advanced later, an approved portal shell would call the rules with a validated, minimal view-model: stable skill/unit and prompt IDs; a boolean practice result where evaluation is already authorized; no names, PII, raw submissions, held answers, access roles, tokens, or assessed scores. Key IDs by grade, subject, unit and prompt in any future adapter; demo IDs are not curriculum identifiers. Keep Learn and Explore separate from formative evidence and assessment. Use shared navigation, class/authorization boundary and catalogue rather than porting this fixture's routes. Never promote a recommendation, optional completion note or demo badge to assessed SLO credit, certification or course mastery. Do not add persistence or analytics in this increment.

## Review

Run `node --test local-dev/math-foundation/student-journey/check-rules.cjs`. The Playwright tests expect an existing Chromium via `PSN_CHROME`; `browser-target.cjs` serves five known source assets inside intercepted loopback browser routes without opening a network listener. On the project checkout the exact brand asset is found automatically; elsewhere set `PSN_LOGO` to the original PNG. The optional standalone preview is built by `export-preview.py --out PATH`. The exporter validates exact logo bytes and does not overwrite an existing file. Run browser tests in a disposable output directory for screenshots.

Academic scope is the two independently authored, ungraded R3 models and examples, not an expansion to private textbook work, curriculum coverage or new assessed items. Desktop/mobile keyboard and simulation numbers are checked locally. No teacher approval, production readiness, enrolled live journey, physical print or exhaustive accessibility claim.

## Catalogue-linked private review increment

The included fixture is generated from the exact rehearsed 459-file public
candidate, not copied from speculative URL guesses. It exposes only approved
public Unit 5 and Unit 9 Desk, Laboratory and simulations links in the private
preview's Unit Desk. Unit and resource IDs, public access flags, normalized
same-site destinations and presence of each staged target are validated at
build time. No real student activity is consumed or recorded. The private
preview doesn't add a reciprocal production route; Browser Back returns to
the preview and in-memory evidence is not guaranteed across a fresh load.

Regenerate from an independently verified rehearsal document root with
`python3 build-catalogue-bridge.py --site /path/to/site` in a disposable copy
without an existing fixture. For navigation QC add `PSN_SITE=/path/to/site`
to the same Chromium/Playwright environment and run
`node verify-catalogue-bridge.cjs`. It checks the six actual staged HTML
destinations via keyboard and Back at 320 and 1280 pixels, with destination
scripts intentionally disabled in this narrow offline route test. It does
not retest the target learning models, signed-in policies, physical devices,
speech output, production access or full accessibility compliance. The
standalone export does not include the relative portal bridge.

## Private session plan increment

The integrated catalogue-linked preview now lets a learner deliberately choose one
next step from a Unit Desk, keep it visible in the same preview tab, and remove or
undo it with keyboard focus restored to the plan heading. The selected skill
explains what to check before practice. It links to the matching private sample
Desk and to the exact published Desk route supplied by the existing validated
catalogue fixture. Choosing a plan does not change recommendations, evidence,
points, mastery, gates, or scores. Reload clears it; opening a published Desk may
reset it. No network API, persistence, data collection or account is used.

The recommendation can be dismissed independently without losing this plan.
Check that with `node verify-plan.cjs` under the existing Playwright setup.
A fresh standalone export purposefully omits both the portal link bridge and
the module that relies on it. There are no production links into this private
demo, public asset changes, real student records or production readiness claims.
### Private Waves transfer and reading controls

This original ungraded task distinguishes an inverse relationship at fixed
speed from comparing two waves with different speeds. The two examples share
λ = (12 m/s)/(4 Hz) = (18 m/s)/(6 Hz) = 3 m: both input quantities increase by
a factor of 1.5. No claim that frequency changes wave speed in a given medium.
Learners predict, reveal both calculations, explain, and retry without penalty.
Only the temporary comparison status is linked across Dashboard, Hub, Desk, and
Revision. This module does not award points, alter recommended revision,
claim mastery, use a real student record or store/send answers.

Reading options enlarge text to 125% for the tab without overriding operating
system reduced motion. Reset reloads the same private route and clears temporary
exercise, preference and other in-tab demo state; it touches no real portal
account. Run `node verify-transfer.cjs` using the existing local offline Chromium
fixture. No live release, formal accessibility certification or real account
integration is implied. The optional standalone export excludes this module.

### Enrolled-grade review boundary after Run #14

Default entry is a neutral, clearly labelled account mock. Unit content and catalogue links
appear only after an explicit fictional Grade XI enrollment choice. A workspace fragment alone
cannot grant access, and leaving the mock workspace reloads to neutral entry. Prior browser
regression helpers can explicitly opt into the synthetic grade fixture. This offline
prototype does not authenticate, authorize or serve any restricted learner payload. Its
demo markers must not be reused as real access controls. See the [binding access policy](../../../quality/governance/PORTAL_ACCESS_ARCHITECTURE.md).

### Whole Laboratory catalogue in the enrolled review

The loopback runner derives the unit list and the 112 canonical activity paths
from the exact Run14 public files. It refuses missing destinations or a count
other than the pinned baseline. The enrolled synthetic Dashboard, Hub and sample
Unit Desks link to all ten published units, while the Lab surface searches by
title, topic or ID and preserves the supplementary label. The mounted catalogue
is not a grant and is absent on the signed-out screen. An offline single HTML
demo still uses its established reduced data; the consolidated ZIP runs the real
loopback reviewer. At 320 and 1280 pixels test the latter with
`PSN_V1_ORIGIN=http://127.0.0.1:PORT node verify-v1-lab-index.cjs`.
