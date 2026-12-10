"""Protected-job adapter for the inert cumulative workflow candidate."""

import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import time
from urllib.request import Request, build_opener

import cumulative_release as release
from content_repository import NoRedirects, unique_fields
from preflight import API, check_dispatch, check_settings, read_json

CONTENT_REPOSITORY = "physicswithsirnajam/physics-approved-content"
REPOSITORY_ID = 1487726828
APP_ID = 6108539
INSTALLATION_ID = 190269083
GITHUB = "https://api.github.com"


def request(url, token, method="GET", payload=None, expected=200):
    body = json.dumps(payload).encode() if payload is not None else None
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
               "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "psn-cumulative-candidate"}
    if body is not None:
        headers["Content-Type"] = "application/json"
    try:
        with build_opener(NoRedirects()).open(Request(url, body, headers, method=method), timeout=15) as reply:
            if reply.status != expected:
                raise ValueError("Provider response status differs")
            data = reply.read(65537)
    except OSError as error:
        if getattr(error, "code", None) == expected == 401:
            return None
        raise ValueError("Provider request failed") from None
    if len(data) > 65536:
        raise ValueError("Provider envelope exceeds its limit")
    return json.loads(data, object_pairs_hook=unique_fields) if data else None


def public_controls(args, token):
    if not token:
        raise ValueError("A workflow token is required")
    check_dispatch(args.source, os.environ.get("GITHUB_SHA"), os.environ.get("GITHUB_REPOSITORY"),
                   os.environ.get("GITHUB_REF"))
    if not release.exact(args.inventory_pin, 64) or args.recovered_inventory != args.inventory_pin:
        raise ValueError("The exact independently restored cumulative inventory must be recorded")
    check_settings(lambda path: read_json(path, token))
    ref = request(API + "/git/ref/heads/main", token)
    if ref.get("ref") != "refs/heads/main" or ref.get("object", {}).get("type") != "commit":
        raise ValueError("Unexpected protected main reference")
    args.current_main = ref["object"]["sha"]
    release.bindings(args)


def jwt_for(key, directory):
    if not key:
        raise ValueError("An authorized scoped App credential is required")
    path = Path(directory) / "app.pem"
    try:
        with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as file:
            file.write(key)
        now = int(time.time())
        header = b'{"alg":"RS256","typ":"JWT"}'
        claims = json.dumps({"iat": now - 60, "exp": now + 480, "iss": str(APP_ID)}).encode()
        encode = lambda data: base64.urlsafe_b64encode(data).rstrip(b"=")
        message = encode(header) + b"." + encode(claims)
        signature = subprocess.run(["openssl", "dgst", "-sha256", "-sign", str(path)],
                                   input=message, capture_output=True, check=True,
                                   env={"PATH": os.environ.get("PATH", os.defpath)}).stdout
        return (message + b"." + encode(signature)).decode("ascii")
    finally:
        path.unlink(missing_ok=True)


def with_installation(jwt, run):
    result = request(f"{GITHUB}/app/installations/{INSTALLATION_ID}/access_tokens", jwt, "POST",
                     {"repository_ids": [REPOSITORY_ID], "permissions": {"contents": "read", "metadata": "read"}}, 201)
    token = result.get("token")
    if not isinstance(token, str) or not token:
        raise ValueError("No scoped installation token returned")
    try:
        if result.get("permissions") != {"contents": "read", "metadata": "read"}:
            raise ValueError("Unexpected App permission grant")
        grant = request(GITHUB + "/installation/repositories", token)
        if (grant.get("total_count") != 1 or len(grant.get("repositories", [])) != 1
                or grant["repositories"][0].get("id") != REPOSITORY_ID):
            raise ValueError("Unexpected repository grant")
        run(token)
    finally:
        request(GITHUB + "/installation/token", token, "DELETE", expected=204)
        request(GITHUB + "/installation/repositories", token, expected=401)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=("preflight", "stage", "recheck"))
    for name in ("source", "content-commit", "inventory-pin", "recovered-inventory"):
        parser.add_argument("--" + name, required=True)
    for name in ("policy", "public-key", "bundle", "repository"):
        parser.add_argument("--" + name, required=True, type=Path)
    parser.add_argument("--stage-proof-pin")
    args = parser.parse_args()
    args.content_repository, args.repository_id = CONTENT_REPOSITORY, REPOSITORY_ID
    public_token = os.environ.pop("GH_TOKEN", "")
    app_key = os.environ.pop("PAGES_CONTENT_APP_PRIVATE_KEY", "")
    try:
        public_controls(args, public_token)
        if args.operation == "stage":
            destination = args.bundle.resolve()
            if destination.exists() or destination.is_relative_to(args.repository.resolve()):
                raise ValueError("Stage output must be fresh and outside the checkout")
            args.backup = None
            with TemporaryDirectory(prefix=".protected-cumulative-", dir=destination.parent) as scratch:
                args.bundle = Path(scratch) / "verified"
                with_installation(jwt_for(app_key, scratch), lambda token: release.build(args, token))
                public_controls(args, public_token)
                delivery = Path(scratch) / "delivery"
                delivery.mkdir()
                for name in ("artifact.tar", "inventory.json", "stage-proof.json"):
                    (args.bundle / name).rename(delivery / name)
                delivery.rename(destination)
            with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
                output.write("proof=" + release.digest(destination / "stage-proof.json") + "\n")
        elif args.operation == "recheck":
            release.recheck(args)
    except (ValueError, OSError, subprocess.CalledProcessError, KeyError, TypeError, AttributeError):
        parser.exit(1, "Protected cumulative verification failed. Publication was not attempted by this tool.\n")


if __name__ == "__main__":
    main()
