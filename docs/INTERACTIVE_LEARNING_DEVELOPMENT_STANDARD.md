# Physics with Sir Najam — Interactive Learning and Simulation Development Standard

**Version:** 1.0 | **Policy status:** approved by the project owner in conversation, 5 December 2026.  
**Scope:** All current and future grades, subjects, numerical laboratories, simulations, mathematical demonstrations, derivations, virtual practicals, games, assessments and related student/teacher learning experiences.  
**Motto:** From Fundamentals to Frontiers.

This is a portable implementation reference for the 28-rule master policy approved in conversation. It does not confer academic approval on any individual problem, authorize deployment, or override security or platform requirements. Where requirements are inapplicable to a particular problem, document why. The governing principle is quality over quantity.

## 1. Fundamental educational philosophy
Help learners read, visualize, understand, manipulate, calculate, analyze, predict, practise, evaluate and master the subject, as relevant. Connect phenomena, equations, numbers and concepts; never substitute decorative animation for understanding. Prioritize learner outcomes, not feature count.

## 2. Academic accuracy and source fidelity
Follow the designated textbook, curriculum and assessment framework. Preserve original question IDs, wording/data, units, conditions, subparts, source pages and SLOs; document any transcription normalization. Distinguish textbook, guidebook, adapted and original items; distinguish summative, formative, PBA and supplementary scope. State assumptions, approximations and validity limits. Flag ambiguous or erroneous source content and missing data; never silently change the original to match a printed answer. Preserve the original and clearly separate scientific corrections or conditional answers. Do not treat teacher-review records as approved assessment items.

## 3. Mandatory mathematical typesetting
Use a reliable LaTeX-capable rendering layer with accessible fallbacks for symbolic equations and live substitutions. Support stacked fractions, roots, superscripts, subscripts, scientific notation, Greek letters, trigonometry, vector arrows, components and unit vectors, magnitude and absolute values, differential/integral and summation notation, matrices/determinants, inequalities, aligned derivations, and correct SI units. No broken glyphs, boxes, raw markup or unreadable math. Maintain mathematical fidelity in mobile, desktop, projector, print and PDF. Provide readable math if the advanced renderer fails. Sanitize untrusted formula content.

## 4. Live mathematical synchronization
One authoritative validated physical model and one input state must drive all dependent outputs: visualization, vectors, graphs, given values, conversions, numerical substitutions, intermediate steps, final results, proportional relationships and explanatory observations. Symbolic formulae remain fixed unless the physical model or selected conditions change; substitutions and results update immediately. Cross-highlight relevant symbols, diagram quantities and steps where useful. No disagreement between graph coordinates, labels, vectors and the calculation. Regression test numeric synchronization, signed quantities and units. Distinguish force magnitude from signed/vector formulae (use absolute values consistently).

## 5. Original textbook mode and exploration mode
Display the immutable original question, verified original values and solution separately from adjustable exploration variants. Identify the current mode clearly. Exploration parameters must not overwrite source records. Include a prominent reset to original textbook values, comparisons to the baseline and appropriate assumptions. Estimates, symbolic questions and conditional answers may require a different interaction pattern.

## 6. Standard numerical solution methodology
Show the question; physical interpretation; Given; Required; principle; formula and why it applies; conversions; algebraic rearrangement; substitution; intermediate calculations; final answer with units; physical interpretation; assumptions and limitations. Offer sequential reveal and full solution where appropriate. Adapt the sequence for conceptual assignments, symbolic proofs and derivations. Maintain correct rounding and distinguish approximate answers from exact ones.

## 7. Interactive visualization standards
Use scientifically meaningful diagrams, trajectories, free-body diagrams, vector resolution, waves, fields, energy transformations, P–V graphs, particle models, stress–strain curves, resonance or measuring scales as relevant. Clearly label quantities, units and directions. Mark schematic or exaggerated scaling explicitly. Prefer a clear 2D view to unnecessary 3D. No fake motion or misleading scale. Connect selected mathematical terms to their visual counterparts.

