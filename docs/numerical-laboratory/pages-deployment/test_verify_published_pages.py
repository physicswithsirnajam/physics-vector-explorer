import hashlib
from io import BytesIO
import json
from pathlib import Path
import tarfile
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from compose import RESTRICTED
from verify_published_pages import LIVE_ROOT, archive_members, audit, probe


class ArchiveAuditTests(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.source = "c" * 40
        self.pin = hashlib.sha256(b"student").hexdigest()

    def build(self, config, files):
        with tarfile.open(self.root / "artifact.tar", "w:") as artifact:
            for name, data in files:
                member = tarfile.TarInfo("./" + name)
                member.size = len(data)
                artifact.addfile(member, BytesIO(data))
        archive = hashlib.sha256((self.root / "artifact.tar").read_bytes()).hexdigest()
        inventory = json.dumps({"commit": self.source, "archive": {"sha256": archive},
                                "files": config}).encode()
        (self.root / "inventory.json").write_bytes(inventory)
        return hashlib.sha256(inventory).hexdigest(), archive

    def test_exact_artifact_and_denied(self):
        pins = self.build({"portal/index.html": self.pin}, [("portal/index.html", b"student")])
        files, denied = archive_members(self.root, self.source, *pins, ["portal/held.html"])
        self.assertEqual(files, {"portal/index.html": (7, self.pin)})
        self.assertEqual(denied, RESTRICTED | {"portal/held.html"})
        self.assertEqual(audit(files, denied, lambda n, p: (n in denied) == (p is None)), [])
        self.assertEqual(audit(files, denied, lambda n, p: n != "portal/held.html"),
                         ["portal/held.html"])

    def test_changed_missing_duplicate_extra_and_restricted(self):
        for config, files in (
            ({"a": self.pin}, [("a", b"changed")]),
            ({"a": self.pin}, []),
            ({"a": self.pin}, [("a", b"student")] * 2),
            ({"a": self.pin}, [("b", b"student")]),
            ({"../a": self.pin}, [("../a", b"student")]),
            ({next(iter(RESTRICTED)): self.pin}, [(next(iter(RESTRICTED)), b"student")]),
        ):
            with self.subTest(config=config, files=files), self.assertRaises(ValueError):
                archive_members(self.root, self.source, *self.build(config, files))

    def test_pin_mismatch(self):
        inv, tar = self.build({"a": self.pin}, [("a", b"student")])
        for source, inventory, archive in (
            ("b" * 40, inv, tar), (self.source, "0" * 64, tar), (self.source, inv, "0" * 64)
        ):
            with self.subTest(source=source, inventory=inventory, archive=archive):
                with self.assertRaises(ValueError):
                    archive_members(self.root, source, inventory, archive)

    @patch("verify_published_pages.build_opener")
    def test_public_probe(self, opener):
        response = opener.return_value.open.return_value.__enter__.return_value
        response.status = 200
        response.url = LIVE_ROOT + "a"
        response.read.return_value = b"student"
        self.assertTrue(probe("a", (7, self.pin)))
        self.assertFalse(probe("a", (6, self.pin)))
        self.assertFalse(probe("a", None))
        response.url += "-redirected"
        self.assertFalse(probe("a", (7, self.pin)))
        for code in (302, 403, 404, 500):
            opener.return_value.open.side_effect = HTTPError(LIVE_ROOT + "a", code, "", {}, None)
            self.assertEqual(probe("a", None), code == 404)
            self.assertFalse(probe("a", (7, self.pin)))


if __name__ == "__main__":
    unittest.main()
