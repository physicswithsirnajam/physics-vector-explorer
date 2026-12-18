"""Unit 6 prepack boundary tests, using only fictional bytes."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
import hashlib

from unit6_candidate import verify_unit6_prepack


class CandidatePrepack(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.envelope = self.root / "envelope.json"
        self.envelope.write_bytes(b'{"fixture":true}\n')
        self.retained = self.root / "approved.js"
        self.retained.write_bytes(b"Fictional retained asset")
        self.params = dict(source_tree=self.root, release_source="e"*40, review_source="f"*40,
                           envelope_path=self.envelope,
                           transport_pin=hashlib.sha256(self.envelope.read_bytes()).hexdigest(),
                           retained_path=self.retained, generated={str(i): b"fictional" for i in range(7)})

    def test_wrong_transport_pin(self):
        self.params["transport_pin"] = "0"*64
        with self.assertRaisesRegex(ValueError, "fingerprint mismatch"):
            verify_unit6_prepack(**self.params)

    def test_symlink_refused(self):
        symlink = self.root / "alias.json"
        symlink.symlink_to(self.envelope)
        self.params["envelope_path"] = symlink
        with self.assertRaisesRegex(ValueError, "regular file"):
            verify_unit6_prepack(**self.params)

    def test_unexpected_candidate_delta(self):
        self.params["generated"]["fixture-8"] = b"extra"
        with self.assertRaisesRegex(ValueError, "staging delta"):
            verify_unit6_prepack(**self.params)

    def test_absent_stager_fails_closed(self):
        with self.assertRaisesRegex(ValueError, "regular file"):
            verify_unit6_prepack(**self.params)

    def test_actual_node_verifier_rejects_fictional_envelope(self):
        # Locate the branch-safe source relative to this test, from an exact local test checkout.
        self.params["source_tree"] = Path(__file__).resolve().parents[3]
        with self.assertRaisesRegex(ValueError, "exact approval or content failed"):
            verify_unit6_prepack(**self.params)


if __name__ == "__main__":
    main()
