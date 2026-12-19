"""Verify two cumulative stage receipts and output exact proposed dispatch inputs.

This does not certify recovery custody or human approval. Pass independently
verified pins for primary staging and the fresh recovery rebuild, plus protected
main read independently from GitHub. No credentials, settings or dispatch.
"""
import argparse
import json
from pathlib import Path
from types import SimpleNamespace

from cumulative_release import recheck


def prepare(*, primary, recovered, primary_proof_pin, recovered_proof_pin, **bindings):
    if primary.resolve().samefile(recovered.resolve()):
        raise ValueError("Primary staging and independent recovery must be distinct")
    for bundle, pin in ((primary, primary_proof_pin), (recovered, recovered_proof_pin)):
        recheck(SimpleNamespace(bundle=bundle, stage_proof_pin=pin, **bindings))
    for name in ("stage-proof.json", "inventory.json"):
        if (primary / name).read_bytes() != (recovered / name).read_bytes():
            raise ValueError("Independent rebuild does not match primary stage")
    return {
        "dispatch_inputs": {"expected_sha": bindings["source"],
                            "private_content_commit": bindings["content_commit"]},
        "inventory_pins": {
            "PAGES_CUMULATIVE_INVENTORY_SHA256": bindings["inventory_pin"],
            "PAGES_CUMULATIVE_RECOVERY_INVENTORY_SHA256": bindings["inventory_pin"],
        },
        "verification_only": True,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("primary", "recovered", "policy", "public-key"):
        parser.add_argument("--" + name, required=True, type=Path)
    for name in ("source", "current-main", "content-repository", "content-commit",
                 "inventory-pin", "primary-proof-pin", "recovered-proof-pin"):
        parser.add_argument("--" + name, required=True)
    parser.add_argument("--repository-id", required=True, type=int)
    args = parser.parse_args()
    try:
        print(json.dumps(prepare(**vars(args)), sort_keys=True))
    except (ValueError, TypeError, KeyError, OSError):
        parser.exit(1, "Mismatched or incomplete release evidence. No dispatch performed.\n")


if __name__ == "__main__":
    main()
