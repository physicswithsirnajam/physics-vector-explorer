"""Fail if a shipped ZIP checksum manifest references missing or different bytes.

Every included SHA256SUMS or *-SHA256SUMS file is required to verify within
its own directory in the ZIP. A comparative list of fingerprints for external
artifacts must be labeled as a reference in prose, not shipped under a checked
manifest name. This is packaging verification, not authorization.
"""
import argparse
import hashlib
from pathlib import PurePosixPath
import re
import stat
import zipfile

ENTRY = re.compile(r"([a-f0-9]{64}) [ *](.+)")
MANIFEST = re.compile(r"(?:.+-)?SHA256SUMS")


def safe(path):
    p = PurePosixPath(path)
    return (bool(p.parts) and str(p) == path and not p.is_absolute()
            and not any(x in {"..", "."} for x in p.parts)
            and all(ord(c) >= 32 and c != "\x7f" for c in path)
            and all(c not in path for c in ":\\"))


def verify(archive):
    result, errors = {}, []
    with zipfile.ZipFile(archive) as z:
        counts = {}
        for item in z.infolist():
            if item.is_dir():
                if not safe(item.filename.rstrip("/")):
                    errors.append(f"unsafe directory: {item.filename!r}")
                continue
            name = item.filename
            counts[name] = counts.get(name, 0) + 1
            if not safe(name) or stat.S_ISLNK(item.external_attr >> 16):
                errors.append(f"unsafe entry: {name!r}")
        duplicates = [name for name, count in counts.items() if count != 1]
        errors.extend(f"duplicate entry: {name}" for name in duplicates)
        if errors:
            return result, errors
        seen_digests = {}
        for name in sorted(counts):
            p = PurePosixPath(name)
            if not MANIFEST.fullmatch(p.name):
                continue
            lines = z.read(name).decode("utf-8").splitlines()
            covered = set()
            if not lines:
                errors.append(f"{name}: empty manifest")
            for n, line in enumerate(lines, 1):
                match = ENTRY.fullmatch(line)
                if not match:
                    errors.append(f"{name}:{n}: invalid checksum line")
                    continue
                claimed, rel = match.groups()
                rel = rel.removeprefix("./")  # sha256sum commonly uses './name'.
                if not safe(rel):
                    errors.append(f"{name}:{n}: unsafe checksum path")
                    continue
                target = str(p.parent / rel)
                if target == name or target in covered:
                    errors.append(f"{name}: self-reference or repeated path {rel}")
                    continue
                covered.add(target)
                if target not in counts:
                    errors.append(f"{name}: missing {target}")
                    continue
                if target not in seen_digests:
                    hasher = hashlib.sha256()
                    with z.open(target) as f:
                        while chunk := f.read(1 << 20):
                            hasher.update(chunk)
                    seen_digests[target] = hasher.hexdigest()
                if seen_digests[target] != claimed:
                    errors.append(f"{name}: checksum mismatch for {target}")
            result[name] = len(covered)
        if not result:
            errors.append("no SHA-256 manifest present")
    return result, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive")
    args = parser.parse_args()
    manifest_counts, errors = verify(args.archive)
    for name, entries in manifest_counts.items():
        print(f"{name}: {entries} paths checked")
    for error in errors:
        print(error)
    raise SystemExit(bool(errors))


if __name__ == "__main__":
    main()
