# V305 — Unit 7 × existing Test Builder: executable mixed-bank release preflight

This is a working source-import-and-test smoke gate, **not** a newly published student practice bank. It checks proposed Unit 7 standalone-question integration against the repository's actual central read-only adapter for all six current units, including compressed original supplementary assets. No dummy bank totals or answer keys are invented.

## What V305 tests

- Loads the **actual 2,250 existing Units 1–6 MCQs** and combines them in memory with the 30 inactive provisional V303 Unit 7 MCQs. Exactly 2,280 unique source identities must be accounted for.
- Exercises **11 genuine selection cases**: Unit 7 with 4/10/20/30; Units 1 + 7 with 4/10/20/30; all Units 1–7 with 10/20/30. Each selected unit is represented; question IDs never repeat within a sample.
- **Whole shared-stimulus groups** are excluded from the small standalone smoke selections. The production group's context and grouping logic remain untouched and would require separate browser regression.
- Outputs a no-key, no-question-text JSON diagnostics report as a GitHub Actions artifact. The V304 standalone 30-question teacher preview remains the interactive teacher review option.

## How to inspect

Open V305's GitHub Actions workflow after its checks finish green. Download artifact **grade11-v305-unit7-mixed-builder-no-release-smoke**, containing the source-check summary **unit07-v305-mixed-smoke.json**.

## Strict holds

There are **no edits** to the public Build Your Test webpage, read-only adapter, central question-bank manifest, portal catalogue, Firebase, students, score saving, or school-grade systems. Unit 7 remains **0 live MCQs**; Unit 8 remains **0 live MCQs**; Units 1–6 remain **2,250**.

The owner has authorized V304's offline teacher preview, not yet an explicit release of Unit 7 provisional questions into public Build Your Test. Automated source integrity never certifies scientific answers, individual SLO/cognitive status, or official FBISE exam suitability.

**Next step after separate explicit student-practice authorization:** an actual student-facing Unit 7 browser-only ungraded release PR, with release gating and browser checks for 4/10/20/30, Units 1–7 mixes, shared scenarios, SLO filters, and no Firebase or official scored assessment writes. Unit 8 remains a separate source-review and question-import task.
