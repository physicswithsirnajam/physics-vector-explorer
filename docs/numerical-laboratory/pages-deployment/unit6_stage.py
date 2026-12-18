"""Narrow Unit 6 staging adapter. No settings, new keys, or fallback authority."""
import hashlib
import json
import re
import subprocess

from compose import (
    CUMULATIVE_EXPANSION_LIMIT, LAB_ADD, LAB_EXPANSION_ADD, LAB_MOTION_ADD, LAB_ROTATION_ADD,
    decode,
)
from compose_unit6_inner import (
    ADDITIONS, ProtectedExpectations, RUNTIME, clean_b64, digest, exact, is_pin,
)
from render_unit6_assets import canonical_defaults, render_six
from retained_unit6_parent import (
    PORTAL_UNIT6, WRAPPER, compose_with_retained_parent, require_unchanged_legacy_source, retained_public_overlay,
)
from unit6_candidate import bounded_file

ANCHOR_PATH = "docs/numerical-laboratory/pages-deployment/UNIT6_REVIEWED_RELEASE_ANCHORS.json"
MECHANISM_PATH = "local-dev/math-foundation/unit6-review/review-models.js"
SCHEMA = "psn-unit6-independent-review-anchors-v1"
OVERLAY_ADDITIONS = LAB_ADD | LAB_EXPANSION_ADD | LAB_MOTION_ADD | LAB_ROTATION_ADD | ADDITIONS


def committed_anchors(repo, source, selected):
    """Load eligibility evidence from the independently reviewed, committed source."""
    try:
        raw = bounded_file(repo / ANCHOR_PATH, 32768)
    except (ValueError, OSError) as e:
        raise ValueError("Unit 6 requires committed independent academic and rights anchors") from e
    git = subprocess.run(["git","-C",str(repo),"show",f"{source}:{ANCHOR_PATH}"],
                         capture_output=True,check=False,timeout=10)
    if git.returncode or not hashlib.sha256(raw).digest()==hashlib.sha256(git.stdout).digest():
        raise ValueError("Unit 6 academic and rights anchors differ from the reviewed commit")
    data=decode(raw)
    exact(data,{"schema","reviewSource","scope","evidence","assetSha256","modelWaterCondition","variantDefaultsSha256",
                "variantAcademicApprovalSha256","variantRightsClearanceSha256"})
    vd,va,vr=(data[k] for k in ("variantDefaultsSha256","variantAcademicApprovalSha256","variantRightsClearanceSha256"))
    if not all(map(is_pin,(vd,va,vr))) or len({vd,va,vr})!=3:
        raise ValueError("Separate independently reviewed method default, academic, and rights fingerprints are required")
    if (data["schema"]!=SCHEMA or data["scope"]!="approved_independent_ungraded_learn_explore_only"
        or not isinstance(data["reviewSource"],str) or not re.fullmatch(r"[a-f0-9]{40}",data["reviewSource"])):
        raise ValueError("Unit 6 evidence does not specify the exact independent release review")
    if not isinstance(data["evidence"],dict) or len(selected)!=7 or set(data["evidence"])!=selected:
        raise ValueError("Unit 6 authoritative source-position selection differs from approved evidence")
    pins={}
    for name,row in data["evidence"].items():
        exact(row,{"academicApprovalSha256","independentOriginalRightsClearanceSha256"})
        a,r=row["academicApprovalSha256"],row["independentOriginalRightsClearanceSha256"]
        if not (is_pin(a) and is_pin(r) and a!=r):
            raise ValueError("Separate exact academic approval and original-rights evidence pins are required")
        pins[name]=(a,r)
    return data,pins


def list_records(raw):
    label="globalThis.PSNApprovedActivities = "
    text=raw.decode("utf-8")
    if not text.startswith(label):
        raise ValueError("Invalid approved runtime")
    rows,_=json.JSONDecoder().raw_decode(text[len(label):])
    if not isinstance(rows,list):
        raise ValueError("No approved runtime list")
    return rows