## 8. Graphical and analytical learning
Label axes, quantities and units; use valid scales, origins, legends, live plotted points, intercepts, turning points, slopes and areas where relevant. Explain their physical meanings. Offer baseline comparison and fixed-scale views when automatic scaling obscures change. Ensure plotted results match the numerical engine and do not fabricate or mislabel values.

## 9. Mathematical relationships and proportional reasoning
Make direct, inverse, square, inverse-square, linear, nonlinear, exponential, trigonometric and conservation relationships explicit when applicable. Allow meaningful doubling, halving, limiting-value and constant-variable investigations. Compare original and changed conditions with ratios or percentage changes when valid. Include prediction–observation–explanation activities and meaningful misconception prompts.

## 10. Interactive control standards
Choose sliders, editable numerical inputs, dropdowns, radios, toggles, drag controls, play/pause/replay, speed, step-forward/back, reset and full-screen controls according to learning needs. Display current values and units. Pair precision-critical sliders with numerical inputs. Enforce physical ranges, validation and understandable errors (e.g. zero denominator, impossible geometry, nonphysical absolute temperature). Never silently clamp values or show unsupported calculations. Provide equivalent keyboard interaction.

## 11. Physical model and calculation integrity
Use consistent internal SI quantities, validated conversion and finite numeric state. Preserve full precision until appropriate presentation rounding; respect significant figures, uncertainty, sign and vector direction. Distinguish exact, approximate, symbolic, conditional and multi-answer results. Test model boundaries and limiting cases. Explain when a model ceases to apply. Never present NaN, Infinity or invalid results as physically meaningful. Independently check baseline calculations and parameter variations.

## 12. Standard learning modes
Provide Learn (guided steps), Explore (live parameters, equations, graphs and visualizations), Solve (independent steps and progressive hints), Test (assessment with no premature answer exposure) and Teacher (projection, controlled answer reveal and discussion) where appropriate. Distinguish source/exploration states from learning modes. Keep assessment answers protected according to existing authorization and backend rules. Clearly mark prototype features not yet implemented.

## 13. Progressive hints and mistake analysis
Hints should progress from concept and given quantities through formula, algebra, conversions and substitution to full solution only when requested. Provide feedback on conceptual, formula, algebra, unit, vector-direction, sign, arithmetic, rounding, graphical and assumption errors where reliably distinguishable. Accept equivalent valid units, scientific notation, tolerance-based rounding and mathematically equivalent answers when justified. Do not automatically grade ambiguous, symbolic or conditional items until valid rules are approved. Distinguish detected errors from uncertain guesses.

## 14. Student-centered design
Use accessible introductory explanations, graduated difficulty, optional deeper reasoning, meaningful variants, predictions, independent practice, misconception notes and actionable feedback. Use progressive disclosure rather than dense screens. Keep formal exam content distinct from enrichment. Never manufacture irrelevant controls or repetitive items.

## 15. UI/UX and visual identity
Preserve the official Physics with Sir Najam logo and banner exactly; use navy/gold branding, consistent typography, spacing, controls, navigation and terminology. Maintain visual hierarchy, readable contrast, uncluttered layout and consistent semantic visual encodings. Labels and patterns must complement color. Make every resource feel like one integrated platform, not isolated apps. Use the approved assets already in the repository; do not redraw or approximate them.

## 16. Responsive design and accessibility
Design and inspect desktop, laptop, tablet, mobile and projector layouts. Reflow on smaller screens; do not merely shrink the desktop. Provide keyboard access, visible focus, accessible names, readable math, text alternatives, reduced motion and pause options, non-color cues and sufficient contrast. Support user-controlled sound with mute and volume, no unexpected audio. Ensure paused and static content remains informative. Test touch, zoom, scrolling and narrow widths; avoid clipped equations and inaccessible controls.

## 17. Classroom and projector functionality
Where appropriate provide full screen, enlarged mathematics and diagrams, answer hiding/reveal, step-by-step advancement, play/pause/speed controls, reset, alternative conditions, prediction questions and scenario comparison. Hide unnecessary navigation/admin clutter in projector mode while retaining essential controls and accessible exit. Let teachers set the pace.

