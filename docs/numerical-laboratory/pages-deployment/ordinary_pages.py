"""No-deploy rehearsal: permit only an independently pinned, existing public-page replacement."""
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import tarfile

from package_pages import pack, directories

INVENTORY = "47a991f2f58c62be9e5f182ab03dd766b95d6451a33f54e5f7cd126dca426b2b"
ARCHIVE = "4df71811e597341afd89ed994245712889b3184d006f634965e7ba04580cee84"
SOURCE = "3d0c46ce12df68e8ec635101fa31761e2cc45d55"
PAGE = "portal/index.html"
RUNTIME = "numerical-laboratory/interface/approved-activities.js"

def digest(raw):
    return hashlib.sha256(raw).hexdigest()

def require(ok, message):
    if not ok:
        raise ValueError(message)

def read_baseline(archive, inventory):
    content = inventory.read_bytes()
    require(digest(content)==INVENTORY, "Unrecognized cumulative inventory")
    metadata = json.loads(content)
    require(metadata["commit"]==SOURCE and metadata["archive"]["sha256"]==ARCHIVE,
            "Unrecognized cumulative source")
    with archive.open("rb") as readable:
        require(hashlib.file_digest(readable,"sha256").hexdigest()==ARCHIVE,"Unrecognized cumulative archive")
        readable.seek(0)
        with tarfile.open(fileobj=readable,mode="r:") as tar:
            files, seen_dirs = {}, set()
            pins = metadata["files"]
            allowed_dirs = directories(pins)
            for entry in tar:
                name = entry.name.removeprefix("./")
                require(entry.name=="." or entry.name.startswith("./"),"Unexpected tar prefix")
                require((name=="." or not PurePosixPath(name).is_absolute()) and
                        not {"..",".git",".github"} & set(PurePosixPath(name).parts),
                        "Disallowed archive member")
                require(entry.mtime==0 and entry.uid==0 and entry.gid==0,"Unexpected tar metadata")
                if entry.isdir():
                    require(name in allowed_dirs and name not in seen_dirs and entry.mode==0o755,"Unexpected tar directory")
                    seen_dirs.add(name)
                else:
                    require(entry.isfile() and name in pins and name not in files and entry.mode==0o644,"Unexpected tar file")
                    data = tar.extractfile(entry).read()
                    require(digest(data)==pins[name],"Changed cumulative file bytes")
                    files[name] = data
    require(seen_dirs==allowed_dirs and files.keys()==pins.keys() and len(files)==418,"Incomplete 418-file baseline")
    runtime = files[RUNTIME].decode()
    prefix = "globalThis.PSNApprovedActivities = "
    require(runtime.startswith(prefix),"Unknown runtime")
    records,_ = json.JSONDecoder().raw_decode(runtime[len(prefix):])
    require(len(records)==len({r["id"] for r in records})==88,"Wrong retained runtime count")
    return files

def check_delta(before, after, reviewed):
    require(set(reviewed)=={PAGE},"Independent narrow public allowlist required")
    require(before.keys()==after.keys(),"New or removed files require another lane")
    expected = reviewed[PAGE]
    require(isinstance(expected,str) and re.fullmatch("[a-f0-9]{64}",expected),"Exact reviewed page pin required")
    changed = {name for name in before if before[name]!=after[name]}
    require(changed=={PAGE},"Only the approved existing public page can change")
    require(digest(after[PAGE])==expected,"Exact reviewed public payload differs")
    # Thus every protected Lab runtime/dependency and all other 417 files are unchanged.

def rehearse(archive, inventory, replacement, reviewed, out):
    before = read_baseline(archive,inventory)
    after = {**before,PAGE:replacement}
    check_delta(before,after,reviewed)
    out.mkdir(mode=0o700) # Must be fresh; caller points to disposable private workspace.
    site = out/"site"
    for name,data in after.items():
        file = site/name
        file.parent.mkdir(parents=True,exist_ok=True)
        file.write_bytes(data)
    pins,receipt = pack(site,out/"artifact.tar",after)
    require(pins=={name:digest(data) for name,data in after.items()},"Packed site differs from eligible bytes")
    return receipt

def check_source_delta(repo, reviewed_parent, merged_revision, reviewed_page_pin):
    """Require a trusted exact parent/revision and exactly one modified regular source file."""
    import subprocess
    for rev in (reviewed_parent,merged_revision):
        require(isinstance(rev,str) and re.fullmatch("[a-f0-9]{40}",rev),"Exact Git commits required")
    def git(*args):
        return subprocess.check_output(["git","-C",str(repo),*args])
    lineage = git("rev-list","--parents","-n","1",merged_revision).decode().split()
    require(len(lineage) in (2,3) and lineage[:2]==[merged_revision,reviewed_parent],"Unreviewed Git parent")
    delta = git("diff","--no-renames","--raw","-z",reviewed_parent,merged_revision)
    fields = delta.split(b"\x00")
    require(len(fields)==3 and fields[1]==PAGE.encode() and fields[2]==b"" and
            re.fullmatch(rb":100644 100644 [a-f0-9]+ [a-f0-9]+ M",fields[0]),
            "Source delta includes unapproved paths, modes or changes")
    require(digest(git("show",merged_revision+":"+PAGE))==reviewed_page_pin,"Reviewed source page pin differs")
