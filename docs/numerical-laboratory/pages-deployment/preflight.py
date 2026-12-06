#!/usr/bin/env python3
"""Confirm the owner-approved GitHub controls before entering protected jobs."""

import json
import os
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

REPO = "physicswithsirnajam/physics-vector-explorer"
OWNER = REPO.split("/")[0]
SITE = "https://physicswithsirnajam.github.io/physics-vector-explorer/"
API = f"https://api.github.com/repos/{REPO}"


SETTINGS_ENDPOINTS = (
    "pages",
    "environments/pages-content",
    "environments/pages-content/deployment-branch-policies?per_page=100",
    "environments/github-pages",
    "environments/github-pages/deployment-branch-policies?per_page=100",
)


class SettingsReadError(ValueError):
    """A sanitized failure reading a single GitHub settings endpoint."""


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read_json(path, token=None):
    if path not in SETTINGS_ENDPOINTS:
        raise SettingsReadError("Unsupported GitHub settings endpoint.")
    endpoint = f"GET /repos/{REPO}/{path}"
    mode = "workflow token" if token else "anonymous"
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "physics-vector-explorer-pages-preflight",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    try:
        request = Request(f"{API}/{path}", headers=headers)
        with build_opener(NoRedirect()).open(request, timeout=15) as response:
            result = json.load(response)
    except HTTPError as error:
        raise SettingsReadError(f"{endpoint} ({mode}) returned HTTP {error.code}.") from None
    except (URLError, OSError):
        raise SettingsReadError(f"{endpoint} ({mode}) could not be reached.") from None
    except (ValueError, UnicodeError):
        raise SettingsReadError(f"{endpoint} ({mode}) returned invalid JSON.") from None
    if not isinstance(result, dict):
        raise SettingsReadError(f"{endpoint} ({mode}) returned an unexpected response.")
    return result


def check_dispatch(expected, actual, repo, ref):
    if repo != REPO or ref != "refs/heads/main":
        raise ValueError("Run the workflow in the production repository on main.")
    if not re.fullmatch(r"[0-9a-f]{40}", expected) or expected != actual:
        raise ValueError("Dispatch must resolve to the exact reviewed commit.")


def check_settings(get):
    pages = get("pages")
    if (pages.get("build_type") != "workflow" or pages.get("public") is not True
            or pages.get("cname") is not None or pages.get("https_enforced") is not True
            or pages.get("html_url") != SITE):
        raise ValueError("Select GitHub Actions as the Pages source and retain the approved HTTPS URL.")

    for name in ("pages-content", "github-pages"):
        environment_path = f"environments/{name}"
        environment = get(environment_path)
        reviewer_rules = [
            rule for rule in environment.get("protection_rules", [])
            if rule.get("type") == "required_reviewers"
        ]
        if (len(reviewer_rules) != 1
                or reviewer_rules[0].get("prevent_self_review") is not False
                or not any(
                    item.get("type") == "User"
                    and item.get("reviewer", {}).get("login", "").casefold() == OWNER
                    for item in reviewer_rules[0].get("reviewers", [])
                )
                or environment.get("can_admins_bypass") is not False):
            raise ValueError(f"{name}: require the owner as reviewer, allow self-review and disable administrator bypass.")

        policy = environment.get("deployment_branch_policy") or {}
        if policy.get("custom_branch_policies") is not True or policy.get("protected_branches") is not False:
            raise ValueError(f"{name}: select a custom deployment branch policy.")
        branches = get(f"{environment_path}/deployment-branch-policies?per_page=100")
        entries = branches.get("branch_policies", [])
        if (branches.get("total_count") != 1 or len(entries) != 1
                or entries[0].get("name") != "main" or entries[0].get("type") != "branch"):
            raise ValueError(f"{name}: allow exactly the main branch and no tags.")


if __name__ == "__main__":
    try:
        check_dispatch(*sys.argv[1:])
        token = os.environ.get("GH_TOKEN")
        if not token:
            raise ValueError("The workflow token is required to verify GitHub settings.")
        check_settings(lambda path: read_json(path, token))
    except (ValueError, TypeError) as error:
        sys.exit(f"Pages preflight failed: {error}")
    print("Exact revision, Pages source, HTTPS, and both protected environments verified.")
