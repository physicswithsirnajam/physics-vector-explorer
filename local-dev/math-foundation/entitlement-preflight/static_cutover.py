"""Read-only tripwire for one-resource access migration; not enforcement proof.

Compare the old exact public specimen with a locally staged candidate. Refuse
a declared public URL left in the candidate, or exact copied content under any
other path. This cannot find a modified or compressed copy, a remote cache,
another origin, historical releases or independently accessible raw Git bytes.
"""
from hashlib import sha256
import argparse
import json
from pathlib import Path, PurePosixPath


def cutover(root, routes, old_sha):
    if not routes or any(
        p != PurePosixPath(p).as_posix() or PurePosixPath(p).is_absolute()
        or any(part in ("", ".", "..") for part in p.split("/")) or "\\" in p
        for p in routes
    ):
        raise ValueError("Use explicit site-relative static paths")
    if len(old_sha) != 64 or any(c not in "0123456789abcdef" for c in old_sha):
        raise ValueError("Use the exact prior public file SHA-256")
    root = Path(root)
    if not root.is_dir() or root.is_symlink() or not (root / "portal/index.html").is_file():
        raise ValueError("Use the actual staged web root, including portal/index.html")
    reserved = set(routes)
    survivors, duplicates = [], []
    files = 0
    for p in sorted(root.rglob("*")):
        if p.is_symlink():
            raise ValueError("Symbolic links cannot establish a safe public projection")
        if not p.is_file():
            continue
        files += 1
        rel = p.relative_to(root).as_posix()
        if rel in reserved:
            survivors.append(rel)
        with p.open("rb") as stream:
            digest = sha256()
            for block in iter(lambda: stream.read(131072), b""):
                digest.update(block)
        if digest.hexdigest() == old_sha:
            duplicates.append(rel)
    return {"scanned_files": files, "known_public_paths": survivors,
            "exact_old_copies": duplicates,
            "local_projection_gate": not (survivors or duplicates),
            "hosted_enforcement_verified": False, "deploy_allowed": False}


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("stage", type=Path)
    p.add_argument("sha256")
    p.add_argument("route", nargs="+")
    args = p.parse_args()
    try:
        result = cutover(args.stage, args.route, args.sha256)
    except (OSError, ValueError) as exc:
        p.exit(2, f"Inconclusive: {exc}\n")
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result["local_projection_gate"] else 1)
