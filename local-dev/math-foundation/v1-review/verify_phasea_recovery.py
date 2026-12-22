"""Verify the restored Phase A Unit 7 draft and source without emitting any key."""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path

DRAFT="e2bfe6273ce15d310f18a3b65e2ef98914e9b1826cabe49e40b75f0b7a8f9b82"
GUIDE="b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a"
DISABLED=("active","publicSelfPractice","boardEligible","schoolScoredEligible",
          "studentScoreCloudSave","secureExam","officialItemLevelCertified",
          "independentHumanTeacherCertified")


def verify(draft,guide,ledger,bank):
    if sha256(draft.read_bytes()).hexdigest()!=DRAFT or sha256(guide.read_bytes()).hexdigest()!=GUIDE:
        raise ValueError("Recovered bytes are not the source-pinned Phase A documents.")
    raw=json.loads(draft.read_text(encoding="utf8"))
    record=json.loads(ledger.read_text(encoding="utf8"))
    current=json.loads(bank.read_text(encoding="utf8"))
    gs={g["id"]:g for g in raw["groups"]}
    qs={q["id"]:q for q in raw["questions"]}
    if set(gs)!=set(record["privateDraft"]["groupIds"]) or set(qs)!=set(record["privateDraft"]["draftIds"]):
        raise ValueError("Mismatch between the draft, item identities and hold ledger.")
    if len(raw["groups"])!=3 or len(raw["questions"])!=12 or len(qs)!=12 or raw["status"]!="private-review-only-not-integrated":
        raise ValueError("Expected three unintegrated complete scenario groups.")
    by_group=Counter()
    positions={}
    for question in qs.values():
        g=gs[question["stimulusSetId"]]
        oid={o["id"] for o in question["options"]}
        if (any(question[k] is not False for k in DISABLED) or len(question["options"])!=4 or
            len(oid)!=4 or question["correctOptionId"] not in oid or
            question["stimulusText"]!=g["stimulusText"] or question["topic"]!=g["topic"] or question["groupSize"]!=4):
            raise ValueError("Scope or four-option group contract changed.")
        by_group[g["id"]]+=1
        positions.setdefault(g["id"],set()).add(question["groupPosition"])
    if any(by_group[g]!=4 or positions[g]!={1,2,3,4} for g in gs):
        raise ValueError("Missing or duplicate scenario position.")
    enrolled=[g for g in current["grades"] if g["grade"]==11]
    if len(enrolled)!=1 or enrolled[0]["currentLiveBrowserPracticeMcqCount"]!=3206:
        raise ValueError("Grade XI baseline differs from the reviewed pin.")
    prior=record["retainedIdentities"]
    if len({q["id"] for q in prior})!=138 or record["counts"]["unit7Integrated"]!=102:
        raise ValueError("The 138 retained prior identities or Unit 7 baseline differ.")
    return {"draft_sha256":DRAFT,"guide_sha256":GUIDE,"scenarios":3,"private_draft_questions":12,
            "live_unit7":102,"live_grade_xi":3206,"retained_prior":138,"publication_allowed":False,
            "new_distinct_demand_credit":0,"source_overlap_clearance":False}


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for field in ("draft","guide","ledger","bank"):
        p.add_argument(field,type=Path)
    a=p.parse_args()
    print(json.dumps(verify(a.draft,a.guide,a.ledger,a.bank),indent=2))
