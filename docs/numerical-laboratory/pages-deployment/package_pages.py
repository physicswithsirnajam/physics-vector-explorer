"""Create and validate the exact GitHub Pages upload tar."""

import hashlib
import os
from pathlib import PurePosixPath
import stat
import subprocess
import tarfile

FORMAT = "gnu-tar-v1"


def directories(paths):
    return {"."} | {
        str(parent) for path in paths for parent in PurePosixPath(path).parents
    }


def pack(site, archive, paths):
    expected = set(paths)
    expected_dirs = directories(expected)
    seen_files, seen_dirs = set(), {"."}
    for path in site.rglob("*"):
        relative = path.relative_to(site).as_posix()
        info = path.lstat()
        if stat.S_ISREG(info.st_mode) and info.st_nlink == 1:
            seen_files.add(relative)
        elif stat.S_ISDIR(info.st_mode):
            seen_dirs.add(relative)
        else:
            raise ValueError(f"Unsupported Pages site member: {relative!r}")
    if seen_files != expected or seen_dirs != expected_dirs:
        raise ValueError("The Pages site tree differs from the reviewed paths")
    if any({".git", ".github"} & set(PurePosixPath(path).parts) for path in expected):
        raise ValueError("The Pages site contains Git metadata")

    # Match the official Pages Linux tree layout, including hidden files.
    # Normalize ordering and metadata so independent builds produce identical bytes.
    subprocess.run([
        "tar", "--format=gnu", "--sort=name", "--mtime=@0", "--owner=0", "--group=0",
        "--numeric-owner", "--mode=u=rwX,go=rX", "--dereference", "--hard-dereference",
        "--directory", str(site), "-cf", str(archive), "--exclude=.git", "--exclude=.github", ".",
    ], check=True, env={**os.environ, "LC_ALL": "C", "TAR_OPTIONS": ""})
    return verify(site, archive, expected)


def verify(site, archive, expected):
    expected_dirs = directories(expected)
    seen_dirs, hashes = set(), {}
    with tarfile.open(archive, "r:") as package:
        for member in package:
            path = member.name.removeprefix("./")
            if member.name != "." and not member.name.startswith("./"):
                raise ValueError(f"Unexpected Pages tar path: {member.name!r}")
            if member.mtime != 0 or member.uid != 0 or member.gid != 0:
                raise ValueError(f"Unnormalized Pages metadata: {member.name!r}")
            if member.isdir() and path in expected_dirs and path not in seen_dirs and member.mode == 0o755:
                seen_dirs.add(path)
            elif member.isfile() and path in expected and path not in hashes and member.mode == 0o644:
                if str(PurePosixPath(path).parent) not in seen_dirs:
                    raise ValueError(f"Pages file precedes its parent directory: {path!r}")
                digest = hashlib.file_digest(package.extractfile(member), "sha256").hexdigest()
                with (site / path).open("rb") as copied:
                    if digest != hashlib.file_digest(copied, "sha256").hexdigest():
                        raise ValueError(f"Pages tar does not match the preview: {path!r}")
                hashes[path] = digest
            else:
                raise ValueError(f"Unexpected Pages tar member: {member.name!r}")
    if "." not in seen_dirs or expected_dirs != seen_dirs or expected != hashes.keys():
        raise ValueError("Pages tar is missing reviewed files or directories")
    with archive.open("rb") as payload:
        digest = hashlib.file_digest(payload, "sha256").hexdigest()
    return hashes, {"format": FORMAT, "sha256": digest}
