"""Fail-closed local profile contract, synthetic fixtures only; no signing authority."""
import base64
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import a05a06_projector_successor_stage as p

def enc(b):return base64.b64encode(b).decode()
class Contract(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.site=Path(self.tmp.name)
        raw={f'raw-{i}':f'raw{i}'.encode() for i in range(398)}
        retained={f'ret-{i}':f'ret{i}'.encode() for i in range(60)}
        retained[p.INDEX]=b'old loader';retained[p.RUNTIME]=b'old registry'
        self.old={k:p.sha(v) for k,v in {**raw,**retained}.items()};self.paths=set(raw)
        self.presentation={n:('projector-only '+n).encode() for n in p.CHANGES};changes={n:p.sha(v) for n,v in self.presentation.items()}
        self.retained={n:enc(v) for n,v in retained.items()};self.assets={n:enc(v) for n,v in self.presentation.items()};self.changes=changes
        for n,v in raw.items():(self.site/n).write_bytes(v)
        self.expected={**self.old,**changes}
        self.pinpatch=patch.multiple(p,PARENT_MAP=p.sha(p.dump(self.old)),OUTPUT_MAP=p.sha(p.dump(self.expected)),OLD_INDEX=self.old[p.INDEX],RUNTIME_PIN=self.old[p.RUNTIME],CHANGES=changes);self.pinpatch.start();self.addCleanup(self.pinpatch.stop)
    def go(self,old=None,retained=None,assets=None,paths=None):return p.derive(self.site,self.paths if paths is None else paths,self.old if old is None else old,self.retained if retained is None else retained,self.assets if assets is None else assets)
    def test_exact_overlay_count_and_content(self):
        output,adds=self.go();self.assertEqual(len(adds),65);self.assertEqual(len(output),65);self.assertEqual({k:p.sha(v) for k,v in output.items()},{k:self.expected[k] for k in adds});self.assertEqual(len(self.expected),463)
    def test_retained_predecessor_replaces_all_changed_raw_paths(self):
        restore=dict(self.retained)
        for n in sorted(self.paths)[:6]:
            raw=(self.site/n).read_bytes(); restore[n]=enc(raw)
            (self.site/n).write_bytes(b'new source-only bytes')
        output,adds=self.go(retained=restore)
        for n in sorted(self.paths)[:6]:
            self.assertEqual(p.sha(output[n]),self.old[n])
        with self.assertRaises(ValueError):self.go(retained={**restore,sorted(self.paths)[0]:enc(b'not exact parent')})
    def test_wrong_parent_rejected(self):
        with self.assertRaises(ValueError):self.go(old={**self.old,p.INDEX:'f'*64})
    def test_missing_extra_and_tampered_assets_rejected(self):
        for altered in [{k:v for k,v in self.assets.items() if k!=p.INDEX},{**self.assets,'unexpected':enc(b'extra')},{**self.assets,p.INDEX:enc(b'wrong')}]:
            with self.assertRaises(ValueError):self.go(assets=altered)
    def test_missing_extra_tampered_retained_rejected(self):
        for altered in [{k:v for k,v in self.retained.items() if k!=p.INDEX},{**self.retained,'unexpected':enc(b'extra')},{**self.retained,p.RUNTIME:enc(b'wrong')}]:
            with self.assertRaises(ValueError):self.go(retained=altered)
    def test_raw_scope_rejected(self):
        with self.assertRaises(ValueError):self.go(paths=(self.paths-{'raw-1'})|{p.INDEX})
        with self.assertRaises(ValueError):self.go(paths=self.paths-{'raw-1'})
    def test_fresh_exact_owner_statement_no_implicit_teaching_approval(self):
        s=p.owner_statement('a'*40,'b'*64,p.PARENT_MANIFEST,self.old)
        self.assertEqual(s['assetSha256'],self.expected);self.assertEqual(s['approvedChangedAssets'],self.changes);self.assertEqual(s['expectedPublicArchiveSha256'],p.CANDIDATE);self.assertEqual(s['parentPrivateContentCommit'],p.PARENT_CONTENT);self.assertEqual(s['decision'],'approve_exact_release')
        with self.assertRaises(ValueError):p.owner_statement(p.PARENT,'b'*64,p.PARENT_MANIFEST,self.old)
        with self.assertRaises(ValueError):p.owner_statement('a'*40,'b'*64,'c'*64,self.old)
    def test_malformed_b64(self):
        for v in ['',None,'!','AA==\n']:
            with self.assertRaises(ValueError):p.b64(v,8)
class CurrentMainSelection(unittest.TestCase):
    def setUp(self):
        unchanged={f'raw-{i}':str(i) for i in range(390)}
        self.old={**unchanged,**{k:o for k,(o,n) in p.RAW_DELTA.items() if o is not None}}
        self.current={**unchanged,**{k:n for k,(o,n) in p.RAW_DELTA.items()}}
        self.added={k for k,(o,n) in p.RAW_DELTA.items() if o is None}
        self.scope=patch.multiple(p,RAW_PARENT_MAP=p.sha(p.dump(self.old)),RAW_CURRENT_MAP=p.sha(p.dump(self.current)))
        self.scope.start();self.addCleanup(self.scope.stop)
    def test_exact_profile_only_scope(self):
        selected,omitted=p.verify_current_raw_selection(self.current)
        self.assertEqual(omitted,self.added);self.assertEqual(len(selected),396)
        self.assertEqual(len(self.current),399);self.assertEqual(len(self.old),396)
        self.assertEqual(set(selected),set(self.old));p.verify_projected_raw_selection(selected)
    def test_reject_extra_missing_and_changed_current(self):
        for bad in [{**self.current,'unknown':'x'}, {k:v for k,v in self.current.items() if k!='raw-1'}, {**self.current,'raw-1':'wrong'}, {**self.current,next(iter(p.RAW_DELTA)):'wrong'}]:
            with self.assertRaises(ValueError):p.verify_current_raw_selection(bad)
    def test_reject_incorrect_historical_selected_map(self):
        with patch.object(p,'RAW_PARENT_MAP','f'*64):
            with self.assertRaises(ValueError):p.verify_current_raw_selection(self.current)
    def test_reject_unfiltered_or_extra_projected(self):
        for bad in [self.current,{**self.old,'unknown':'x'},self.old]:
            with self.assertRaises(ValueError):p.verify_projected_raw_selection(bad)

if __name__=='__main__':unittest.main(verbosity=2)
