"""Reconstruct the narrow retained Lab overlay only from exact public evidence."""
import argparse
import base64
import io
import json
from pathlib import Path
import tarfile
import zipfile

from compose import CUMULATIVE_EXPANSION_LIMIT
from compose_unit6_inner import digest, RUNTIME
from retained_unit6_parent import INVENTORY, SOURCE, retained_public_overlay

ZIP = "caec123c1bad534e2db71d4e17bdf1957b2819dadcd5fd29126a8d703d94eaf6"


def wire(obj):
    return json.dumps(obj,separators=(",",":")).encode()


def main(stage):
    raw=stage.read_bytes()
    assert digest(raw)==ZIP
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        inventory=z.read("inventory.json")
        artifact=z.read("artifact.tar")
    assert digest(inventory)==INVENTORY
    inventory=json.loads(inventory)
    assert inventory["commit"]==SOURCE
    assert digest(artifact)==inventory["archive"]["sha256"]
    pins=json.loads(Path(__file__).with_name("UNIT6_RETAINED_PUBLIC_OVERLAY_PINS.json").read_bytes())["files"]
    with tarfile.open(fileobj=io.BytesIO(artifact)) as t:
        original={path:t.extractfile("./"+path).read() for path in pins}
    assert {n:digest(b) for n,b in original.items()} == pins
    assert {n:inventory["files"][n] for n in pins}==pins
    captured={n:base64.b64encode(b).decode("ascii") for n,b in original.items()}
    capsule={"schema":"psn-lab-retained-public-overlay-v1","publishedRevision":SOURCE,"files":captured}
    exact=wire(capsule)
    assert retained_public_overlay(exact)==original
    missing=dict(captured)
    missing.pop(RUNTIME)
    negatives=[
        wire({**capsule,"publishedRevision":"0"*40}),
        wire({**capsule,"files":missing}),
        wire({**capsule,"files":{**captured,"portal/unit-06-private-review.html":"dGVzdA=="}}),
        wire({**capsule,"files":{**captured,RUNTIME:"dGVzdA=="}}),
        wire({**capsule,"files":{**captured,RUNTIME:captured[RUNTIME]+"\n"}}),
        exact[:-1]+b',"publishedRevision":"'+SOURCE.encode()+b'"}',
        b'x'*(CUMULATIVE_EXPANSION_LIMIT+1),
    ]
    for bad in negatives:
        try:
            retained_public_overlay(bad)
        except ValueError:
            continue
        raise AssertionError("Unexpected parent-capsule acceptance")
    print(f"PASS exact retained 39-file public overlay; {len(exact):,}/{CUMULATIVE_EXPANSION_LIMIT:,} bytes, seven refusals; no new content or output.")

if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("stage",type=Path)
    main(cli.parse_args().stage)
