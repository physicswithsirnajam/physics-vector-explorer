"""Verify Pages preflight decisions with synthetic GitHub API responses."""

import io
import unittest
from copy import deepcopy
from unittest.mock import patch
from urllib.error import HTTPError, URLError

from preflight import OWNER, REPO, SITE, SettingsReadError, check_dispatch, check_settings, read_json


def approved_settings():
    environment = {
        "can_admins_bypass": False,
        "deployment_branch_policy": {"custom_branch_policies": True, "protected_branches": False},
        "protection_rules": [{
            "type": "required_reviewers",
            "prevent_self_review": False,
            "reviewers": [{"type": "User", "reviewer": {"login": OWNER}}],
        }],
    }
    return {
        "pages": {"build_type": "workflow", "cname": None, "https_enforced": True,
                  "public": True, "html_url": SITE},
        **{f"environments/{name}": deepcopy(environment) for name in ("github-pages", "pages-content")},
        **{f"environments/{name}/deployment-branch-policies?per_page=100": {
            "total_count": 1, "branch_policies": [{"name": "main", "type": "branch"}],
        } for name in ("github-pages", "pages-content")},
    }


class PagesPreflightTest(unittest.TestCase):
    def test_approved_dispatch_and_settings(self):
        check_dispatch("a" * 40, "a" * 40, REPO, "refs/heads/main")
        check_settings(approved_settings().__getitem__)

    def test_fail_on_wrong_commit_repo_or_ref(self):
        revision = "a" * 40
        for expected, actual, repo, ref in [
            ("abc", revision, REPO, "refs/heads/main"),
            (revision, "b" * 40, REPO, "refs/heads/main"),
            (revision, revision, "other/repo", "refs/heads/main"),
            (revision, revision, REPO, "refs/tags/main"),
        ]:
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                check_dispatch(expected, actual, repo, ref)

    def test_fail_on_pages_source_or_url_drift(self):
        for field, value in [
            ("build_type", "legacy"), ("cname", "example.test"), ("https_enforced", False),
            ("public", False), ("html_url", "https://example.test"),
        ]:
            with self.subTest(field=field), self.assertRaises(ValueError):
                settings = approved_settings()
                settings["pages"][field] = value
                check_settings(settings.__getitem__)

    def test_fail_on_unsafe_environment_configuration(self):
        for name in ("pages-content", "github-pages"):
            for problem in ("bypass", "reviewers", "self_review", "wrong_owner", "branch_policy", "extra_ref", "tag"):
                with self.subTest(name=name, problem=problem), self.assertRaises(ValueError):
                    settings = approved_settings()
                    environment = settings[f"environments/{name}"]
                    rule = environment["protection_rules"][0]
                    branches = settings[f"environments/{name}/deployment-branch-policies?per_page=100"]
                    if problem == "bypass":
                        environment["can_admins_bypass"] = True
                    elif problem == "reviewers":
                        environment["protection_rules"] = []
                    elif problem == "self_review":
                        rule["prevent_self_review"] = True
                    elif problem == "wrong_owner":
                        rule["reviewers"][0]["reviewer"]["login"] = "different-user"
                    elif problem == "branch_policy":
                        environment["deployment_branch_policy"] = None
                    elif problem == "extra_ref":
                        branches["total_count"] = 2
                    elif problem == "tag":
                        branches["branch_policies"][0]["type"] = "tag"
                    check_settings(settings.__getitem__)

    def test_fail_when_github_cannot_confirm_an_environment(self):
        settings = approved_settings()

        def missing_environment(path):
            if path == "environments/pages-content":
                raise HTTPError(path, 404, "Not Found", None, None)
            return settings[path]

        with self.assertRaises(HTTPError):
            check_settings(missing_environment)

    @patch("preflight.build_opener")
    def test_read_uses_bearer_header_on_settings_endpoint(self, build_opener):
        connection = build_opener.return_value
        connection.open.return_value = io.BytesIO(b'{"public":true}')
        self.assertEqual(read_json("pages", "unit-test-token"), {"public": True})
        request = connection.open.call_args.args[0]
        self.assertEqual(request.get_header("Authorization"), "Bearer unit-test-token")
        self.assertEqual(request.full_url, f"https://api.github.com/repos/{REPO}/pages")
        self.assertEqual(connection.open.call_args.kwargs["timeout"], 15)

    @patch("preflight.build_opener")
    def test_diagnostics_exclude_credentials_and_response_bodies(self, build_opener):
        path = "environments/pages-content/deployment-branch-policies?per_page=100"
        opener = build_opener.return_value
        for error, detail in [
            (HTTPError("https://example.test", 404, "sensitive-detail", {}, io.BytesIO(b"sensitive-detail")),
             "HTTP 404"),
            (HTTPError("https://example.test", 302, "sensitive-detail", {}, None), "HTTP 302"),
            (URLError("sensitive-detail"), "could not be reached"),
        ]:
            with self.subTest(detail=detail):
                opener.open.side_effect = error
                with self.assertRaises(SettingsReadError) as caught:
                    read_json(path, "unit-test-token")
                message = str(caught.exception)
                self.assertIn(path, message)
                self.assertIn(detail, message)
                self.assertNotIn("unit-test-token", message)
                self.assertNotIn("sensitive-detail", message)
        opener.open.side_effect = None
        opener.open.return_value = io.BytesIO(b"invalid sensitive-detail")
        with self.assertRaisesRegex(SettingsReadError, "returned invalid JSON") as caught:
            read_json(path, "unit-test-token")
        self.assertNotIn("sensitive-detail", str(caught.exception))

    @patch("preflight.build_opener")
    def test_token_is_never_sent_to_unlisted_endpoints(self, build_opener):
        with self.assertRaises(SettingsReadError):
            read_json("environments/pages-content/secrets", "unit-test-token")
        build_opener.assert_not_called()


if __name__ == "__main__":
    unittest.main()
