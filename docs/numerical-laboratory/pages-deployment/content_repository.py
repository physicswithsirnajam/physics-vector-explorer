"""Stage from an owner-selected private GitHub commit and signed release manifest."""

import argparse
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

from compose import CUMULATIVE_EXPANSION_LIMIT, LEGACY_INPUT_LIMIT, verified_input


FILENAMES = {
    "unit5.json": "PAGES_UNIT5_FEEDBACK_SHA256",
    "unit1.json": "PAGES_UNIT1_PROJECTION_SHA256",
    "expansion.json": "PAGES_LAB_EXPANSION_SHA256",
}
INPUT_LIMITS = {"unit5.json": LEGACY_INPUT_LIMIT, "unit1.json": LEGACY_INPUT_LIMIT,
                "expansion.json": CUMULATIVE_EXPANSION_LIMIT}


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


SIGNATURE_SIZE = 64
SIGNATURE_JSON_LIMIT = 4096


def signature_bytes(blob, oid):
    """Decode only the exact binary Git object selected by the release commit."""
    if (not isinstance(blob, dict) or blob.get("sha") != oid or blob.get("size") != SIGNATURE_SIZE
            or blob.get("encoding") != "base64" or not isinstance(blob.get("content"), str)):
        raise ValueError("Unexpected release signature blob metadata")
    encoded = blob["content"]
    if not re.fullmatch(r"[A-Za-z0-9+/=]+(?:\n[A-Za-z0-9+/=]+)*\n?", encoded):
        raise ValueError("Invalid release signature Base64")
    compact = encoded.replace("\n", "")
    try:
        signature = base64.b64decode(compact, validate=True)
    except ValueError:
        raise ValueError("Invalid release signature Base64") from None
    if len(signature) != SIGNATURE_SIZE or base64.b64encode(signature).decode("ascii") != compact:
        raise ValueError("Invalid release signature Base64 or size")
    if hashlib.sha1(b"blob 64\x00" + signature, usedforsecurity=False).hexdigest() != oid:
        raise ValueError("Release signature Git blob identity mismatch")
    return signature


def git_bytes(repository, token, repository_id, commit):
    """Check immutable repository identity and read raw bytes at the requested commit."""
    if not (re.fullmatch(r"[A-Za-z0-9-]+/[A-Za-z0-9_.-]+", repository)
            and repository.split("/")[1] not in {".", ".."}
            and re.fullmatch(r"[0-9a-f]{40}", commit) and repository_id > 0 and token):
        raise ValueError("Invalid content repository configuration")
    endpoint = f"https://api.github.com/repos/{repository}"
    opener = build_opener(NoRedirects())

    def fetch(url, accept, limit):
        request = Request(url, headers={
            "Authorization": f"Bearer {token}",
            "Accept": accept,
            "X-GitHub-Api-Version": "2022-11-28",
        })
        try:
            with opener.open(request, timeout=15) as response:
                data = response.read(limit + 1)
        except (HTTPError, URLError, TimeoutError):
            raise ValueError("GitHub content read failed") from None
        if len(data) > limit:
            raise ValueError("GitHub content exceeds its size limit")
        return data

    metadata = json.loads(fetch(endpoint, "application/vnd.github+json", 64 * 1024))
    if not isinstance(metadata, dict) or metadata.get("id") != repository_id or metadata.get("private") is not True:
        raise ValueError("Unexpected content repository identity or visibility")

    def get_json(path, limit=64 * 1024):
        return json.loads(fetch(endpoint + path, "application/vnd.github+json", limit),
                          object_pairs_hook=unique_fields)

    def read_signature():
        revision = get_json(f"/git/commits/{commit}")
        tree_ref = revision.get("tree") if isinstance(revision, dict) else None
        tree_oid = tree_ref.get("sha") if isinstance(tree_ref, dict) else None
        if (not isinstance(tree_oid, str) or not re.fullmatch(r"[0-9a-f]{40}", tree_oid)
                or revision.get("sha") != commit):
            raise ValueError("Unexpected release commit or tree identity")
        tree = get_json(f"/git/trees/{tree_oid}")
        if (not isinstance(tree, dict) or tree.get("sha") != tree_oid or tree.get("truncated") is not False
                or not isinstance(tree.get("tree"), list)):
            raise ValueError("Unexpected release tree identity or truncation")
        entries = [entry for entry in tree["tree"] if isinstance(entry, dict) and entry.get("path") == "release.sig"]
        if len(entries) != 1:
            raise ValueError("Expected one release signature in the root tree")
        entry = entries[0]
        oid = entry.get("sha")
        if (entry.get("type") != "blob" or entry.get("mode") != "100644" or entry.get("size") != SIGNATURE_SIZE
                or not isinstance(oid, str) or not re.fullmatch(r"[0-9a-f]{40}", oid)):
            raise ValueError("Expected a regular 64-byte release signature blob")
        return signature_bytes(get_json(f"/git/blobs/{oid}", SIGNATURE_JSON_LIMIT), oid)

    def read(name, limit):
        if name == "release.sig":
            if limit < SIGNATURE_SIZE:
                raise ValueError("Release signature exceeds its size limit")
            return read_signature()
        if name not in {*FILENAMES, "release.json"}:
            raise ValueError("Unexpected content path")
        return fetch(f"{endpoint}/contents/{name}?ref={commit}", "application/vnd.github.raw+json", limit)

    return read


