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
ZIP_SHA = "da3d214d7ac09dfd86a53f9ef33c2a437c8bda02c918ae81db2aa9621a72b168"
TAR_SHA = "b55a21dbe4f8b23e024d26d32064ce20586d9033d532132e4c5cfa6c920cc609"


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


def main(transport, feedback_path, records_path):
    assert digest(transport.read_bytes()) == ZIP_SHA
    with zipfile.ZipFile(transport) as bundle:
        assert bundle.namelist() == ["artifact.tar"]
        payload = bundle.read("artifact.tar")
    assert digest(payload) == TAR_SHA
    expected, feedback = {}, []
    records = None
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:") as archive:
        for member in archive:
            if member.isdir():
                continue
            assert member.isfile()
            path = member.name.removeprefix("./")
            data = archive.extractfile(member).read()
            expected[path] = digest(data)
            if path == "numerical-laboratory/interface/approved-activities.js":
                prefix = b"globalThis.PSNApprovedActivities = "
                suffix = b";globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;"
                assert data.startswith(prefix) and data.endswith(suffix)
                records = json.loads(data.removeprefix(prefix).removesuffix(suffix))
            if path in ("question-bank/grade-11/unit-05-set-a-student-feedback.json",
                        "question-bank/grade-11/unit-05-set-b-student-feedback.json"):
                feedback.extend(json.loads(data)["items"])
    assert len(expected) == 411 and not (expected.keys() & RESTRICTED)
    assert expected[".nojekyll"] == digest(b"")
    assert len(feedback) == 32 and len({row["id"] for row in feedback}) == 32
    assert len(records) == len({r["id"] for r in records}) == 15
    assert all(r["modes"] == ["learn", "explore"] and r["source"]["status"] == "approved_for_publication" for r in records)
    records_path.write_text(json.dumps(records), encoding="utf-8")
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
    print(f"{411 - len(exceptions)}/411 archived files matched live HTTP SHA-256.")
    for path, result in exceptions.items():
        print(f"{path}: {result}")
    unexpected = {path for path, result in exceptions.items()
                  if path != ".nojekyll" or not result.startswith("excluded")}
    if unexpected:
        raise SystemExit("Unexpected differences in deployed site")
    for path in sorted(RESTRICTED | {"local-dev/math-foundation/", "numerical-laboratory/interface/private-activity.js"}):
        status, _ = fetch(path)
        assert status == 404, (path, status)
    print("All 13 restricted URLs and both unpublished Laboratory source paths return 404.")


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:]))
