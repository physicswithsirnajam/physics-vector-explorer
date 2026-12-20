"""No credentials/deployment: fail-closed scope, proof, and overlay behavior."""
import base64
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
from unittest.mock import patch
import signin_successor_stage as s

def enc(x):return base64.b64encode(x).decode()

class SigninStage(TestCase):
    def setUp(self):
        t=TemporaryDirectory();self.addCleanup(t.cleanup);self.site=Path(t.name)
        self.current={p:p.encode() for p in s.CHANGES}
        for p,b in self.current.items():
            f=self.site/p;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b)
        self.old={**{p:s.sha(b"old") for p in self.current},**{f"p{i}":s.sha(b"x") for i in range(456)}}
        self.history={"raw":enc(b"raw"),"signedStaged":enc(b"old")}
        self.retained={p:enc(b"x") for p in self.old if p not in self.current}
        self.final={"portal/index.html":b"new",**{p:b for p,b in self.current.items() if p!="portal/index.html"}}

    def test_full_scope_and_refusal_paths(self):
        with patch.object(s,"render_shell",return_value=b"new"),patch.object(s,"verify_html"),patch.object(
                s,"CHANGES",{p:s.sha(b) for p,b in self.final.items()}):
            change,added=s.derive(self.site,self.current,self.old,self.retained,self.history)
            self.assertEqual(len(change),459)
            self.assertEqual(len(added),456)
            for retained in ({**self.retained,"new":enc(b"x")},{**self.retained,"p0":enc(b"altered")}):
                with self.assertRaises(ValueError):s.derive(self.site,self.current,self.old,retained,self.history)

    def test_missing_expansion_pin_denied(self):
        with self.assertRaisesRegex(ValueError,"signed transport"):
            s.approved_overlay(repo=None,source_tree=None,site=None,source="a"*40,packet=b"{}",
                transport_pin="f"*64,staged_unit1=None,unit1_pin=None,register=None,final_paths=None,included=None)

    def test_unsigned_wrong_predecessor_denied(self):
        with self.assertRaisesRegex(ValueError,"Run 13 inventory"):
            s.authenticate_parent(None,None,{"inventory":enc(b"{}"),"manifest":"","signature":"",
                "contentCommit":s.PARENT_CONTENT})

if __name__=="__main__":main()
