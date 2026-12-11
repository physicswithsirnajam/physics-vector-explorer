"""Wait for the exact Pages upload to appear in this run's artifact listing."""

import json
import os
import re
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, build_opener

from preflight import NoRedirect, REPO

RETRYABLE = {404, 409, 429, 500, 502, 503, 504}


def wait_for_artifact(get, artifact_id, name, pause=time.sleep):
    for delay in (2, 4, 8, 16, None):
        try:
            payload = get()
        except HTTPError as error:
            if error.code not in RETRYABLE:
                raise ValueError(f"Pages artifact listing returned HTTP {error.code}.") from None
        except (URLError, TimeoutError):
            pass
        else:
            if not isinstance(payload, dict):
                raise ValueError("Malformed Pages artifact listing.")
            artifacts = payload.get("artifacts")
            count = payload.get("total_count")
            if type(count) is not int or not isinstance(artifacts, list) or count != len(artifacts):
                raise ValueError("Malformed or ambiguous Pages artifact listing.")
            if count:
                if count != 1 or not isinstance(artifacts[0], dict):
                    raise ValueError("Expected one named Pages artifact in this run.")
                item = artifacts[0]
                if (item.get("id") != artifact_id or item.get("name") != name
                        or item.get("expired") is not False):
                    raise ValueError("Pages artifact identity or expiry differs from the upload.")
                return
        if delay is not None:
            pause(delay)
    raise ValueError("Pages artifact metadata did not become visible within the bounded wait.")


def main():
    repo = os.environ.get("GITHUB_REPOSITORY")
    run = os.environ.get("GITHUB_RUN_ID", "")
    artifact = os.environ.get("EXPECTED_ARTIFACT_ID", "")
    name = os.environ.get("EXPECTED_ARTIFACT_NAME", "")
    token = os.environ.get("GH_TOKEN")
    if (repo != REPO or not re.fullmatch(r"[1-9][0-9]*", run)
            or not re.fullmatch(r"[1-9][0-9]*", artifact) or not token
            or name not in {"github-pages", "verified-pages-fixture"}):
        raise ValueError("Missing trusted Pages artifact context.")
    url = f"https://api.github.com/repos/{repo}/actions/runs/{run}/artifacts?name={name}"
    request = Request(url, headers={
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "psn-pages-artifact-observer",
    })

    def get():
        with build_opener(NoRedirect()).open(request, timeout=8) as response:
            return json.loads(response.read(1024 * 1024 + 1))

    wait_for_artifact(get, int(artifact), name)
    print(f"Verified artifact {artifact} in run {run} before deployment.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as error:
        raise SystemExit(str(error)) from None
