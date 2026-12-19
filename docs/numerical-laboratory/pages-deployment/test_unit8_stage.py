"""Synthetic Unit 8 contract; uses no protected materials, signatures, or deployments."""
import json
from pathlib import Path
import unittest

import unit8_stage as u


class Unit8StageTests(unittest.TestCase):
    def setUp(self):
        self.rows = [{"id": f"retained-{i}", "payload": {"val": i, "unit": "µ"}} for i in range(95)]
        self.cards = [
            dict(id=f"lab-phys11-u08-{slug}", title=slug,
                 href=f"portal/unit-08-numerical-laboratory.html#{slug}",
                 classification="supplementary" if slug == "extra" else "core",
                 review_id=f"synthetic-{slug}", assessment=False)
            for slug in u.EXPECTED
        ]
        self.runtime = (u.PREFIX + json.dumps(self.rows, ensure_ascii=False, indent=1)
                        + u.OLD_SUFFIX + '[{"number":7}];').encode()
        self.landing = b'<main class="shell" id="main">Original desk</main>'
        self.retained = {
            u.RUNTIME: self.runtime, u.CAT: b'''
const LabCatalogue = (() => {
      const seven = item.unit;
      const sourceOK = item.unit;
          (!seven && !extension(item.model))
      if (!seven) calculate(item, original, original);
''', u.INTERFACE: b'''
function selectActivity(item, focus = false) {
  if (printState) return;
  originalSelect();
}
    const li = document.createElement('li');
    if (item.model === 'unit7-route') originalCard();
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

    def test_exact_95_prefix_and_seven_ungraded_additions(self):
        payload, old, new = u.render_records(self.runtime, self.cards)
        self.assertEqual(old, self.rows)
        self.assertTrue(payload.startswith(self.runtime.split(u.OLD_SUFFIX.encode())[0][:-1] + b","))
        self.assertEqual(u.list_records(payload), self.rows + new)
        self.assertEqual(len(old) + len(new), 102)
        self.assertEqual([x["source"]["alignment"] for x in new], ["independent"] * 6 + ["supplementary"])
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
        self.assertEqual(statement["orderedRuntime"][:95], [[r["id"], u.sha(u.dump(r))] for r in self.rows])
        self.assertEqual(len(statement["orderedRuntime"]), 102)

    def test_reject_wrong_predecessor_or_patch_target(self):
        for raw in (b"", self.runtime + b"other", self.runtime.replace(b"retained-94", b"retained-0")):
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


if __name__ == "__main__":
    unittest.main()
