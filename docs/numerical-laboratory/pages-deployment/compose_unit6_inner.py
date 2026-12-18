"""Detached, explicit Unit 6 inner expansion prepack entry. Not used by a publisher."""
from dataclasses import dataclass
import base64
import hashlib
import json
from pathlib import Path
import re
import subprocess
from collections.abc import Mapping

from compose import CUMULATIVE_EXPANSION_LIMIT, decode
from unit6_candidate import bounded_file, pinned_file, verify_unit6_bytes

SCHEMA = "psn-lab-expansion-unit6-successor-v1"
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
REPLACEMENTS = {
    "numerical-laboratory/interface/index.html": "7ce03c0a6ea0aa367f4630921bb00dbeb374f7b859d0c24c7969d99073c02148",
    "numerical-laboratory/interface/catalogue.js": "ce2ae8f3f4c2f44bb1e2054429880e70d9cd8f4c0b151c4a4ee846ffecfd820b",
    "numerical-laboratory/interface/interface.js": "3cef11b081780259874380f850a31e11b710df917f91717abd3848cf9c64dd65",
    "portal/unit-06-learning-desk-v95a.html": "303fbe4ac0e1efe436b25f28df7cbd40c5624ef45aa9294acedf53df6353f8f3",
}
ADDITIONS = {
    "numerical-laboratory/interface/unit6-models.js",
    "portal/unit-06-numerical-laboratory.html",
}
PARENT_SHA = "e8d4760f2bd31c5f9362760738c02a15489c10eb9f743c1066f69dd54112f13c"


@dataclass(frozen=True)
class ProtectedExpectations:
    """Verified outside the packet by the future protected adapter, not user-proof claims."""
    release_source: str
    review_source: str
    unit1_projection_sha256: str
    independent_evidence: Mapping[str, tuple[str, str]]
    candidate_asset_pins: Mapping[str, str]


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def is_pin(pin):
    return isinstance(pin, str) and re.fullmatch(r"[0-9a-f]{64}", pin) is not None


def exact(obj, keys):
    if not isinstance(obj, dict) or set(obj) != set(keys):
        raise ValueError("Unexpected Unit 6 inner fields or staged paths")


def clean_b64(v):
    if not isinstance(v, str):
        raise ValueError("Expected canonical Base64 from the inner envelope")
    decoded = base64.b64decode(v, validate=True)
    if base64.b64encode(decoded).decode("ascii") != v:
        raise ValueError("Expected canonical Base64 from the inner envelope")
    return decoded


_RUNTIME = """
const fs=require('node:fs'), {readApprovedRuntime,publicSuffix}=require(process.argv[1]);
const x=JSON.parse(fs.readFileSync(0,'utf8'));
const retained=readApprovedRuntime(Buffer.from(x.parent,'hex'),false);
const candidate=JSON.parse(Buffer.from(x.envelope,'hex').toString('utf8'));
if(retained.length!==81 || !Array.isArray(candidate.entries) || candidate.entries.length!==7) process.exit(2);
process.stdout.write('globalThis.PSNApprovedActivities = '+
  JSON.stringify([...retained,...candidate.entries.map(r=>r.record)])+publicSuffix(true));
"""


def compose_unit6_inner(*, source_tree: Path, expansion_path: Path, transport_pin: str,
                        expectations: ProtectedExpectations, published_parent: dict[str, bytes],
                        staged_six: dict[str, bytes]) -> tuple[dict[str, bytes], dict]:
    """Return the verified overlay plus its receipt, or raise without emitting any files.

    Quotes/claims from the packet cannot supply independent expectations. The future
    protected caller must load them and the reviewed staged asset bytes independently
    from verified repository/academic evidence. Kept unregistered until that exists.
    """
    raw = pinned_file(expansion_path, transport_pin, CUMULATIVE_EXPANSION_LIMIT)
    return compose_unit6_inner_bytes(source_tree=source_tree, raw=raw, transport_pin=transport_pin,
                                     expectations=expectations, published_parent=published_parent,
                                     staged_six=staged_six)


