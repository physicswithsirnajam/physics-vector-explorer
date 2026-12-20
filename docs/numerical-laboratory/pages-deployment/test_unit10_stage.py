"""Keyless Unit 10 checks; no protected payloads in hosted fixtures."""
import json
from pathlib import Path
import unittest

import unit10_stage as u


class Unit10Tests(unittest.TestCase):
    def test_exact_prefix_and_ungraded_scope(self):
        rows = [{"id": f"retained-{n}", "data": "unchanged"} for n in range(108)]
        raw = (u.PREFIX + json.dumps(rows, indent=1) + u.OLD_SUFFIX + '[{"number":9}];').encode()
        cards = [dict(id=id, href=href, title=id, classification="core") for id, href in u.EXPECTED]
        payload, prior, additions = u.render_records(raw, cards)
        self.assertEqual(prior, rows)
        self.assertTrue(payload.startswith(raw.split(u.OLD_SUFFIX.encode())[0][:-1] + b","))
        self.assertEqual(u.list_records(payload), rows + additions)
        self.assertEqual(len(additions), 4)
        self.assertTrue(all(not a["source"]["slo"] and not a["source"]["strictSummativeEligible"]
                            for a in additions))
        with self.assertRaises(ValueError):
            u.render_records(raw.replace(b"retained-107", b"retained-1"), cards)
        with self.assertRaises(ValueError):
            u.render_records(raw, cards + cards[:1])

    def test_exact_assets_and_unsigned_production_gate(self):
        body = b"synthetic rehearsal bytes"
        path = next(iter(u.ALLOWED_ROUTES))
        with self.assertRaises(ValueError):
            u.digest_map({path: u.enc(body + b"-tampered")}, {path: u.sha(body)})
        with self.assertRaises(ValueError):
            u.digest_map({path: u.enc(body), "unexpected.html": u.enc(body)}, {path: u.sha(body)})
        self.assertEqual(len(u.ALLOWED_ROUTES), 13)
        expected = {"releaseSource": "0" * 40}
        for proof in (None, {"statement": expected, "signature":"AA=="}):
            with self.assertRaisesRegex(ValueError, "existing independent key"):
                u.verify_owner(Path(__file__).resolve().parents[3], expected, proof)


if __name__ == "__main__":
    unittest.main()
