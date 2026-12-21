"""Verify named, locally restored review packets against the private index."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
from zipfile import ZipFile
from verify_zip_evidence import verify

SHA=re.compile(r"[0-9a-f]{64}")
COMMIT=re.compile(r"[0-9a-f]{40}")


def restore(index,folder,selected):
    rows=index["artifacts"]
    known={}
    for row in rows:
        name=row["filename"]
        if (not isinstance(name,str) or Path(name).name!=name or not name.endswith(".zip")
                or "\\" in name or name in known or not SHA.fullmatch(row["sha256"])):
            raise ValueError("Invalid or duplicate recovery record.")
        h=row.get("source_head")
        if h is not None and not COMMIT.fullmatch(h):
            raise ValueError("Source revision must be an exact 40-character hash or null.")
        known[name]=row
    if not selected or not set(selected)<=set(known) or len(selected)!=len(set(selected)):
        raise ValueError("Select exact authorized recovery filenames once each.")
    report=[]
    for name in selected:
        row=known[name]
        p=folder/name
        if not p.is_file() or p.is_symlink() or sha256(p.read_bytes()).hexdigest()!=row["sha256"]:
            raise ValueError("Missing or mismatched restored checkpoint: "+name)
        counts,errors=verify(p)
        if errors:
            raise ValueError(name+": "+errors[0])
        with ZipFile(p) as z:
            if "CHECKPOINT.json" in z.namelist():
                manifest=json.loads(z.read("CHECKPOINT.json"))
                if row.get("source_head")!=manifest.get("review_revision") or manifest.get("release_authorized") is not False:
                    raise ValueError("Restored checkpoint source/disposition mismatch: "+name)
            for member in row.get("source_members",[]):
                if member not in z.namelist():
                    raise ValueError("Source member absent in restored ZIP: "+member)
        report.append({"filename":name,"sha256":row["sha256"],"internal_manifests":counts,
                       "source_head":row.get("source_head"),"release_authorized":False})
    return report


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("index",type=Path)
    p.add_argument("restored_folder",type=Path)
    p.add_argument("names",nargs="+")
    a=p.parse_args()
    print(json.dumps(restore(json.loads(a.index.read_text(encoding="utf8")),a.restored_folder,a.names),indent=2))