## 18. Navigation and portal integration
Keep grade-, unit- and topic-aware navigation, existing login/profile conventions and clear differentiation between examples, assignments, EOU problems, supplementary practice, original questions and variants. Link notes, SLO Q&A, formula sheets, related simulations, SRQs, ERQs and practice. Reuse existing simulations and shared components when correct. Do not break existing URLs, bookmarks, navigation, authentication or learning records.

Ordinary student learning pages must use the shared portal navigation and provide a clear same-tab onward path and a return to the nearest learning desk or library. Use the public learning catalogue to register approved laboratories with their grade and unit. Provide a stable activity link from the appropriate question or learning resource and keep direct URLs usable on reload. Display the Laboratory separately from standalone simulations. Validate coverage against the staged publication inventory on desktop, mobile and keyboard.

Keep the complete navigation row on wide layouts. Use the labelled shared drawer at compact widths and browser zoom levels where the row would overflow. The drawer must expose the same global destinations and the unit catalogue. Test visible keyboard focus throughout the drawer, including after scrolling and when restoring focus to its trigger. Avoid undisclosed horizontal scrolling for primary navigation.

Document valid navigation exceptions. Standalone simulations may use the shared compact simulation header with library and portal return links. Keep redirects, sign-in, protected shells and print-specific views focused on their purpose, with access enforcement at the existing service. Embedded and presentation views keep an accessible exit or an explicit link to open the full activity. Confirm before shared navigation discards answers in an active test.

## 19. Structured data and source management
Preserve stable IDs; validate a documented schema and adapter. Include grade, subject, unit, topic, source type/page/number, question and subparts, SLOs, scope, cognitive level, given/required quantities, formulae (machine-readable TeX where appropriate), steps, baseline values, adjustable parameters and limits, physical model ID, visualization configuration, expected outputs and units, tolerances, assumptions, misconceptions, QC and version/revision. Separate raw source, normalized content, model and presentation. Keep source provenance and teacher holds; do not invent missing mappings. Validate imports and deduplicate against existing records.

## 20. Reusable development architecture
Use shared numerical and learning engines, math renderer, units/format utilities, graph/animation components, validation, mode controls, physics model modules and per-problem configuration. Keep reusable physics model assumptions explicit. Do not build a separate independent application for every problem. Choose architecture after inspecting existing repository conventions and dependencies. Extend naturally to other grades and subjects.

## 21. Assessment, personalization and progress
Subject to authentication and class rules, record meaningful attempts, completion, first-attempt accuracy, hints, independent success, error categories, SLO strengths and weaknesses and improvement. Keep guided learning, exploration, independent practice and formal assessment distinct. Exploration alone is not evidence of mastery. Use meaningful evidence for personalized recommendations. Do not disrupt earlier progress or alter production data during prototyping.

## 22. Privacy, security and academic integrity
Respect existing auth, class enrollment and server-side authorization; protect student data and teacher-only information, minimize collected data and prevent unauthorized edits or exposure of assessment keys. Validate inputs/imports; never execute data as arbitrary code. Keep development and live deployment separate. Do not send secrets, production credentials, private student records or unapproved teacher-only answer keys to a public repository. Review security and permissions before release.

## 23. Performance and reliability
Optimize load, assets, dependencies, animation and memory/CPU use. Support ordinary devices, browsers and slower connections; provide a graceful question/solution fallback when optional visualizations or advanced rendering fail. Handle failures visibly and recoverably. Avoid unnecessary network calls and runtime dependencies; select math renderer based on compatibility, security, accessibility and print behavior.

## 24. Academic, technical and UI/UX QC
Academic: source coverage, exact source identity, SLO and classification, model, assumptions, formulae, units, calculations and scientific diagrams. Technical: schema/IDs, deduplication, input boundaries, numerical precision, live synchronization, graph data, reset, modes, accessibility, failures, print math and regressions. UI/UX: desktop/mobile/projector, contrast, keyboard, touch, readable layout, responsiveness and brand consistency. Use automated tests AND actual visual inspection AND teacher review. Report untested behavior honestly; never claim a test passed if it was not run.

