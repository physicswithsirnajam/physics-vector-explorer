"""Verify scope and failure behavior against the unchanged signed public archive."""
import importlib.util
import os
from pathlib import Path
import unittest

LOCATION = Path(__file__).resolve().parents[2] / "student-journey/serve-cohort.py"
spec = importlib.util.spec_from_file_location("review", LOCATION)
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)
ROUTE = "/portal/unit-06-numerical-laboratory.html"
MODEL = "/numerical-laboratory/interface/unit6-models.js"
BASE = "/private-review/unit6-linked-methods/"


class MountTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.old = review.load(Path(os.environ["PSN_RUN14_TAR"]))

    def test_exact_overlay(self):
        site = self.old.copy()
        review.mount_unit6_linked_worksheets(site)
        self.assertEqual(len(self.old), 459)
        self.assertEqual(set(site) - set(self.old),
                         {BASE + "variant-layout.css", BASE + "variant-layout.js"})
        self.assertEqual({p for p in self.old if site[p] != self.old[p]}, {ROUTE, MODEL})
        self.assertIn(b"../private-review/unit6-linked-methods/variant-layout.js", site[ROUTE])

    def test_fail_closed_for_wrong_policy_inputs(self):
        for path in (ROUTE, MODEL, BASE + "variant-layout.css"):
            with self.subTest(path=path):
                site = self.old.copy()
                site[path] = b"not within approved fixture scope"
                before = site.copy()
                with self.assertRaises(ValueError):
                    review.mount_unit6_linked_worksheets(site)
                self.assertEqual(before, site)
