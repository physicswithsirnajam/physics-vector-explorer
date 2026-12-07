"""Stage from an owner-selected private GitHub commit and signed release manifest."""

import argparse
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

FILENAMES = {
    "unit5.json": "PAGES_UNIT5_FEEDBACK_SHA256",
    "unit1.json": "PAGES_UNIT1_PROJECTION_SHA256",
    "expansion.json": "PAGES_LAB_EXPANSION_SHA256",
}
# GitHub Contents API supports normal file retrieval through 1 MiB.
MAX_INPUT_BYTES = 1_048_576


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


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

    metadata = json.loads(fetch(endpoint, "application/vnd.github+json", MAX_INPUT_BYTES))
    if not isinstance(metadata, dict) or metadata.get("id") != repository_id or metadata.get("private") is not True:
        raise ValueError("Unexpected content repository identity or visibility")

    def read(name, limit):
        if name not in {*FILENAMES, "release.json", "release.sig"}:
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
    signature.write_bytes(read("release.sig", 64))
    if signature.stat().st_size != 64:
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


def stage_release(read, public_key, repository, source_revision, output):
    with TemporaryDirectory(prefix="psn-release-") as directory:
        work = Path(directory)
        manifest = verified_manifest(read, work, public_key, source_revision)
        env = dict(os.environ)
        env.pop("PAGES_CONTENT_READ_TOKEN", None)
        env["PAGES_APPROVED_INVENTORY_SHA256"] = manifest["inventory_sha256"]
        for filename, variable in FILENAMES.items():
            data = read(filename, MAX_INPUT_BYTES)
            digest = hashlib.sha256(data).hexdigest()
            if digest != manifest["inputs"][filename]:
                raise ValueError("Release input fingerprint mismatch")
            (work / filename).write_bytes(data)
            env[variable] = digest
        subprocess.run(
            [sys.executable, "-B", str(Path(__file__).with_name("stage.py")),
             str(repository), source_revision, str(output), "--require-approval",
             "--unit5-feedback", str(work / "unit5.json"),
             "--unit1-projection", str(work / "unit1.json"),
             "--lab-expansion", str(work / "expansion.json")],
            env=env, check=True,
        )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("content_repository")
    parser.add_argument("content_repository_id", type=int)
    parser.add_argument("content_commit")
    parser.add_argument("trusted_public_key", type=Path)
    parser.add_argument("source_repository", type=Path)
    parser.add_argument("source_revision")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        token = os.environ.pop("PAGES_CONTENT_READ_TOKEN", "")
        read = git_bytes(args.content_repository, token, args.content_repository_id, args.content_commit)
        stage_release(read, args.trusted_public_key, args.source_repository, args.source_revision, args.output)
    except (ValueError, OSError, subprocess.CalledProcessError):
        parser.exit(1, "Private content verification or staging failed.\n")


if __name__ == "__main__":
    main()