## 25. Publication and version control
Use source inventory -> academic review -> mathematical model verification -> data preparation -> implementation -> automated testing -> visual inspection -> teacher review -> approval -> publication -> monitoring. Work in small branches/PRs; retain stable IDs, revision histories, release notes and rollback paths. Protect live site and teacher holds; no auto-merge or deployment without explicit approval. Never release unresolved source-error problems as automatically graded items. Use isolated previews before production integration.

## 26. Printing, downloads and offline study
When applicable, produce readable branded watermarked printable/downloadable solutions with correct math, diagrams, graphs, numbering and sources. Distinguish printouts of interactive variations from immutable original textbook solutions. Keep the original solution independently accessible. Verify PDF layout and mathematical glyphs, and provide core learning content even when optional interactivity fails.

## 27. Reporting and continuous improvement
Enable authorized reports for content, answers, missing data, notation, science, broken animation, graphs, accessibility and layout. Include problem ID, resource version and selected input conditions when appropriate and privacy-preserving. Route reports to controlled academic/technical review. Preserve revision history and student progress when fixing issues.

## 28. Permanent quality-over-quantity policy
No superficial interaction, artificial complexity, irrelevant sliders, needless animation, redundant simulation or unsupported out-of-scope content. Label enrichment honestly. Completion depends on educational value, academic accuracy, synchronized mathematics, appropriate visual explanation, usability and QC, not the count of modules or items. Simple and accurate is better than elaborate and misleading.

## Mandatory release gates (all applicable gates must be met; otherwise keep draft)
- [ ] Original source and SLO coverage verified.
- [ ] Scientific model and assumptions verified.
- [ ] Mathematical formulas rendered correctly.
- [ ] Numerical calculations independently verified.
- [ ] Controls, formulas, graphs and animations synchronized.
- [ ] Learning modes and hints tested.
- [ ] Desktop, mobile and projector layouts inspected.
- [ ] Accessibility and performance checked.
- [ ] Portal data, security and navigation validated.
- [ ] Teacher review and publication approval completed.

## Initial implementation direction — proposed, not yet deployed
1. Foundation: audit repository, existing numerical pages and source manifests; identify renderer and architecture; record source and teacher-review restrictions; preserve existing IDs.
2. Shared mathematical rendering and a small tested model layer; immutable baseline and exploration separation; responsive prototype outside the live student navigation.
3. Unit 1 pilot: estimation of gravitational energy (Example 1.1) and area/circumference with uncertain radius (Assignment 1.3), after source and teacher-review verification. Include live inputs, formula substitutions, results, fixed baseline comparison, uncertainty representation and reset. No automatically graded exam use for held/formative records.
4. Complete Unit 1 once the prototype is approved; progress sequentially through Units 2–10, reusing modules, with Unit 9 wave phenomena as an important later stress test of dynamic animation.
5. Integrate approved learning modes, watermarked print, teacher/student accounts and analytics progressively. Review each unit before integrating student-facing links. Separate academic content development and production releases.

## Standing instructions for future coding tasks
Read this policy before implementation; inspect the existing repository before choosing dependencies or modifying architecture. Treat source records as immutable and validate every formula, baseline, live result and assessment scope. Implement only the authorized milestone. Report changed paths, tests actually run, remaining limitations and review instructions. Use draft/preview changes; do not merge, publish, expose private records, alter production auth or deploy without the owner's approval. A future repository AGENTS.md should link to the authoritative policy and preserve any existing project instructions rather than replacing them.


## 29. Mandatory situation-specific Model Setup and source-position evidence

