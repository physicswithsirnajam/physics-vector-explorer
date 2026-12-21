import unittest
from workflow_inventory import inventory

SHA = "a" * 40


def run(n, *, head=SHA, conclusion="success", status="completed"):
    return {"id": n, "head_sha": head, "event": "pull_request",
            "name": f"check {n}", "path": f".github/workflows/{n}.yml",
            "status": status, "conclusion": conclusion}


def response(total, *rows):
    return {"total_count": total, "workflow_runs": rows}


class InventoryTests(unittest.TestCase):
    def test_final_result_beyond_first_hundred(self):
        first = response(101, *(run(n) for n in range(100)))
        last = response(101, run(100, conclusion="failure"))
        report = inventory(SHA, [first, last], set())
        self.assertFalse(report["verification_complete"])
        self.assertEqual(report["states"], {"success": 100, "needs_review": 1})

    def test_known_skips_not_mistaken_for_success(self):
        report = inventory(SHA, [response(2, run(1), run(2, conclusion="skipped"))],
                           {".github/workflows/2.yml"})
        self.assertEqual(report["states"], {"success": 1, "expected_skip": 1})
        self.assertTrue(report["verification_complete"])

    def test_unknown_skip_and_in_progress_block(self):
        report = inventory(SHA, [response(2, run(1, conclusion="skipped"),
                            run(2, conclusion=None, status="in_progress"))], set())
        self.assertFalse(report["verification_complete"])

    def test_truncated_raced_duplicate_or_mixed_head_is_inconclusive(self):
        for pages in (
            [response(2, run(1))],
            [response(2, run(1)), response(2, run(1))],
            [response(2, run(1)), response(3, run(2))],
            [response(2, run(1)), response(2, run(2, head="b"*40))],
        ):
            with self.subTest(pages=pages), self.assertRaises(ValueError):
                inventory(SHA, pages, set())
