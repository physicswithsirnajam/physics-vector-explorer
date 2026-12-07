# Grade XI Numerical Laboratory extension readiness

**Planning assessment as of 7 December 2026.** Unit 1 is live with 15 approved public Learn and Explore activities, and the combined navigation release is verified. On 7 December 2026 the owner authorized the Units 1–10 Laboratory as a parallel development workstream and selected Unit 2 as the first expansion pilot. Grade XI MCQ Phase A remains open, with Unit 7 next under its existing priority. [Live coverage audit](NAVIGATION_COVERAGE.md) · [Academic phase register](../../../quality/governance/PHASE_PROGRESS_REGISTER.json)

## Reusable foundation

Reuse the mathematical formatter and readable fallback, numeric validation and state/reset, visualization and accessible data tables, Catalogue and Learn/Explore interface, print styles, and shared responsive navigation. Reuse the existing model contracts and fixed-scale comparison where appropriate. Unit 1 estimation, uncertainty and dimensional-analysis models can inform validation and presentation, while additional physics may need new model-specific calculations and views. Supply the active unit, breadcrumb, desk return, catalogue entry and finder links from reviewed unit metadata. [Laboratory foundation](../../../local-dev/math-foundation/) · [Development standard](../../INTERACTIVE_LEARNING_DEVELOPMENT_STANDARD.md)

## Existing academic material to index

| Units | Existing material | Practical implication |
| --- | --- | --- |
| 2 Vectors and 3 Translatory Motion | Public desks, worked numericals, source-linked finder entries, and interactive vector and motion resources | Unit 2 is the closest sequential pilot. The finder has five Unit 2 and eleven Unit 3 entries. Check each exact record, label and source before creating an activity. |
| 4 Rotational and Circular Motion and 5 Work and Energy | Public desks, rotational topic studies and models, and Work and Energy study and laboratory materials | Reuse verified visuals and independently check model assumptions and results. Unit 5 teacher-only exclusions and student feedback remain separate. |
| 6 Fluid Mechanics | Learning Desk, seven worked-topic index entries and five mapped simulations | Use topic references to locate candidates. Worked-topic labels alone do not establish textbook exercise provenance. |
| 7 Physics of Solids and 8 Heat and Thermodynamics | Public Learning Desks, topic lessons, and two and four mapped simulations respectively | Keep the Unit 7 teacher worklist excluded. Treat Unit 7 MCQ source and scenario work as its separate Phase A milestone. |
| 9 Waves and 10 Electrostatics | Unit 9 Waves Learning Desk and seven mapped simulations. Unit 10 has two mapped simulations, original references and formative resources. | Establish exact numerical source lists and learning-desk links before projecting releases. Existing practice and simulations are starting material. |

The current public textbook finder indexes Units 1–4, the SLO finder has indexed records through Unit 6, and the Unit 6 worked-topic index is separate. Counts describe discovery sources. They confer neither a complete academic inventory nor publication approval. [Learning catalogue](../../../portal/learning-catalog.json) · [Textbook finder index](../../../portal/verified-textbook-index-v103.json) · [SLO finder index](../../../portal/verified-slo-study-index-v106.json) · [Unit 6 worked-topic index](../../../portal/verified-unit6-worked-topic-index-v108.json) · [Simulation catalogue](../../../portal/simulation-catalog.json)

## Publisher work required before a second unit

1. Replace the Unit 1-specific schema, 15-record gate, ID/model mapping, overlay path set and fixed unit links with explicitly reviewed per-unit contracts and path allowlists. A combined scope must keep the complete Unit 1 projection, exact IDs and bookmarks, plus Unit 5 feedback. Reject missing, extra, duplicate, held, or unapproved items.
2. Keep independently approved input hashes bound to the exact release SHA. Choose controlled content storage appropriate to the combined size. The current two-part Unit 1 secret input is a bounded mechanism. Validate a new input and inventory flow before changing the existing publisher.
3. Keep deterministic tar and inventory comparison, explicit exclusions, both reviewer gates, signed-out boundaries, replayable external browser tests and the current Unit 1 recovery point. Prove the old scope can still be verified and recovered before adding another scope. [Current publisher](../../../.github/workflows/deploy-pages.yml) · [Composition](compose.py) · [Release procedure](UNIT_RELEASE_PROCEDURE.md)

**Gates before implementation or publication.** The Unit 2 pilot and parallel development scope are authorized. Before any new item is published, obtain the exact source edition and exercise, qualified scientific and teacher QC, owner rights and audience decisions for the exact activity, and an independently checked scope, content and inventory. Keep teacher-held or unlicensed material private. Each pilot needs source-specific calculation, boundary, accessibility and recovery evidence. [Current implementation and gates](MULTI_UNIT_IMPLEMENTATION.md) · [Unit-wise readiness register](UNIT_READINESS_REGISTER.md)
