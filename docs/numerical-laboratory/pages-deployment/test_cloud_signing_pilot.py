from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main

import cloud_signing_pilot as pilot

REV = "a" * 40


class PilotTest(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.bundle = Path(temp.name) / "bundle"
        pilot.prepare(self.bundle, REV)

    def test_missing_approval_and_stale_revision(self):
        approval = self.bundle / "approval.json"
        data = pilot.read(approval)
        data["approvals"]["release"] = False
        pilot.store(approval, data)
        with self.assertRaisesRegex(ValueError, "Missing approval"):
            pilot.sign(self.bundle, REV)
        with self.assertRaisesRegex(ValueError, "exact synthetic"):
            pilot.sign(self.bundle, "b" * 40)
        self.assertFalse((self.bundle / "release.sig").exists())

    def test_altered_manifest_and_bad_signature(self):
        pilot.sign(self.bundle, REV)
        manifest = self.bundle / "release.json"
        exact = manifest.read_bytes()
        manifest.write_bytes(exact + b" ")
        with self.assertRaisesRegex(ValueError, "Missing approval"):
            pilot.sign(self.bundle, REV)
        with self.assertRaisesRegex(ValueError, "signature did not verify"):
            pilot.verify(self.bundle, REV)
        manifest.write_bytes(exact)
        (self.bundle / "release.sig").write_bytes(bytes(64))
        with self.assertRaisesRegex(ValueError, "signature did not verify"):
            pilot.verify(self.bundle, REV)

    def test_revocation_and_missing_recovery(self):
        pilot.sign(self.bundle, REV)
        fingerprint = pilot.verify(self.bundle, REV)
        with self.assertRaisesRegex(ValueError, "manifest is revoked"):
            pilot.verify(self.bundle, REV, [fingerprint])
        with self.assertRaisesRegex(ValueError, "evidence is missing"):
            pilot.authorize_recovery(self.bundle, REV, None)
        self.assertFalse(any(self.bundle.glob("*private*")))

    def test_deterministic_encrypted_recovery_roundtrip(self):
        pilot.sign(self.bundle, REV)
        pilot.recover(self.bundle, REV)


if __name__ == "__main__":
    main()
