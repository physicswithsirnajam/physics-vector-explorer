"""No-network evidence schema for a previously authorized synthetic host rehearsal."""
import argparse
from datetime import datetime, timezone
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

DENIALS={"anonymous":401,"not_enrolled":403,"wrong_grade":403,"wrong_board":403,
         "no_grant":403,"role_only":403,"expired_grant":403,"same_session_revoked":403,
         "provider_revoked":401,"provider_unavailable":503,"legacy_direct":404,
         "alternate_direct":404,"paused_legacy":404,"paused_api":404,
         "rollback_then_revoked":403}
EXPECTED={**DENIALS,"eligible":200,"paused_generic":200,"unrelated_learning":200}
PLAN_KEYS={"project","origin","production_project","production_origin","approval_reference",
           "cost_verified_zero","evidence_revision","synthetic","identity_roles",
           "expected_blob_sha256","rollback_mode"}
STEP_KEYS={"case","status","payload_sha256","cache_control","captured_at","origin","project",
           "evidence_revision","synthetic"}


def is_hex(v,n):
    return isinstance(v,str) and len(v)==n and not set(v)-set('0123456789abcdef')


def clean_origin(s):
    if not isinstance(s,str):
        return False
    try:
        u=urlsplit(s)
        host=u.hostname or ''
        # Provider evidence uses a canonical named HTTPS origin, never an IP
        # literal, loopback or a local development domain.
        canonical='https://'+host
        return (u.scheme=='https' and s==canonical and len(host)<=253 and
                bool(re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?',host)) and
                not host.endswith(('.invalid','.localhost','.local','.test')))
    except ValueError:
        return False


def safe_cache(header):
    if not isinstance(header,str):
        return False
    directives=[token.strip().lower() for token in header.split(',')]
    names={token.partition('=')[0].strip() for token in directives}
    return directives.count('no-store')==1 and names.isdisjoint(
        {'public','immutable','s-maxage','max-age','stale-if-error','stale-while-revalidate'})


def validate(plan,observations,now=None):
    if set(plan)!=PLAN_KEYS:
        raise ValueError("Missing or unexpected test-plan fields (keep secrets out).")
    if not (plan["synthetic"] is True and plan["cost_verified_zero"] is True
            and plan["approval_reference"] and clean_origin(plan["origin"])
            and clean_origin(plan["production_origin"])
            and plan["project"] and plan["production_project"]
            and plan["project"]!=plan["production_project"]
            and plan["origin"]!=plan["production_origin"]
            and is_hex(plan["evidence_revision"],40) and is_hex(plan["expected_blob_sha256"],64)
            and plan["rollback_mode"]=="paused-no-payload"):
        raise ValueError("Explicit isolation, exact source, prior approval reference and safe rollback required.")
    roles=plan["identity_roles"]
    if (not isinstance(roles,dict) or set(roles)!={"owner","operator","observer","eligible_fixture","denied_fixture"}
            or not all(isinstance(value,str) and value.strip()==value and value for value in roles.values())
            or len(set(roles.values()))!=5):
        raise ValueError("Use distinct opaque role references, not account secrets.")
    if not isinstance(observations,list): raise ValueError("Expected observation list.")
    now=now or datetime.now(timezone.utc)
    seen=set()
    for row in observations:
        if set(row)!=STEP_KEYS:
            raise ValueError("Missing or unexpected observation fields (keep secrets out).")
        k=row["case"]
        if k in seen or k not in EXPECTED:
            raise ValueError("Duplicate or unreviewed hosted scenario.")
        seen.add(k)
        stamp=datetime.fromisoformat(row["captured_at"].replace("Z","+00:00"))
        if stamp.tzinfo is None: raise ValueError("Explicit observation clock required.")
        age=(now-stamp).total_seconds()
        if not (0<=age<=86400 and row["origin"]==plan["origin"] and row["project"]==plan["project"]
                and row["evidence_revision"]==plan["evidence_revision"] and row["synthetic"] is True
                and row["status"]==EXPECTED[k] and safe_cache(row["cache_control"])
                and row["payload_sha256"]==(plan["expected_blob_sha256"] if k=="eligible" else None)):
            raise ValueError("Wrong origin/revision, status, cache policy or payload fingerprint: "+k)
    return {"required":len(EXPECTED),"matched":len(seen),"remaining":sorted(set(EXPECTED)-seen),
            "all_declared_cases_match":len(seen)==len(EXPECTED),
            "independent_provider_confirmation_needed":True,"hosted_enforcement_verified":False,
            "production_release_authorized":False}


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("plan",type=Path)
    p.add_argument("observations",type=Path)
    a=p.parse_args()
    print(json.dumps(validate(json.loads(a.plan.read_text(encoding="utf8")),
                              json.loads(a.observations.read_text(encoding="utf8"))),indent=2))