def authorized_unit6_overlay(*, repo, source_tree, site, source, packet, transport_pin, staged_unit1, unit1_pin, register):
    """Verify exact protected inputs and return only a closed in-memory overlay.

    Called only by the otherwise unchanged stager for the exact new schema.
    The current draft has no declaration of selected originals, reviewed
    anchors or signature, so it cannot stage a Unit 6 release.
    """
    selected_rows=[u for u in register.get("units",[]) if u.get("unit")==6]
    if len(selected_rows)!=1:
        raise ValueError("The authoritative Unit 6 source-position row is missing or ambiguous")
    selected_rows=selected_rows[0].get("selectedIndependentOriginalIds",[])
    if (not isinstance(selected_rows,list) or len(selected_rows)!=7 or
        not all(isinstance(r,str) for r in selected_rows) or len(set(selected_rows))!=7):
        raise ValueError("No exact independent Unit 6 source-position selection has been authorized")
    anchor,evidence=committed_anchors(repo,source,set(selected_rows))
    if type(packet) is not bytes or not 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT or digest(packet)!=transport_pin:
        raise ValueError("Unit 6 expansion differs from the verified transport")
    outer=decode(packet)
    exact(outer,{"schema","revision","retainedPublicBase64","successorInnerBase64","methodDefaults"})
    if outer["schema"]!=WRAPPER or outer["revision"]!=source:
        raise ValueError("Exact Unit 6 expansion must match reviewed main")
    require_unchanged_legacy_source(repo,source)
    prior=retained_public_overlay(clean_b64(outer["retainedPublicBase64"]))
    portal=bounded_file(site / PORTAL_UNIT6, 256 * 1024)
    mechanism=bounded_file(source_tree / MECHANISM_PATH, 256 * 1024)
    defaults=outer["methodDefaults"]
    if digest(canonical_defaults(defaults))!=anchor["variantDefaultsSha256"]:
        raise ValueError("Method variants differ from the independently reviewed exact defaults")
    staged_six=render_six({**prior,PORTAL_UNIT6:portal},mechanism,anchor["modelWaterCondition"],
                          variant_defaults=defaults,source_tree=source_tree)
    expectations=ProtectedExpectations(source,anchor["reviewSource"],unit1_pin,evidence,anchor["assetSha256"])
    overlay,receipt=compose_with_retained_parent(source_tree=source_tree,packet=packet,transport_pin=transport_pin,
       expectations=expectations,portal_unit6=portal,staged_six=staged_six)
    # Independently validate the new revision-bound Unit 1 projection through the
    # original reader, and verify it does not swap even one retained activity.
    reader=source_tree/"local-dev/math-foundation/interface/release-overlay.cjs"
    bounded_file(reader,128 * 1024)
    bridge="""const fs=require('node:fs'),[reader,input,revision,pin]=process.argv.slice(1);
const rows=require(reader).readApprovedProjection(fs.readFileSync(input),revision,pin);
process.stdout.write(JSON.stringify(rows));"""
    execution=subprocess.run(["node","-e",bridge,str(reader),str(staged_unit1),source,unit1_pin],
                             capture_output=True,check=False,timeout=10)
    if execution.returncode or not 0<len(execution.stdout)<=256*1024:
        raise ValueError("Unit 6 protected stage requires the exact approved Unit 1 projection")
    unit1=decode(execution.stdout)
    all_records=list_records(overlay[RUNTIME])
    if len(unit1)!=15 or len(all_records)!=88 or all_records[:15]!=unit1:
        raise ValueError("Cumulative Unit 6 overlay does not preserve the approved Unit 1 projection")
    if receipt["selectedIds"]!=selected_rows or not OVERLAY_ADDITIONS <= overlay.keys():
        raise ValueError("Unit 6 protected selection order or output scope differs")
    return overlay