def unique_fields(pairs):
    result = dict(pairs)
    if len(pairs) != len(result):
        raise ValueError("Duplicate signed manifest field")
    return result


def verified_manifest(read, work, public_key, source_revision):
    manifest = work / "release.json"
    signature = work / "release.sig"
    manifest.write_bytes(read("release.json", 4096))
    signature.write_bytes(read("release.sig", SIGNATURE_SIZE))
    if signature.stat().st_size != SIGNATURE_SIZE:
        raise ValueError("Invalid release signature size")
    status = subprocess.run(
        ["openssl", "pkeyutl", "-verify", "-pubin", "-inkey", str(public_key), "-rawin",
         "-in", str(manifest), "-sigfile", str(signature)],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False,
    )
    if status.returncode:
        raise ValueError("Release signature did not verify")
    data = json.loads(manifest.read_bytes(), object_pairs_hook=unique_fields)
    is_digest = lambda value: isinstance(value, str) and re.fullmatch(r"[0-9a-f]{64}", value)
    if (not isinstance(data, dict) or set(data) != {"schema", "source_revision", "inventory_sha256", "inputs"}
            or data["schema"] != "psn-pages-cumulative-v1"
            or not re.fullmatch(r"[0-9a-f]{40}", source_revision)
            or data["source_revision"] != source_revision
            or not is_digest(data["inventory_sha256"])
            or not isinstance(data["inputs"], dict) or set(data["inputs"]) != set(FILENAMES)
            or not all(is_digest(pin) for pin in data["inputs"].values())):
        raise ValueError("Invalid signed release manifest")
    return data


def validate_policy(path, repository, repository_id, commit, public_key):
    with path.open("rb") as source:
        raw = source.read(64 * 1024 + 1)
    if len(raw) > 64 * 1024:
        raise ValueError("Release policy exceeds its size limit")
    policy = json.loads(raw, object_pairs_hook=unique_fields)
    if (not isinstance(policy, dict) or set(policy) != {
            "schema", "repository", "repository_id", "trusted_key_sha256", "revoked_commits", "revoked_manifests"
        } or policy["schema"] != "psn-pages-transport-policy-v1"
        or policy["repository"] != repository or type(policy["repository_id"]) is not int
        or policy["repository_id"] != repository_id or repository_id <= 0
        or not re.fullmatch(r"[0-9a-f]{40}", commit)):
        raise ValueError("Unexpected release transport policy")
    for field, width in (("revoked_commits", 40), ("revoked_manifests", 64)):
        entries = policy[field]
        if not isinstance(entries, list) or not all(isinstance(entry, str) and
                re.fullmatch(r"[0-9a-f]{%d}" % width, entry) for entry in entries):
            raise ValueError("Invalid release revocation policy")
    if commit in policy["revoked_commits"]:
        raise ValueError("Selected content commit is revoked")
    if not isinstance(policy["trusted_key_sha256"], str):
        raise ValueError("Invalid trusted key fingerprint")
    verified_input(public_key, policy["trusted_key_sha256"], 4096)
    return set(policy["revoked_manifests"])


