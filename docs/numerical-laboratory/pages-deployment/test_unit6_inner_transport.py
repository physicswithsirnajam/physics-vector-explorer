"""Compatibility of a *new inner* projection with unchanged signed v1 transport.

Uses the authenticated pre-existing public runtime, fictional envelopes, and
disposable Ed25519 keys. Never creates or uploads a release artifact.
"""
import argparse
import base64
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from unittest.mock import patch

from compose import verified_input
from content_repository import (
    FILENAMES, INPUT_LIMITS, backup_reader, stage_release, validate_policy,
)
from cumulative_release import prepare_manifest


def wire(obj):
    return json.dumps(obj, separators=(",", ":")).encode() + b"\n"


def pin(raw):
    return sha256(raw).hexdigest()


def reject(action, fragment):
    try:
        action()
    except ValueError as error:
        assert fragment in str(error), error
    else:
        raise AssertionError("Unexpected acceptance")


def main(public_parent, legacy_overlay, whole_fixture=None):
    parent = public_parent.read_bytes()
    assert pin(parent) == "e8d4760f2bd31c5f9362760738c02a15489c10eb9f743c1066f69dd54112f13c"
    prospective = ("e" if whole_fixture is not None else "a")*40
    complete = None
    if whole_fixture is not None:
        complete = whole_fixture.read_bytes()
        assert 1_000_000 < len(complete) <= INPUT_LIMITS["expansion.json"]
        wrapper = json.loads(complete)
        assert wrapper["schema"]=="psn-lab-expansion-unit6-with-retained-v2" and wrapper["revision"]==prospective
        inner=json.loads(base64.b64decode(wrapper["successorInnerBase64"],validate=True))
        assert inner["revision"]==prospective and inner["baseProjectionSha256"]==pin(wire({"revision":prospective,"synthetic":"unit1.json"}))
    other = "b"*40
    commit = "c"*40
    with TemporaryDirectory(prefix="psn-u6-inner-fixture-") as temp:
        root = Path(temp)
        inputs = root / "inputs"
        inputs.mkdir()
        body = {
            # Illustrative inner wrapper only; not a shipping/release schema.
            "schema": "psn-lab-expansion-unit6-successor-v1",
            "revision": prospective,
            "retainedRuntimeBase64": base64.b64encode(parent).decode("ascii"),
            "unit6": {"schema": "psn-lab-unit6-successor-v1", "revision": prospective,
                      "scope": "fixture-only", "proof": "fictional, not exact-owner approval"},
        }
        envelopes = {"expansion.json": complete if complete is not None else wire(body), **{
            name: wire({"revision": prospective, "synthetic": name}) for name in ("unit1.json", "unit5.json")
        }}
        for filename, raw in envelopes.items():
            (inputs / filename).write_bytes(raw)
        inventory = root / "inventory.json"
        inventory.write_bytes(wire({"commit": prospective, "content_pins": {
            "unit1_projection_sha256": pin(envelopes["unit1.json"]),
            "unit5_feedback_sha256": pin(envelopes["unit5.json"]),
            "laboratory_expansion_sha256": pin(envelopes["expansion.json"]),
        }}))
        inventory_pin = pin(inventory.read_bytes())
        manifest = inputs / "release.json"
        prepare_manifest(prospective, inventory, inputs, manifest)
        metadata = json.loads(manifest.read_bytes())
        assert metadata["schema"] == "psn-pages-cumulative-v1"
        assert set(metadata["inputs"]) == set(FILENAMES) and len(FILENAMES) == 3
        expansion = inputs / "expansion.json"
        assert verified_input(expansion,metadata["inputs"]["expansion.json"],INPUT_LIMITS["expansion.json"]) == envelopes[expansion.name]
        key, pub, sig = root / "key.pem", root / "public.pem", inputs / "release.sig"
        subprocess.run(["openssl","genpkey","-algorithm","Ed25519","-out",key],check=True)
        subprocess.run(["openssl","pkey","-in",key,"-pubout","-out",pub],check=True)
        subprocess.run(["openssl","pkeyutl","-sign","-inkey",key,"-rawin","-in",manifest,"-out",sig],check=True)
        policy = root / "policy.json"
        policy.write_bytes(wire({"schema":"psn-pages-transport-policy-v1","repository":"fixture/private",
                                 "repository_id":23,"trusted_key_sha256":pin(pub.read_bytes()),
                                 "revoked_commits":[],"revoked_manifests":[]}))
        revocations = validate_policy(policy,"fixture/private",23,commit,pub)
        read = backup_reader(inputs)
        real_run = subprocess.run
        calls = []
        def run_staging_edge(argv, **kwargs):
            if argv[0] == "openssl":
                return real_run(argv, **kwargs)
            assert "--require-approval" in argv
            assert kwargs["env"]["PAGES_APPROVED_INVENTORY_SHA256"] == inventory_pin
            assert kwargs["env"]["PAGES_LAB_EXPANSION_SHA256"] == metadata["inputs"]["expansion.json"]
            assert Path(argv[argv.index("--lab-expansion")+1]).read_bytes() == envelopes["expansion.json"]
            calls.append(True)
        def stage(revision=prospective, pin=inventory_pin, revoked=revocations):
            return stage_release(read,pub,root,revision,root/"output",revoked,approved_inventory=pin)
        with patch("content_repository.subprocess.run",side_effect=run_staging_edge):
            assert stage() == sha256(manifest.read_bytes()).hexdigest()
            reject(lambda:stage(revision=other),"Invalid signed release")
            reject(lambda:stage(pin="d"*64),"independent approval")
            reject(lambda:stage(revoked=[sha256(manifest.read_bytes()).hexdigest()]),"revoked")
            original = expansion.read_bytes()
            expansion.write_bytes(original+b" ")
            reject(stage,"fingerprint mismatch")
            expansion.write_bytes(b"x"*(INPUT_LIMITS["expansion.json"]+1))
            reject(stage,"size limit")
            expansion.write_bytes(original)
        assert len(calls)==1 and not (root / "output").exists()
        # Transport admission is not compositor permission. The frozen reader must refuse this shape.
        execution = subprocess.run(["node","-e", """
const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const overlay=require(process.argv[1]), data=fs.readFileSync(process.argv[2]);
assert.throws(()=>overlay.readApprovedExpansion(data,process.argv[3],
  createHash('sha256').update(data).digest('hex'),'a'.repeat(64)), /bound to the exact approved Unit 1 projection/);
""", str(legacy_overlay),str(expansion),prospective],check=True)
        assert execution.returncode==0
        print(f"PASS exact existing v1 three-file transport reaches unchanged pre-stager edge; "
              f"{'whole fixture' if complete is not None else 'illustrative inner'} expansion {len(original):,}/{INPUT_LIMITS['expansion.json']:,} bytes; "
              "five transport holds and unchanged legacy compositor refusal.")


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("public_parent",type=Path)
    cli.add_argument("legacy_overlay",type=Path)
    cli.add_argument("--whole-fixture",type=Path)
    args=cli.parse_args()
    main(args.public_parent.resolve(),args.legacy_overlay.resolve(),args.whole_fixture)
