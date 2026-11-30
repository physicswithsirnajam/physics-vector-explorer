# V340 — Public release fingerprint for the V339 combined Unit 7 + 8 fix

## Why this update
PR #438 (V339) merged its 7+8 mixed practice fix, but a merge is not proof that GitHub Pages has published the new source. V338 already provides a read-only release checker for eight pages. This update adds three V339 source fingerprints to the same checker and a direct combined-unit link.

## Three new read-only checks
1. **Test Builder:** the V339 “Mix Units 7 + 8” preset and click handler are present in the served HTML.
2. **Multi-unit allocator:** the V339 grouped-mode fallback allows a zero-scenario joint four-question quick check without pretending Unit 7 has a scenario; scenario-only still requires complete groups.
3. **Practice Engine:** the V339 provisional Unit 7/8 safeguard prevents result-save events and grade uploads from provisional student practice.

All eleven checks use same-origin GET requests with cache disabled. This is **source-version verification, not automated proof of user-account state, assessment validity, or successful end-to-end practice**.

## Student acceptance after merging
- Open `/portal/release-check-v338.html`; expect eleven green source fingerprints.
- Open `/build-your-physics-test.html?units=7%2C8`; click **Mix Units 7 + 8** and confirm 20 ungraded items with both units represented.
- Confirm four-question grouped quick checks can include both units, and 20-question grouped practice preserves complete Unit 8 scenarios.
- Confirm `?unit=7` and `?unit=8` both remain usable.
- No cloud-save button should be enabled on provisional Unit 7/8 results.
- If source fingerprints are old, use the Pages deployment log and hard refresh; do not interpret successful source CI as successful Pages deployment.

## No academic changes
No stems, answer options, science keys, candidate SLO mappings, Firebase permissions, counts or grade-saving policies change. The central practice bank remains **2,352** (2,250 core + 54 Unit 7 + 48 Unit 8); the extra 12 V337 Set4 MCQs remain standalone. The original NBF Unit8 50 exercises and 14 alternatives retain their existing holds.

## CI
Existing V338 static audit now requires all three V339 fingerprints; its 1280/390/320 Chromium smoke now requires exactly eleven successful version checks. The V338 workflow remains path-triggered for both tests and checker. All applicable repository protected checks must turn green before merging.
