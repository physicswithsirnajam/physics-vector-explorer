"""Rebind authenticated prior 71 inputs to a clean exact checkout. Never signs or publishes."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory

from content_repository import INPUT_LIMITS, backup_reader, unique_fields, validate_policy, verified_manifest
from cumulative_runner import CONTENT_REPOSITORY, REPOSITORY_ID

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SOURCE = re.compile(r"[0-9a-f]{40}")
DIGEST = re.compile(r"[0-9a-f]{64}")


def rebind(previous, old_source, old_content_commit, old_inventory, output):
    if not SOURCE.fullmatch(old_source) or not DIGEST.fullmatch(old_inventory):
        raise ValueError("Exact previously verified source and inventory fingerprints are required")
    git = lambda *args: subprocess.check_output(["git", "-C", str(ROOT), *args], text=True).strip()
    revision = git("rev-parse", "HEAD")
    if not SOURCE.fullmatch(revision) or git("status", "--porcelain", "--untracked-files=all"):
        raise ValueError("Use a clean checkout of the exact next source")
    if any(p.is_relative_to(ROOT) for p in (previous, output)) or output.exists():
        raise ValueError("Prior inputs and fresh output must remain outside Git")
    transport_key = HERE / "cumulative-trusted.pem"
    revoked = validate_policy(HERE / "cumulative-policy.json", CONTENT_REPOSITORY, REPOSITORY_ID,
                              old_content_commit, transport_key)
    read = backup_reader(previous)
    with TemporaryDirectory(prefix="psn-unit5-retained-", dir=output.parent) as temporary:
        work = Path(temporary)
        manifest = verified_manifest(read, work, transport_key, old_source)
        manifest_hash = hashlib.sha256((work / "release.json").read_bytes()).hexdigest()
        if manifest_hash in revoked or manifest["inventory_sha256"] != old_inventory:
            raise ValueError("Prior signed release is revoked or differs from the verified inventory")
        envelopes = {}
        schemas = {"unit1.json": "psn-unit1-student-v1", "unit5.json": "psn-unit5-feedback-v1",
                   "expansion.json": "psn-lab-expansion-v1"}
        for name, limit in INPUT_LIMITS.items():
            data = read(name, limit)
            if hashlib.sha256(data).hexdigest() != manifest["inputs"][name]:
                raise ValueError("Prior signed input hash differs")
            envelope = json.loads(data, object_pairs_hook=unique_fields)
            if not isinstance(envelope, dict) or envelope.get("schema") != schemas[name] or envelope.get("revision") != old_source:
                raise ValueError("Wrong prior schema or source")
            envelope["revision"] = revision
            envelopes[name] = envelope
        prior = envelopes["expansion.json"]
        if (prior.get("baseProjectionSha256") != manifest["inputs"]["unit1.json"]
                or [row["unit"] for row in prior["units"]] != [2, 3, 4, 5]
                or [len(row["records"]) for row in prior["units"]] != [11, 18, 25, 2]
                or len(envelopes["unit1.json"]["records"]) != 15):
            raise ValueError("Prior inputs do not describe the retained 71 profile")
        encode = lambda value: (json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
        prior["baseProjectionSha256"] = hashlib.sha256(encode(envelopes["unit1.json"])).hexdigest()
        prepared = work / "prepared"
        prepared.mkdir(mode=0o700)
        for name, envelope in envelopes.items():
            data = encode(envelope)
            if len(data) > INPUT_LIMITS[name]:
                raise ValueError("Rebound input exceeds the stager's limit")
            (prepared / name).write_bytes(data)
        shutil.move(prepared, output)
    print(f"Rebound retained inputs for {revision}. No owner statement or release was signed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("previous", "old_source", "old_content_commit", "old_inventory", "output"):
        parser.add_argument(name, type=Path if name in ("previous", "output") else str)
    a = parser.parse_args()
    try:
        rebind(a.previous.resolve(strict=True), a.old_source, a.old_content_commit, a.old_inventory, a.output.resolve())
    except (ValueError, OSError, KeyError, TypeError, AttributeError, subprocess.CalledProcessError):
        parser.exit(1, "Retained input preparation failed. Nothing was signed or released.\n")


if __name__ == "__main__":
    main()
