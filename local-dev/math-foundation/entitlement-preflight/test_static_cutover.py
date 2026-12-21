import hashlib
from pathlib import Path
import tempfile
import unittest

from static_cutover import cutover

OLD = b"synthetic restricted sheet"
SHA = hashlib.sha256(OLD).hexdigest()
ROUTES = ["portal/old-sheet.html", "old-sheet.html"]


class CutoverTest(unittest.TestCase):
    def test_projection_rejects_original_new_bytes_and_exact_alias(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "portal").mkdir()
            (root / "portal/index.html").write_text("Sign in")
            (root / ROUTES[0]).write_bytes(b"different content at same public URL")
            (root / "unlisted-copy").write_bytes(OLD)
            result = cutover(root, ROUTES, SHA)
            self.assertEqual(result["known_public_paths"], [ROUTES[0]])
            self.assertEqual(result["exact_old_copies"], ["unlisted-copy"])
            self.assertFalse(result["local_projection_gate"])
            (root / ROUTES[0]).unlink()
            (root / "unlisted-copy").unlink()
            result = cutover(root, ROUTES, SHA)
            self.assertTrue(result["local_projection_gate"])
            self.assertFalse(result["hosted_enforcement_verified"])
            self.assertFalse(result["deploy_allowed"])

    def test_missing_root_and_path_traversal_are_inconclusive(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                cutover(tmp, ROUTES, SHA)
            with self.assertRaises(ValueError):
                cutover(tmp, ["../index.html"], SHA)
