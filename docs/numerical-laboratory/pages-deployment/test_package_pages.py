"""Focused tests for the Pages archive and its exact inventory."""

import hashlib
from pathlib import Path
import os
import tarfile
import tempfile
import unittest

from package_pages import pack, verify


class PagesPackageTest(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.site = self.root / "site"
        self.site.mkdir()
        (self.site / ".nojekyll").touch()
        (self.site / "portal").mkdir()
        (self.site / "portal/index.html").write_text("portal fixture")
        self.paths = {".nojekyll", "portal/index.html"}
        self.artifact = self.root / "artifact.tar"

    def test_deterministic_tree_includes_hidden_file_and_directories(self):
        hashes, archive = pack(self.site, self.artifact, self.paths)
        self.assertEqual(hashes[".nojekyll"], hashlib.sha256(b"").hexdigest())
        self.assertEqual(archive["sha256"], hashlib.sha256(self.artifact.read_bytes()).hexdigest())
        with tarfile.open(self.artifact) as tar:
            self.assertEqual(tar.getnames(), [".", "./.nojekyll", "./portal", "./portal/index.html"])
        os.utime(self.site / "portal/index.html", (10, 20))
        replay = self.root / "replay.tar"
        self.assertEqual(pack(self.site, replay, self.paths), (hashes, archive))
        self.assertEqual(replay.read_bytes(), self.artifact.read_bytes())

    def test_reject_links_and_unreviewed_paths(self):
        extra = self.site / "extra"
        for kind in ("file", "directory", "symlink", "hardlink"):
            with self.subTest(kind=kind):
                if kind == "file":
                    extra.touch()
                elif kind == "directory":
                    extra.mkdir()
                elif kind == "symlink":
                    extra.symlink_to(".nojekyll")
                else:
                    extra.hardlink_to(self.site / ".nojekyll")
                with self.assertRaises(ValueError):
                    pack(self.site, self.artifact, self.paths)
                extra.rmdir() if kind == "directory" else extra.unlink()

    def test_reject_changed_file_bytes(self):
        pack(self.site, self.artifact, self.paths)
        (self.site / "portal/index.html").write_text("unreviewed")
        with self.assertRaisesRegex(ValueError, "does not match"):
            verify(self.site, self.artifact, self.paths)

    def test_reject_file_only_archive(self):
        with tarfile.open(self.artifact, "w") as tar:
            tar.add(self.site / ".nojekyll", arcname="./.nojekyll")
        with self.assertRaises(ValueError):
            verify(self.site, self.artifact, {".nojekyll"})


if __name__ == "__main__":
    unittest.main()
