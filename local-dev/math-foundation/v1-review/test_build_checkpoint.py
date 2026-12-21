import tempfile
from pathlib import Path
from hashlib import sha256
import unittest
from build_checkpoint import bundle


class CheckpointTests(unittest.TestCase):
    def test_checked_archive_reproducible_and_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);(root/'review.md').write_bytes(b'approved review evidence')
            spec={'review_revision':'a'*40,'predecessor_sha256':'b'*64,'scope':'synthetic','disposition':'review',
                  'files':[{'path':'review.md','sha256':sha256((root/'review.md').read_bytes()).hexdigest()}]}
            a=bundle(root,root/'one.zip',spec);b=bundle(root,root/'two.zip',spec)
            self.assertEqual(a['sha256'],b['sha256'])
            self.assertEqual(a['members'],2)
            with self.assertRaises(ValueError):bundle(root,root/'one.zip',spec)
            spec['files'][0]['sha256']='c'*64
            with self.assertRaises(ValueError):bundle(root,root/'bad.zip',spec)
            self.assertFalse((root/'bad.zip').exists())

    def test_rejects_sensitive_names_and_symlinks(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);(root/'real').write_text('fixture')
            (root/'symbolic').symlink_to(root/'real')
            spec={'review_revision':'a'*40,'predecessor_sha256':'b'*64,'scope':'synthetic','disposition':'review'}
            for item in ('symbolic','private.pem','../outside','x/.env','x/__pycache__/verify.data','stray.pyc','overlay.tmp'):
                spec['files']=[{'path':item,'sha256':'b'*64}]
                with self.subTest(item=item),self.assertRaises(ValueError):
                    bundle(root,root/'bad.zip',spec)
