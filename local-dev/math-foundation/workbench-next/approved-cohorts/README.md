# Reviewed Units 4–5 in the canonical private workbench

This binds the eight original Grade XI Unit 4–5 presentations to exact Run #14
model and activity bytes in one canonical loopback candidate. No extra
materials, authoring marks, enrollments, or publication controls are introduced.
Review flags are unavailable to the public production deployment builder;
selection excludes the entire private review source tree.

Start the existing review server on a private computer with the verified
`public-run14.tar` and these options:

```text
python local-dev/math-foundation/student-journey/serve-cohort.py /path/to/public-run14.tar --units45-worksheets --unit6-linked-worksheets
```

Use its printed loopback origin. Review the canonical shared URLs:
`/numerical-laboratory/interface/#lab-phys11-u04-original-alt09` and
`/numerical-laboratory/interface/#lab-phys11-u05-original-alt08`.
The Unit 6 worksheets are at `/portal/unit-06-numerical-laboratory.html#method-variants`.
Unlike separate fixtures, this lets a reviewer move between Units 4 and 5 on
the same workbench without breaking the presentation or print layout.
The two layout adapters share ownership of the original diagram node;
leaving one cohort cannot take the other cohort's diagram out of the graph.
No student-facing live code loads these assets.

Set `PSN_REVIEW_ORIGIN` (loopback), `PSN_CHROMIUM` and optionally
`PSN_REVIEW_EVIDENCE` (existing writable directory). With the existing
Playwright dependency and Poppler, run `node verify-composition.cjs`.
This checks both switch directions, keyboard exit and focus, two widths,
the untouched Unit 1 result, and one and two A4 pages. Set `PSN_RUN14_TAR`
and run `python -B -m unittest -v test_composition.py` for the sealed input,
allowed projections and fail-closed checks.

The Unit 4 solver and Unit 5 presentation runtime are the independently
verified candidate bytes. The two layout adapters differ from the standalone
reviewed versions only for node ownership and the Unit 5 Escape shortcut;
those behaviors are covered by the cross-cohort replay. Unit 5's exact
independent arithmetic, visual and changed-print findings are separately
recorded in `quality/governance/UNIT5_V1_INDEPENDENT_REVIEW.md`.

The next reviewed sequence adds Unit 4 ALT01/02/03/06 and Unit 5 ALT03/04/06
to the same composition (now 15 records from the two units). Run
`node verify-follow-on.cjs` with the same environment to check the newly
assembled source: 14 width/activity journeys, seven baseline and changed
cases, projector and an intentional two-page Explore worksheet. See the
separate precise receipt in `quality/governance/UNIT4_UNIT5_V1_FOLLOWON_RECEIPTS.md`.
