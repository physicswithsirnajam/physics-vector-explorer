import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from unit7_stage import (ALLOWED_ROUTES,BASE,CAT,INTERFACE,LANDING,OLD_SUFFIX,
    PREFIX,RUNTIME,TOUCHED,derive_overlay,digest_map,dump,enc,load_anchors,
    render_records,sha,verify_owner)


class Unit7Tests(unittest.TestCase):
    def setUp(self):
        repo=Path(__file__).resolve().parents[3]
        import subprocess
        commit=subprocess.check_output(["git","-C",str(repo),"rev-parse","HEAD"],text=True).strip()
        self.a=load_anchors(repo,commit)
        self.base=[{"id":f"retained-{i}","payload":{"n":i,"u":"µ"}} for i in range(88)]
        self.txt=(PREFIX+json.dumps(self.base,ensure_ascii=False,indent=1)+OLD_SUFFIX+'[];').encode()

    def test_exact_95_and_ungraded_scope(self):
        rendered,old,new=render_records(self.txt,self.a["cards"])
        self.assertEqual(old,self.base)
        self.assertTrue(rendered.startswith(self.txt.split(OLD_SUFFIX.encode())[0][:-1]+b","))
        self.assertEqual(len(old)+len(new),95)
        self.assertEqual([r["source"]["alignment"] for r in new],["independent"]*6+["supplementary"])
        self.assertTrue(all(r["source"]["slo"]==[] and r["modes"]==["learn","explore"] for r in new))
        self.assertEqual(len(ALLOWED_ROUTES),11)
        self.assertEqual(len(TOUCHED),4)

    def test_refuse_wrong_base(self):
        for raw in [b"",self.txt+b"other",self.txt.replace(b"retained-87",b"retained-0")]:
            with self.subTest(raw=len(raw)),self.assertRaises((ValueError,TypeError)):
                render_records(raw,self.a["cards"])

    def test_strict_asset_map(self):
        x={"a":b"student"}
        self.assertEqual(digest_map({"a":enc(x["a"])},{"a":sha(x["a"])}),x)
        for mmap in [{"b":enc(x["a"])},{"a":enc(b"changed")},{"a":enc(x["a"]),"b":enc(b"unreviewed")}]:
            with self.subTest(keys=list(mmap)),self.assertRaises((AssertionError,ValueError)):
                digest_map(mmap,{"a":sha(x["a"])})

    def test_unsigned_or_dummy_proof_cannot_enter_production(self):
        from types import SimpleNamespace
        expected={"releaseSource":"a"*40}
        with patch("unit7_stage.subprocess.run",return_value=SimpleNamespace(returncode=1)):
            with self.assertRaisesRegex(ValueError,"existing independent key"):
                verify_owner(Path("/non-secret-test"),expected,None)


if __name__=="__main__":
    unittest.main()
