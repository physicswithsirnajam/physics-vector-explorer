"""Exact protected209 source and stage guards; synthetic tests only."""
import base64, subprocess, unittest
from pathlib import Path
from unittest.mock import patch
import protected209_run25_stage as p
from stage import select
class Memory:
    def __init__(self,contents,key=""): self.contents,self.key=contents,key
    def __truediv__(self,key): return Memory(self.contents,key)
    def read_bytes(self): return self.contents[self.key]
class Tests(unittest.TestCase):
    root=Path(__file__).resolve().parents[3]
    def test_current_source_and_predecessor_pins(self):
        for path,pin in p.SOURCE_BYTES.items():
            self.assertEqual(p.sha(subprocess.check_output(["git","-C",str(self.root),"show","727dbcf766661369912c784273d3172f14bf0e58:"+path])),pin,path)
            self.assertEqual(p.sha(subprocess.check_output(["git","-C",str(self.root),"show",p.PARENT+":"+path])),p.PARENT_SCOPE[path])
    def test_exact_source_selection_and_mutations(self):
        rev="727dbcf766661369912c784273d3172f14bf0e58"
        _,raw,_=select(self.root,rev,self.root/"docs/numerical-laboratory/pages-deployment/exclude.txt")
        self.assertEqual(p.verify_current_raw_selection(raw),(raw,set()))
        for k in p.SOURCE_BLOBS:
            with self.assertRaises(ValueError): p.verify_current_raw_selection({**raw,k:"a"*40})
        with self.assertRaises(ValueError): p.verify_current_raw_selection({**raw,"unreviewed-protected-payload.json":"a"*40})
    def test_synthetic_retained_contract(self):
        raw={f"raw-{i}":f"value{i}".encode() for i in range(410)}
        old={**raw,**{f"ret-{i}":f"ret{i}".encode() for i in range(61)},p.RUNTIME:b"registry"}
        changed={f"raw-{i}":b"new"+str(i).encode() for i in range(4)}
        raw.update(changed); parent={k:p.sha(v) for k,v in old.items()}; current={**parent,**{k:p.sha(v)for k,v in changed.items()}}
        retained={k:base64.b64encode(v).decode()for k,v in old.items()if k not in raw};
        with patch.multiple(p,PARENT_MAP=p.sha(p.dump(parent)),OUTPUT_MAP=p.sha(p.dump(current)),RUNTIME_PIN=parent[p.RUNTIME],PARENT_SCOPE={k:parent[k]for k in changed},CHANGES={k:p.sha(v)for k,v in changed.items()},SOURCE_BYTES={k:p.sha(v)for k,v in changed.items()},Q195_CHANGES={}):
            out,add=p.derive(Memory(raw),set(raw),parent,retained);self.assertEqual(len(add),62);self.assertEqual({k:p.sha(out[k]if k in out else raw[k])for k in current},current)
            for bad in ({**retained,p.RUNTIME:base64.b64encode(b"wrong").decode()},{**retained,"unreviewed":base64.b64encode(b"extra").decode()},{k:v for k,v in retained.items()if k!=p.RUNTIME}):
                with self.assertRaises(ValueError):p.derive(Memory(raw),set(raw),parent,bad)
            with self.assertRaises(ValueError):p.derive(Memory({**raw,"raw-0":b"tamper"}),set(raw),parent,retained)
            with self.assertRaises(ValueError):p.expected_map({**parent,"raw-0":"a"*64})
    def test_wrong_historical_inventory_rejected(self):
        enc=lambda b:base64.b64encode(b).decode()
        with self.assertRaises(ValueError):p.authenticate_parent(None,"a"*40,{"inventory":enc(b"wrong"),"manifest":enc(b"wrong"),"signature":enc(b"wrong"),"contentCommit":p.PARENT_CONTENT})
if __name__=="__main__":unittest.main()
