# Unit 5 Laboratory review

The [final owner-review crosswalk and selection](../../../docs/numerical-laboratory/pages-deployment/UNIT5_ACCEPTANCE_CROSSWALK.md) supersede the earlier 74-activity planning figures below. The current recommended scope is 79 in a held rehearsal (71 retained + 8 proposed); 81 is a separate review-only option including ALT05 and ALT12. Nothing below authorizes publication.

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

## Extended method review after c9e0dec8

Run `node local-dev/math-foundation/unit5-review/preview.cjs 3106 --methods` and follow the Laboratory link from the Unit 5 desk. This opt-in fixture contains ten original candidates, ALT03 through ALT12. The ordinary preview retains its four-candidate scope. `python local-dev/math-foundation/unit5-review/methods/test_methods.py` checks the six added records at four viewport sizes. Canonical record hashes are in `methods/fingerprints.json`. Their presence establishes the reviewed bytes only.

| Candidate | Method available for review | Classification |
| --- | --- | --- |
| ALT07 | Compare free and frictionless guided descent at the same height and speed. Give both capsules an initial uphill speed to explore a fixed-mass coast, reachable sensor heights and the turning point. Covers the common AS02/NP05 method and the ideal EX02 coast. | Textbook enrichment |
| ALT08 | Read signed cable and pad work from a horizontal displacement graph, including a backward cable component (EX01). Pad resistance is measured directly. | B-30 Application |
| ALT09 | Balance tension and gravity on a smooth uphill rail at constant speed and compare individual work with zero net work (AS01). | Textbook enrichment |
| ALT10 | Apply work–energy to a carriage descending through a dry brake. Check the breakaway condition before computing the speed from rest (NP03). | B-32 Application |
| ALT11 | Infer the distance-averaged signed net stopping force and state the additional condition for attribution to a particular brake (NP04). | B-32 Application |
| ALT12 | Infer required electrical input and mean power from an optical-energy target, efficiency and exposure time. Extends ALT05 in the inverse direction. | Supplementary only |

ALT05 and ALT12 practice the useful-energy fraction and the distinction between rate and amount. The fuel-specific NP06 context and the refrigeration interpretation of NP07 remain partial. Neither record models refrigerator COP. ALT07 and ALT09 have no direct summative tag. No independently authored alternative reproduces a held textbook position.

### Exact cumulative rehearsal

Supply the same public JavaScript snapshot used by the c9e0 harness (SHA-256 `b1ca023ee2ef9d5a930d70d02ba9f347dc602a98b6693134eb1ac46bb99b7566`). Use a new output directory outside the checkout. The existing default still exercises 71/74. The following optional mode reconstructs and compares all 71, checks rejection by the current production reader, then stages a separate 81-record offline fixture: 71 retained, 3 progression candidates, 5 additional mechanics candidates, and 2 supplementary candidates. The approved catalogue in the rehearsal stays at 71.

```sh
node scripts/stage-unit5-acceptance.cjs "$SNAPSHOT" "$REVIEW_DIR" --methods
node scripts/test-retained-laboratory-browser.cjs "$REVIEW_DIR/review81" --review-81
```

### Successor contract for coordinator review

Keep historical release readers and pins for replay. Treat the owner's progression decision on ALT03/04/06 at c9e0dec8 as development authority. For any successor, normalize only an expressly selected set into the existing exercise projection contract: immutable source ID, unit, model, Learn/Explore, input limits, wording attribution and inapplicable textbook locators. Generate a diff of normalized records against these review hashes. Display the final normalized content, per-record digest, complete ordered retained-plus-added selection, model/formula revision, intended ungraded use and cumulative artifact digest for exact owner decision.

A separate gate must match the authentic owner decision to the exact ordered IDs and final digests, before admission to the production profile. A branch constant, preview pin or self-declared approval field cannot establish that decision. Reject missing, extra, substituted, reordered or unapproved records; verify all 71 predecessors byte-for-byte against the pinned catalogue. Keep supplementary decisions explicit. Any selected enrichment would require a narrowly identified unaligned classification in its separately reviewed successor contract, without relaxing SLO validation for directly mapped records. Until that contract and exact approval exist, the existing reader rejects additions. No fixed publication target follows from the 81-record QA scope.
