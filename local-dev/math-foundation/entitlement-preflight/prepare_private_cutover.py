"""Build two disposable, disjoint rehearsal trees from the exact Run 14 archive."""
import argparse
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import tarfile

from dependency_audit import audit
from static_cutover import cutover

ARCHIVE="0897c414e38fc6c9c1a048c603ec4a99b4c3550c9af68b7107e6389c78894693"
OLD="portal/unit-02-formula-sheet.html"
OLD_SHA="e2a8b2363a0582d49abfdf006bdde36f00091764407eed0dc464f65f9fa7d580"
ENTRY="portal/unit-02-resource-access.html"
MANIFEST=Path(__file__).with_name("unit2-discovery-manifest.json")
EXPECTED={"portal/exam-quick-access.html":1,"portal/unit-02-concept-lab.html":2,
          "portal/unit-02.html":1,"portal/learning-catalog.json":1,
          "portal/verified-slo-study-index-v106.json":5}


def digest(data):
    return sha256(data).hexdigest()


def build(archive, parent):
    if parent.exists():
        raise ValueError("Use a new review output directory.")
    if digest(archive.read_bytes())!=ARCHIVE:
        raise ValueError("Expected the exact signed Run 14 public archive.")
    original={}
    with tarfile.open(archive, "r:") as tar:
        for m in tar:
            if m.isdir():
                continue
            key=m.name.removeprefix("./")
            if (not m.isfile() or not key or len(m.name)>300 or key.startswith("/") or
                    PurePosixPath(key).as_posix()!=key or ".." in key.split("/") or
                    "\\" in key or key in original):
                raise ValueError("Noncanonical archive member.")
            original[key]=tar.extractfile(m).read()
    if len(original)!=459 or digest(original.get(OLD,b""))!=OLD_SHA or ENTRY in original:
        raise ValueError("Unexpected baseline inventory.")
    table=json.loads(MANIFEST.read_text(encoding="utf8"))
    candidate=original.copy()
    candidate.pop(OLD)
    observed={}
    for name,count in EXPECTED.items():
        prior=candidate[name]
        leaf=Path(OLD).name.encode()
        if prior.count(leaf)!=count:
            raise ValueError("Unexpected legacy reference count: "+name)
        observed[name]=count
        candidate[name]=prior.replace(leaf,Path(ENTRY).name.encode())
    outcome={}
    for mode,label in (("cutover","Open the enrolled workspace to request this resource."),
                       ("paused","This resource is temporarily unavailable. Other enrolled learning remains available.")):
        shell=("<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" "
               "content=\"width=device-width,initial-scale=1\"><title>Grade XI resource access</title>"
               "<main><h1>Grade XI resource access</h1><div id=\"g1\"></div><div id=\"g2\"></div><div id=\"g3\"></div><div id=\"g4\"></div><div id=\"traps\"></div><p>"+label+"</p>"
               "<p><a href=\"./index.html\">Open the student workspace</a></p>"
               "<p><a href=\"./unit-02.html\">Return to Unit 2 Learning Desk</a></p></main></html>").encode()
        tree=parent/mode
        files={**candidate,ENTRY:shell}
        for path,data in files.items():
            target=tree/path
            target.parent.mkdir(parents=True,exist_ok=True)
            with target.open("xb") as f:
                f.write(data)
        ref=audit(tree,table["legacy"],table["pages"],table["prefix"])
        check=cutover(tree,table["legacy"],OLD_SHA)
        if not ref["local_reference_clear"] or not check["local_projection_gate"]:
            raise ValueError("Local candidate still contains old discovery or payload.")
        if len(files)!=459 or files["portal/index.html"]!=original["portal/index.html"]:
            raise ValueError("Sign-in or inventory changed unexpectedly.")
        outcome[mode]={"file_count":len(files),"new_generic_entry":ENTRY,"legacy_absent":OLD not in files,
                       "changed_existing":sorted(k for k,v in files.items() if k in original and original[k]!=v),
                       "sign_in_unchanged":True,"files":{k:digest(v) for k,v in sorted(files.items())}}
    return {"source_archive":ARCHIVE,"reference_rewrites":observed,"total_references":sum(observed.values()),
            "scopes":outcome,"no_real_resource_payload":True,"hosted_verified":False,"deploy_allowed":False}


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("archive",type=Path)
    p.add_argument("new_output",type=Path)
    a=p.parse_args()
    print(json.dumps(build(a.archive,a.new_output),indent=2))
