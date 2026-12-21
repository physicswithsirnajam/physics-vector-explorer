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
             "/numerical-laboratory/vectors.js",
             "/numerical-laboratory/motion-formulas.js",
             "/numerical-laboratory/motion-review.js",
             "/numerical-laboratory/interface/unit6-models.js",
             "/portal/unit-06-numerical-laboratory.html",
        })
        additions = set(site) - set(self.base)
        self.assertEqual(len(additions), 8)
        self.assertTrue(all(key.startswith("/private-review/") for key in additions))
        self.assertEqual(len(self.base), 459)
        self.assertEqual(site["/numerical-laboratory/interface/index.html"].count(b'/_psn-v1-a4.js'), 1)

    def test_unit2_exact_identity_and_coexistence(self):
        from hashlib import sha256
        site = self.base.copy()
        review.mount_unit45_worksheets(site)
        review.mount_unit6_linked_worksheets(site)
        review.mount_unit9_waves(site)
        self.assertEqual(sha256(site["/numerical-laboratory/vectors.js"]).hexdigest(),
                         "9e36ca6ccde9dea968cb205d7c081d29a3b98e17093410c94528ae6923fb2dc4")
        self.assertEqual(site["/numerical-laboratory/interface/approved-activities.js"],
                         self.base["/numerical-laboratory/interface/approved-activities.js"])
        interface = site["/numerical-laboratory/interface/index.html"]
        for name in (b'unit2-layout.js', b'unit4-layout.js', b'unit5-layout.js', b'/_psn-v1-a4.js'):
            self.assertEqual(interface.count(name), 1)
        tampered = self.base.copy()
        tampered["/numerical-laboratory/vectors.js"] += b"unexpected"
        prior = tampered.copy()
        with self.assertRaises(ValueError):
            review.mount_unit45_worksheets(tampered)
        self.assertEqual(tampered, prior)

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

    def test_unit7_classic_exact_five_atomic_routes(self):
        original=self.base.copy()
        site=original.copy()
        review.mount_unit45_worksheets(site)
        review.mount_unit9_waves(site)
        review.mount_unit10_voltage(site)
        before=site.copy()
        review.mount_unit7_classic(site)
        self.assertEqual({r for r in before if before[r]!=site[r]},review.UNIT7_CLASSIC_ROUTES)
        for route in review.UNIT7_CLASSIC_ROUTES:
            self.assertEqual(site[route].count(b'dataset.psnU7Worked='),1)
            self.assertEqual(site[route].count(b'src="/_psn-v1-unit7-classic.js"'),1)
            self.assertEqual(site[route].count(b'src="psn-private-later-shell.js"'),1)
        original['/portal/unit-07-lab-pedestal.html']+=b' '
        damaged=original.copy()
        with self.assertRaises(ValueError):
            review.mount_unit7_classic(damaged)
        self.assertEqual(damaged,original)

    def test_charge_survey_exact_routes_and_fail_closed(self):
        voltage = self.base.copy()
        review.mount_unit45_worksheets(voltage)
        review.mount_unit9_waves(voltage)
        before=voltage.copy()
        review.mount_unit10_voltage(voltage)
        changed={path for path,data in voltage.items() if before.get(path)!=data}
        self.assertEqual(changed,{
            '/portal/unit-10-lab-voltage.html','/portal/u10-lab-view.mjs','/portal/u10-worked-voltage.mjs',
            '/_u10/voltage-v1.css','/_u10/voltage-v1.js',
        })
        before['/portal/u10-potential.mjs']+=b' '
        tampered=before.copy()
        with self.assertRaises(ValueError):
            review.mount_unit10_voltage(tampered)
        self.assertEqual(before,tampered)

    def test_unit10_force_uniform_and_voltage_coexist(self):
        site=self.base.copy()
        review.mount_unit10_voltage(site)
        before=site.copy()
        review.mount_unit10_forces(site,with_voltage=True)
        changed={r for r,data in site.items() if before.get(r)!=data}
        self.assertEqual(changed,{
            '/portal/unit-10-lab-force.html','/portal/unit-10-lab-uniform.html',
            '/portal/u10-lab-view.mjs','/portal/u10-worked-forces.mjs',
            '/_u10/staged.css','/_u10/staged.js',
        })
        self.assertEqual(site['/portal/u10-lab-view.mjs'].count(b"['force','uniform','voltage'].includes(labId)"),1)
        self.assertEqual(site['/portal/u10-potential.mjs'],self.base['/portal/u10-potential.mjs'])
        bad=before.copy()
        bad['/portal/u10-lab-view.mjs']+=b' '
        comparison=bad.copy()
        with self.assertRaises(ValueError):
            review.mount_unit10_forces(bad,with_voltage=True)
        self.assertEqual(bad,comparison)

    def test_one_launch_composes_retained_and_new_views_without_touching_catalogue(self):
        site=self.base.copy()
        review.mount_reviewed_cohorts(site)
        self.assertEqual(len(site['/numerical-laboratory/interface/approved-activities.js']),
                         len(self.base['/numerical-laboratory/interface/approved-activities.js']))
        self.assertEqual(site['/numerical-laboratory/interface/approved-activities.js'],
                         self.base['/numerical-laboratory/interface/approved-activities.js'])
        self.assertEqual(site['/portal/index.html'],self.base['/portal/index.html'])
        self.assertEqual(site['/portal/learning-catalog.json'],self.base['/portal/learning-catalog.json'])
        self.assertEqual(site['/portal/u10-models.mjs'],self.base['/portal/u10-models.mjs'])
        self.assertEqual(site['/numerical-laboratory/interface/index.html'].count(b'src="/_psn-v1-a4.js"'),1)
        self.assertEqual(site['/portal/unit-07-lab-stress-energy.html'].count(b'/_psn-v1-unit7-native.js'),1)
        self.assertEqual(site['/portal/unit-08-lab-gas-energy.html'].count(b'dataset.psnWorked='),1)
        self.assertEqual(site['/portal/unit-08-lab-thermal-cycles.html'].count(b'/_psn-v1-unit8-worked.js'),1)
        self.assertIn(b"'radial'].includes(labId)",site['/portal/u10-lab-view.mjs'])
        self.assertIn(b'/private-review/unit3-collisions/projector.js',site['/numerical-laboratory/interface/index.html'])

    def test_composite_does_not_partially_mount_if_a_later_route_is_wrong(self):
        damaged=self.base.copy()
        damaged['/portal/unit-08-lab-pv-paths.html']+=b' '
        snapshot=damaged.copy()
        with self.assertRaises(ValueError):
            review.mount_reviewed_cohorts(damaged)
        self.assertEqual(damaged,snapshot)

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
