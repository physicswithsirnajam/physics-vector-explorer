"""Compare the live public site with the independently verified public commitments."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import urlopen

ROOT = "https://physicswithsirnajam.github.io/physics-vector-explorer/"
expected = json.loads(Path(__file__).with_name("expected-http.json").read_bytes())

def check(pair):
    name, digest = pair
    url = ROOT + quote(name)
    try:
        with urlopen(url, timeout=30) as response:
            body = hashlib.sha256()
            remaining = 64 * 1024 * 1024
            while block := response.read(65536):
                remaining -= len(block)
                if remaining < 0:
                    return name
                body.update(block)
            if response.geturl() == url and response.status == 200 and body.hexdigest() == digest:
                return None
    except HTTPError as error:
        if digest is None and error.code == 404 and error.geturl() == url:
            return None
    except OSError:
        pass
    return name

assert len(expected["files"]) == 412 and len(expected["restricted"]) == 13
targets = [*expected["files"].items(), *((n, None) for n in expected["restricted"] + expected["extra"])]
with ThreadPoolExecutor(max_workers=10) as pool:
    failed = [n for n in pool.map(check, targets) if n is not None]
if failed:
    raise SystemExit("Live validation mismatches: " + ", ".join(failed))
print("PASS 412 deployed public SHA-256 values, 13 restricted HTTP 404s and 10 additional exclusion probes.")
