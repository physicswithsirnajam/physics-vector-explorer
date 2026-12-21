"""Package only explicitly selected, checked review files for durable recovery."""
import argparse
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

PIN=re.compile(r"[a-f0-9]{64}")
REV=re.compile(r"[a-f0-9]{40}")
MAXIMUM=20*1024*1024
DENIED={".env",".git",".aws",".ssh","credentials.json","firebase-debug.log","node_modules","__pycache__",".pytest_cache",".mypy_cache"}


def check_path(name):
    if (not name or name!=PurePosixPath(name).as_posix() or name.startswith("/")
            or any(p in {".","..",""} or p.casefold() in DENIED for p in name.split("/"))
            or "\\" in name or any(ord(c)<32 or ord(c)==127 for c in name)
            or PurePosixPath(name).suffix.casefold() in {".pem",".key",".pfx",".p12",".secrets",".pyc",".pyo",".tmp",".swp",".bak"}):
        raise ValueError("Unapproved checkpoint path: "+name)


def bundle(root, output, spec):
    if not REV.fullmatch(spec["review_revision"]) or not PIN.fullmatch(spec["predecessor_sha256"]):
        raise ValueError("Use full source revision and predecessor digest.")
    contents={}
    for entry in spec["files"]:
        name=entry["path"]
        check_path(name)
        if name in contents or name in {"SHA256SUMS","CHECKPOINT.json"}:
            raise ValueError("Duplicate checkpoint member: "+name)
        p=root/name
        if any((root.joinpath(*PurePosixPath(name).parts[:i])).is_symlink() for i in range(1,len(PurePosixPath(name).parts)+1)) or not p.is_file():
            raise ValueError("Checkpoint source is missing or not a regular selected file.")
        data=p.read_bytes()
        if sha256(data).hexdigest()!=entry["sha256"]:
            raise ValueError("Checkpoint source fingerprint differs: "+name)
        contents[name]=data
    if not contents:
        raise ValueError("Select source or evidence files.")
    if output.exists():
        raise ValueError("Do not overwrite an earlier checkpoint.")
    record={k:spec[k] for k in ("review_revision","predecessor_sha256","scope","disposition")}
    record.update({"release_authorized":False,"recovery":"Check outer SHA-256 and internal SHA256SUMS before reuse."})
    contents["CHECKPOINT.json"]=(json.dumps(record,indent=2,sort_keys=True)+"\n").encode()
    contents["SHA256SUMS"]="".join(sha256(data).hexdigest()+"  "+name+"\n" for name,data in sorted(contents.items())).encode()
    out=output.open('xb')
    try:
        with out, ZipFile(out,'w') as z:
            for name,data in sorted(contents.items()):
                item=ZipInfo(name);item.compress_type=ZIP_DEFLATED;item.external_attr=0o100644<<16
                z.writestr(item,data)
        raw=output.read_bytes()
        if len(raw)>MAXIMUM:
            raise ValueError("Split this scope into explicit review cohorts under 20 MiB.")
        with ZipFile(output) as z:
            if z.testzip() or set(z.namelist())!=set(contents) or any(z.read(k)!=v for k,v in contents.items()):
                raise ValueError("Checkpoint archive verification failed.")
    except Exception:
        output.unlink(missing_ok=True)
        raise
    return {"filename":output.name,"sha256":sha256(raw).hexdigest(),"members":len(contents)-1}


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("root",type=Path)
    p.add_argument("selection",type=Path)
    p.add_argument("out",type=Path)
    a=p.parse_args()
    print(json.dumps(bundle(a.root,a.out,json.loads(a.selection.read_text(encoding="utf8"))),indent=2))
