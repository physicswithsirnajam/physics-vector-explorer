"""Exact four-grade foundation source and stage guards; synthetic tests only."""
import base64, subprocess, unittest
from pathlib import Path
from unittest.mock import patch
import fourgrade617_run27_stage as p
from stage import select
class Memory:
    def __init__(self,contents,key=""): self.contents,self.key=contents,key
    def __truediv__(self,key): return Memory(self.contents,key)
    def read_bytes(self): return self.contents[self.key]
class Tests(unittest.TestCase):
    root=Path(__file__).resolve().parents[3]
    def test_current_source_and_predecessor_pins(self):
        for path,pin in p.SOURCE_BYTES.items():
            self.assertEqual(p.sha((self.root/path).read_bytes()),pin,path)
            old=subprocess.run(["git","-C",str(self.root),"rev-parse",p.PARENT+":"+path],capture_output=True,text=True)
            if p.SOURCE_BLOBS[path][0] is None:
                self.assertNotEqual(old.returncode,0,path)
            else:
                self.assertEqual(old.returncode,0,path)
                self.assertEqual(old.stdout.strip(),p.SOURCE_BLOBS[path][0],path)
    def test_exact_source_selection_and_mutations(self):
        rev=subprocess.check_output(["git","-C",str(self.root),"rev-parse","HEAD"],text=True).strip()
        _,raw,_=select(self.root,rev,self.root/"docs/numerical-laboratory/pages-deployment/exclude.txt")
        self.assertEqual(p.verify_current_raw_selection(raw),(raw,set()))
        for k in p.SOURCE_BLOBS:
            with self.assertRaises(ValueError): p.verify_current_raw_selection({**raw,k:"a"*40})
        for k in p.SOURCE_BLOBS:
            with self.assertRaises(ValueError): p.verify_current_raw_selection({a:b for a,b in raw.items() if a!=k})
        with self.assertRaises(ValueError): p.verify_current_raw_selection({**raw,"unreviewed-protected-payload.json":"a"*40})
    def test_synthetic_retained_and_reviewed_overlay_contract(self):
        raw={f"raw-{i}":f"value{i}".encode() for i in range(410)}
        old={**raw,**{f"ret-{i}":f"ret{i}".encode() for i in range(61)},p.RUNTIME:b"registry"}
        raw.update({f"raw-{i}":b"new"+str(i).encode() for i in range(8)})
        raw["new-module"]=b"new-module"
        direct={k:raw[k] for k in [*(f"raw-{i}" for i in range(8)),"new-module"]}
        overlay={"raw-0":b"approved-overlay-0","raw-1":b"approved-overlay-1"}
        # The raw source bytes and pre-overlay composed bytes differ for one path.
        composed={"raw-1": b"post-unit5-composed-catalogue"}
        raw.update(composed)
        changed={**direct,**overlay}
        parent={k:p.sha(v) for k,v in old.items()}; current={**parent,**{k:p.sha(v) for k,v in changed.items()}}
        retained={k:base64.b64encode(v).decode() for k,v in old.items() if k not in raw}
        reviewed={k:base64.b64encode(v).decode() for k,v in overlay.items()}
        with patch.multiple(p,PARENT_MAP=p.sha(p.dump(parent)),OUTPUT_MAP=p.sha(p.dump(current)),RUNTIME_PIN=parent[p.RUNTIME],PARENT_SCOPE={k:parent[k]for k in changed if k in parent},CHANGES={k:p.sha(v)for k,v in changed.items()},SOURCE_BYTES={k:p.sha(v) for k,v in direct.items()},OVERLAY_PINS={k:p.sha(v)for k,v in overlay.items()},POST_COMPOSE_BYTES={k:p.sha(v)for k,v in composed.items()},Q195_CHANGES={}):
            out,add=p.derive(Memory(raw),set(raw),parent,retained,reviewed)
            self.assertEqual(len(add),62); self.assertEqual(len(current),473)
            self.assertEqual({k:p.sha(out[k]if k in out else raw[k])for k in current},current)
            for bad in ({**reviewed,"unreviewed":"AA=="},{k:v for k,v in reviewed.items() if k!="raw-0"},{**reviewed,"raw-0":"AA=="}):
                with self.assertRaises(ValueError): p.derive(Memory(raw),set(raw),parent,retained,bad)
            for bad in ({**retained,p.RUNTIME:"AA=="},{**retained,"unreviewed":"AA=="},{k:v for k,v in retained.items() if k!=p.RUNTIME}):
                with self.assertRaises(ValueError): p.derive(Memory(raw),set(raw),parent,bad,reviewed)
            with self.assertRaises(ValueError): p.derive(Memory({**raw,"new-module":b"tamper"}),set(raw),parent,retained,reviewed)
            for bad_catalogue in (direct["raw-1"], b"unreviewed composition"):
                with self.assertRaises(ValueError): p.derive(Memory({**raw,"raw-1":bad_catalogue}),set(raw),parent,retained,reviewed)
            with self.assertRaises(ValueError): p.expected_map({**parent,"raw-0":"a"*64})
    def test_wrong_historical_inventory_rejected(self):
        enc=lambda b:base64.b64encode(b).decode()
        with self.assertRaises(ValueError):p.authenticate_parent(None,"a"*40,{"inventory":enc(b"wrong"),"manifest":enc(b"wrong"),"signature":enc(b"wrong"),"contentCommit":p.PARENT_CONTENT})
if __name__=="__main__":unittest.main()
