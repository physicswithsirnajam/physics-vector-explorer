"""Synthetic Unit 9 contract; uses no protected materials, signatures, or deployments."""
import json
from pathlib import Path
import unittest

import unit9_stage as u


class Unit9StageTests(unittest.TestCase):
    def setUp(self):
        self.rows = [{"id": f"retained-{i}", "payload": {"val": i, "unit": "µ"}} for i in range(102)]
        self.cards = [
            dict(id=activity_id, title=activity_id, href=href, classification="core",
                 review_id=activity_id, assessment=False)
            for activity_id, href in u.EXPECTED
        ]
        self.runtime = (u.PREFIX + json.dumps(self.rows, ensure_ascii=False, indent=1)
                        + u.OLD_SUFFIX + '[{"number":8}];').encode()
        self.landing = b'<main>Original desk</main>'
        self.retained = {
            u.RUNTIME: self.runtime, u.CAT: b'''
const LabCatalogue = (() => {
      const eight = item.unit;
      const sourceOK = item.unit;
          (!eight && !seven && !extension(item.model))
      if (!eight && !seven) calculate(item, original, original);
''', u.INTERFACE: b'''
function selectActivity(item, focus = false) {
  if (printState) return;
  originalSelect();
}
    const li = document.createElement('li');
    if (item.model === 'unit8-route') originalCard();
''',
            "portal/retained.html": b"do not change",
        }
        self.assets = {p: p.encode() for p in u.ALLOWED_ROUTES}
        self.anchors = {
            "cards": self.cards, "reviewSelectionSha256": u.REVIEW_SELECTION,
            "retainedInventorySha256": "1" * 64, "retainedFiles": {u.LANDING: u.sha(self.landing)},
        }

    def derive(self, **kw):
        return u.derive_overlay(**{
            "a": self.anchors, "retained": self.retained, "assets": self.assets, "landing": self.landing,
            "release_source": "b" * 40, "unit1_pin": "c" * 64, **kw,
        })

    def test_exact_102_prefix_and_six_ungraded_additions(self):
        payload, old, new = u.render_records(self.runtime, self.cards)
        self.assertEqual(old, self.rows)
        self.assertTrue(payload.startswith(self.runtime.split(u.OLD_SUFFIX.encode())[0][:-1] + b","))
        self.assertEqual(u.list_records(payload), self.rows + new)
        self.assertEqual(len(old) + len(new), 108)
        self.assertEqual([x["source"]["alignment"] for x in new], ["independent"] * 6)
        self.assertTrue(all(x["source"]["slo"] == [] and x["source"]["strictSummativeEligible"] is False
                            and x["modes"] == ["learn", "explore"] for x in new))
        self.assertEqual([x["route"] for x in new], [x["href"] for x in self.cards])

    def test_overlay_and_statement_exact_scope(self):
        out, statement = self.derive()
        self.assertEqual(set(out), set(self.retained) | u.ALLOWED_ROUTES | {u.LANDING})
        self.assertEqual(out["portal/retained.html"], self.retained["portal/retained.html"])
        self.assertIn(b"originalCard", out[u.INTERFACE])
        self.assertIn(b"originalSelect", out[u.INTERFACE])
        self.assertIn(b"Ungraded Learn and Explore", out[u.LANDING])
        self.assertEqual(statement["parentReleaseSource"], u.BASE)
        self.assertEqual(statement["reviewSelectionSha256"], u.REVIEW_SELECTION)
        self.assertEqual(statement["textbookDerivedMaterial"], "excluded_and_held")
        self.assertEqual(statement["assetSha256"], {p: u.sha(out[p]) for p in u.TOUCHED | u.ALLOWED_ROUTES})
        self.assertEqual(statement["orderedRuntime"][:102], [[r["id"], u.sha(u.dump(r))] for r in self.rows])
        self.assertEqual(len(statement["orderedRuntime"]), 108)

    def test_reject_wrong_predecessor_or_patch_target(self):
        for raw in (b"", self.runtime + b"other", self.runtime.replace(b"retained-101", b"retained-0")):
            with self.subTest(raw=len(raw)), self.assertRaises(ValueError):
                u.render_records(raw, self.cards)
        with self.assertRaisesRegex(ValueError, "verified live predecessor"):
            self.derive(landing=b"changed")
        with self.assertRaisesRegex(ValueError, "Source patch target differs"):
            self.derive(retained={**self.retained, u.CAT: b"changed"})
        with self.assertRaisesRegex(ValueError, "exact successor revision"):
            self.derive(release_source=u.BASE)

    def test_reject_extra_or_changed_asset_bytes(self):
        pins = {p: u.sha(b) for p, b in self.assets.items()}
        encoded = {p: u.enc(b) for p, b in self.assets.items()}
        self.assertEqual(u.digest_map(encoded, pins), self.assets)
        p = next(iter(encoded))
        for invalid in ({**encoded, p: u.enc(b"changed")}, {**encoded, "extra.html": u.enc(b"opaque")},
                        {k: v for k, v in encoded.items() if k != p}):
            with self.subTest(names=sorted(invalid)), self.assertRaises(ValueError):
                u.digest_map(invalid, pins)

    def test_missing_dummy_or_stale_approval_is_not_production_authority(self):
        repo = Path(__file__).resolve().parents[3]
        _, statement = self.derive()
        for proof in (None, {"statement": statement, "signature": {}},
                      {"statement": {**statement, "releaseSource": "d" * 40}, "signature": {}}):
            with self.subTest(proof=proof is not None), self.assertRaisesRegex(ValueError, "existing independent key"):
                u.verify_owner(repo, statement, proof)


    def test_student_presentation_does_not_modify_embedded_model_or_css(self):
        from prepare_unit9_review import student_view
        source = b'<title>Unit 9 private review \xc2\xb7 Fixed string length</title><style>h1{color:blue}</style><h1>Unchanged lesson</h1><script>const force=9;</script>'
        out=student_view("string-and-timing.html",source)
        self.assertIn(b'<script>const force=9;</script>',out)
        self.assertIn(b'<style>h1{color:blue}</style>',out)
        self.assertIn(b'<h1>Unchanged lesson</h1>',out)
        self.assertIn(b'href="unit-09-numerical-laboratory.html"',out)
        with self.assertRaises(ValueError):
            student_view("string-and-timing.html",source.replace(b"<h1>",b"<h2>"))


if __name__ == "__main__":
    unittest.main()
