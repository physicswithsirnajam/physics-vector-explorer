"""Detached prepack guard. No existing transport, stager or deploy workflow calls it."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
from compose import decode


def bounded_file(path: Path, limit: int) -> bytes:
    if path.is_symlink() or not path.is_file():
        raise ValueError("Unit 6 input must be a regular file")
    with path.open("rb") as handle:
        raw = handle.read(limit + 1)
    if not raw or len(raw) > limit:
        raise ValueError("Unit 6 input is empty or oversized")
    return raw


def pinned_file(path: Path, pin: str, limit: int) -> bytes:
    if not isinstance(pin, str) or not re.fullmatch(r"[0-9a-f]{64}", pin):
        raise ValueError("Unit 6 input requires an externally verified transport pin")
    raw = bounded_file(path, limit)
    if hashlib.sha256(raw).hexdigest() != pin:
        raise ValueError("Unit 6 stage input fingerprint mismatch")
    return raw


# This fixed bridge parses only detached, bounded in-memory inputs. It does not evaluate any asset.
_BRIDGE = """
const fs=require('node:fs');
const guard=require(process.argv[1]);
const input=JSON.parse(fs.readFileSync(0,'utf8'));
const generated=Object.fromEntries(Object.entries(input.generated)
  .map(([key,value])=>[key,Buffer.from(value,'hex')]));
const result=guard.verifyAtStage(Buffer.from(input.envelope,'hex'),{
  expectedReleaseSource:input.releaseSource, expectedReviewSource:input.reviewSource,
  retainedAsset:Buffer.from(input.retainedAsset,'hex'), generated,
});
process.stdout.write(JSON.stringify(result));
"""


def verify_unit6_prepack(*, source_tree: Path, release_source: str, review_source: str,
                         envelope_path: Path, transport_pin: str, retained_path: Path,
                         generated: dict[str, bytes]) -> dict:
    """Verify a detached Unit 6 delta before existing stager apply/promotion.

    Invoke only with source_tree from the existing commit-verified Git extraction,
    expected source/review SHAs from protected inputs, and transport_pin from a
    successfully verified successor transport manifest, not from the envelope.
    The caller must retain the legacy contents and all inventory/recovery checks.
    """
    envelope = pinned_file(envelope_path, transport_pin, 1024 * 1024)
    retained = bounded_file(retained_path, 4 * 1024 * 1024)
    return verify_unit6_bytes(source_tree=source_tree, release_source=release_source,
                             review_source=review_source, envelope=envelope,
                             retained=retained, generated=generated)


def verify_unit6_bytes(*, source_tree: Path, release_source: str, review_source: str,
                       envelope: bytes, retained: bytes, generated: dict[str, bytes]) -> dict:
    """Internal prepack seam; callers must externally authenticate the containing input."""
    if type(envelope) is not bytes or not 0 < len(envelope) <= 1024 * 1024:
        raise ValueError("Unexpected Unit 6 successor envelope")
    transport_pin = hashlib.sha256(envelope).hexdigest()
    if (len(generated) != 7 or
        not all(type(data) is bytes and 0 < len(data) <= 4 * 1024 * 1024
                for data in generated.values())):
        raise ValueError("Unexpected Unit 6 staging delta")
    verifier = source_tree / "local-dev/math-foundation/unit6-successor/verify.cjs"
    bounded_file(verifier, 128 * 1024)
    request = {
        "envelope": envelope.hex(), "retainedAsset": retained.hex(),
        "releaseSource": release_source, "reviewSource": review_source,
        "generated": {name: data.hex() for name, data in generated.items()},
    }
    result = subprocess.run(["node", "-e", _BRIDGE, str(verifier.resolve())],
                            input=json.dumps(request).encode("ascii"), capture_output=True,
                            timeout=10, check=False)
    if result.returncode or len(result.stdout) > 8192:
        raise ValueError("Unit 6 exact approval or content failed validation")
    receipt = decode(result.stdout)
    if (not isinstance(receipt, dict) or
        set(receipt) != {"unit6EnvelopeSha256", "ownerDecisionSha256", "selectedIds", "assetSha256"} or
        receipt["unit6EnvelopeSha256"] != transport_pin or len(receipt["selectedIds"]) != 7 or
        set(receipt["assetSha256"]) != set(generated) or
        not re.fullmatch(r"[0-9a-f]{64}", receipt["ownerDecisionSha256"] or "") or
        any(hashlib.sha256(data).hexdigest() != receipt["assetSha256"][name]
            for name, data in generated.items())):
        raise ValueError("Unit 6 prepack receipt does not bind the candidate")
    return receipt
