"""Read-only verification of the published V1.6 portal against the approved tar."""

from concurrent.futures import ThreadPoolExecutor
import hashlib
import io
import json
from pathlib import Path
import sys
import tarfile
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen
import zipfile

from compose import RESTRICTED

ROOT = "https://physicswithsirnajam.github.io/physics-vector-explorer/"
ZIP_SHA = "f80290d71fced81fef15d4f28aa0578f1ac00009c4b71723005217fb94b2712f"
TAR_SHA = "020eb22887c8a4a798ba534c6d32bfac9df157f2bd6854cfc9263d101a8f824a"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def fetch(path):
    request = Request(ROOT + quote(path, safe="/"), headers={
        "Accept-Encoding": "identity", "User-Agent": "portal-public-continuity-check",
    })
    try:
        with urlopen(request, timeout=25) as response:
            if not response.geturl().startswith(ROOT):
                raise RuntimeError(f"Unexpected redirect for {path}")
            return response.status, response.read()
    except HTTPError as error:
        return error.code, b""


def main(transport, feedback_path):
    assert digest(transport.read_bytes()) == ZIP_SHA
    with zipfile.ZipFile(transport) as bundle:
        assert bundle.namelist() == ["artifact.tar"]
        payload = bundle.read("artifact.tar")
    assert digest(payload) == TAR_SHA
    expected, feedback = {}, []
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:") as archive:
        for member in archive:
            if member.isdir():
                continue
            assert member.isfile()
            path = member.name.removeprefix("./")
            data = archive.extractfile(member).read()
            expected[path] = digest(data)
            if path in ("question-bank/grade-11/unit-05-set-a-student-feedback.json",
                        "question-bank/grade-11/unit-05-set-b-student-feedback.json"):
                feedback.extend(json.loads(data)["items"])
    assert len(expected) == 396 and not (expected.keys() & RESTRICTED)
    assert expected[".nojekyll"] == digest(b"")
    assert len(feedback) == 32 and len({row["id"] for row in feedback}) == 32
    feedback_path.write_text(json.dumps(feedback), encoding="utf-8")

    def compare(path):
        status, data = fetch(path)
        if path == ".nojekyll" and status == 404:
            return path, "excluded from HTTP serving by Pages; verified in tar"
        if status != 200:
            return path, f"HTTP {status}"
        if digest(data) != expected[path]:
            return path, "SHA-256 mismatch"
        return path, "match"

    with ThreadPoolExecutor(max_workers=8) as pool:
        results = dict(pool.map(compare, sorted(expected)))
    exceptions = {path: result for path, result in results.items() if result != "match"}
    print(f"{396 - len(exceptions)}/396 archived files matched live HTTP SHA-256.")
    for path, result in exceptions.items():
        print(f"{path}: {result}")
    unexpected = {path for path, result in exceptions.items()
                  if path != ".nojekyll" or not result.startswith("excluded")}
    if unexpected:
        raise SystemExit("Unexpected differences in deployed site")
    for path in sorted(RESTRICTED | {"local-dev/math-foundation/", "numerical-laboratory/interface/"}):
        status, _ = fetch(path)
        assert status == 404, (path, status)
    print("All 13 restricted URLs and both Laboratory paths return 404.")


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:]))