def compose_unit6_inner_bytes(*, source_tree, raw, transport_pin, expectations, published_parent, staged_six):
    """Same guarded overlay, for bytes taken from a separately verified wrapper."""
    if not isinstance(expectations, ProtectedExpectations):
        raise ValueError("Independently authenticated Unit 6 expectations are required")
    if not (re.fullmatch(r"[0-9a-f]{40}", expectations.release_source)
            and re.fullmatch(r"[0-9a-f]{40}", expectations.review_source)
            and is_pin(expectations.unit1_projection_sha256)
            and len(expectations.independent_evidence) == 7
            and all(type(pins) is tuple and len(pins) == 2 and all(map(is_pin, pins))
                    for pins in expectations.independent_evidence.values())):
        raise ValueError("Missing independently authenticated Unit 6 source and evidence anchors")
    if type(raw) is not bytes or not 0 < len(raw) <= CUMULATIVE_EXPANSION_LIMIT or digest(raw) != transport_pin:
        raise ValueError("Unit 6 inner transport pin differs from the exact bytes")
    inner = decode(raw)
    exact(inner, {"schema", "revision", "baseProjectionSha256", "retainedRuntimeBase64", "successorBase64"})
    if (inner["schema"], inner["revision"], inner["baseProjectionSha256"]) != (
        SCHEMA, expectations.release_source, expectations.unit1_projection_sha256,
    ):
        raise ValueError("Unit 6 inner schema, exact release source or Unit 1 projection differs")
    parent = clean_b64(inner["retainedRuntimeBase64"])
    envelope = clean_b64(inner["successorBase64"])
    if digest(parent) != PARENT_SHA or len(envelope) > 1024 * 1024:
        raise ValueError("Wrong approved 81 parent or oversized successor envelope")
    successor = decode(envelope)
    entries = successor.get("entries") if isinstance(successor, dict) else None
    if not isinstance(entries, list):
        raise ValueError("Missing exact Unit 6 successor entries")
    received = {}
    for entry in entries:
        exact(entry, {"record", "classification", "academicEvidenceSha256", "rightsEvidenceSha256"})
        record = entry["record"]
        rid = record.get("id") if isinstance(record, dict) else None
        if not isinstance(rid, str) or rid in received:
            raise ValueError("Invalid or duplicated Unit 6 evidence identifier")
        received[rid] = entry["academicEvidenceSha256"], entry["rightsEvidenceSha256"]
    if len(entries) != 7 or received != expectations.independent_evidence:
        raise ValueError("Unit 6 exact selected evidence differs from independent expectations")
    exact(staged_six, REPLACEMENTS.keys() | ADDITIONS)
    exact(dict(expectations.candidate_asset_pins), REPLACEMENTS.keys() | ADDITIONS)
    if (any(digest(published_parent.get(name, b"")) != known for name, known in REPLACEMENTS.items())
        or ADDITIONS & published_parent.keys()):
        raise ValueError("Unit 6 overlay does not match the published replacement/collision contract")
    if (any(type(data) is not bytes or not data or len(data) > CUMULATIVE_EXPANSION_LIMIT
            for data in staged_six.values()) or
        {name:digest(data) for name,data in staged_six.items()} != expectations.candidate_asset_pins):
        raise ValueError("Unit 6 staged asset bytes differ from independent review")
    module = source_tree / "local-dev/math-foundation/unit6-successor/retained-prefix.cjs"
    bounded_file(module, 128 * 1024)
    parsed = subprocess.run(["node","-e",_RUNTIME,str(module.resolve())],
        input=json.dumps({"parent":parent.hex(),"envelope":envelope.hex()}).encode("ascii"),
        capture_output=True, check=False, timeout=10)
    if parsed.returncode or not 0 < len(parsed.stdout) <= CUMULATIVE_EXPANSION_LIMIT:
        raise ValueError("Unit 6 runtime cannot be produced from the exact parent and scoped successor")
    output = {**staged_six, RUNTIME:parsed.stdout}
    receipt = verify_unit6_bytes(source_tree=source_tree, release_source=expectations.release_source,
                                 review_source=expectations.review_source, envelope=envelope,
                                 retained=parent, generated=output)
    return output, {**receipt, "laboratoryExpansionSha256":transport_pin}
