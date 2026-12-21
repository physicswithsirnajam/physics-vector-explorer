# Consolidated V1 human acceptance pathway

**Start with one pinned queue, not an activity-by-activity approval prompt.**
Use the 112-activity register and export only the private technical-ready
rows. Until a qualified reviewer has decided otherwise, mark academic
approval as pending. Keep technical, teacher, classroom/projector, printer,
assistive-technology, rights, access and protected release decisions separate.
Do not treat private AI review as evidence of sovereign curriculum approval
or permission to share restricted source material.

1. **Choose a coherent cohort and print the evidence manifest.** One exact
   candidate revision or package hash, eight-to-twelve related activities,
   private evidence refs, protected production predecessor and clear holds.
   Match each signed new input or prior artifact before relying on it. Record
   independent attestations for affected rows if the candidate changes.
2. **Qualified teacher reviews every activity and named mode.** Confirm
   method, source-appropriate scope, scientific assumptions, each published
   worked solution and its changed/invalid case, diagrams and limitations.
   Reuse common renderer proof; do not substitute one sampled lesson for
   academic review of other activity records. Record exact IDs, use allowed,
   decision, reviewer qualification and date in designated private review
   storage. No learner identity is needed.
3. **One practical verification session per shared surface.** Sample the
   densest and a contrasting simple formula/layout, mobile keyboard and one
   actual screen reader. Include a real classroom projected diagram, dark
   graph, focus/zoom, grayscale A4, watermark and both an independent one-page
   sheet and a justified split. Note device/browser, A4 settings, assistive
   technology, actual observed behavior, affected families and exceptions.
   Expand the sample on failure or for unique layouts and advanced gestures.
   Report the untested hardware/modes separately. Never propagate a pass to
   untested distinct risk.
4. **Disposition exceptions before any release selection.** Use ready for
   human review, correction requested, held (with evidence), or explicitly
   approved for the recorded scope. Track copyright/rights separately from
   educational value. Check real provider authorization and known archived
   visibility before making access claims. A protected release still requires
   the existing owner authority, independent signing and encrypted recovery.
5. **One handoff.** Consolidate verified results and actual decisions in the
   same exact batch register. Escalate only unresolved required owner
   authorization; do not ask for repeated confirmations after unchanged
   mechanical checks. No publication, signing, learner-data collection, or
   grading follows from this pathway.

The Unit 5 ALT07–10 [independent review receipt](UNIT5_V1_INDEPENDENT_REVIEW.md)
is an example of a *technical* input to this pathway. It does not stand in
for the qualified teacher or physical verification.

## Review-batch export

From the exact reviewed candidate, run
`python local-dev/math-foundation/v1-review/export_human_queue.py quality/governance/PORTAL_V1_ACTIVITY_REGISTER.csv FULL_REVIEW_HEAD NEW_QUEUE.csv`.
It requires the full 112-record identity inventory, groups private
technical-ready records by unit (up to ten per batch), separates canonical
mounts from technical candidates, and creates a new file rather than
overwriting previous decisions. Use one review session for the relevant
unit batches. Run practical checks using the shared renderer risks above,
not a separate approval request for each activity.

### Durability requirement

Before relying on a finished or partial cohort, preserve its exact source
or patch, reproduction checks, reviewed specimens, technical disposition
and predecessor fingerprint outside disposable scratch. Use a versioned
excluded draft path for public-safe implementation and a verified private
Library checkpoint for the curated source/evidence packet. The
`v1-review/build_checkpoint.py` exporter uses an explicit allowlist of
paths and expected hashes, rejects overwrite, source drift and symlinks,
and verifies the whole written ZIP. Keep each part under 20 MiB and a
single index for split evidence. Record the Library file, outer fingerprint,
exact source revision and remaining gates. Re-download/check before deleting
any ephemeral copy. Never bundle restricted source, learner data or keys.
