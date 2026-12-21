# Issue #577: isolated second-read closeout observer

This review patch only evaluates observed provider state. It cannot read credentials, authenticate, make API calls, mutate settings, dispatch, or approve. It layers on top of the earlier private closeout planner without changing production source or rerunning the earlier eight tests.

## Provider evidence, run #13

Independent public GitHub REST read returned repository 1424232964, cumulative workflow 447829197, path .github/workflows/deploy-cumulative-pages.yml, run 50596095131, run number 13, attempt 1, event workflow_dispatch on main bce0c3332d903198c3c7ce99a6386de4e63fd155, created 2026-12-20T07:23:08Z and completed success (run last updated 07:31:50Z). Branch REST read reported main protected at that SHA. GitHub connector corroborated the run and successful jobs: preflight 156120361713, stage 156120394952, deploy 156122524741. Provider listed both workflow registrations active; ordinary workflow is 443101168, and exact checked-in definitions both use concurrency group pages with cancel-in-progress false.

A bounded fresh public listing checked both workflows across five nonterminal statuses, independently of the previous release's live byte checks. Eight of ten responses were HTTP 200, complete and empty: all five legacy statuses; cumulative in_progress, queued and requested. Cumulative pending and waiting, both latest lists and public variable read timed out. These incomplete reads do not satisfy either production closeout evaluation or current switch readback. The previously recorded authenticated run #13 closeout confirms true-to-false and intact pins, not a fresh authentication probe for this trial. No new credentials, permission, hosted state change or deployment occurred. A complete authenticated read is still required if production use is ever considered.

## Scope and limitations

The additive observer expects two fresh snapshots from an authenticated, permitted GET-only collector. It pins branch protection, source, run ID and attempt, both workflow paths, both inventory pins, exact complete per-status endpoint observations, latest workflow rows, and variable timestamps. It refuses incomplete/raced/truncated snapshots and gives either already_false or manual_cleanup_candidate_only; every success says mutation_allowed=false. It never accepts stale claims after interruption. The named readback fingerprint is diagnostic, not an approval, concurrency lease or provider attestation.

GitHub's workflow concurrency group does not lock REST repository-variable operations. Two reads and variable timestamps do not close the final race, and same-timestamp changes may be unobservable. The disposable provider double explicitly demonstrates this gap. If owner-authorized deployment process later needs a manual reset, keep a single writer, prohibit remaining queued/active work for the target, recheck immediately before manual action, verify readback, preserve both fingerprints, and stop rather than blind retry or revert on ambiguity. Do not activate unattended cleanup on this evidence.

Test only the nine new focused cases:
  python -B -m unittest -v test_closeout_observer.py

## Interrupted audit journal (isolated extension)

The existing read-only audit wrapper emits a final checkpoint only when the batch
returns. This private prototype durably commits each observed exact success
before declaring a batch complete. It uses a fresh user-controlled output
directory and existing same-release, current-inventory and freshness checks.
An incomplete temporary file is not reusable. A fresh invocation resumes only
the remaining public files and restricted-route denials; stale rows are fetched
again. (Run IDs, times, scope, and signed inventory must still be checked by
the reviewed caller.) Valid journal rows do not establish owner identity,
replace independent recovery or authorize mutation. No live workflow imports
the module. On platforms/filesystems without same-volume hard link support,
keep the established audit or explicitly validate an alternative; do not skip
the check. Revert by using the original full read-only verifier as before.

Run `python -B -m unittest -v test_audit_journal.py` for the disposable tests.

## Draft-PR workflow inventory

Save every read-only `actions/runs` response for one exact full
`head_sha` and `event=pull_request`. Pass
`{"head":"…","pages":[…],"expected_skip_paths":[…]}` on stdin to
`python -B workflow_inventory.py`. Pin permissible scope skips by
workflow path only after validating the skip conditions for this PR.
The reporter rejects missing, duplicate, shifted and mixed-head rows;
pending runs and unexpected conclusions block a complete result.
Recheck after a new push or rerun. A complete result does not inspect
job-level prerequisites, prove mergeability or grant production approval.

Run `python -B -m unittest -v test_workflow_inventory.py` for the focused
tests, including a failure after the first 100 entries.

## Exact required job-step evidence

`python -B job_evidence.py` accepts a GET-only snapshot on standard input
with `head`, `run`, `job_page`, and `expected_steps`. It checks complete
job inventory for that exact head/attempt before accepting named successful
steps; a successful workflow label alone is insufficient. Use the
`test_job_evidence.py` fixture to test missing, skipped, duplicated and
stale-epoch data. This observer does not authorize any release operation.
