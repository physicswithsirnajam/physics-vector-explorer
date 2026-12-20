import hashlib
import tempfile
import unittest
from pathlib import Path

from acceptance_ledger import compile_ledger, TECHNICAL


class LedgerTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.root = Path(self.dir.name)
        self.candidate = "a" * 64
        self.rows = [{"id": str(i), "unit": "Unit 1", "canonical_route": "/lab",
                      "v1_evidence_level": "targeted"} for i in range(112)]
        body = b"independent rendered evidence"
        (self.root / "private.txt").write_bytes(body)
        self.finding = {"state": "pass", "candidate": self.candidate,
                        "finding": "Independent adjudication, exact variant.",
                        "reviewer": "review", "implementer": "author",
                        "evidence": [{"file": "private.txt",
                                      "sha256": hashlib.sha256(body).hexdigest()}]}

    def compile(self, findings):
        return compile_ledger(self.rows, findings, self.candidate, self.root)

    def test_targeted_never_counts_as_ready(self):
        self.assertTrue(all(row["ai_technical_readiness"] == "pending"
                            for row in self.compile({})))

    def test_technical_completion_does_not_approve_release(self):
        row = self.compile({"0": dict.fromkeys(TECHNICAL, self.finding)})[0]
        self.assertEqual("ready", row["ai_technical_readiness"])
        self.assertEqual("not_granted_by_technical_ledger", row["v1_acceptance"])

    def test_rejects_unproven_pass(self):
        gate = TECHNICAL[0]
        for edit in ({"candidate": "b" * 64}, {"reviewer": "author"},
                     {"evidence": []}, {"finding": ""}):
            with self.subTest(edit=edit), self.assertRaises(ValueError):
                self.compile({"0": {gate: self.finding | edit}})

    def test_partial_is_not_a_pass(self):
        row = self.compile({"0": dict.fromkeys(TECHNICAL, self.finding | {"state": "partial"})})[0]
        self.assertEqual("pending", row["ai_technical_readiness"])

    def test_does_not_accept_external_approval_fields(self):
        with self.assertRaises(ValueError):
            self.compile({"0": {"qualified_teacher": self.finding}})

    def test_rejects_changed_evidence(self):
        (self.root / "private.txt").write_bytes(b"changed")
        with self.assertRaises(ValueError):
            self.compile({"0": {TECHNICAL[0]: self.finding}})

    def test_rejects_wrong_scope(self):
        with self.assertRaises(ValueError):
            self.compile({"unknown": {TECHNICAL[0]: self.finding}})


if __name__ == "__main__":
    unittest.main()
