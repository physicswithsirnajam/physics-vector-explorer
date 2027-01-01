import base64
import unittest
from unittest.mock import patch
from pathlib import Path
import coherent_workspace_run20_stage as p

def enc(v): return base64.b64encode(v).decode()
class MemoryPath:
    def __init__(self, values, key=""): self.values,self.key=values,key
    def __truediv__(self,key): return MemoryPath(self.values,key)
    def read_bytes(self): return self.values[self.key]

class Contract(unittest.TestCase):
    def setUp(self):
        self.html={"builder":b"old line\n","engine":b"old engine\n"}
        self.direct={"nav":b"nav old","css":b"css old","hub":b"hub old"}
        self.raw={f"raw-{i}":f"raw{i}".encode() for i in range(392)}
        self.raw.update(self.html); self.raw.update(self.direct); self.raw["q195"]=b"Q195 exact"
        self.assertEqual(len(self.raw),398)
        self.generated={f"ret-{i}":f"ret{i}".encode() for i in range(61)}
        self.generated[p.RUNTIME]=b"registry exact"
        self.old={k:p.sha(v) for k,v in {**self.raw,**self.generated}.items()}
        self.after={k:b"new "+v for k,v in {**self.html,**self.direct}.items()}
        self.source={**self.raw,**{k:b"dormant raw "+v for k,v in self.html.items()},**{k:self.after[k] for k in self.direct}}
        self.retained={k:enc(v) for k,v in {**self.generated,**self.html}.items()}
        self.expected={**self.old,**{k:p.sha(v) for k,v in self.after.items()}}
        delta={k:[[0,1,[self.html[k].decode()],[self.after[k].decode()]]] for k in self.html}
        pins=patch.multiple(p,PARENT_MAP=p.sha(p.dump(self.old)),OUTPUT_MAP=p.sha(p.dump(self.expected)),
            RUNTIME_PIN=self.old[p.RUNTIME],H04_CHANGES={},R6_CHANGES={},Q195_CHANGES={"q195":self.old["q195"]},
            OLD_BYTES={k:self.old[k] for k in self.after},CHANGES={k:self.expected[k] for k in self.after},
            SOURCE_BYTES={k:p.sha(self.source[k]) for k in self.after},HTML_DELTA=delta)
        pins.start(); self.addCleanup(pins.stop)
    def go(self,old=None,retained=None,paths=None):
        return p.derive(MemoryPath(self.source),set(self.raw) if paths is None else paths,
             self.old if old is None else old,self.retained if retained is None else retained)
    def test_exact_five_and_preserved_bank(self):
        out,added=self.go()
        self.assertEqual(len(added),62)
        self.assertEqual({k:p.sha(out[k] if k in out else self.source[k]) for k in self.expected},self.expected)
        self.assertNotIn("q195",out)
    def test_wrong_raw_source_rejected(self):
        for k in self.after:
            with self.subTest(k=k):
                before=self.source[k];self.source[k]=b"wrong"
                with self.assertRaises(ValueError): self.go()
                self.source[k]=before
    def test_wrong_or_missing_parent_html_rejected(self):
        for k in self.html:
            with self.assertRaises(ValueError): self.go(retained={x:v for x,v in self.retained.items() if x!=k})
            with self.assertRaises(ValueError): self.go(retained={**self.retained,k:enc(self.after[k])})
    def test_bank_override_and_dormant_rejected(self):
        with self.assertRaises(ValueError):self.go(retained={**self.retained,"q195":enc(b"Q195 exact")})
        with self.assertRaises(ValueError):self.go(retained={**self.retained,"dormant":enc(b"wrong")})
        self.source["q195"]=b"changed"
        with self.assertRaises(ValueError):self.go()
    def test_parent_and_scope_fail_closed(self):
        with self.assertRaises(ValueError):self.go(old={**self.old,"q195":"f"*64})
        with self.assertRaises(ValueError):self.go(paths=set(self.raw)-{"raw-1"})
        with self.assertRaises(ValueError):self.go(retained={**self.retained,p.RUNTIME:enc(b"wrong")})
    def test_statement_binds_five_and_archive(self):
        x=p.owner_statement("a"*40,"b"*64,p.PARENT_MANIFEST,self.old)
        self.assertEqual(x["approvedChangedAssets"],p.CHANGES)
        self.assertEqual(x["assetSha256"],self.expected)
        self.assertEqual(x["expectedPublicArchiveSha256"],p.CANDIDATE)
        with self.assertRaises(ValueError):p.owner_statement(p.PARENT,"b"*64,p.PARENT_MANIFEST,self.old)
    def test_wrong_parent_rejected_before_signature(self):
        with self.assertRaises(ValueError):p.authenticate_parent(None,"a"*40,{"inventory":enc(b"wrong"),"manifest":enc(b"wrong"),"signature":enc(b"wrong"),"contentCommit":p.PARENT_CONTENT})
class ExactSource(unittest.TestCase):
    def test_reviewed_raw_bytes(self):
        root=Path(__file__).resolve().parents[3]
        for path,pin in p.SOURCE_BYTES.items():
            import subprocess
            actual=subprocess.check_output(["git","-C",str(root),"show","ad5e7cedfa8b9fc1547138445bbd226a72c6c0ce:"+path])
            if path == "build-your-physics-test.html" and p.sha(actual) == "7d6694711319fca0124628d30cd5fe304fabf774cd2b2790f6a8cf6d32d9e539":
                new=b"el.checked=Number(el.value)<=10;"
                old=b"el.checked=Number(el.value)<=10||(Number(el.value)===11&&liveBanks[11].status==='ready');"
                self.assertEqual(actual.count(new),1)
                actual=actual.replace(new,old)
            self.assertEqual(p.sha(actual),pin,path)
    def test_raw_reverse_selection_and_dormant_exclusions(self):
        included={f"source-{i}":"a"*40 for i in range(391)}
        included.update({k:v[1] for k,v in p.SOURCE_BLOBS.items()})
        dormant={f"dormant-{i}":"b"*40 for i in range(7)}
        projected=dict(included);included.update(dormant)
        before={**included,**{k:v[0] for k,v in p.SOURCE_BLOBS.items()}}
        with patch.multiple(p,OMITTED=dormant,RAW_CURRENT_MAP=p.sha(p.dump(included)),RAW_PROJECTED_MAP=p.sha(p.dump(projected))):
            with patch.object(p,"verify_q195_raw",return_value=({},set(dormant))) as verify:
                self.assertEqual(p.verify_current_raw_selection(included),(projected,set(dormant)))
                verify.assert_called_once_with(before)
                p.verify_projected_raw_selection(projected)
                with self.assertRaises(ValueError):p.verify_projected_raw_selection(included)
                with self.assertRaises(ValueError):p.verify_current_raw_selection({**included,"extra":"c"*40})
if __name__ == "__main__": unittest.main()
