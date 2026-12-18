"""Disposable protected-prepack acceptance test; no actual owner keys or new records."""
import json
from pathlib import Path
import sys

from unit6_candidate import verify_unit6_prepack


def main(fixture: Path, public_parent: Path):
    request = json.loads((fixture / "request.json").read_bytes())
    base = dict(
        source_tree=Path(__file__).resolve().parents[3],
        release_source=request["releaseSource"], review_source=request["reviewSource"],
        envelope_path=fixture / "fixture.json", transport_pin=request["fixtureSha256"],
        retained_path=public_parent,
        generated={name: bytes.fromhex(value) for name, value in request["generated"].items()},
    )
    assert len(verify_unit6_prepack(**base)["selectedIds"]) == 7
    invalid_cases = (
        dict(envelope_path=fixture/"unsigned.json", transport_pin=request["unsignedSha256"]),
        dict(release_source="a"*40),
        dict(review_source="1"*40),
        dict(generated={**base["generated"], "portal/unit-06-learning-desk-v95a.html": b"changed"}),
        dict(transport_pin="0"*64),
    )
    for change in invalid_cases:
        try:
            verify_unit6_prepack(**{**base, **change})
        except ValueError:
            pass
        else:
            raise AssertionError(f"Unexpected acceptance: {list(change)}")
    print("PASS authenticated 81 + seven fictional staging rows, unsigned/stale-release/stale-review/tampered/transport-pin denial.")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
