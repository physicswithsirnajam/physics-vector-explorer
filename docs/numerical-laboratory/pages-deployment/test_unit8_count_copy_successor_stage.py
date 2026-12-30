"""Risk-based exact count-copy successor contract tests, private data unnecessary."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import base64
import unit8_count_copy_successor_stage as s

def enc(b): return base64.b64encode(b).decode("ascii")
class Contract(unittest.TestCase):
    def setUp(self):
        self.temp=TemporaryDirectory(); self.addCleanup(self.temp.cleanup)
        self.site=Path(self.temp.name)
        self.oldcopy=b"forty-seven intact sets"
        self.newcopy=b"forty-six intact sets"
        self.shell=b"<html>synthetic unchanged shell</html>"
        self.runtime=b"synthetic exact runtime bytes"
        self.other={f"asset/{i:03}.js":f"retained-{i}".encode() for i in range(457)}
        self.old={s.COPY:s.sha(self.oldcopy),"portal/index.html":s.sha(self.shell),s.RUNTIME:s.sha(self.runtime),**{k:s.sha(v) for k,v in self.other.items()}}
        self.output={**self.old,s.COPY:s.sha(self.newcopy)}
        self.raw={s.COPY:s.NEW_BLOB,**{f"p/{i:03}":"f"*40 for i in range(395)}}
        norm={**self.raw,s.COPY:s.OLD_BLOB}
        self.patches=patch.multiple(s,OLD_COPY=s.sha(self.oldcopy),NEW_COPY=s.sha(self.newcopy),
            PARENT_MAP=s.sha(s.dump(self.old)),OUTPUT_MAP=s.sha(s.dump(self.output)),
            RAW_MAP=s.sha(s.dump(norm)),CHANGES={s.COPY:s.sha(self.newcopy)})
        self.patches.start();self.addCleanup(self.patches.stop)
        check=patch.object(s,"verify_html");check.start();self.addCleanup(check.stop)
        for p,b in {s.COPY:self.newcopy,"portal/index.html":self.shell,**self.other}.items():
            f=self.site/p;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b)
        self.final=set(self.old)-{s.RUNTIME};self.retain={s.RUNTIME:enc(self.runtime)}
    def test_exact_raw_and_derived_output(self):
        s.verify_raw_git_map(self.raw)
        output,add=s.derive(self.site,self.final,self.old,self.retain)
        self.assertEqual(output,{s.RUNTIME:self.runtime});self.assertEqual(add,{s.RUNTIME})
    def test_wrong_raw_paths_blobs_and_old_copy(self):
        for mutation in ({**self.raw,s.COPY:s.OLD_BLOB},{**self.raw,"extra":"f"*40},
                         {**self.raw,"p/000":"e"*40},{k:v for k,v in self.raw.items() if k!="p/000"}):
            with self.assertRaises(ValueError):s.verify_raw_git_map(mutation)
    def test_wrong_parent_and_public_scope(self):
        for old,final in (({**self.old,"extra":"0"*64},self.final),(self.old,self.final|{"extra"}),
                         (self.old,self.final-{s.COPY}),({**self.old,"asset/000.js":"0"*64},self.final)):
            with self.assertRaises(ValueError):s.derive(self.site,final,old,self.retain)
    def test_retained_tamper_override_and_missing(self):
        for retained in ({},{s.RUNTIME:enc(b"changed")},{**self.retain,s.COPY:enc(self.newcopy)},
                         {**self.retain,"asset/000.js":enc(self.other["asset/000.js"])}):
            with self.assertRaises(ValueError):s.derive(self.site,self.final,self.old,retained)
    def test_wrong_selected_copy_refused(self):
        (self.site/s.COPY).write_bytes(self.oldcopy)
        with self.assertRaises(ValueError):s.derive(self.site,self.final,self.old,self.retain)
    def test_fresh_exact_owner_statement(self):
        d=s.owner_statement("1"*40,"2"*64,s.PARENT_MANIFEST,self.old)
        self.assertEqual(d["assetSha256"],self.output);self.assertEqual(d["approvedChangedAssets"],s.CHANGES)
        self.assertEqual(d["profile"],s.SCHEMA);self.assertEqual(d["parentPrivateContentCommit"],s.PARENT_CONTENT)
        for rev,manifest in ((s.PARENT,s.PARENT_MANIFEST),("1"*40,"0"*64)):
            with self.assertRaises(ValueError):s.owner_statement(rev,"2"*64,manifest,self.old)
    def test_wrong_transport_packet_or_schema(self):
        for data,pin in ((b"{}", "0"*64),(b"{}",s.sha(b"{}"))):
            with self.assertRaises(ValueError):s.approved_overlay(repo=None,source_tree=None,site=self.site,source="1"*40,
                packet=data,transport_pin=pin,staged_unit1=None,unit1_pin="2"*64,register=None,
                final_paths=self.final,included=self.raw)
if __name__=="__main__":unittest.main()
