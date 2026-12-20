"""Credential-free approval and publication-recheck tests."""

from argparse import Namespace
import io
import json
import tarfile
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import cumulative_release as release


class CumulativeReleaseTest(unittest.TestCase):
    def setUp(self):
        work = TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.bundle = self.root / "bundle"
        self.bundle.mkdir()
        self.source = "a" * 40
        self.commit = "b" * 40
        self.manifest = "c" * 64
        self.key = self.root / "public.pem"
        self.key.write_bytes(b"synthetic public key")
        self.policy = self.root / "policy.json"
        self.config = {"schema": "psn-pages-transport-policy-v1", "repository": "owner/content",
                       "repository_id": 23, "trusted_key_sha256": release.digest(self.key),
                       "revoked_commits": [], "revoked_manifests": []}
        self.update_policy()
        self.proof = self.create_bundle(self.bundle)
        self.args = Namespace(source=self.source, current_main=self.source, content_commit=self.commit,
                              inventory_pin=self.proof["inventory_sha256"], policy=self.policy,
                              public_key=self.key, content_repository="owner/content", repository_id=23,
                              bundle=self.bundle, repository=self.root / "checkout", backup=self.root,
                              stage_proof_pin=release.digest(self.bundle / "stage-proof.json"))

    def update_policy(self):
        self.policy.write_text(json.dumps(self.config))

    def create_bundle(self, bundle):
        archive = bundle / "artifact.tar"
        entry = Path(__file__).resolve().parents[3] / "portal/index.html"
        raw = entry.read_bytes()
        with tarfile.open(archive, "w") as tar:
            member = tarfile.TarInfo("./portal/index.html")
            member.size = len(raw)
            tar.addfile(member, io.BytesIO(raw))
        inventory = bundle / "inventory.json"
        inventory.write_text(json.dumps({"commit": self.source, "archive": {"sha256": release.digest(archive)}}))
        proof = {"source": self.source, "content_commit": self.commit, "manifest_sha256": self.manifest,
                 "inventory_sha256": release.digest(inventory), "archive_sha256": release.digest(archive)}
        (bundle / "stage-proof.json").write_text(json.dumps(proof, sort_keys=True))
        return proof

    def test_recheck_current_protected_bindings_and_revocation(self):
        release.recheck(self.args)
        self.args.current_main = "d" * 40
        with self.assertRaisesRegex(ValueError, "Current protected main"):
            release.recheck(self.args)
        self.args.current_main = self.source
        self.config["revoked_commits"] = [self.commit]
        self.update_policy()
        with self.assertRaisesRegex(ValueError, "commit is revoked"):
            release.recheck(self.args)
        self.config["revoked_commits"] = []
        self.config["revoked_manifests"] = [self.manifest]
        self.update_policy()
        with self.assertRaisesRegex(ValueError, "revoked or differs"):
            release.recheck(self.args)

    def test_recheck_package_and_independent_proof(self):
        archive = self.bundle / "artifact.tar"
        archive.write_bytes(b"corrupt")
        with self.assertRaisesRegex(ValueError, "Archive bytes"):
            release.recheck(self.args)
        entry = Path(__file__).resolve().parents[3] / "portal/index.html"
        raw = entry.read_bytes()
        with tarfile.open(archive, "w") as tar:
            member = tarfile.TarInfo("./portal/index.html")
            member.size = len(raw)
            tar.addfile(member, io.BytesIO(raw))
        (self.bundle / "stage-proof.json").write_text(json.dumps({**self.proof, "manifest_sha256": "d" * 64}))
        with self.assertRaisesRegex(ValueError, "pinned staging job output"):
            release.recheck(self.args)

    def test_stage_uses_independent_approval_and_only_promotes_success(self):
        self.args.bundle = self.root / "fresh-stage"
        with patch.object(release, "stage_release", side_effect=ValueError("invalid signed inputs")):
            with self.assertRaisesRegex(ValueError, "invalid signed inputs"):
                release.build(self.args, "")
        self.assertFalse(self.args.bundle.exists())

        def stage(reader, key, repository, source, bundle, revoked, approved_inventory):
            self.assertEqual(approved_inventory, self.args.inventory_pin)
            bundle.mkdir()
            self.create_bundle(bundle)
            return self.manifest

        with patch.object(release, "stage_release", side_effect=stage):
            release.build(self.args, "")
        self.args.stage_proof_pin = release.digest(self.args.bundle / "stage-proof.json")
        release.recheck(self.args)

    def test_prepare_manifest_exact_envelopes_and_inventory(self):
        inputs = self.root / "inputs"
        inputs.mkdir()
        pins = {}
        for name, key in zip(release.INPUT_LIMITS, ("unit5_feedback_sha256", "unit1_projection_sha256",
                                                   "laboratory_expansion_sha256"), strict=True):
            path = inputs / name
            path.write_text(json.dumps({"revision": self.source}))
            pins[key] = release.digest(path)
        inventory = self.root / "inventory"
        inventory.write_text(json.dumps({"commit": self.source, "content_pins": pins}))
        manifest = self.root / "release.json"
        release.prepare_manifest(self.source, inventory, inputs, manifest)
        expected = json.loads(manifest.read_bytes())
        self.assertEqual(expected["inventory_sha256"], release.digest(inventory))
        self.assertEqual(expected["source_revision"], self.source)
        self.assertEqual(len(expected["inputs"]), 3)
        inventory.write_text(json.dumps({"commit": self.source, "content_pins": {}}))
        with self.assertRaisesRegex(ValueError, "inventory must bind"):
            release.prepare_manifest(self.source, inventory, inputs, self.root / "blocked.json")
        self.assertFalse((self.root / "blocked.json").exists())


if __name__ == "__main__":
    unittest.main()
