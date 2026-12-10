"""Credential-free proof of the inactive workflow and approval boundaries."""
from argparse import Namespace
import hashlib
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch

import cumulative_runner as runner
from content_repository import validate_policy, verified_manifest
from prepare_projection import canonical, project


class ActivationTest(unittest.TestCase):
    def test_production_policy_and_exact_public_key(self):
        directory = Path(__file__).resolve().parent
        policy = directory / "cumulative-policy.json"
        key = directory / "cumulative-trusted.pem"
        fixture_commit = "71ee95df54dfb4418a39026df4fe18943e12dea7"
        identity = (runner.CONTENT_REPOSITORY, runner.REPOSITORY_ID)
        commit = "1" * 40
        self.assertIsInstance(validate_policy(policy, *identity, commit, key), set)
        with self.assertRaisesRegex(ValueError, "commit is revoked"):
            validate_policy(policy, *identity, fixture_commit, key)
        with self.assertRaisesRegex(ValueError, "transport policy"):
            validate_policy(policy, identity[0], identity[1] + 1, commit, key)
        public_der = subprocess.check_output(
            ["openssl", "pkey", "-pubin", "-in", str(key), "-outform", "DER"])
        self.assertEqual(len(public_der), 44)
        self.assertTrue(public_der.startswith(bytes.fromhex("302a300506032b6570032100")))
        with TemporaryDirectory() as work:
            altered_key = Path(work) / "different.pem"
            altered_key.write_bytes(key.read_bytes() + b"\n")
            with self.assertRaises(ValueError):
                validate_policy(policy, *identity, commit, altered_key)
            files = {"release.json": b"{}", "release.sig": bytes(64)}
            with self.assertRaisesRegex(ValueError, "signature did not verify"):
                verified_manifest(lambda name, limit: files[name], Path(work), key, commit)

    def test_workflow_is_manual_disabled_by_default_and_has_both_gates(self):
        path = Path(__file__).resolve().parents[3] / ".github/workflows/deploy-cumulative-pages.yml"
        workflow = path.read_text()
        self.assertIn("vars.PAGES_CUMULATIVE_ENABLED == 'true'", workflow)
        self.assertIn("vars.PAGES_CUMULATIVE_RECOVERY_INVENTORY_SHA256 != ''", workflow)
        self.assertIn("workflow_dispatch:", workflow)
        self.assertNotIn("\n  push:", workflow)
        self.assertEqual(workflow.count('--recovered-inventory "$RESTORED_INVENTORY"'), 4)
        self.assertIn("  group: pages", workflow)
        preflight, stage = workflow.split("  stage:\n")
        stage, deploy = stage.split("  deploy:\n")
        self.assertIn("needs: preflight", stage)
        self.assertIn("environment: pages-content", stage)
        self.assertIn("needs: stage", deploy)
        self.assertIn("name: github-pages", deploy)
        self.assertIn("needs.stage.outputs.proof", deploy)
        self.assertEqual(deploy.count("cumulative_runner.py\" recheck"), 2)
        self.assertLess(deploy.rindex("cumulative_runner.py\" recheck"), deploy.index("actions/deploy-pages@"))
        self.assertIn("PAGES_CONTENT_APP_PRIVATE_KEY", stage)
        self.assertNotIn("PAGES_CONTENT_APP_PRIVATE_KEY", preflight + deploy)
        self.assertNotIn("pull_request", workflow)
        self.assertNotIn("--backup", workflow)

    def test_stale_main_and_wrong_dispatch_fail(self):
        args = Namespace(source="a" * 40, inventory_pin="c" * 64, recovered_inventory="c" * 64)
        with patch.dict(runner.os.environ, {"GITHUB_SHA": args.source,
                        "GITHUB_REPOSITORY": "physicswithsirnajam/physics-vector-explorer",
                        "GITHUB_REF": "refs/heads/main"}), patch.object(runner, "check_settings"), patch.object(
                            runner, "request", return_value={"ref": "refs/heads/main",
                                                            "object": {"type": "commit", "sha": "b" * 40}}):
            with self.assertRaisesRegex(ValueError, "Current protected main"):
                runner.public_controls(args, "synthetic")
        with patch.dict(runner.os.environ, {"GITHUB_REF": "refs/pull/1/merge"}), patch.object(runner, "request") as api:
            with self.assertRaises(ValueError):
                runner.public_controls(args, "synthetic")
            api.assert_not_called()

    def test_missing_or_stale_recovery_record_stops_before_provider_queries(self):
        args = Namespace(source="a" * 40, inventory_pin="c" * 64, recovered_inventory="")
        with patch.dict(runner.os.environ, {"GITHUB_SHA": args.source,
                        "GITHUB_REPOSITORY": "physicswithsirnajam/physics-vector-explorer",
                        "GITHUB_REF": "refs/heads/main"}), patch.object(runner, "request") as api:
            for recovery in ("", "d" * 64):
                args.recovered_inventory = recovery
                with self.assertRaisesRegex(ValueError, "independently restored"):
                    runner.public_controls(args, "synthetic")
            api.assert_not_called()

    def test_scoped_token_and_cleanup_on_failure(self):
        valid = {"token": "synthetic", "permissions": {"contents": "read", "metadata": "read"}}
        scoped = {"total_count": 1, "repositories": [{"id": runner.REPOSITORY_ID}]}
        stage = Mock(side_effect=ValueError("stage failure"))
        with patch.object(runner, "request", side_effect=[valid, scoped, None, None]) as api:
            with self.assertRaisesRegex(ValueError, "stage failure"):
                runner.with_installation("synthetic JWT", stage)
            stage.assert_called_once_with("synthetic")
            self.assertEqual(api.call_args_list[0].args[3]["repository_ids"], [runner.REPOSITORY_ID])
            self.assertEqual(api.call_args_list[-2].kwargs["expected"], 204)
            self.assertEqual(api.call_args_list[-1].kwargs["expected"], 401)
        bad = {**valid, "permissions": {"contents": "write", "metadata": "read"}}
        with patch.object(runner, "request", side_effect=[bad, None, None]) as api:
            with self.assertRaisesRegex(ValueError, "permission grant"):
                runner.with_installation("synthetic JWT", Mock())
            self.assertEqual(api.call_count, 3)
        with patch.object(runner, "request", side_effect=[valid, scoped, ValueError("cleanup failed")]):
            with self.assertRaisesRegex(ValueError, "cleanup failed"):
                runner.with_installation("synthetic JWT", Mock())

    def test_exact_projection_requires_both_decisions_and_reviewed_set(self):
        records = [{"model": "synthetic", "source": {"id": f"test-{i}",
                    "status": "teacher_review_required", "teacherReviewRequired": True}} for i in range(11)]
        held = {"schema": "psn-unit2-review-v1", "ownerReview": "pending", "publicationRights": "pending", "records": records}
        def decision(record, state):
            return {"source_id": record["source"]["id"], "sha256": hashlib.sha256(canonical(record)).hexdigest(),
                    "academic": {"status": state, "reviewer": "synthetic", "date": "2026-12-10", "evidence": "test only"},
                    "rights": {"status": state, "authority": "synthetic", "date": "2026-12-10", "evidence": "test only"}}
        manifest = "a" * 64
        decisions = {"manifest_sha256": manifest, "records": [decision(rec, "pending") for rec in records]}
        with self.assertRaisesRegex(ValueError, "allowlist"):
            project(held, decisions, manifest, {})
        decisions["records"][0] = decision(records[0], "approve")
        decisions["records"][1]["academic"]["status"] = "approve"
        selected = project(held, decisions, manifest, {"test-0": "synthetic"})
        self.assertEqual([row["source"]["id"] for row in selected], ["test-0"])
        self.assertTrue(records[0]["source"]["teacherReviewRequired"])
        with self.assertRaisesRegex(ValueError, "allowlist"):
            project(held, decisions, manifest, {})
        decisions["records"][0]["sha256"] = "b" * 64
        with self.assertRaisesRegex(ValueError, "fingerprint"):
            project(held, decisions, manifest, {"test-0": "synthetic"})


if __name__ == "__main__":
    unittest.main()
