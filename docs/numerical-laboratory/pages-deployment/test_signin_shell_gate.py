"""Positive and negative tests for the final archived login entry gate."""
import io
from pathlib import Path
import tarfile
from tempfile import TemporaryDirectory
import unittest

from signin_shell_gate import ENTRY, verify_archive, verify_html


class SignInGate(unittest.TestCase):
    good = (Path(__file__).resolve().parents[3] / ENTRY).read_bytes()
    old_overlay = b'<section data-psn-lab-discovery="public-dashboard"><a href="../lab/">Unit 1</a></section>'

    def test_final_entry(self):
        verify_html(self.good)

    def test_hidden_and_legacy_links_rejected(self):
        for injection in (self.old_overlay, b'<a hidden href="./simulations.html">Simulations</a>',
                          b"<a href='../student-guide.html'>Help</a>",
                          b'<form action="../test.html"></form>'):
            with self.subTest(injection=injection), self.assertRaises(ValueError):
                verify_html(self.good.replace(b'<div class="welcome-panel">', b'<div class="welcome-panel">'+injection))

    def test_public_feature_in_header_rejected(self):
        with self.assertRaisesRegex(ValueError, "Non-account link"):
            verify_html(self.good.replace(b'<div class="header-right">', b'<div class="header-right"><a href="/lab">Lab</a>'))

    def test_visible_top_level_insert_rejected(self):
        with self.assertRaisesRegex(ValueError, "Non-account link"):
            verify_html(self.good.replace(b'<main id="main">', b'<a href="/lab">Lab</a><main id="main">'))

    def test_non_auth_enrolled_links_preserved(self):
        self.assertIn(b'./simulations.html',self.good)
        verify_html(self.good)

    def test_exact_archive_and_stale_rewrite(self):
        with TemporaryDirectory() as work:
            archive = Path(work) / "artifact.tar"
            for raw, should_pass in ((self.good,True),(self.good+self.old_overlay,False),(None,False)):
                with tarfile.open(archive,"w") as tar:
                    if raw is not None:
                        member=tarfile.TarInfo("./"+ENTRY)
                        member.size=len(raw)
                        tar.addfile(member,io.BytesIO(raw))
                if should_pass:
                    verify_archive(archive)
                else:
                    with self.assertRaises(ValueError):
                        verify_archive(archive)


if __name__ == "__main__":
    unittest.main()
