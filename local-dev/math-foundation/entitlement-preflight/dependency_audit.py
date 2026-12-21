"""Read-only evidence of legacy resource link references in a staged site."""
import argparse
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urljoin, urlsplit


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        self.urls.extend(v for k, v in attrs if k in ("href", "src", "action") and v)


def strings(value):
    if isinstance(value,str):
        yield value
    elif isinstance(value,list):
        for item in value:
            yield from strings(item)
    elif isinstance(value,dict):
        for item in value.values():
            yield from strings(item)


def audit(root, legacy, pages, prefix="/"):
    root = Path(root)
    if not root.is_dir() or root.is_symlink() or not pages or len(pages) != len(set(pages)):
        raise ValueError("Require a real staged tree and unique declared entry pages.")
    for path in (*legacy, *pages):
        if path != PurePosixPath(path).as_posix() or path.startswith("/") or ".." in path.split("/") or "\\" in path:
            raise ValueError("Expected normalized site paths.")
    if not prefix.startswith("/") or prefix.startswith("//") or not prefix.endswith("/"):
        raise ValueError("Expected a site origin-relative base prefix.")
    # Fixed synthetic origin; no network, credentials, resources or grants.
    origin = "https://fixture.invalid"
    legacy_paths = {prefix + x for x in legacy}
    findings, scanned = [], []
    for page in pages:
        f = root / page
        if not f.is_file() or f.is_symlink() or any(p.is_symlink() for p in f.parents if p!=root.parent):
            raise ValueError("Missing or unsafe declared discovery source: "+page)
        body=f.read_text(encoding="utf-8")
        if f.suffix=='.json':
            urls=strings(json.loads(body))
        elif f.suffix=='.html':
            parser=Links();parser.feed(body);urls=parser.urls
        else:
            raise ValueError("Expected an HTML or JSON discovery source.")
        for link in urls:
            parsed = urlsplit(urljoin(origin + prefix + page, link))
            if parsed.netloc == "fixture.invalid" and unquote(parsed.path) in legacy_paths:
                findings.append({"discovery_source":page,"legacy_route":unquote(parsed.path)})
        scanned.append(page)
    return {"pages_scanned":scanned,"legacy_references":findings,
            "local_reference_clear":not findings,"hosted_enforcement_verified":False,"deploy_allowed":False}


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("root",type=Path)
    p.add_argument("manifest",type=Path)
    a=p.parse_args()
    data=json.loads(a.manifest.read_text(encoding="utf-8"))
    result=audit(a.root,data["legacy"],data["pages"],data.get("prefix","/"))
    print(json.dumps(result,indent=2))
    raise SystemExit(0 if result["local_reference_clear"] else 1)


if __name__=="__main__":
    main()
