from hashlib import sha256
import tempfile
from pathlib import Path
import unittest
from build_checkpoint import bundle
from verify_recovery_index import restore


class RestoreTests(unittest.TestCase):
    def test_restore_both_manifests_plus_source(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);(p/'x.patch').write_bytes(b'diff fixture')
            report=bundle(p,p/'receipt.zip',dict(review_revision='a'*40,predecessor_sha256='b'*64,scope='fixture',disposition='test',
              files=[dict(path='x.patch',sha256=sha256(b'diff fixture').hexdigest())]))
            row=dict(filename='receipt.zip',sha256=report['sha256'],source_head='a'*40,source_members=['x.patch'])
            out=restore({'artifacts':[row]},p,['receipt.zip'])
            self.assertFalse(out[0]['release_authorized'])
            self.assertEqual(out[0]['internal_manifests']['SHA256SUMS'],2)
            for field,bad in [('source_head','b'*40),('source_members',['missing.patch']),('sha256','c'*64)]:
                with self.subTest(field=field),self.assertRaises(ValueError):
                    restore({'artifacts':[{**row,field:bad}]},p,['receipt.zip'])
