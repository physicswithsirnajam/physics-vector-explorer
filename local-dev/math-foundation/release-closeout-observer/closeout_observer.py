"""Read-only second-snapshot verifier. No network, API mutation, or execution hooks."""
import datetime as dt
import hashlib
import json
from closeout_plan import REPO, REPO_ID, WORKFLOW, SWITCH, PAGES, checked_hex, plan

LEGACY = 443101168
WORKFLOWS = {
    WORKFLOW: ".github/workflows/deploy-cumulative-pages.yml",
    LEGACY: ".github/workflows/deploy-pages.yml",
}
NONTERMINAL = frozenset({"in_progress", "queued", "requested", "waiting", "pending"})
MAX_AGE = dt.timedelta(seconds=45)
MAX_PAIR_GAP = dt.timedelta(seconds=25)


def require(value, failure):
    if not value:
        raise ValueError(failure)


def instant(ts):
    require(isinstance(ts, str), "missing provider read time")
    try:
        d = dt.datetime.fromisoformat(ts)
    except ValueError:
        raise ValueError("invalid provider read time") from None
    require(d.utcoffset() == dt.timedelta(0), "provider read time must be UTC")
    return d


def target(run, identifier):
    return run.get("id") == identifier


def observation(*, binding, snapshot, now):
    """Evaluate trusted, normalized GET responses. Timestamp is collector observation time."""
    require(now.utcoffset() == dt.timedelta(0), "use UTC audit clock")
    require(isinstance(snapshot, dict), "expected normalized provider snapshot")
    fetched = instant(snapshot.get("captured_at"))
    require(dt.timedelta() <= now - fetched <= MAX_AGE, "stale or future snapshot")
    source, rid, pin, attempt = (binding[k] for k in ("source","run_id","inventory","attempt"))
    require(type(attempt) is int and attempt > 0, "invalid pinned run attempt")
    main = snapshot.get("main") or {}
    require(main.get("protected") is True and main.get("sha") == source, "protected main changed")
    run = snapshot.get("run") or {}
    require(run.get("run_attempt") == attempt and run.get("path") == WORKFLOWS[WORKFLOW],
            "protected run attempt or path changed")
    require(instant(run.get("created_at")) <= instant(run.get("updated_at")) <= fetched,
            "run time outside captured state")

    # One complete, workflow-specific query per known nonterminal status; never presume
    # absence when a scope is omitted, truncated, named loosely, or reports an error.
    slots = snapshot.get("nonterminal") or {}
    require(set(slots) == {str(i) for i in WORKFLOWS}, "missing required workflow scans")
    for i, path in WORKFLOWS.items():
        rows = slots[str(i)]
        require(isinstance(rows, dict) and set(rows) == NONTERMINAL, "incomplete nonterminal search")
        for status, page in rows.items():
            require(isinstance(page, dict) and page.get("workflow_id") == i and page.get("status") == status
                    and page.get("http") == 200 and page.get("has_next") is False
                    and type(page.get("total_count")) is int and isinstance(page.get("runs"), list)
                    and len(page["runs"]) == page["total_count"], "ambiguous or truncated provider listing")
            require(not page["runs"], "a protected Pages workflow is queued, awaiting approval, or active")

    # The latest row from each publish workflow catches later, entirely terminal runs
    # that disappear from the nonterminal view between reads.
    latest = snapshot.get("latest") or {}
    require(set(latest) == {str(i) for i in WORKFLOWS}, "missing latest release run evidence")
    for i, path in WORKFLOWS.items():
        row = latest[str(i)]
        require(isinstance(row, dict) and row.get("status") == "completed" and row.get("workflow_id") == i
                and row.get("path") == path and type(row.get("id")) is int, "wrong or nonterminal latest workflow row")
        if i == WORKFLOW:
            require(target(row, rid) and row.get("run_attempt") == attempt, "publication no longer belongs to the selected run")
        else:
            require(instant(row.get("updated_at")) <= instant(run["updated_at"]), "newer legacy Pages attempt observed")

    variables = snapshot.get("variables") or {}
    proposal = plan(run_id=rid,source=source,pin=pin,run=run,variables=variables,active_runs=[])
    # Record provider variable versions when available; absence is ambiguity, not a lock.
    versions = snapshot.get("variable_timestamps") or {}
    require(set(versions) == set(variables) and all(instant(v) <= fetched for v in versions.values()),
            "missing or inconsistent variable modification time")
    return proposal


def two_read_plan(*, binding, first, second, now):
    """Return only an advisory status. Never authorize or perform a cleanup."""
    a=observation(binding=binding,snapshot=first,now=now)
    b=observation(binding=binding,snapshot=second,now=now)
    delta=instant(second["captured_at"])-instant(first["captured_at"])
    require(dt.timedelta() < delta <= MAX_PAIR_GAP, "new separately observed confirmation required")
    def payload(observed):
        return {k:v for k,v in observed.items() if k!="captured_at"}
    require(a==b and payload(first)==payload(second), "provider state changed; stop and obtain fresh evidence")
    if b is None:
        return {"disposition":"already_false","mutation_allowed":False}
    fingerprint=hashlib.sha256(json.dumps(payload(second),sort_keys=True,separators=(",",":")).encode()).hexdigest()
    return {"disposition":"manual_cleanup_candidate_only","readback_fingerprint":fingerprint,
            "mutation_allowed":False,"needs_owner_authorized_single_writer_and_final_recheck":True}
