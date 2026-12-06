#!/usr/bin/env python3
"""Stage a committed Pages tree and verify the exact tar sent to GitHub."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile

REQUIRED = {
    ".nojekyll", "index.html", "vector-explorer.html", "portal/index.html",
    "portal/unit-01.html", "portal/course-lesson.html", "portal/secure-lesson.html",
    "practice-engine/index.html", "build-your-physics-test.html",
    "shared/navigation.js", "shared/sitewide-science-print-v112.js",
    "shared/print-watermark-v70.css", "portal/firebase-config.js",
    "portal/assets/physics-with-sir-najam-official-logo.png",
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
    if PROTOTYPE not in entries or len(set(entries)) != len(entries):
        raise ValueError("Exclusion policy must list the prototype and contain no duplicates")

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


def stage(repo, revision, policy, output, approved):
    commit = git(repo, "rev-parse", "--verify", "--end-of-options", revision + "^{commit}").decode().strip()
    algorithm = git(repo, "rev-parse", "--show-object-format").decode().strip()
    entries, included, excluded = select(repo, commit, policy)
    if output.exists():
        raise ValueError(f"Use a fresh output directory: {output}")

    with tempfile.TemporaryDirectory(prefix=".pages-", dir=output.parent) as temporary:
        work = Path(temporary)
        site = work / "site"
        site.mkdir()
        artifact = work / "artifact.tar"
        with tempfile.TemporaryFile() as source:
            subprocess.run(
                ["git", "-C", str(repo), "archive", "--format=tar", commit],
                stdout=source, check=True,
            )
            source.seek(0)
            with tarfile.open(fileobj=source) as archive:
                # Use the selected paths and compare their Git blobs before packing.
                # This catches archive attributes that omit a file or rewrite its bytes.
                with tarfile.open(artifact, "w", format=tarfile.PAX_FORMAT) as package:
                    seen = set()
                    for member in archive:
                        if member.isdir():
                            continue
                        path = member.name
                        if path in excluded:
                            continue
                        if not member.isfile() or path not in included or path in seen:
                            raise ValueError(f"Unexpected Git archive member: {path!r}")
                        data = archive.extractfile(member).read()
                        blob = hashlib.new(algorithm, f"blob {len(data)}\0".encode() + data)
                        if blob.hexdigest() != included[path]:
                            raise ValueError(f"Git blob mismatch: {path!r}")
                        seen.add(path)
                        destination = site / path
                        destination.parent.mkdir(parents=True, exist_ok=True)
                        destination.write_bytes(data)
                        # Normalize metadata and package regular files only.
                        info = tarfile.TarInfo("./" + path)
                        info.size = len(data)
                        with destination.open("rb") as copied:
                            package.addfile(info, copied)

        files = {}
        with tarfile.open(artifact) as package:
            for member in package:
                path = member.name.removeprefix("./")
                if not member.isfile() or path in files or path not in included:
                    raise ValueError(f"Unexpected Pages tar member: {member.name!r}")
                files[path] = hashlib.file_digest(package.extractfile(member), "sha256").hexdigest()
                with (site / path).open("rb") as copied:
                    if files[path] != hashlib.file_digest(copied, "sha256").hexdigest():
                        raise ValueError(f"Pages tar does not match the preview: {path!r}")
        if missing := included.keys() - files.keys():
            raise ValueError(f"Missing tar members: {sorted(missing)}")
        if artifact.stat().st_size >= 1_000_000_000:
            raise ValueError("Pages tar reaches the 1 GB site limit")

        inventory = json.dumps(
            {"commit": commit, "exclusions": entries, "omitted": sorted(excluded), "files": files},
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
    parser.add_argument("--require-approval", action="store_true",
                        help="compare the inventory to PAGES_APPROVED_INVENTORY_SHA256")
    args = parser.parse_args()
    approved = None
    if args.require_approval:
        approved = os.environ.get("PAGES_APPROVED_INVENTORY_SHA256", "")
        if not re.fullmatch(r"[0-9a-f]{64}", approved):
            parser.error("PAGES_APPROVED_INVENTORY_SHA256 must contain an approved SHA-256 digest")
    try:
        stage(args.repo, args.revision, args.policy, args.output.resolve(), approved)
    except (ValueError, OSError, subprocess.CalledProcessError, tarfile.TarError) as error:
        parser.exit(1, f"Pages staging failed: {error}\n")


if __name__ == "__main__":
    main()
