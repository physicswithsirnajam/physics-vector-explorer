#!/usr/bin/env python3
"""Stage a committed Pages tree and verify the exact tar sent to GitHub."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

sys.dont_write_bytecode = True

from compose import (
    BANK, CUMULATIVE_EXPANSION_LIMIT, FEEDBACK, LAB_ADD, LAB_EXPANSION_ADD, LAB_MOTION_ADD, LAB_ROTATION_ADD, RESTRICTED, STUDENT,
    laboratory, unit5, verified_input,
)
from package_pages import pack
from signin_shell_gate import verify_html

REQUIRED = {
    ".nojekyll", "index.html", "vector-explorer.html", "portal/index.html",
    "portal/unit-01.html", "portal/course-lesson.html", "portal/secure-lesson.html",
    "practice-engine/index.html", "build-your-physics-test.html",
    "shared/navigation.js", "shared/sitewide-science-print-v112.js",
    "shared/print-watermark-v70.css", "portal/firebase-config.js",
    "portal/assets/physics-with-sir-najam-official-logo.png",
    "manifest.json", "grade-11/unit-01.json",
    "portal/unit-05-mcq-practice.html", "portal/unit-05-mcq-set-b.html",
    "portal/unit-05-descriptive-student.html", "portal/unit-05-work-energy-lab.html",
    "portal/textbook-exercise-status-v216.html",
    *(BANK + name for name in STUDENT),
    BANK + "unit-05-master-topic-v59-317.json",
    BANK + "unit-05-v52-descriptive-student.json",
}
PROTOTYPE = "local-dev/math-foundation/"


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])


def check_path(path):
    if (
        not path or any(part in {"", ".", "..", ".git"} for part in path.split("/"))
        or any(ord(char) < 32 or ord(char) == 127 for char in path)
        or "\\" in path
    ):
        raise ValueError(f"Invalid path {path!r}")


def select(repo, commit, policy):
    entries = []
    for line in policy.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        check_path(line.removesuffix("/"))
        entries.append(line)
    if not (RESTRICTED | {PROTOTYPE}).issubset(entries) or len(set(entries)) != len(entries):
        raise ValueError("Exclusion policy must include all owner-approved restrictions without duplicates")

    included, excluded = {}, set()
    for record in git(repo, "ls-tree", "-rz", "--full-tree", commit).split(b"\0"):
        if not record:
            continue
        metadata, filename = record.split(b"\t", 1)
        mode, kind, blob = metadata.decode("ascii").split()
        path = filename.decode("utf-8")
        check_path(path)
        if any(path.startswith(entry) if entry.endswith("/") else path == entry for entry in entries):
            excluded.add(path)
            continue
        if kind != "blob" or mode not in {"100644", "100755"}:
            raise ValueError(f"Pages requires ordinary files: {path!r}")
        included[path] = blob
    if missing := REQUIRED - included.keys():
        raise ValueError(f"Missing entry points or assets: {sorted(missing)}")
    return entries, included, excluded


def validate_source_positions(register, records):
    """Separate deployed evidence from eligible next-release selection.

    Source-position rows may share one activity for distinct subparts of the
    same source identity. Selection never grants rights or academic approval.
    The independent exact-record release contract remains authoritative.
    """
    if register.get("schema") != "psn-lab-source-position-register-v1":
        raise ValueError("Missing or incompatible Numerical Laboratory source-position register")
    positions, originals, units = {}, {}, set()
    for unit in register["units"]:
        number = unit["unit"]
        if number in units:
            raise ValueError("Duplicate source inventory unit")
        units.add(number)
        row_ids, deployed, selected = set(), set(), set()
        for row in unit["numberedPositions"]:
            position = row["position"]
            if position in row_ids:
                raise ValueError("Duplicate numbered source position")
            row_ids.add(position)
            if row["status"] not in {"live", "selected_for_reviewed_release"}:
                continue
            key = row["activityId"]
            kind = "exercise" if row["kind"] == "end_of_unit" else row["kind"]
            source_id = row.get("sourceId", position).casefold()
            binding = (number, kind, source_id)
            if not key or kind not in {"example", "assignment", "exercise"}:
                raise ValueError("Invalid selected numbered source position")
            if row["status"] == "selected_for_reviewed_release" and not (
                row.get("academicStatus") == "approved_exact_selection"
                and row.get("rightsStatus") == "cleared_exact_selection"
                and row.get("approvalEvidence")
            ):
                raise ValueError("New numbered selection lacks recorded approval or rights evidence")
            if key in positions and positions[key] != binding:
                raise ValueError("Conflicting shared source activity identity")
            positions[key] = binding
            (deployed if row["status"] == "live" else selected).add(key)
        if deployed & selected:
            raise ValueError("A shared source activity cannot mix deployed and new-selection status")
        live_originals = unit["liveIndependentOriginalIds"]
        next_originals = unit.get("selectedIndependentOriginalIds", [])
        if len(set(live_originals + next_originals)) != len(live_originals + next_originals):
            raise ValueError("Duplicate original practice identity")
        if unit["liveCount"] != len(deployed) + len(live_originals):
            raise ValueError("Deployed count must exclude proposed selections and repeated subparts")
        for key in live_originals + next_originals:
            if key in originals:
                raise ValueError("Duplicate original practice identity across units")
            originals[key] = number
    if positions.keys() & originals.keys():
        raise ValueError("Original practice must not count as numbered textbook coverage")
    seen = set()
    for record in records:
        key = record["id"]
        number = int(record["unit"].split()[-1])
        source = record["source"]
        if key in seen:
            raise ValueError("Duplicate selected activity identity")
        seen.add(key)
        original = source["type"] == "independent_original_practice"
        if (original and originals.get(key) != number) or (
            not original and positions.get(key) != (number, record["kind"], source["id"].casefold())
        ):
            raise ValueError("Selected activity missing from matching approved source-position inventory: " + key)


def stage(repo, revision, policy, output, approved, feedback_path, feedback_pin, lab_path, lab_pin,
          expansion_path=None, expansion_pin=None, *, require_clean_signin=False):
    commit = git(repo, "rev-parse", "--verify", "--end-of-options", revision + "^{commit}").decode().strip()
    head = git(repo, "rev-parse", "HEAD").decode().strip()
    if revision != commit or commit != head or git(repo, "status", "--porcelain", "--untracked-files=all"):
        raise ValueError("An exact full commit SHA and clean checkout at HEAD are required")
    for path in (feedback_path, lab_path, expansion_path, output):
        if path and path.resolve().is_relative_to(repo):
            raise ValueError("Keep inputs and generated output outside the source checkout")
    feedback = verified_input(feedback_path, feedback_pin)
    lab = verified_input(lab_path, lab_pin) if lab_path else None
    if not lab_path and lab_pin:
        raise ValueError("Laboratory digest supplied without its projection")
    if expansion_path and not lab_path:
        raise ValueError("Cumulative staging requires the approved Unit 1 projection")
    if not expansion_path and expansion_pin:
        raise ValueError("Expansion digest supplied without its projection")
    expansion = verified_input(expansion_path, expansion_pin, CUMULATIVE_EXPANSION_LIMIT) if expansion_path else None
    algorithm = git(repo, "rev-parse", "--show-object-format").decode().strip()
    entries, included, excluded = select(repo, commit, policy)
    # The separately authorized narrow projector profile must keep all disabled
    # Unit11 source changes out of the public output; do not alter global policy.
    expansion_schema = None
    if expansion is not None:
        try:
            declared = json.loads(expansion)
            if isinstance(declared, dict):
                expansion_schema = declared.get("schema")
        except (UnicodeError, ValueError):
            pass
    if expansion_schema == "psn-lab-a05a06-projector-retained-v1":
        from a05a06_projector_successor_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-r6-compact-workspace-run18-retained-v1":
        from r6_workspace_run18_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-unit1-q195-run19-retained-v1":
        from unit1_q195_run19_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-coherent-workspace-run20-retained-v1":
        from coherent_workspace_run20_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-protected18-run21-retained-v1":
        from protected18_run21_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-protected82-run22-retained-v1":
        from protected82_run22_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-protected121-run23-retained-v1":
        from protected121_run23_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-protected155-run24-retained-v1":
        from protected155_run24_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-protected209-run25-retained-v1":
        from protected209_run25_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-protected342-run26-retained-v1":
        from protected342_run26_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-fourgrade617-run27-retained-v1":
        from fourgrade617_run27_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if expansion_schema == "psn-lab-h04-discovery-retained-v1":
        from h04_discovery_successor_stage import verify_current_raw_selection
        included, profile_omitted = verify_current_raw_selection(included)
        excluded.update(profile_omitted)
    if output.exists():
        raise ValueError(f"Use a fresh output directory: {output}")

    with tempfile.TemporaryDirectory(prefix=".pages-", dir=output.parent) as temporary:
        work = Path(temporary)
        site = work / "site"
        site.mkdir()
        artifact = work / "artifact.tar"
        review = work / "source"
        source_tree = {}
        if lab:
            for record in git(repo, "ls-tree", "-rz", "--full-tree", commit, "--", PROTOTYPE).split(b"\0"):
                if record:
                    meta, entry = record.split(b"\t", 1)
                    mode, kind, blob = meta.decode("ascii").split()
                    path = entry.decode("utf-8")
                    check_path(path)
                    if kind != "blob" or mode not in {"100644", "100755"}:
                        raise ValueError("Non-regular Laboratory source")
                    source_tree[path] = blob
        base_paths = included | source_tree
        all_checks = set()
        with tempfile.TemporaryFile() as source:
            subprocess.run(["git", "-C", str(repo), "archive", "--format=tar", commit], stdout=source, check=True)
            source.seek(0)
            with tarfile.open(fileobj=source) as archive:
                for member in archive:
                    if member.isdir():
                        continue
                    path = member.name
                    if path in excluded and path not in source_tree:
                        continue
                    if not member.isfile() or path not in base_paths or path in all_checks:
                        raise ValueError(f"Unexpected Git archive member: {path!r}")
                    data = archive.extractfile(member).read()
                    blob = hashlib.new(algorithm, f"blob {len(data)}\0".encode() + data)
                    if blob.hexdigest() != base_paths[path]:
                        raise ValueError(f"Git blob mismatch: {path!r}")
                    all_checks.add(path)
                    destination = (review if path in source_tree else site) / path
                    destination.parent.mkdir(parents=True, exist_ok=True)
                    destination.write_bytes(data)
        if all_checks != base_paths.keys():
            raise ValueError("Git archive omitted reviewed source bytes")

        def apply(generated, additions):
            if additions & included.keys() or additions & excluded or not generated.keys() >= additions:
                raise ValueError("Publication overlay collides with reviewed paths")
            for path, data in generated.items():
                check_path(path)
                destination = site / path
                if path not in additions and not destination.is_file():
                    raise ValueError("Publication overlay may only replace an existing reviewed file")
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.write_bytes(data)

        feedback_additions = {BANK + name for name in FEEDBACK}
        apply(unit5(site, feedback, commit), feedback_additions)
        final_paths = included.keys() | feedback_additions
        pins = {"unit5_feedback_sha256": feedback_pin}
        if lab:
            staged_input = work / ".approved-lab-input.json"
            staged_input.write_bytes(lab)
            additions = LAB_ADD
            staged_expansion = None
            if expansion is not None:
                staged_expansion = work / ".approved-expansion-input.json"
                staged_expansion.write_bytes(expansion)
                pins["laboratory_expansion_sha256"] = expansion_pin
                additions |= LAB_EXPANSION_ADD
            # Compare actual selected records against the keyless source-position inventory.
            # This gate does not infer publisher rights or academic approval from an ID.
            register = json.loads(git(repo, "show", commit + ":docs/numerical-laboratory/pages-deployment/SOURCE_POSITION_REGISTER.json"))
            if register.get("schema") != "psn-lab-source-position-register-v1":
                raise ValueError("Missing or incompatible Numerical Laboratory source-position register")
            # Preserve the legacy reader for every other packet. The successor
            # needs separately reviewed anchors in this same committed source.
            schema = expansion_schema
            if schema == "psn-lab-signin-shell-retained-v1":
                from signin_successor_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-public-sim-return-retained-v1":
                from return_only_successor_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-unit8-editorial-retained-v1":
                from unit8_editorial_successor_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-unit8-count-copy-retained-v1":
                from unit8_count_copy_successor_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-a05a06-projector-retained-v1":
                from a05a06_projector_successor_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-r6-compact-workspace-run18-retained-v1":
                from r6_workspace_run18_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-unit1-q195-run19-retained-v1":
                from unit1_q195_run19_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-coherent-workspace-run20-retained-v1":
                from coherent_workspace_run20_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-protected18-run21-retained-v1":
                from protected18_run21_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-protected82-run22-retained-v1":
                from protected82_run22_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-protected121-run23-retained-v1":
                from protected121_run23_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-protected155-run24-retained-v1":
                from protected155_run24_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-protected209-run25-retained-v1":
                from protected209_run25_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-protected342-run26-retained-v1":
                from protected342_run26_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-fourgrade617-run27-retained-v1":
                from fourgrade617_run27_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-h04-discovery-retained-v1":
                from h04_discovery_successor_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths,included=included)
            elif schema == "psn-lab-expansion-unit6-with-retained-v2":
                from unit6_stage import OVERLAY_ADDITIONS, authorized_unit6_overlay
                generated = authorized_unit6_overlay(repo=repo, source_tree=review, site=site,
                    source=commit, packet=expansion, transport_pin=expansion_pin, staged_unit1=staged_input,
                    unit1_pin=lab_pin, register=register)
                additions = OVERLAY_ADDITIONS
            elif schema == "psn-lab-workbench-pilot-retained-v1":
                from workbench_pilot_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo, source_tree=review, site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths)
            elif schema == "psn-lab-expansion-unit10-retained-v1":
                from unit10_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths)
            elif schema == "psn-lab-expansion-unit9-retained-v1":
                from unit9_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths)
            elif schema == "psn-lab-expansion-unit8-retained-v1":
                from unit8_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths)
            elif schema == "psn-lab-expansion-unit7-retained-v1":
                from unit7_stage import approved_overlay
                generated, additions = approved_overlay(repo=repo,source_tree=review,site=site,
                    source=commit,packet=expansion,transport_pin=expansion_pin,staged_unit1=staged_input,
                    unit1_pin=lab_pin,register=register,final_paths=final_paths)
            else:
                generated = laboratory(review, site, staged_input, commit, lab_pin, staged_expansion, expansion_pin)
            prefix = "globalThis.PSNApprovedActivities = "
            payload = generated["numerical-laboratory/interface/approved-activities.js"].decode("utf-8")
            if not payload.startswith(prefix):
                raise ValueError("Unexpected generated Laboratory catalogue")
            records, _ = json.JSONDecoder().raw_decode(payload[len(prefix):])
            validate_source_positions(register, records)

            additions |= (LAB_MOTION_ADD | LAB_ROTATION_ADD) & generated.keys()
            apply(generated, additions)
            final_paths |= additions
            if staged_expansion:
                staged_expansion.unlink()
            pins["unit1_projection_sha256"] = lab_pin
            staged_input.unlink()
            shutil.rmtree(review)

        # Offline historical reconstruction uses its original checkout. This
        # entry point gates the final bytes of the legacy deployment path.
        if approved is not None and require_clean_signin:
            verify_html((site / "portal/index.html").read_bytes())
        files, archive = pack(site, artifact, final_paths)
        if lab and schema == "psn-lab-signin-shell-retained-v1":
            from signin_successor_stage import CANDIDATE
            if archive["sha256"] != CANDIDATE:
                raise ValueError("Portal successor archive differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-public-sim-return-retained-v1":
            from return_only_successor_stage import CANDIDATE
            if archive["sha256"] != CANDIDATE:
                raise ValueError("Public simulation return successor archive differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-unit8-editorial-retained-v1":
            from unit8_editorial_successor_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Unit 8 editorial successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-unit8-count-copy-retained-v1":
            from unit8_count_copy_successor_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Unit 8 count copy successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-a05a06-projector-retained-v1":
            from a05a06_projector_successor_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("A05/A06 projector successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-r6-compact-workspace-run18-retained-v1":
            from r6_workspace_run18_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run18 R6 compact workspace differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-unit1-q195-run19-retained-v1":
            from unit1_q195_run19_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run19 Q195 explanation-only successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-coherent-workspace-run20-retained-v1":
            from coherent_workspace_run20_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run20 coherent workspace successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-protected18-run21-retained-v1":
            from protected18_run21_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run21 protected18 successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-protected82-run22-retained-v1":
            from protected82_run22_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run22 protected82 successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-protected121-run23-retained-v1":
            from protected121_run23_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run23 protected121 successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-protected155-run24-retained-v1":
            from protected155_run24_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run24 protected155 successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-protected209-run25-retained-v1":
            from protected209_run25_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run25 protected209 successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-protected342-run26-retained-v1":
            from protected342_run26_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run26 protected342 successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-fourgrade617-run27-retained-v1":
            from fourgrade617_run27_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("Run27 fourgrade617 successor differs from the exact reviewed bytes")
        if lab and schema == "psn-lab-h04-discovery-retained-v1":
            from h04_discovery_successor_stage import CANDIDATE, OUTPUT_MAP, dump, sha
            if archive["sha256"] != CANDIDATE or sha(dump(files)) != OUTPUT_MAP:
                raise ValueError("H04 two-copy successor differs from the exact reviewed bytes")
        if artifact.stat().st_size >= 1_000_000_000:
            raise ValueError("Pages tar reaches the 1 GB site limit")

        inventory = json.dumps(
            {"commit": commit, "exclusions": entries, "omitted": sorted(excluded), "content_pins": pins,
             "archive": archive, "files": files},
            sort_keys=True, indent=2,
        ).encode() + b"\n"
        digest = hashlib.sha256(inventory).hexdigest()
        if approved is not None and approved != digest:
            raise ValueError("Approval is missing or differs from this revision and artifact")
        (work / "inventory.json").write_bytes(inventory)
        (work / "inventory.sha256").write_text(digest + "\n", encoding="ascii")

        # Promote the complete, verified bundle only after all checks pass.
        work.rename(output)
    print(f"{commit} | {len(files)} files | {len(excluded)} omitted | inventory SHA-256 {digest}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repo", type=Path)
    parser.add_argument("revision")
    parser.add_argument("output", type=Path)
    parser.add_argument("--policy", type=Path, default=Path(__file__).with_name("exclude.txt"))
    parser.add_argument("--unit5-feedback", required=True, type=Path)
    parser.add_argument("--unit1-projection", type=Path)
    parser.add_argument("--lab-expansion", type=Path, help="offline cumulative rehearsal with a separately pinned expansion")
    parser.add_argument("--require-approval", action="store_true",
                        help="compare the inventory to PAGES_APPROVED_INVENTORY_SHA256")
    args = parser.parse_args()
    approved = None
    if args.require_approval:
        approved = os.environ.get("PAGES_APPROVED_INVENTORY_SHA256", "")
        if not re.fullmatch(r"[0-9a-f]{64}", approved):
            parser.error("PAGES_APPROVED_INVENTORY_SHA256 must contain an approved SHA-256 digest")
    try:
        repo = args.repo.resolve()
        policy = args.policy.resolve()
        if policy != Path(__file__).resolve().with_name("exclude.txt"):
            raise ValueError("Controlled staging requires the committed exclusion policy")
        if policy.read_bytes() != git(repo, "show", args.revision + ":docs/numerical-laboratory/pages-deployment/exclude.txt"):
            raise ValueError("Exclusion policy does not match the reviewed commit")
        stage(repo, args.revision, policy, args.output.resolve(), approved, args.unit5_feedback,
              os.environ.get("PAGES_UNIT5_FEEDBACK_SHA256"), args.unit1_projection,
              os.environ.get("PAGES_UNIT1_PROJECTION_SHA256"), args.lab_expansion,
              os.environ.get("PAGES_LAB_EXPANSION_SHA256"), require_clean_signin=args.require_approval)
    except (ValueError, OSError, subprocess.CalledProcessError, tarfile.TarError) as error:
        parser.exit(1, f"Pages staging failed: {error}\n")


if __name__ == "__main__":
    main()
