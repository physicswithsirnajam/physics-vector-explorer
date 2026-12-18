from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from ordinary_pages import PAGE, RUNTIME, check_delta, digest, read_baseline, rehearse

before = {PAGE: b"<p>Fixture</p>", RUNTIME: b"synthetic retained runtime"}
new = before[PAGE] + b"<!-- independently reviewed fixture -->"
policy = {PAGE: digest(new)}
check_delta(before, {**before, PAGE: new}, policy)
for unsafe in ({**before, PAGE: new, RUNTIME: b"drift"},
               {**before, PAGE: new, ".github/workflows/deploy.yml": b"changed"},
               {PAGE: new}, before):
    try:
        check_delta(before, unsafe, policy)
    except ValueError:
        continue
    raise AssertionError("Expected ordinary eligibility refusal")
if len(sys.argv) == 2:
    baseline = Path(sys.argv[1])
    archive, inventory = baseline/"artifact.tar", baseline/"inventory.json"
    before = read_baseline(archive,inventory)
    new = before[PAGE]+b"\n<!-- Synthetic ordinary Pages rehearsal only. -->\n"
    policy = {PAGE:digest(new)}
    # Independent fixture baseline+candidate pins are supplied separately in a real check.
    after = {**before, PAGE:new}
    check_delta(before,after,policy)
    negatives = [
        ({**after,RUNTIME:before[RUNTIME]+b" "},policy),
        ({**after,"portal/unit-06-learning-desk-v95a.html":b"changed"},policy),
        ({**after,".github/workflows/deploy-pages.yml":b"forbidden"},policy),
        ({**after,"portal/private-review.html":b"forbidden"},policy),
        ({k:v for k,v in after.items() if k!=RUNTIME},policy),
        (after,{PAGE:"c"*64}),
        (after,{PAGE:policy[PAGE], RUNTIME:digest(before[RUNTIME])}),
        (before,policy),
    ]
    for target,pin in negatives:
        try:
            check_delta(before,target,pin)
        except ValueError:
            continue
        raise AssertionError("Expected ordinary eligibility refusal")
    with TemporaryDirectory() as name:
        root = Path(name)
        first = rehearse(archive,inventory,new,policy,root/"a")
        second = rehearse(archive,inventory,new,policy,root/"b")
        assert first==second
        fake = root/"fake.json"
        fake.write_bytes(inventory.read_bytes()+b" ")
        try:
            read_baseline(archive,fake)
        except ValueError:
            pass
        else:
            raise AssertionError("Unexpected altered inventory acceptance")
    print(f"PASS pinned 418-file/88-activity baseline; 417 retained byte-identical; deterministic tar {first['sha256']}; 9 refusals; no deploy")
import subprocess
from ordinary_pages import check_source_delta
with TemporaryDirectory() as name:
    repo=Path(name)
    def git(*args):
        return subprocess.check_output(["git","-C",str(repo),*args],stderr=subprocess.DEVNULL).decode().strip()
    git("init")
    git("config","user.name","Synthetic")
    git("config","user.email","test@example.invalid")
    (repo/PAGE).parent.mkdir()
    (repo/PAGE).write_bytes(before[PAGE])
    git("add","."); git("commit","-m","baseline")
    base=git("rev-parse","HEAD")
    (repo/PAGE).write_bytes(new)
    git("commit","-am","approved demo")
    check_source_delta(repo,base,git("rev-parse","HEAD"),policy[PAGE])
    git("reset","--soft",base)
    unexpected=repo/".github/workflows/deploy-pages.yml"
    unexpected.parent.mkdir(parents=True); unexpected.write_text("synthetic")
    git("add","."); git("commit","-m","protected file changed")
    try:
        check_source_delta(repo,base,git("rev-parse","HEAD"),policy[PAGE])
    except ValueError:
        pass
    else:
        raise AssertionError("Protected source change admitted")
print("PASS exact Git source delta, protected workflow mutation refused even though excluded from TAR")
