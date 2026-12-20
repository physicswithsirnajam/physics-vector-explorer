"""Reject lesson links in final sign-in chrome; not content authorization."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
import tarfile

ENTRY = "portal/index.html"
LIMIT = 256 * 1024
VOID = set("area base br col embed hr img input link meta param source track wbr".split())
AUTH_LINKS = {"./privacy.html"}
HEADER_LINKS = {"./", "./#my-profile", "./#my-progress"}


class SignInMarkup(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.shells = []
        self.auth_ids = set()

    def handle_starttag(self, tag, raw_attrs):
        attrs = dict(raw_attrs)
        context = self.stack[-1][1] if self.stack else ""
        hidden = "hidden" in attrs or (self.stack[-1][2] if self.stack else False)
        if tag == "section" and attrs.get("id") == "auth-screen":
            context = "auth"
            self.shells.append(context)
        if tag == "header" and "topbar" in (attrs.get("class") or "").split():
            context = "header"
            self.shells.append(context)
        if attrs.get("data-psn-lab-discovery") == "public-dashboard":
            raise ValueError("Stale public Dashboard Laboratory overlay in portal entry")
        if context == "auth" and attrs.get("id"):
            self.auth_ids.add(attrs["id"])
        if context or not hidden:
            if context == "auth":
                permitted = AUTH_LINKS
            elif context == "header":
                permitted = HEADER_LINKS
            else:
                permitted = AUTH_LINKS | {"./"}
            if tag in {"a", "area"} and (len(attrs) != len(raw_attrs) or attrs.get("href") not in permitted):
                raise ValueError("Non-account link in signed-out portal chrome")
            if tag in {"iframe", "object", "embed", "base"} or "formaction" in attrs or (
                tag == "form" and "action" in attrs
            ):
                raise ValueError("Unexpected embed or destination in signed-out portal chrome")
        if tag not in VOID:
            self.stack.append((tag, context, hidden))

    def handle_startendtag(self, tag, raw_attrs):
        self.handle_starttag(tag, raw_attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index][0] == tag:
                del self.stack[index:]
                return


def verify_html(raw):
    if not 0 < len(raw) <= LIMIT:
        raise ValueError("Sign-in entry size is invalid")
    parser = SignInMarkup()
    parser.feed(raw.decode("utf-8"))
    parser.close()
    if sorted(parser.shells) != ["auth", "header"] or not {
        "panel-login", "panel-signup", "panel-reset", "panel-verify",
        "login-form", "signup-form", "reset-form", "google-signin",
    }.issubset(parser.auth_ids):
        raise ValueError("Expected one branded sign-in shell with its account controls")


def verify_archive(path):
    try:
        with tarfile.open(path, "r:") as archive:
            matching = [item for item in archive if item.name in {ENTRY, "./" + ENTRY}]
            if len(matching) != 1 or not matching[0].isfile() or not 0 < matching[0].size <= LIMIT:
                raise ValueError("Expected one regular sign-in entry in the exact Pages artifact")
            with archive.extractfile(matching[0]) as entry:
                verify_html(entry.read(LIMIT + 1))
    except tarfile.TarError as error:
        raise ValueError("Cannot verify sign-in entry in the exact Pages artifact") from error


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--html", type=Path)
    inputs.add_argument("--archive", type=Path)
    args = parser.parse_args()
    if args.html:
        verify_html(args.html.read_bytes())
    else:
        verify_archive(args.archive)
    print("PASS: exact sign-in markup contains only account or privacy destinations")


if __name__ == "__main__":
    main()
