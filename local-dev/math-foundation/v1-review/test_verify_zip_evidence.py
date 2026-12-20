import hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import zipfile

from verify_zip_evidence import verify


def checksum(data, name):
    return hashlib.sha256(data).hexdigest() + "  " + name + "\n"


class PackageEvidenceTests(unittest.TestCase):
    def archive(self, contents):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        path = Path(folder.name) / "review.zip"
        with zipfile.ZipFile(path, "w") as z:
            for name, data in contents.items():
                z.writestr(name, data)
        return path

    def test_external_reference_is_not_a_manifest_pass(self):
        nested = checksum(b"original scan", "publication.pdf")
        path = self.archive({"release/UNIT-SHA256SUMS": nested,
                             "SHA256SUMS": checksum(nested.encode(), "release/UNIT-SHA256SUMS")})
        _, errors = verify(path)
        self.assertEqual(errors, ["release/UNIT-SHA256SUMS: missing release/publication.pdf"])

    def test_exact_nested_closure(self):
        nested = checksum(b"PDF", "publication.pdf")
        path = self.archive({"release/UNIT-SHA256SUMS": nested, "release/publication.pdf": b"PDF",
                             "SHA256SUMS": checksum(nested.encode(), "release/UNIT-SHA256SUMS")})
        counts, errors = verify(path)
        self.assertEqual(errors, [])
        self.assertEqual(counts, {"SHA256SUMS": 1, "release/UNIT-SHA256SUMS": 1})

    def test_mismatch(self):
        path = self.archive({"SHA256SUMS": checksum(b"PDF", "publication.pdf"),
                             "publication.pdf": b"modified"})
        _, errors = verify(path)
        self.assertEqual(errors, ["SHA256SUMS: checksum mismatch for publication.pdf"])


if __name__ == "__main__":
    unittest.main()