This is an additional fail-closed release gate for every Numerical Laboratory activity, all units, grades and subjects. It supplements, not replaces, the existing 28 rules and ten gates. Do not publish a graph-only calculator as a fully visualized activity. The physical model or mathematical setup must represent the actual question scenario and the same validated state as the worked solution. Use appropriate objects (e.g. the actual type of cart, bag, pendulum, circuit, fluid vessel, rotor or collision body), directions, axes, dimensions, quantities and units; do not invent scene details that imply unstated source facts. Label non-scale elements and illustrative geometry. Preserve mathematical setups for abstract calculations; explain why a literal physical illustration would be inappropriate. Distinguish analytical plot from setup, including when the plot is inapplicable. Avoid decorative or misleading simulations. Provide accessible descriptions, readable labels, responsive mobile/desktop/projector layout and meaningful print presentation. Show invalid or impossible states honestly; never leave a stale diagram or answer. Retain stable record IDs and immutable original values. Test every exact released activity, including previously published ones, when the shared interface changes.

Before a numerical release, maintain a per-unit source-position inventory covering within-unit examples, assignments (including multiple parts) and end-of-unit numericals. Explicitly record direct source evidence versus historical notes, study-only dispositions and reasons, solution/QC, SLO, model, academic status, rights and public status. Originals are additional practice and cannot count toward exact numbered textbook completion. A missing source or rights gate keeps the affected positions held; a scoped original release may still proceed under the recorded standing policy, but may not be called full unit completion. Never defer source inventory to the end of the ten-unit sequence.

### Additional mandatory checklist
- [ ] Exact source-position inventory reconciled, or gaps explicitly held with evidence and completion status; every numbered example, assignment and exercise accounted for.
- [ ] Every selected activity has an actual, scientifically meaningful setup distinct from its graph. No generic placeholder, missing setup or wrong object; visual model explicitly inspected for the exact scenario.
- [ ] Exact-artifact browser audit passes every selected route, selected-input bounds and invalid states, reset, mode changes, record switching, accessible label/description and visible diagram, SVG label bounds, mobile/desktop/projector and print display; representative rendered screens visually inspected. Use `docs/numerical-laboratory/pages-deployment/test_model_setups.py` in the authorized private runner. Do not expose held answers in public CI.
- [ ] Automated public staging rejects activities without a registered setup; it is a structural gate, not proof of scientific illustration quality. Record the exact tested source revision, artifact digest, test results and visual review. Any failed/unverified applicable gate keeps the PR draft or the candidate held. Reuse unchanged evidence only when the relevant bytes and trust boundary match.

## 30. Mandatory student discoverability and reciprocal navigation

A deployable learning resource must be findable where a student would reasonably search, not merely reachable by a known URL. For every grade, subject, unit and resource type, identify applicable catalogue, global navigation, mobile drawer, enrolled learning workspace, subject/unit desk, study finder, revision hub and specialist library surfaces. Do not introduce direct educational links on the signed-out main portal. Limit student discovery to authorized grade/course navigation. Previously published static content is a documented transitional exception, not evidence of enforceable authorization. Test navigation and actual protected payload access separately under the [portal access standard](../quality/governance/PORTAL_ACCESS_ARCHITECTURE.md). Use one approved catalogue identity and a canonical unit-aware target; derive discovery shortcuts from it instead of copying a fixed list. Where a surface is inapplicable, record why. Do not turn a related exercise into a claim of exact textbook correspondence, assessed SLO or authorization.

Before requesting release approval, run desktop and narrow-mobile browser checks against the exact staged candidate: open the appropriate sidebar and shortcuts by keyboard, verify visible focus and restoring focus, accessible names and same-tab navigation, open each published unit's destination and applicable activity/variant links, and check nearest meaningful returns. Test student entry points with isolated fixtures; never bypass production authentication or use student data to test navigation. Check previously published units for regression, including shared-entry and filtered views. Test that unavailable units and private or academically held resources do not appear as public resources. A signed file inventory certifies bytes, not discoverability; pin the resulting navigation bytes and acceptance results separately in the release evidence. A change to navigation bytes requires a regenerated candidate fingerprint and a new exact review.

## 31. Mandatory professional experience and journey review

