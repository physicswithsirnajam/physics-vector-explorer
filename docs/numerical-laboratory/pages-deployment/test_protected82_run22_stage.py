"""Exact protected82 successor contracts; no deployment or credentials."""
import base64
import subprocess
import unittest
from pathlib import Path
import protected82_run22_stage as p
from stage import select

class ExactSource(unittest.TestCase):
    root=Path(__file__).resolve().parents[3]
    def test_current_reviewed_bytes(self):
        historical="8ee997d426ebce15ec4df2faa24f58b2ecb8b64a"
        for path,pin in p.SOURCE_BYTES.items():
            self.assertEqual(p.sha(subprocess.check_output(["git","-C",str(self.root),"show",historical+":"+path])),pin,path)
    def test_reverse_raw_guard(self):
        revision="8ee997d426ebce15ec4df2faa24f58b2ecb8b64a"
        _,raw,_=select(self.root,revision,self.root/"docs/numerical-laboratory/pages-deployment/exclude.txt")
        self.assertEqual(p.verify_current_raw_selection(raw),(raw,set()))
        for name in p.SOURCE_BLOBS:
            with self.assertRaises(ValueError):
                p.verify_current_raw_selection({**raw,name:"a"*40})
        with self.assertRaises(ValueError):
            p.verify_current_raw_selection({**raw,"unreviewed-payload.json":"a"*40})
        with self.assertRaises(ValueError):
            p.verify_current_raw_selection({k:v for k,v in raw.items() if k!="shared/protected-cohorts-ui.mjs"})
    def test_actual_unit5_compose_precedes_successor_derive(self):
        # Source exact raw pin retained; ordinary Unit5 transforms this HTML first.
        # Synthetic structurally valid feedback only, no private or teacher material.
        from compose import BANK, STUDENT, unit5, decode
        import json
        self.assertEqual(p.sha((self.root/p.EXAM).read_bytes()),p.SOURCE_BYTES[p.EXAM])
        revision="a"*40
        sets={}
        for label,student in zip(("A","B"),STUDENT,strict=True):
            questions=decode((self.root/(BANK+student)).read_bytes())["questions"]
            sets[label]=[dict(id=q["id"],correctOptionId=q["options"][0]["id"],explanation="Synthetic structural fixture only.") for q in questions]
        payload=json.dumps(dict(schema="psn-unit5-feedback-v1",revision=revision,sets=sets)).encode()
        composed=unit5(self.root,payload,revision)
        self.assertEqual(len(composed),13)
        self.assertEqual(p.sha(composed[p.EXAM]),p.COMPOSED_EXAM_SHA)
        self.assertNotEqual(p.COMPOSED_EXAM_SHA,p.SOURCE_BYTES[p.EXAM])
    def test_wrong_parent_before_signature(self):
        enc=lambda b:base64.b64encode(b).decode()
        with self.assertRaises(ValueError):
            p.authenticate_parent(None,"a"*40,{"inventory":enc(b"wrong"),"manifest":enc(b"wrong"),"signature":enc(b"wrong"),"contentCommit":p.PARENT_CONTENT})
    def test_unapproved_transform_denied(self):
        for path in p.TRANSFORMED:
            with self.assertRaises(ValueError):p.transform(path,b"unapproved")
    def test_wrong_parent_map_denied(self):
        with self.assertRaises(ValueError):p.expected_map({})
    def test_scope(self):
        self.assertEqual(len(p.CHANGES),11)
        self.assertEqual(sum(v is None for v in p.PARENT_SCOPE.values()),5)
        self.assertEqual(p.TRANSFORMED,{"portal/index.html","portal/exam-quick-access.html"})
        self.assertTrue(all(not k.endswith(".json") for k in p.CHANGES))
if __name__=="__main__": unittest.main()
