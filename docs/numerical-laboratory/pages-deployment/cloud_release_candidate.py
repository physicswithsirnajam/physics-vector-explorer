"""Candidate signing primitive. Not wired to production; protected caller required.

The caller must independently obtain the reviewed manifest/inventory/archive/key
pins and current protected main, and enforce owner approval and credential
isolation. The function does not establish authorization merely from arguments.
"""
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from content_repository import backup_reader, stage_release
from cumulative_release import digest, prepare_manifest, staged_digests


def _pin(value, width):
    return isinstance(value, str) and re.fullmatch(r"[0-9a-f]{%d}" % width, value)


def _regular(path):
    if path.is_symlink() or not path.is_file():
        raise ValueError("Expected a regular candidate file")
    return path


def validate_unsigned(root, *, revision, current_main, manifest_pin,
                      inventory_pin, archive_pin, revoked_manifests):
    if (root.is_symlink() or not root.is_dir() or
            not _pin(revision, 40) or current_main != revision or
            not all(_pin(p, 64) for p in (manifest_pin, inventory_pin, archive_pin))):
        raise ValueError("Exact protected main and independent release pins required")
    if manifest_pin in revoked_manifests:
        raise ValueError("Revoked manifest")
    for name in ("release.json", "inventory.json", "artifact.tar"):
        _regular(root / name)
    if (root / "release.sig").exists() or (root / "release.sig").is_symlink():
        raise ValueError("Use a fresh unsigned candidate")
    raw = backup_reader(root)("release.json", 4096)
    if digest(root / "release.json") != manifest_pin:
        raise ValueError("Manifest pin mismatch")
    if staged_digests(root, inventory_pin, revision) != archive_pin:
        raise ValueError("Archive pin mismatch")
    with TemporaryDirectory(prefix="psn-candidate-") as scratch:
        regenerated = Path(scratch) / "release.json"
        prepare_manifest(revision, root / "inventory.json", root, regenerated)
        if regenerated.read_bytes() != raw:
            raise ValueError("Unsigned manifest does not bind exact inputs")
    return raw


def sign_exact(root, private_key, public_key, *, public_key_pin,
               revision, current_main, manifest_pin, inventory_pin,
               archive_pin, revoked_manifests):
    raw = validate_unsigned(root, revision=revision, current_main=current_main,
                            manifest_pin=manifest_pin, inventory_pin=inventory_pin,
                            archive_pin=archive_pin, revoked_manifests=revoked_manifests)
    if (not _pin(public_key_pin, 64) or
            digest(_regular(public_key)) != public_key_pin):
        raise ValueError("Untrusted candidate public key")
    _regular(private_key)
    env = {"PATH": os.environ.get("PATH", os.defpath), "LC_ALL": "C"}
    with TemporaryDirectory(prefix="psn-sign-candidate-") as scratch:
        work = Path(scratch)
        manifest = work / "release.json"
        manifest.write_bytes(raw)
        subprocess.run(["openssl", "pkey", "-in", str(private_key), "-pubout",
                        "-out", str(work / "derived.pem")],
                       env=env, stdout=subprocess.DEVNULL,
                       stderr=subprocess.DEVNULL, check=True, timeout=15)
        if digest(work / "derived.pem") != public_key_pin:
            raise ValueError("Signing identity does not match trusted public key")
        signature = work / "release.sig"
        subprocess.run(["openssl", "pkeyutl", "-sign", "-rawin", "-inkey",
                        str(private_key), "-in", str(manifest), "-out", str(signature)],
                       env=env, stdout=subprocess.DEVNULL,
                       stderr=subprocess.DEVNULL, check=True, timeout=15)
        read_candidate = backup_reader(root)
        def read(name, limit):
            if name == "release.sig":
                return backup_reader(work)(name, limit)
            if name == "release.json":
                return raw
            return read_candidate(name, limit)
        verified = stage_release(read, public_key, None, revision, None,
                                 revoked_manifests, approved_inventory=inventory_pin)
        if verified != manifest_pin:
            raise ValueError("Signed manifest mismatch")
        # Revalidate on-disk candidate immediately before committing the signature.
        validate_unsigned(root, revision=revision, current_main=current_main,
                          manifest_pin=manifest_pin, inventory_pin=inventory_pin,
                          archive_pin=archive_pin, revoked_manifests=revoked_manifests)
        with (root / "release.sig").open("xb") as target:
            target.write(signature.read_bytes())
    return manifest_pin
