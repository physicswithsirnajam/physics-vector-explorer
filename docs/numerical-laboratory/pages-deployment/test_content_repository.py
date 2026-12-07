"""Exercise the transporter with disposable keys and synthetic projections."""

import hashlib
import io
import json
import os
import subprocess
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from urllib.error import HTTPError

import content_repository as transport

REVISION = "a" * 40
CONTENT_COMMIT = "b" * 40
INVENTORY = "c" * 64


class ContentRepositoryTest(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.key = self.root / "signature-key.pem"
        self.public_key = self.root / "verification-key.pem"
        subprocess.run(["openssl", "genpkey", "-algorithm", "Ed25519", "-out", self.key], check=True)
        subprocess.run(["openssl", "pkey", "-in", self.key, "-pubout", "-out", self.public_key], check=True)
        self.files = {name: json.dumps({"synthetic": name}).encode() for name in transport.FILENAMES}
        self.manifest = {
            "schema": "psn-pages-cumulative-v1",
            "source_revision": REVISION,
            "inventory_sha256": INVENTORY,
            "inputs": {name: hashlib.sha256(value).hexdigest() for name, value in self.files.items()},
        }

    def sign(self, data):
        source = self.root / "signed.json"
        signature = self.root / "signature"
        source.write_bytes(data)
        subprocess.run(["openssl", "pkeyutl", "-sign", "-inkey", self.key, "-rawin",
                        "-in", source, "-out", signature], check=True)
        self.files.update({"release.json": data, "release.sig": signature.read_bytes()})

    def stage(self, revision=REVISION):
        transport.stage_release(lambda name, limit: self.files[name], self.public_key,
                                self.root, revision, self.root / "output")

    def test_transfer_verified_inputs_and_inventory_to_existing_stager(self):
        self.sign(json.dumps(self.manifest).encode())
        real_run = subprocess.run
        snapshots = []

        def run(command, **kwargs):
            if command[0] == "openssl":
                return real_run(command, **kwargs)
            self.assertIn("--require-approval", command)
            paths = [Path(command[command.index(flag)+1]) for flag in
                     ["--unit5-feedback", "--unit1-projection", "--lab-expansion"]]
            for item in paths:
                self.assertEqual(item.read_bytes(), self.files[item.name])
                self.assertEqual(kwargs["env"][transport.FILENAMES[item.name]], self.manifest["inputs"][item.name])
            self.assertEqual(kwargs["env"]["PAGES_APPROVED_INVENTORY_SHA256"], INVENTORY)
            self.assertNotIn("PAGES_CONTENT_READ_TOKEN", kwargs["env"])
            self.assertNotIn("UNRELATED_PRIVATE_SECRET", kwargs["env"])
            snapshots.extend(paths)

        with patch.dict(os.environ, {"PAGES_CONTENT_READ_TOKEN": "placeholder", "UNRELATED_PRIVATE_SECRET": "synthetic"}), patch.object(subprocess,"run",side_effect=run):
            self.stage()
        self.assertEqual(len(snapshots), 3)
        self.assertTrue(all(not path.exists() for path in snapshots))

    def test_fail_closed(self):
        raw = json.dumps(self.manifest).encode()
        cases = [
            (raw, "wrong_revision", "Invalid signed release"),
            (raw, "changed_payload", "fingerprint mismatch"),
            (raw, "changed_signature", "signature did not verify"),
            (raw, "changed_manifest", "signature did not verify"),
            (raw.replace(b'{', b'{"schema":"duplicate",', 1), None, "Duplicate"),
            (json.dumps({**self.manifest,"inputs":{}}).encode(), None, "Invalid signed release"),
        ]
        for data, adjustment, error in cases:
            with self.subTest(adjustment=adjustment, error=error):
                self.sign(data)
                revision = REVISION
                if adjustment == "wrong_revision":
                    revision = CONTENT_COMMIT
                elif adjustment == "changed_payload":
                    self.files["expansion.json"] += b" "
                elif adjustment == "changed_signature":
                    self.files["release.sig"] = bytes(64)
                elif adjustment == "changed_manifest":
                    self.files["release.json"] += b" "
                with self.assertRaisesRegex(ValueError, error):
                    self.stage(revision)
                self.assertFalse((self.root / "output").exists())
                self.files["expansion.json"] = json.dumps({"synthetic": "expansion.json"}).encode()

    def test_stager_still_owns_content_policy(self):
        root = Path(__file__).resolve().parents[3]
        revision = subprocess.check_output(["git", "-C", root, "rev-parse", "HEAD"], text=True).strip()
        checkout = self.root / "checkout"
        subprocess.run(["git", "-C", root, "worktree", "add", "--quiet", "--detach", checkout, revision], check=True)
        self.addCleanup(subprocess.run, ["git", "-C", root, "worktree", "remove", checkout], check=True)
        self.manifest["source_revision"] = revision
        self.sign(json.dumps(self.manifest).encode())
        real_run = subprocess.run

        def capture_stager(command, **kwargs):
            if command[0] == "openssl":
                return real_run(command, **kwargs)
            return real_run(command, capture_output=True, text=True, **kwargs)

        # Signed synthetic junk still reaches the existing content validator and fails there.
        with patch.object(subprocess, "run", side_effect=capture_stager):
            with self.assertRaises(subprocess.CalledProcessError) as failure:
                transport.stage_release(lambda name, limit: self.files[name], self.public_key,
                                        checkout, revision, self.root / "output")
        self.assertIn("Expected a revision-bound Unit 5 feedback projection", failure.exception.stderr)
        self.assertFalse((self.root / "output").exists())

    def test_revocation_policy_and_offline_verification(self):
        self.sign(json.dumps(self.manifest).encode())
        digest = hashlib.sha256(self.files["release.json"]).hexdigest()
        policy = {
            "schema": "psn-pages-transport-policy-v1", "repository": "owner/content", "repository_id": 23,
            "trusted_key_sha256": hashlib.sha256(self.public_key.read_bytes()).hexdigest(),
            "revoked_commits": [], "revoked_manifests": [],
        }
        policy_file = self.root / "policy.json"
        backup = self.root / "backup"
        backup.mkdir()
        for name, data in self.files.items():
            (backup / name).write_bytes(data)
        read = transport.backup_reader(backup)

        def validate():
            policy_file.write_text(json.dumps(policy))
            return transport.validate_policy(policy_file, "owner/content", 23, CONTENT_COMMIT, self.public_key)

        with patch.object(transport,"git_bytes",side_effect=AssertionError("Unexpected network read")):
            transport.stage_release(read, self.public_key, self.root, REVISION, None, validate())
        policy["revoked_commits"] = [CONTENT_COMMIT]
        with self.assertRaisesRegex(ValueError, "commit is revoked"):
            validate()
        policy["revoked_commits"] = []
        policy["revoked_manifests"] = [digest]
        with self.assertRaisesRegex(ValueError, "manifest is revoked"):
            transport.stage_release(read, self.public_key, self.root, REVISION, None, validate())
        policy["trusted_key_sha256"] = "f" * 64
        with self.assertRaisesRegex(ValueError, "approved bytes"):
            validate()
        (backup / "unit1.json").unlink()
        (backup / "unit1.json").symlink_to(self.public_key)
        with self.assertRaisesRegex(ValueError, "regular backup"):
            read("unit1.json", 4096)

    def test_expansion_limit_applies_to_transport_and_stager(self):
        data = b"x" * transport.CUMULATIVE_EXPANSION_LIMIT
        candidate = self.root / "expansion.json"
        candidate.write_bytes(data)
        digest = hashlib.sha256(data).hexdigest()
        with self.assertRaisesRegex(ValueError, "approved bytes"):
            transport.verified_input(candidate, digest)
        self.assertEqual(transport.verified_input(candidate,digest,transport.INPUT_LIMITS["expansion.json"]), data)
        self.assertEqual(transport.backup_reader(self.root)("expansion.json",transport.INPUT_LIMITS["expansion.json"]),data)
        with candidate.open("ab") as file:
            file.write(b"x")
        with self.assertRaisesRegex(ValueError, "approved bytes"):
            transport.verified_input(candidate,digest,transport.INPUT_LIMITS["expansion.json"])
        with self.assertRaisesRegex(ValueError, "size limit"):
            transport.backup_reader(self.root)("expansion.json",transport.INPUT_LIMITS["expansion.json"])

    def test_private_repo_identity_ref_and_redirect_rejection(self):
        with patch.object(transport, "build_opener") as opener:
            get = opener.return_value.open
            get.side_effect = [io.BytesIO(b'{"id":23,"private":true}'), io.BytesIO(b"fixture")]
            read = transport.git_bytes("owner/content", "placeholder", 23, CONTENT_COMMIT)
            self.assertEqual(read("unit1.json", 100), b"fixture")
            request = get.call_args.args[0]
            self.assertEqual(request.full_url, f"https://api.github.com/repos/owner/content/contents/unit1.json?ref={CONTENT_COMMIT}")
            self.assertEqual(request.get_header("Authorization"), "Bearer placeholder")
            self.assertIsInstance(opener.call_args.args[0], transport.NoRedirects)
            with self.assertRaisesRegex(ValueError, "Unexpected content path"):
                read("../other", 100)
            get.side_effect = [HTTPError("https://api.github.com", 302, "redirect", {}, None)]
            with self.assertRaisesRegex(ValueError, "content read failed"):
                read("release.sig", 64)
            for metadata in [b'{"id":23,"private":false}', b'{"id":24,"private":true}']:
                get.side_effect = [io.BytesIO(metadata)]
                with self.assertRaisesRegex(ValueError, "repository identity or visibility"):
                    transport.git_bytes("owner/content", "placeholder", 23, CONTENT_COMMIT)
            get.side_effect = [io.BytesIO(b'{"id":23,"private":true}'), io.BytesIO(b"oversize")]
            read = transport.git_bytes("owner/content", "placeholder", 23, CONTENT_COMMIT)
            with self.assertRaisesRegex(ValueError, "size limit"):
                read("unit1.json", 2)


if __name__ == "__main__":
    unittest.main()
