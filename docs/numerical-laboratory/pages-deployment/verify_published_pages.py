"""Read-only independent audit of a recovered Pages artifact against live public bytes.

Input pins must come from independently verified release evidence, not the live site.
This observer does not authorize, dispatch, retry, or promote a deployment.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import file_digest, sha256
from pathlib import Path
import re
import tarfile
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener

from compose import RESTRICTED
from cumulative_release import exact, read_json, staged_digests

LIVE_ROOT = "https://physicswithsirnajam.github.io/physics-vector-explorer/"
MAX_FILE_BYTES = 25 * 1024 * 1024


def relative_path(path):
    return isinstance(path, str) and all(
        part not in ("", ".", "..") and re.fullmatch(r"[\w. -]+", part, re.ASCII)
        for part in path.split("/")
    )


def archive_members(bundle, source, inventory_pin, archive_pin, denied=()):
    if not exact(source, 40) or not exact(inventory_pin, 64) or not exact(archive_pin, 64):
        raise ValueError("Exact source, inventory and TAR pins are required")
    denied = frozenset(denied) | RESTRICTED
    if not all(relative_path(path) for path in denied):
        raise ValueError("Unsafe denial probe path")
    if staged_digests(bundle, inventory_pin, source) != archive_pin:
        raise ValueError("TAR differs from independently recovered artifact")
    pins = read_json(bundle / "inventory.json", 4 * 1024 * 1024)["files"]
    if (not isinstance(pins, dict) or not pins or len(pins) > 5000
            or any(not relative_path(path) or not exact(pin, 64) for path, pin in pins.items())
            or denied & pins.keys()):
        raise ValueError("Unsafe or incomplete file inventory")
    matched = {}
    with tarfile.open(bundle / "artifact.tar", "r:") as artifact:
        for member in artifact:
            if member.isdir():
                continue
            path = member.name.removeprefix("./")
            if (not member.isreg() or member.size > MAX_FILE_BYTES
                    or path not in pins or path in matched):
                raise ValueError("Unexpected, duplicate or nonregular TAR member")
            with artifact.extractfile(member) as source_file:
                if file_digest(source_file, "sha256").hexdigest() != pins[path]:
                    raise ValueError("TAR member does not match inventory")
            matched[path] = (member.size, pins[path])
    if matched.keys() != pins.keys():
        raise ValueError("TAR is missing approved files")
    return matched, denied


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def probe(path, expected):
    url = LIVE_ROOT + quote(path, safe="/")
    request = Request(url, headers={"Accept-Encoding": "identity",
                                    "Cache-Control": "no-cache",
                                    "User-Agent": "PSN exact Pages audit"})
    try:
        with build_opener(NoRedirect()).open(request, timeout=15) as response:
            if expected is None or response.status != 200 or response.url != url:
                return False
            size, pin = expected
            body = response.read(size + 1)
            return len(body) == size and sha256(body).hexdigest() == pin
    except HTTPError as error:
        return expected is None and error.code == 404 and error.url == url
    except (URLError, OSError):
        return False


def audit(files, denied, check=probe):
    targets = [*files.items(), *((path, None) for path in sorted(denied))]
    with ThreadPoolExecutor(max_workers=12) as executor:
        results = executor.map(lambda item: check(*item), targets)
        return [path for ((path, _), passed) in zip(targets, results, strict=True)
                if not passed]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bundle", type=Path)
    parser.add_argument("--source", required=True)
    parser.add_argument("--inventory-pin", required=True)
    parser.add_argument("--archive-pin", required=True)
    parser.add_argument("--deny", action="append", default=[])
    args = parser.parse_args()
    try:
        files, denied = archive_members(args.bundle, args.source, args.inventory_pin,
                                        args.archive_pin, args.deny)
        mismatch = audit(files, denied)
        if mismatch:
            parser.exit(1, f"Live audit failed on {len(mismatch)} path(s).\n")
    except (OSError, AttributeError, TypeError, ValueError, KeyError, tarfile.TarError):
        parser.exit(1, "Invalid or mismatched recovery evidence. No deployment performed.\n")
    print(f"PASS: {len(files)} exact live files, {len(denied)} denied paths. No deployment performed.")


if __name__ == "__main__":
    main()
