"""Check atomic private composition against the verified 459-file archive."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import os
import unittest

root = Path(__file__).resolve().parents[2]
spec = spec_from_file_location("local_reviews", root / "student-journey/serve-cohort.py")
review = module_from_spec(spec)
spec.loader.exec_module(review)

class ComposeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base = review.load(Path(os.environ["PSN_RUN14_TAR"]))

    def test_only_explicit_public_fixture_paths_change(self):
        site = self.base.copy()
        review.mount_unit45_worksheets(site)
        review.mount_unit6_linked_worksheets(site)
        changed = {key for key in self.base if site[key] != self.base[key]}
        self.assertEqual(changed, {
             "/numerical-laboratory/interface/index.html",
             "/numerical-laboratory/rotation-practice.js",
             "/numerical-laboratory/motion-formulas.js",
             "/numerical-laboratory/motion-review.js",
             "/numerical-laboratory/interface/unit6-models.js",
             "/portal/unit-06-numerical-laboratory.html",
        })
        additions = set(site) - set(self.base)
        self.assertEqual(len(additions), 6)
        self.assertTrue(all(key.startswith("/private-review/") for key in additions))
        self.assertEqual(len(self.base), 459)
        self.assertEqual(site["/numerical-laboratory/interface/index.html"].count(b'/_psn-v1-a4.js'), 1)

    def test_waves_only_changes_three_signed_routes(self):
        site = self.base.copy()
        review.mount_unit9_waves(site)
        self.assertEqual({key for key in self.base if site[key] != self.base[key]}, set(review.UNIT9_WAVE_ROUTES))
        self.assertEqual(set(site) - set(self.base), {'/_u9/v1.css', '/_u9/v1.js'})
        original = self.base.copy()
        one = next(iter(review.UNIT9_WAVE_ROUTES))
        original[one] += b"unreviewed"
        before = original.copy()
        with self.assertRaises(ValueError):
            review.mount_unit9_waves(original)
        self.assertEqual(before, original)

    def test_tampered_identity_and_existing_route_fail_without_partial_mutation(self):
        for target in ("/numerical-laboratory/interface/approved-activities.js",
                       "/private-review/approved-cohorts/unit4-layout.css"):
            with self.subTest(target=target):
                site = self.base.copy()
                site[target] = b"unexpected bytes"
                snapshot = site.copy()
                with self.assertRaises(ValueError):
                    review.mount_unit45_worksheets(site)
                self.assertEqual(site, snapshot)
