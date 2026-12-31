import base64,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
import r6_workspace_run18_stage as p

def enc(v): return base64.b64encode(v).decode()
class Contract(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.site=Path(self.tmp.name)
        self.raw={f"raw-{i}":f"raw{i}".encode() for i in range(393)}
        old_selected={k:("old "+k).encode() for k in p.CHANGES}
        h04={k:("live h04 "+k).encode() for k in p.H04_CHANGES}
        self.raw.update({**old_selected,**h04});self.paths=set(self.raw)
        retained={f"ret-{i}":f"ret{i}".encode() for i in range(61)};retained[p.RUNTIME]=b"old registry"
        self.old={k:p.sha(v) for k,v in {**self.raw,**retained}.items()}
        changes={k:("new "+k).encode() for k in p.CHANGES};source=dict(changes);source[p.ENTRY]=b"new raw portal (not deployed directly)"
        self.expected={**self.old,**{k:p.sha(v) for k,v in changes.items()}}
        self.source={**self.raw,**source}
        for k in h04:self.source[k]=b"raw source not retained H04 live"
        self.retained={k:enc(v) for k,v in {**retained,p.ENTRY:old_selected[p.ENTRY],**h04}.items()}
        self.pins=patch.multiple(p,PARENT_MAP=p.sha(p.dump(self.old)),OUTPUT_MAP=p.sha(p.dump(self.expected)),
                                OLD_BYTES={k:self.old[k] for k in p.CHANGES},RUNTIME_PIN=self.old[p.RUNTIME],
                                H04_CHANGES={k:self.old[k] for k in h04},CHANGES={k:p.sha(v) for k,v in changes.items()},
                                SOURCE_BYTES={k:p.sha(v) for k,v in source.items()})
        self.pins.start();self.addCleanup(self.pins.stop)
        self.transform=patch.object(p,"transform_portal",return_value=changes[p.ENTRY]);self.transform.start();self.addCleanup(self.transform.stop)
        for k,v in self.source.items():
            dst=self.site/k;dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(v)
    def go(self,old=None,retained=None,paths=None):
        return p.derive(self.site,self.paths if paths is None else paths,self.old if old is None else old,self.retained if retained is None else retained)
    def test_exact_map_and_source_styles_not_replaced(self):
        out,add=self.go();self.assertEqual(len(add),62);self.assertEqual(len(self.expected),460)
        self.assertNotIn("portal/styles.css",out);self.assertNotIn("shared/navigation.css",out)
        self.assertEqual({k:p.sha(v) for k,v in out.items()},{k:self.expected[k] for k in out})
    def test_h04_retained_mandatory(self):
        for k in p.H04_CHANGES:
            with self.assertRaises(ValueError):self.go(retained={x:v for x,v in self.retained.items() if x!=k})
            with self.assertRaises(ValueError):self.go(retained={**self.retained,k:enc(b"wrong")})
    def test_changed_raw_source_rejected(self):
        for k in p.SOURCE_BYTES:
            dst=self.site/k;value=dst.read_bytes();dst.write_bytes(b"wrong")
            with self.assertRaises(ValueError):self.go()
            dst.write_bytes(value)
    def test_wrong_parent_or_extra_retained_rejected(self):
        with self.assertRaises(ValueError):self.go(old={**self.old,p.ENTRY:"f"*64})
        with self.assertRaises(ValueError):self.go(retained={**self.retained,"portal/styles.css":enc(b"old style")})
        with self.assertRaises(ValueError):self.go(paths=self.paths-{"raw-1"})
    def test_owner_statement_exact_parent_and_changes(self):
        st=p.owner_statement("a"*40,"b"*64,p.PARENT_MANIFEST,self.old)
        self.assertEqual(st["parentReleaseSource"],p.PARENT);self.assertEqual(st["parentPrivateContentCommit"],p.PARENT_CONTENT)
        self.assertEqual(st["approvedChangedAssets"],p.CHANGES);self.assertEqual(st["assetSha256"],self.expected)
        self.assertEqual(st["expectedPublicArchiveSha256"],p.CANDIDATE)
        with self.assertRaises(ValueError):p.owner_statement(p.PARENT,"b"*64,p.PARENT_MANIFEST,self.old)
        with self.assertRaises(ValueError):p.owner_statement("a"*40,"b"*64,"c"*64,self.old)
    def test_parent_transport_wrong_bytes_fail_before_signature(self):
        with self.assertRaises(ValueError):p.authenticate_parent(None,"a"*40,{"inventory":enc(b"wrong"),"manifest":enc(b"wrong"),"signature":enc(b"wrong"),"contentCommit":p.PARENT_CONTENT})
class ExactTransforms(unittest.TestCase):
    def test_anchor_fail_closed(self):
        for wrong in ["missing","old old"]:
            with self.assertRaises(ValueError):p.replace_once(wrong,"old","new")
        self.assertEqual(p.replace_once("one old two","old","new"),"one new two")
if __name__=="__main__":unittest.main(verbosity=2)
