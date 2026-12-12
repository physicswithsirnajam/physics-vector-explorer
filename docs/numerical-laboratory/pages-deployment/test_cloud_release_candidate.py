"""Disposable-only cross-provider probe; public fixture passphrase is NOT a secret."""
import argparse
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from unittest import TestCase, main
import zipfile

import cloud_signing_pilot as pilot
from cloud_release_candidate import sign_exact
from cumulative_release import digest

REV = "a" * 40
# Public, deliberately non-confidential fixture. Never use for real releases.
TOKEN = b"psn-public-synthetic-transport-fixture-v1\n"
MEMBERS = (*pilot.transport.FILENAMES, "approval.json", "inventory.json",
           "artifact.tar", "release.json", "release.sig", "public.pem")
LIMIT = 256 * 1024


def make_candidate(root, key):
    pilot.prepare(root, REV)
    with TemporaryDirectory() as scratch:
        pin = pilot.build(Path(scratch) / "build", root, REV)
        if pin.read_bytes() != (root / "inventory.json").read_bytes():
            raise ValueError("Fixture inventory mismatch")
        shutil.copyfile(pin.parent / "artifact.tar", root / "artifact.tar")
    subprocess.run(["openssl", "genpkey", "-algorithm", "Ed25519", "-out", key],
                   check=True, capture_output=True)
    subprocess.run(["openssl", "pkey", "-in", key, "-pubout", "-out", root / "public.pem"],
                   check=True, capture_output=True)
    return dict(revision=REV, current_main=REV,
                manifest_pin=digest(root / "release.json"),
                inventory_pin=digest(root / "inventory.json"),
                archive_pin=digest(root / "artifact.tar"),
                public_key_pin=digest(root / "public.pem"), revoked_manifests=())


def gpg(home, args):
    home.mkdir(mode=0o700, exist_ok=True)
    subprocess.run(["gpg", "--no-options", "--homedir", str(home), "--batch",
                    "--pinentry-mode", "loopback", "--passphrase-fd", "0", *map(str, args)],
                   input=TOKEN, check=True, capture_output=True, timeout=30)


def emit(root, key, out):
    pins = make_candidate(root, key)
    sign_exact(root, key, root / "public.pem", **pins)
    pilot.authorize(root, REV)
    out.mkdir()
    with TemporaryDirectory() as scratch:
        scratch = Path(scratch)
        source = scratch / "fixture.zip"
        with zipfile.ZipFile(source, "w", compression=zipfile.ZIP_DEFLATED) as z:
            for name in MEMBERS:
                z.write(root / name, name)
        cipher = out / "synthetic-recovery.gpg"
        gpg(scratch / "gpg", ["--symmetric", "--cipher-algo", "AES256",
                              "--output", cipher, source])
        proof = dict(kind="synthetic-only", revision=REV, ciphertext=digest(cipher),
                     plaintext=digest(source), files={n:digest(root/n) for n in MEMBERS})
        pilot.store(out / "proof.json", proof)
    return proof


def restore(cipher, proof, expected_ciphertext):
    # The expected pin must come from the originating proof, not the returned copy.
    if (proof.get("kind") != "synthetic-only" or proof.get("revision") != REV or
        proof.get("ciphertext") != expected_ciphertext or cipher.stat().st_size > LIMIT or
        digest(cipher) != expected_ciphertext or set(proof.get("files", {})) != set(MEMBERS)):
        raise ValueError("Unexpected synthetic ciphertext or proof")
    with TemporaryDirectory() as scratch:
        scratch = Path(scratch)
        plain = scratch / "fixture.zip"
        gpg(scratch / "gpg", ["--output", plain, "--decrypt", cipher])
        if plain.stat().st_size > LIMIT or digest(plain) != proof["plaintext"]:
            raise ValueError("Restored plaintext mismatch")
        root = scratch / "restored"
        root.mkdir()
        with zipfile.ZipFile(plain) as z:
            if (sorted(z.namelist()) != sorted(MEMBERS) or
                    sum(i.file_size for i in z.infolist()) > LIMIT):
                raise ValueError("Unexpected recovery members")
            for name in MEMBERS:
                (root / name).write_bytes(z.read(name))
                if digest(root / name) != proof["files"][name]:
                    raise ValueError("Restored member mismatch")
        pilot.authorize(root, REV)
        pilot.verify(root, REV)
        rebuilt = pilot.build(scratch / "rebuilt", root, REV)
        if (rebuilt.read_bytes() != (root / "inventory.json").read_bytes() or
            (rebuilt.parent / "artifact.tar").read_bytes() != (root / "artifact.tar").read_bytes()):
            raise ValueError("Rebuilt synthetic inventory or TAR mismatch")
    return True


class CandidateTests(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name)
        self.root = self.path / "unsigned"
        self.key = self.path / "disposable.pem"
        self.pins = make_candidate(self.root, self.key)

    def sign(self, **changes):
        return sign_exact(self.root, self.key, self.root / "public.pem", **(self.pins | changes))

    def reject(self, **changes):
        with self.assertRaises(ValueError):
            self.sign(**changes)
        self.assertFalse((self.root / "release.sig").exists())

    def test_sign_and_verify(self):
        self.assertEqual(self.sign(), self.pins["manifest_pin"])
        self.assertEqual(pilot.verify(self.root, REV), self.pins["manifest_pin"])
        with self.assertRaises(ValueError):
            self.sign()

    def test_stale_main(self):
        self.reject(current_main="b"*40)

    def test_wrong_independent_pins(self):
        for pin in ("manifest_pin", "inventory_pin", "archive_pin", "public_key_pin"):
            with self.subTest(pin=pin):
                self.reject(**{pin:"0"*64})

    def test_revocation(self):
        self.reject(revoked_manifests=(self.pins["manifest_pin"],))

    def test_modified_input(self):
        with (self.root / "unit1.json").open("ab") as f:
            f.write(b" ")
        self.reject()

    def test_wrong_private_key(self):
        subprocess.run(["openssl", "genpkey", "-algorithm", "Ed25519", "-out", self.key],
                       check=True, capture_output=True)
        self.reject()

    def test_changed_archive(self):
        with (self.root / "artifact.tar").open("ab") as f:
            f.write(b"changed")
        self.reject()

    def test_portable_restore_and_bad_ciphertext(self):
        out = self.path / "out"
        proof = emit(self.path/"second", self.path/"second.pem", out)
        cipher = out / "synthetic-recovery.gpg"
        self.assertTrue(restore(cipher, proof, proof["ciphertext"]))
        cipher.write_bytes(cipher.read_bytes() + b"tamper")
        with self.assertRaises(ValueError):
            restore(cipher, proof, proof["ciphertext"])


if __name__ == "__main__":
    import sys
    if len(sys.argv) == 3 and sys.argv[1] == "--emit-probe":
        with TemporaryDirectory() as scratch:
            scratch = Path(scratch)
            out = Path(sys.argv[2])
            proof = emit(scratch/"fixture", scratch/"disposable.pem", out)
            restore(out/"synthetic-recovery.gpg", proof, proof["ciphertext"])
            print("SYNTHETIC ONLY ciphertext SHA-256", proof["ciphertext"])
    elif len(sys.argv) == 5 and sys.argv[1] == "--restore-probe":
        proof = json.loads(Path(sys.argv[3]).read_bytes())
        restore(Path(sys.argv[2]), proof, sys.argv[4])
        print("PASS externally returned synthetic ciphertext, signature, inventory and TAR")
    else:
        main()
