from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from prepare_dispatch_receipt import prepare


class ReceiptTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.primary = Path(temp.name) / "first"
        self.recovered = Path(temp.name) / "second"
        for directory in (self.primary, self.recovered):
            directory.mkdir()
            (directory / "stage-proof.json").write_text("exact proof")
            (directory / "inventory.json").write_text("exact inventory")
        self.args = dict(primary=self.primary, recovered=self.recovered,
                         primary_proof_pin="1" * 64, recovered_proof_pin="2" * 64,
                         source="a" * 40, content_commit="b" * 40, inventory_pin="3" * 64)

    @patch("prepare_dispatch_receipt.recheck")
    def test_both_gates_and_exact_values(self, gate):
        result = prepare(**self.args)
        self.assertEqual(gate.call_count, 2)
        for call, bundle, pin in zip(gate.call_args_list,
                                     (self.primary, self.recovered),
                                     ("1" * 64, "2" * 64), strict=True):
            self.assertEqual(call.args[0].bundle, bundle)
            self.assertEqual(call.args[0].stage_proof_pin, pin)
        self.assertTrue(result["verification_only"])
        self.assertEqual(result["dispatch_inputs"]["expected_sha"], "a" * 40)
        self.assertEqual(set(result["inventory_pins"].values()), {"3" * 64})

    @patch("prepare_dispatch_receipt.recheck")
    def test_unverified_or_changed_proof_does_not_emit(self, gate):
        gate.side_effect = [None, ValueError("not trusted")]
        with self.assertRaises(ValueError):
            prepare(**self.args)
        gate.side_effect = None
        for name in ("stage-proof.json", "inventory.json"):
            with self.subTest(name=name):
                original = (self.recovered / name).read_bytes()
                (self.recovered / name).write_text("changed")
                with self.assertRaises(ValueError):
                    prepare(**self.args)
                (self.recovered / name).write_bytes(original)

    @patch("prepare_dispatch_receipt.recheck")
    def test_same_location_refused(self, gate):
        with self.assertRaises(ValueError):
            prepare(**dict(self.args, recovered=self.primary))
        gate.assert_not_called()


if __name__ == "__main__":
    unittest.main()
