# V411 — Browser installation reliability

V410 / [#509](https://github.com/physicswithsirnajam/physics-vector-explorer/pull/509) verified merged at `4b34d434d7cf0554f4fdc24ad59f8960bf96a51c`; all 179 checks successful, including two reruns. V410 local main browser smoke passed; Pages queued at capture. V409 Pages succeeded. No academic data or student feature changes.

Five prior cancellations (V60/V66/V70 on #508; V45/V76 on #509) stopped during Playwright native dependency installation, before browser regressions. Logs showed stalled Ubuntu mirror requests. The new shared installer retains pinned Playwright 1.56.0, bounded download retries, actual browser launch/render probe, conditional bounded native dependency fallback and mandatory successful re-probe. PDF tools remain mandatory for V70. Existing regression commands and time limits preserved. No caching or repository-wide migration claimed. Mock failure-path tests and real browser/PDF workflow added. Full CI is required before merge. See [incident and verification record](../master-progress/v411-ci-browser-install-reliability.json).

Phase A remains active at Topic 9.3, 14 originals. Resume Figure 9.3 pointwise signed displacement and coherence assessment demands after merge. 144 Unit9 / 2508 Grade XI integrated, 160 developed, 16 specific holds unchanged. All publisher and scoring/cloud safeguards remain intact.