The complete learning journey is a release gate, not a styling preference. A passed numerical test or accessible link does not establish that the activity is comprehensible, coherent or pleasant to use. Before a change affects a student-facing portal surface, complete and retain an independent visual and instructional review of the affected entry points on a narrow phone, desktop and classroom projector, and record actual observed keyboard, touch, zoom, focus and reduced-motion behavior.

- Walk at least one real student task from the applicable portal entry through discovery or filtering, orientation, learning or solving, exploration or feedback, and reciprocal return. Record signed-out versus fixture versus explicitly authorized account scope.
- Verify a consistent identity and recognizable controls, with readable mathematics, progressive disclosure, useful guidance, an accessible scientific visualization where applicable, and no stale counts or unsupported features presented as live.
- Review representative valid, edge, and invalid states in each affected interface family; test every affected stable route and identity when a shared shell changes. Reuse exact evidence where bytes and behavior are unchanged.
- Keep educational motivation and unguided practice distinct from assessment or mastery claims. Any persistent student tracking, grading, leaderboard, or certificate issuance requires its own policy review and authorization.
- Document any discrepancy and owner decision separately. A nonblocking academic coverage hold is not erased by a professional interface; a new interface does not waive source, rights, recovery or publication requirements.

### Rendered mathematics is a visual acceptance check

Applies across units, grades, subjects, languages, desktop, narrow mobile, projector where applicable, and any printable/exported artefact. Mathematical mark-up in the DOM or an expected numeric answer alone cannot pass. Keep a candidate on hold when a visible expression is wrong, clipped, out of order, illegible, ambiguous, or differs from its accessible equivalent.

1. Compare the visible **symbolic expression, substitutions, intermediate work and result** to an independent written reference for the exact content. Read real renderings: numerator above denominator, fraction bar spans its terms, baseline and operator order, radical bar covers the intended expression, grouping, sign/direction, Greek glyphs, true superscripts/subscripts, bracket spacing, units and axis labels. Read both positive and signed/boundary examples. Include nested fractions or paired indices when used; do not extrapolate support for untested renderer elements.
2. Inspect screenshots at narrow mobile and desktop and a representative classroom resolution (1280×720 or the actual target). On print, open the resulting PDF or inspect its raster at normal scale; CSS print media emulation or text extraction without visual review cannot pass. Check fonts, cross-platform fallback, page breaks across equations and whether a worked example remains legible in black and white.
3. Preserve one accessible equivalent spoken/text representation rather than announcing both a visual duplicate and native math. Confirm order with an accessibility tree, keyboard navigation and, as applicable, a real assistive-technology pass. Ensure default and live parameter substitutions remain mathematically equivalent.
4. Record exact revision/artifact SHA-256, browser/OS, viewport/print format, equation or activity ID, checked elements, screenshots/PDF crops, reviewer, date and pass/fail/hold. Browser geometry and image regression can flag defects; they are not substitutes for independent visual reading. For a shared renderer change, cover all supported constructs, representative pages in every affected template, then run affected activity and navigation regressions.
5. Projector and screen QC separately: model, main graph, central formula and primary controls/results should fit together at the target resolution where practical. Label any additional graph below the fold, maintain a deliberate reading order, and do not shrink plots/equations below legibility to claim a one-screen view.

### Printable worked-solution layout is a release gate

For every applicable grade, subject and template, render the exact A4 PDF using
the intended Print action. Use a shared treatment of the official brand and
watermark, and label original versus exploratory cases. Preserve worked givens,
conversions, equations, substitutions, results, interpretation, necessary
assumptions/limits and relevant diagram/graph/table. Reveal needed instructional
text even if collapsed on screen, without exposing held or assessment-only
material. Prefer one readable page when appropriate; do not reduce legibility or
remove science to meet a page target. On valid multi-page outputs, keep headings
with their content and equations/labels with the relevant step or figure. Reject
blank or heading-only pages and avoidable page breaks or whitespace. Preserve
automated A4 page/structure regression cases and independently inspect the
rendered PDF at normal scale, including grayscale; text extraction alone does
not establish visual or mathematical correctness.
