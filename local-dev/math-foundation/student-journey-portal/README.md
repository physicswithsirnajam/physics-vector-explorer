# Local actual-enrolled Student Journey preview

Apply `local-mount.patch` to the actual Grade XI portal index only in a
disposable review checkout. Production and this repository's enrolled
portal do not load the excluded challenge package. The eligible local
view is tied to the existing Grade XI enrollment presentation. That UI
state is not a backend resource grant.

Eight original ungraded challenges reuse one five-step component. Evidence
records an observed relationship, a calculation, an explanation and a
different transfer case; it is not a grade or mastery claim. The local
evidence meter suggests a specific revision task. Completion recognition
is optional and nonofficial. No score, data submission or browser storage
is added. Reset, sign-out, loss of enrollment presentation and pagehide
clear every in-memory challenge. The optional classroom view uses an
accessible keyboard exit and restores focus to its toggle.

Run `verify.cjs` using existing local Playwright/Chromium. Set absolute
`PSN_BASELINE_SITE` (verified Run #14 extraction), `PSN_CANDIDATE` (exact
source checkout), and `PSN_REVIEW_OVERLAY` (disposable tree containing
the locally patched portal index and these assets in their relative
directories). Set `PSN_CHROMIUM` to the installed browser. This test
intercepts Firebase SDK calls with disposable synthetic responses; it
does not prove hosted enforcement. Browser 320/1280 and classroom
1024×768 do not substitute for physical-device or screen-reader review.

Private-only next-step cards in Dashboard and Learning Hub now point to
Revision and Challenges. They resume the first unmet step in a started
challenge where possible, otherwise suggest the next unused topic. Evidence
survives navigation within the same portal document only, not sign-out,
reload, reset, or back/forward cache restoration. It is not mixed with
prior cloud-saved practice. The browser suite verifies Dashboard → Waves →
Learning Hub → Explain after a demonstrated calculation on enrolled fixture
layouts, and no next-step links for signed-out/unenrolled fixtures.

## Integrated synthetic review

On a machine with the exact, previously verified Run #14 archive, start one
review origin for the canonical Laboratory and enrolled workspace together:

```sh
python local-dev/math-foundation/student-journey/serve-cohort.py /path/to/public-run14.tar --reviewed-cohorts --synthetic-journey enrolled --port 8495
```

Open `http://127.0.0.1:8495/portal/`. This is a fixture account, not a login to
production. No passwords or student data should be entered. The review server
binds to loopback, refuses external script/data connections, and substitutes
read-only Firebase-shaped modules only in these served copies. Use
`--synthetic-journey signed-out` or `unenrolled` to exercise the other states
on separate local ports. The existing route, model, and plan remain separate
from genuine provider authorization.

The challenge's simulation/Lab companion opens in a clearly labelled new tab,
so returning to the challenge does not erase the unsaved in-tab reasoning.
The canonical-browser test verifies this round trip on the Waves path.

The Unit 4 challenge separates holding radius fixed from holding angular speed fixed, and keeps the calculation and inward direction distinct.