def backup_reader(directory):
    def read(name, limit):
        path = directory / name
        if path.is_symlink() or not path.is_file():
            raise ValueError("Expected a regular backup input file")
        with path.open("rb") as source:
            data = source.read(limit + 1)
        if len(data) > limit:
            raise ValueError("Backup content exceeds its size limit")
        return data
    return read


def stage_release(read, public_key, repository, source_revision, output, revoked_manifests=(), approved_inventory=None):

    with TemporaryDirectory(prefix="psn-release-") as directory:
        work = Path(directory)
        manifest = verified_manifest(read, work, public_key, source_revision)
        manifest_digest = hashlib.sha256((work / "release.json").read_bytes()).hexdigest()
        if manifest_digest in revoked_manifests:
            raise ValueError("Signed release manifest is revoked")
        if approved_inventory is not None and manifest["inventory_sha256"] != approved_inventory:
            raise ValueError("Signed inventory differs from the independent approval")
        env = {"PATH": os.environ.get("PATH", os.defpath), "LC_ALL": "C.UTF-8"}
        env["PAGES_APPROVED_INVENTORY_SHA256"] = manifest["inventory_sha256"]
        for filename, variable in FILENAMES.items():
            data = read(filename, INPUT_LIMITS[filename])
            digest = hashlib.sha256(data).hexdigest()
            if digest != manifest["inputs"][filename]:
                raise ValueError("Release input fingerprint mismatch")
            (work / filename).write_bytes(data)
            env[variable] = digest
        if output is None:
            return manifest_digest
        stager = Path(__file__).resolve().with_name("stage.py")
        subprocess.run(
            [sys.executable, "-B", str(stager),
             str(repository), source_revision, str(output), "--require-approval",
             "--unit5-feedback", str(work / "unit5.json"),
             "--unit1-projection", str(work / "unit1.json"),
             "--lab-expansion", str(work / "expansion.json")],
            env=env, check=True,
        )
        return manifest_digest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("content_repository")
    parser.add_argument("content_repository_id", type=int)
    parser.add_argument("content_commit")
    parser.add_argument("trusted_public_key", type=Path)
    parser.add_argument("source_repository", type=Path)
    parser.add_argument("source_revision")
    parser.add_argument("output", type=Path, nargs="?")
    parser.add_argument("--policy", type=Path, required=True, help="Current policy from a protected checkout")
    parser.add_argument("--backup", type=Path, help="Independent decrypted backup in a private working directory")
    checks = parser.add_mutually_exclusive_group()
    checks.add_argument("--verify-only", action="store_true", help="Authenticate inputs without building an artifact")
    checks.add_argument("--policy-only", action="store_true", help="Check protected policy before minting a token")

    args = parser.parse_args()
    if (args.verify_only or args.policy_only) == (args.output is not None):
        parser.error("Choose a check-only mode or supply a staging output directory")
    try:
        token = os.environ.pop("PAGES_CONTENT_READ_TOKEN", "")
        revoked = validate_policy(args.policy, args.content_repository, args.content_repository_id,
                                  args.content_commit, args.trusted_public_key)
        if args.policy_only:
            print("Verified protected transport policy without reading private content.")
            return
        if args.backup:
            read = backup_reader(args.backup)
        else:
            read = git_bytes(args.content_repository, token, args.content_repository_id, args.content_commit)
        stage_release(read, args.trusted_public_key, args.source_repository, args.source_revision, args.output, revoked)
        if args.verify_only:
            print("Verified signed content transport only. No artifact was produced.")
    except (ValueError, OSError, subprocess.CalledProcessError):
        parser.exit(1, "Private content verification or staging failed.\n")


if __name__ == "__main__":
    main()
