"""Prepare and verify cumulative release artifacts. This tool has no deployment operation."""

import argparse
import hashlib
from pathlib import Path
import json
import os
import re
import subprocess
from tempfile import TemporaryDirectory

from content_repository import (
    INPUT_LIMITS, backup_reader, git_bytes, stage_release, unique_fields, validate_policy,
)


from signin_shell_gate import verify_archive


def exact(value, width):
    return isinstance(value, str) and re.fullmatch(r"[0-9a-f]{%d}" % width, value)


def digest(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def read_json(path, limit):
    with path.open("rb") as source:
        raw = source.read(limit + 1)
    if len(raw) > limit:
        raise ValueError("Unexpected release metadata size")
    return json.loads(raw, object_pairs_hook=unique_fields)


def prepare_manifest(source, inventory, inputs, output):
    if not exact(source, 40):
        raise ValueError("An exact source SHA is required")
    record = {"schema": "psn-pages-cumulative-v1", "source_revision": source,
              "inventory_sha256": digest(inventory), "inputs": {}}
    reader = backup_reader(inputs)
    for name, limit in INPUT_LIMITS.items():
        raw = reader(name, limit)
        envelope = json.loads(raw, object_pairs_hook=unique_fields)
        if not isinstance(envelope, dict) or envelope.get("revision") != source:
            raise ValueError("The exact content envelopes must match the source revision")
        record["inputs"][name] = hashlib.sha256(raw).hexdigest()
    staged = read_json(inventory, 4 * 1024 * 1024)
    if (not isinstance(staged, dict) or staged.get("commit") != source or staged.get("content_pins") != {
        "unit5_feedback_sha256": record["inputs"]["unit5.json"],
        "unit1_projection_sha256": record["inputs"]["unit1.json"],
        "laboratory_expansion_sha256": record["inputs"]["expansion.json"],
    }):
        raise ValueError("The inventory must bind the exact cumulative staged inputs")
    with output.open("x", encoding="utf-8", newline="\n") as target:
        target.write(json.dumps(record, sort_keys=True, separators=(",", ":")) + "\n")


def bindings(args):
    if (not exact(args.source, 40) or args.current_main != args.source or
            not exact(args.content_commit, 40) or not exact(args.inventory_pin, 64)):
        raise ValueError("Current protected main, exact content commit and independent inventory approval are required")
    return validate_policy(args.policy, args.content_repository, args.repository_id, args.content_commit, args.public_key)


def staged_digests(bundle, inventory_pin, source):
    inventory = bundle / "inventory.json"
    archive = bundle / "artifact.tar"
    if digest(inventory) != inventory_pin:
        raise ValueError("Staged inventory differs from the independent approval")
    value = read_json(inventory, 4 * 1024 * 1024)
    archive_pin = digest(archive)
    if (not isinstance(value, dict) or value.get("commit") != source or
            not isinstance(value.get("archive"), dict) or value["archive"].get("sha256") != archive_pin):
        raise ValueError("Archive bytes or source revision differ from the staged inventory")
    return archive_pin


def recheck(args):
    revoked = bindings(args)
    evidence = read_json(args.bundle / "stage-proof.json", 4096)
    expected = {"source": args.source, "content_commit": args.content_commit, "inventory_sha256": args.inventory_pin,
                "archive_sha256": staged_digests(args.bundle, args.inventory_pin, args.source)}
    verify_archive(args.bundle / "artifact.tar")
    if not isinstance(evidence, dict) or set(evidence) != {*expected, "manifest_sha256"}:
        raise ValueError("Invalid stage proof")
    manifest = evidence["manifest_sha256"]
    if (not exact(manifest, 64) or manifest in revoked or
            any(evidence[key] != value for key, value in expected.items())):
        raise ValueError("Staged release is revoked or differs from its verified digests")
    # The future workflow must carry this independent pin through authenticated job outputs.
    if not exact(args.stage_proof_pin, 64) or digest(args.bundle / "stage-proof.json") != args.stage_proof_pin:
        raise ValueError("Stage proof does not match the pinned staging job output")


def build(args, token):
    revoked = bindings(args)
    reader = backup_reader(args.backup) if args.backup else git_bytes(
        args.content_repository, token, args.repository_id, args.content_commit)
    destination = args.bundle.resolve()
    if destination.exists() or destination.is_relative_to(args.repository.resolve()):
        raise ValueError("Use a fresh private output directory outside the source checkout")
    with TemporaryDirectory(prefix=".cumulative-", dir=destination.parent) as temporary:
        candidate = Path(temporary) / "bundle"
        manifest = stage_release(reader, args.public_key, args.repository, args.source, candidate, revoked,
                                 approved_inventory=args.inventory_pin)
        archive = staged_digests(candidate, args.inventory_pin, args.source)
        verify_archive(candidate / "artifact.tar")
        proof = {"source": args.source, "content_commit": args.content_commit, "manifest_sha256": manifest,
                 "inventory_sha256": args.inventory_pin, "archive_sha256": archive}
        (candidate / "stage-proof.json").write_text(json.dumps(proof, sort_keys=True) + "\n", encoding="utf-8")
        candidate.rename(destination)
    print("Stage proof SHA-256", digest(destination / "stage-proof.json"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="operation", required=True)
    manifest = commands.add_parser("prepare-manifest")
    manifest.add_argument("source")
    for name in ("inventory", "inputs", "output"):
        manifest.add_argument(name, type=Path)
    for operation in ("stage", "recheck"):
        command = commands.add_parser(operation)
        for name in ("source", "current-main", "content-repository", "content-commit", "inventory-pin"):
            command.add_argument("--" + name, required=True)
        command.add_argument("--repository-id", required=True, type=int)
        for name in ("bundle", "policy", "public-key"):
            command.add_argument("--" + name, required=True, type=Path)
        if operation == "stage":
            command.add_argument("--repository", required=True, type=Path)
            command.add_argument("--backup", type=Path)
        else:
            command.add_argument("--stage-proof-pin", required=True)

    args = parser.parse_args()
    token = os.environ.pop("PAGES_CONTENT_READ_TOKEN", "")
    try:
        if args.operation == "prepare-manifest":
            prepare_manifest(args.source, args.inventory, args.inputs, args.output)
        elif args.operation == "stage":
            build(args, token)
        else:
            recheck(args)
            print("Cumulative release proof and current policy verified. No deployment performed.")
    except (ValueError, OSError, subprocess.CalledProcessError):
        parser.exit(1, "Cumulative release preparation failed. No publication performed.\n")


if __name__ == "__main__":
    main()
