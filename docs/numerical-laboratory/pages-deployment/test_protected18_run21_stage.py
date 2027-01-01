import base64, unittest
from pathlib import Path
from unittest.mock import patch
import protected18_run21_stage as p

def enc(v): return base64.b64encode(v).decode()
class MemoryPath:
    def __init__(self, values, key=""): self.values,self.key=values,key
    def __truediv__(self,key): return MemoryPath(self.values,key)
    def read_bytes(self): return self.values[self.key]

class Contract(unittest.TestCase):
    def setUp(self):
        self.index=b"start\nanchor\nend\n"; self.anchors=[(b"anchor\n",b"insert\n")]
        self.current={f"raw-{i}":f"raw{i}".encode() for i in range(392)}
        self.current.update({p.INDEX:b"raw index", "q195":b"unchanged Q195"})
        self.current.update({f"changed-{i}":f"after{i}".encode() for i in range(5)})
        self.current.update({f"new-{i}":f"module{i}".encode() for i in range(7)})
        self.assertEqual(len(self.current),406)
        del self.current["raw-391"]
        self.parent={k:v for k,v in self.current.items() if not k.startswith("new-")}
        self.parent[p.INDEX]=self.index
        for i in range(5): self.parent[f"changed-{i}"]=f"before{i}".encode()
        self.parent.update({f"ret-{i}":f"ret{i}".encode() for i in range(61)})
        self.parent[p.RUNTIME]=b"registry"
        self.parentmap={k:p.sha(v) for k,v in self.parent.items()}
        self.assertEqual(len(self.parentmap),460)
        after={k:v for k,v in self.current.items() if k.startswith(("new-","changed-"))}
        after[p.INDEX]=self.index.replace(b"anchor\n",b"insert\nanchor\n")
        self.expected={**self.parentmap,**{k:p.sha(v) for k,v in after.items()}}
        self.retained={k:enc(v) for k,v in self.parent.items() if k in (p.INDEX,p.RUNTIME) or k.startswith("ret-")}
        self.scope={k:self.parentmap.get(k) for k in after}
        q=patch.multiple(p,PARENT_MAP=p.sha(p.dump(self.parentmap)),OUTPUT_MAP=p.sha(p.dump(self.expected)),RUNTIME_PIN=self.parentmap[p.RUNTIME],PARENT_SCOPE=self.scope,CHANGES={k:p.sha(v) for k,v in after.items()},SOURCE_BYTES={k:p.sha(self.current[k]) for k in after},INSERTIONS=self.anchors,Q195_CHANGES={"q195":self.parentmap["q195"]})
        q.start();self.addCleanup(q.stop)
    def go(self,parent=None,retained=None,paths=None):
        return p.derive(MemoryPath(self.current),set(self.current) if paths is None else paths,self.parentmap if parent is None else parent,self.retained if retained is None else retained)
    def test_exact_scope(self):
        o,add=self.go();self.assertEqual(len(add),62);self.assertEqual({k:p.sha(o[k] if k in o else self.current[k]) for k in self.expected},self.expected);self.assertNotIn("q195",o)
    def test_wrong_source_or_q195(self):
        for k in [*self.scope,"q195"]:
            prior=self.current[k];self.current[k]=b"changed"
            with self.assertRaises(ValueError):self.go()
            self.current[k]=prior
    def test_wrong_retained_or_extra(self):
        for k in (p.INDEX,p.RUNTIME):
            with self.assertRaises(ValueError):self.go(retained={**self.retained,k:enc(b"wrong")})
            with self.assertRaises(ValueError):self.go(retained={x:v for x,v in self.retained.items() if x!=k})
        with self.assertRaises(ValueError):self.go(retained={**self.retained,"q195":enc(b"unchanged Q195")})
    def test_scope_and_parent_denial(self):
        with self.assertRaises(ValueError):self.go(parent={**self.parentmap,"q195":"f"*64})
        with self.assertRaises(ValueError):self.go(paths=set(self.current)-{"new-1"})
        with self.assertRaises(ValueError):self.go(paths=set(self.current)|{"unreviewed-payload.json"})
    def test_statement(self):
        x=p.owner_statement("a"*40,"b"*64,p.PARENT_MANIFEST,self.parentmap);self.assertEqual(x["approvedChangedAssets"],p.CHANGES);self.assertEqual(x["assetSha256"],self.expected);self.assertEqual(x["expectedPublicArchiveSha256"],p.CANDIDATE)
        with self.assertRaises(ValueError):p.owner_statement(p.PARENT,"b"*64,p.PARENT_MANIFEST,self.parentmap)
    def test_wrong_parent_before_signature(self):
        with self.assertRaises(ValueError):p.authenticate_parent(None,"a"*40,{"inventory":enc(b"wrong"),"manifest":enc(b"wrong"),"signature":enc(b"wrong"),"contentCommit":p.PARENT_CONTENT})

class ExactSource(unittest.TestCase):
    def test_current_reviewed_bytes(self):
        root=Path(__file__).resolve().parents[3]
        import subprocess
        historical="ad5e7cedfa8b9fc1547138445bbd226a72c6c0ce"
        for path,pin in p.SOURCE_BYTES.items():
            self.assertEqual(p.sha(subprocess.check_output(["git","-C",str(root),"show",historical+":"+path])),pin,path)
    def test_reverse_raw_guard(self):
        from stage import select
        root=Path(__file__).resolve().parents[3]
        import subprocess
        rev="ad5e7cedfa8b9fc1547138445bbd226a72c6c0ce"
        _,included,_=select(root,rev,root/"docs/numerical-laboratory/pages-deployment/exclude.txt")
        self.assertEqual(p.verify_current_raw_selection(included),(included,set()))
        with self.assertRaises(ValueError):p.verify_current_raw_selection({**included,"x":"a"*40})
if __name__=="__main__": unittest.main()
