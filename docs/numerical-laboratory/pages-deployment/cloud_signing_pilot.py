"""Synthetic-only deployment-free signing, packaging and recovery rehearsal."""

import argparse
import io
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import subprocess
import tempfile
import zipfile

import content_repository as transport
from cumulative_release import digest, prepare_manifest
from package_pages import FORMAT, pack

APPROVALS = ("academic", "rights", "release")
PINS = dict(unit5="unit5_feedback_sha256", unit1="unit1_projection_sha256", expansion="laboratory_expansion_sha256")


def store(path, data):
    path.write_text(json.dumps(data, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8")


def read(path):
    return json.loads(path.read_bytes())


def build(location, inputs, revision):
    location.mkdir()
    site = location / "site"
    site.mkdir()
    (site / ".nojekyll").touch()
    for name in transport.FILENAMES:
        shutil.copyfile(inputs / name, site / name)
    files = {item.name: digest(item) for item in site.iterdir()}
    tar = location / "artifact.tar"
    pack(site, tar, set(files))
    store(location / "inventory.json", dict(commit=revision, files=files, archive=dict(format=FORMAT, sha256=digest(tar)),
          content_pins={value:files[key+".json"] for key,value in PINS.items()}))
    return location / "inventory.json"


def assert_synthetic(root, revision):
    for name in transport.FILENAMES:
        expected = {"fixture":"psn-cloud-signing-pilot", "revision":revision, "slot":name}
        if read(root / name) != expected:
            raise ValueError("Only the exact synthetic fixture may enter this pilot.")


def binding(root, revision):
    return {"type":"synthetic-only", "revision":revision,
            "manifest_sha256":digest(root / "release.json"),
            "inventory_sha256":digest(root / "inventory.json"),
            "approvals":{name:True for name in APPROVALS}}


def authorize(root, revision):
    assert_synthetic(root, revision)
    if read(root / "approval.json") != binding(root, revision):
        raise ValueError("Missing approval or mismatched exact release authorization.")


def prepare(root, revision):
    root.mkdir()
    for name in transport.FILENAMES:
        store(root / name, dict(fixture="psn-cloud-signing-pilot", revision=revision, slot=name))
    with tempfile.TemporaryDirectory() as scratch:
        inventory = build(Path(scratch) / "initial", root, revision)
        shutil.copyfile(inventory, root / "inventory.json")
    prepare_manifest(revision, root / "inventory.json", root, root / "release.json")
    store(root / "approval.json", binding(root, revision))


def sign(root, revision):
    authorize(root, revision)
    with tempfile.TemporaryDirectory() as scratch:
        key = Path(scratch) / "disposable.pem"
        subprocess.run(["openssl","genpkey","-algorithm","Ed25519","-out",key],check=True)
        subprocess.run(["openssl","pkey","-in",key,"-pubout","-out",root/"public.pem"],check=True)
        subprocess.run(["openssl","pkeyutl","-sign","-rawin","-inkey",key,
                        "-in",root/"release.json","-out",root/"release.sig"],check=True)


def verify(root, revision, revoked=()):
    assert_synthetic(root, revision)
    return transport.stage_release(transport.backup_reader(root), root/"public.pem",
        None, revision, None, revoked, approved_inventory=digest(root/"inventory.json"))


def encrypt_roundtrip(root, scratch):
    filenames = (*transport.FILENAMES, "release.json", "release.sig", "public.pem", "approval.json", "inventory.json")
    source = io.BytesIO()
    with zipfile.ZipFile(source,"w") as archive:
        for name in filenames:
            archive.write(root/name,name)

    gnupg = scratch/"gpg"
    gnupg.mkdir(mode=0o700)
    command = ["gpg","--homedir",gnupg,"--batch","--yes","--pinentry-mode","loopback",
               "--passphrase-fd","0","--cipher-algo","AES256"]
    # A disposable test passphrase passes via stdin and stays out of logs, argv and artifacts.
    token = (secrets.token_hex(32)+"\n").encode()
    local = scratch/"copy.gpg"
    wrapper = subprocess.run(["gpg","--homedir",gnupg,"--batch","--yes","--pinentry-mode","loopback",
          "--passphrase-fd","0","--cipher-algo","AES256","-c"],
          input=token+source.getvalue(),capture_output=True,check=True)
    local.write_bytes(wrapper.stdout)
    store_path = scratch/"simulated-storage"
    store_path.mkdir()
    backup = store_path/local.name
    shutil.copyfile(local,backup)
    expected = digest(local)
    local.unlink()
    if digest(backup)!=expected:
        raise ValueError("Returned backup ciphertext differs.")
    restored = subprocess.run(command+["--decrypt",backup],input=token,capture_output=True,check=True)
    if restored.stdout != source.getvalue():
        raise ValueError("Restored input bytes differ.")
    output=scratch/"restored"
    output.mkdir()
    with zipfile.ZipFile(io.BytesIO(restored.stdout)) as archive:
        if set(archive.namelist()) != set(filenames):
            raise ValueError("Unexpected recovery members.")
        for name in filenames:
            (output/name).write_bytes(archive.read(name))
    return output


def authorize_recovery(root, revision, evidence):
    authorize(root, revision)
    verify(root, revision)
    inventory = digest(root/"inventory.json")
    archive_pin = read(root/"inventory.json")["archive"]["sha256"]
    if evidence != {"inventory":inventory,"archive":archive_pin}:
        raise ValueError("Independent recovery evidence is missing or mismatched.")


def recover(root, revision):
    authorize(root, revision)
    verify(root, revision)
    with tempfile.TemporaryDirectory() as work:
        scratch=Path(work)
        restored=encrypt_roundtrip(root,scratch)
        verify(restored, revision)
        inventories=[build(scratch/name,restored,revision) for name in ("first","second")]
        for inventory in inventories:
            if inventory.read_bytes() != (root/"inventory.json").read_bytes():
                raise ValueError("Deterministic inventory differs from approved inventory.")
        first,second=(file.parent/"artifact.tar" for file in inventories)
        if first.read_bytes()!=second.read_bytes():
            raise ValueError("Synthetic TARs are not byte-identical.")
        authorize_recovery(restored,revision,{"inventory":digest(inventories[0]),"archive":digest(first)})
    print("PASS synthetic exact authorization, signature, AES-256 recovery, and deterministic artifact.")


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("role",choices=("prepare","sign","recover"))
    parser.add_argument("bundle",type=Path)
    parser.add_argument("revision")
    args=parser.parse_args()
    if not re.fullmatch("[a-f0-9]{40}", args.revision):
        parser.error("Expected an exact test revision.")
    os.umask(0o077)
    {"prepare":prepare,"sign":sign,"recover":recover}[args.role](args.bundle,args.revision)
