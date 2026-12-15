# Unit 5 Laboratory review

Run `node local-dev/math-foundation/unit5-review/preview.cjs` and visit the loopback Unit 5 desk URL printed by the command. The desk opens the same Laboratory interface used by students, with four candidates admitted as development fixtures. It also links to the two deployed originals. To exercise all six locally, pass a port and a JSON array containing only the two approved Unit 5 originals from the approved projection or the public runtime. The server checks both IDs, models and canonical SHA-256 digests before rendering them. Keep the supplied file outside Git.

Run `python local-dev/math-foundation/unit5-review/test_desk.py` with Python Playwright, Node and Chromium. Its optional argument is the same two-record JSON file. The test starts its own loopback server on a free port. ALT03 also has a focused test in this directory.

| Original | Learning demand | Review disposition |
| --- | --- | --- |
| ALT01, ALT02 | Gravity work on a ramp, signed stopping work | Existing deployed originals |
| ALT03 | Compare work around a closed path for gravity and sliding friction | B-31, Understanding |
| ALT04 | Infer cable work and equivalent tension from a measured resistance profile and target speed | B-32, Application |
| ALT06 | Eliminate acceleration using equations of motion to derive kinetic energy | B-29, Application |
| ALT05 | Account for electrical input and radiant output energy over time | Supplementary device efficiency, outside the proposed core selection |

The assessment labels come from the Unit 5 SLO audit in `portal/unit-05-slo-audit.json`, which records the FBISE framework table on PDF page 11. The audit maps textbook section 5.4 on printed pages 82–84 to device efficiency. Its four verified summative outcomes have no standalone efficiency outcome.

## Incremental integration after review

1. For an eligible core selection, produce the release projection through the authorized workflow and retain the source and review evidence. Convert each selected original to the existing exercise record contract. Include original wording provenance, the two inapplicable textbook locator fields, the per-SLO assessment and cognitive demand, and Learn and Explore modes. Generate fingerprints from the final validated projection before adding runtime display fields. Candidate fixture metadata and hashes do not meet this gate.
2. Add a versioned successor to `interface/expanded-original-units.cjs` and its pin map. Select that profile explicitly in `interface/release-overlay.cjs` while retaining the historical exact 71-record path. Preserve ALT01/02 and every prior pin. If all three core candidates are selected, add only ALT03, ALT04 and ALT06, with B-29/30/32 Application and B-31 Understanding. This yields five Unit 5 originals and 74 cumulative records. Those counts are conditional.
3. Extend the explicit Unit 5 ID check in `interface/catalogue.js` to precisely that selection. Keep ALT05 outside it. Use the new profile in read-only cumulative staging, verify exact completeness and preserve rejection of partial selections, unknown IDs and incorrect fingerprints. Reuse the existing Unit 5 discovery route. No new subject or unit route is needed.
4. Run the retained-71 regression and the successor-profile tests on exact staged bytes. Verify desk discovery, catalogue and direct links for all five selected Unit 5 originals, preserved earlier record hashes, shared graph regressions across all selected activities, desktop/mobile/projector, print, accessibility and restricted URL denials. Record CI and exact-artifact evidence in the coordinator's existing register before requesting release decisions. Keep the eleven private source positions and their academic and rights decisions in the existing private workflow.
