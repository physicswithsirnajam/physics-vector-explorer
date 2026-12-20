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


class WorkbenchPilotContractTests(unittest.TestCase):
    """Hosted runner uses fictional data only; no signed assets, keys or production access."""
    def test_native_routes_classic_fallback_scope_and_integrity(self):
        import workbench_pilot_stage as w
        logic = w.compiler(Path(__file__).resolve().parents[3])
        rows = [dict(id=i, route=p, source={"strictSummativeEligible": False})
                for i, p in logic.IDS.items()]
        rows += [dict(id=f"synthetic-{n}") for n in range(108)]
        runtime = lambda xs: (logic.PREFIX + json.dumps(xs) + ";").encode()
        original = dict.fromkeys(logic.ROOTS, b"An existing classic document")
        original["portal/unit-09-lab-beats-and-analyzer.html"] = b"const bounded=0;const $=id"
        original[logic.RUNTIME] = runtime(rows)
        replacements, additions = logic.compose(original)
        self.assertEqual(set(replacements) - additions, set(logic.ROOTS))
        self.assertEqual(len(additions), 6)
        self.assertNotIn(logic.RUNTIME, replacements)
        for path in logic.ROOTS:
            content = replacements[path].lower()
            self.assertNotIn(b"location.replace", content)
            self.assertIn(b"lab-workbench.js", content)
            self.assertEqual(content.count(b"../shared/sitewide-science-print-v112.js"), 1)
            self.assertIn(b"../shared/print-watermark-v70.css", content)
            self.assertIn(b"</head>", content)
            self.assertIn(b"</body>", content)
            classic = path.removesuffix(".html") + "-classic.html"
            self.assertEqual(replacements[classic], original[path])
        for disabled in (
            {**original, logic.RUNTIME:runtime(rows[:-1] + rows[:1])},
            {**original, logic.RUNTIME:runtime([{**rows[0], "source":{"strictSummativeEligible": True}}, *rows[1:]])},
            {**original, "portal/lab-workbench.css":b"collision"},
        ):
            with self.assertRaises(ValueError):
                logic.compose(disabled)
        with self.assertRaisesRegex(ValueError, "input pin mismatch"):
            logic.compose(original, "r1-and-workbench")
        with self.assertRaisesRegex(ValueError, "exact signed 452-file predecessor"):
            w.derive(Path(__file__).resolve().parents[3], "1"*40, "2"*64, original)


if __name__ == "__main__":
    unittest.main()
