"""Credential-free regression for the exact Run 14 return-only profile."""
import base64
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
from unittest.mock import patch
from types import SimpleNamespace
import return_only_successor_stage as s

def enc(b): return base64.b64encode(b).decode("ascii")
def shell():
    return b'<html><header class="topbar"><a href="./">Portal</a></header><section id="auth-screen">' + b"".join(
        b'<div id="' + x.encode() + b'"></div>' for x in (
        "panel-login", "panel-signup", "panel-reset", "panel-verify", "login-form",
        "signup-form", "reset-form", "google-signin")) + b'<a href="./privacy.html">Privacy</a></section></html>'

class ReturnStage(TestCase):
    def setUp(self):
        td=TemporaryDirectory(); self.addCleanup(td.cleanup); self.site=Path(td.name)
        self.original={f"sim{i}.html":f"<html><head></head><body>Model {i}</body></html>".encode() for i in range(30)}
        self.original.update({"portal/index.html":shell(),s.RUNTIME:b"unchanged-runtime"})
        self.original.update({f"old{i}.txt":b"old" for i in range(427)})
        self.current={p:b.replace(s.HEAD,s.STYLE+s.HEAD).replace(s.CLOSE,s.NAV+s.CLOSE) for p,b in self.original.items() if p.startswith("sim")}
        self.anchors={p:dict(old=s.sha(self.original[p]),new=s.sha(b)) for p,b in self.current.items()}
        self.changes={p:x["new"] for p,x in self.anchors.items()}
        for p,b in self.current.items():self.put(p,b)
        self.old={p:s.sha(b) for p,b in self.original.items()}
        self.retained={p:enc(b) for p,b in self.original.items() if p not in self.current}
        self.patch_a=patch.object(s,"ANCHORS",self.anchors);self.patch_a.start();self.addCleanup(self.patch_a.stop)
        self.patch_c=patch.object(s,"CHANGES",self.changes);self.patch_c.start();self.addCleanup(self.patch_c.stop)
    def put(self,p,b):
        f=self.site/p;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b)
    def derive(self, retained=None, final=None, old=None):
        return s.derive(self.site, set(self.current) if final is None else final,
                        self.old if old is None else old, self.retained if retained is None else retained)
    def test_scope_and_exact_retention(self):
        out,added=self.derive()
        self.assertEqual(len(out),459)
        self.assertEqual(len(added),429)
        self.assertEqual({p:s.sha(b) for p,b in out.items()},{**self.old,**self.changes})
        # Reuse old paths where exact source bytes match; no unnecessary copy.
        self.put("old0.txt", self.original["old0.txt"])
        out2,add2=self.derive({p:b for p,b in self.retained.items() if p!="old0.txt"},
                             set(self.current)|{"old0.txt"})
        self.assertNotIn("old0.txt",out2);self.assertNotIn("old0.txt",add2)
    def test_extra_missing_mutated_retention_refused(self):
        for bad in ({**self.retained,"extra.txt":enc(b"x")},
                    {p:b for p,b in self.retained.items() if p!="old0.txt"},
                    {**self.retained,"old0.txt":enc(b"x")}):
            with self.subTest(bad=len(bad)),self.assertRaises(ValueError):self.derive(bad)
    def test_extra_and_missing_public_paths_refused(self):
        for bad in (set(self.current)|{"new.html"},set(self.current)-{"sim0.html"}):
            with self.assertRaisesRegex(ValueError,"publication scope"):self.derive(final=bad)
    def test_model_and_link_mutation_refused(self):
        for bad in (self.current["sim0.html"].replace(b"Model",b"Changed"),
                    self.current["sim0.html"].replace(b"./portal/",b"./portal/simulations.html"),
                    self.current["sim0.html"].replace(s.STYLE,b""),
                    self.current["sim0.html"].replace(s.STYLE,s.STYLE+s.STYLE),
                    self.current["sim0.html"].replace(s.STYLE,s.STYLE.replace(b"44px",b"1px"))):
            self.put("sim0.html",bad)
            with self.assertRaisesRegex(ValueError,"return-only bytes"):self.derive()
    def test_wrong_predecessor_anchor_refused(self):
        with self.assertRaisesRegex(ValueError,"return-only bytes"):
            self.derive(old={**self.old,"sim0.html":"f"*64})
    def test_bad_signedout_shell_refused_even_if_expected_hash(self):
        old={**self.old,"portal/index.html":s.sha(b"<a href='learn'>Learn</a>")}
        retained={**self.retained,"portal/index.html":enc(b"<a href='learn'>Learn</a>")}
        with self.assertRaisesRegex(ValueError,"Non-account link"):self.derive(old=old,retained=retained)
    def test_transport_pin_and_map_refused(self):
        kw=dict(repo=None,source_tree=None,site=None,source="a"*40,staged_unit1=None,
                unit1_pin="b"*64,register=None,final_paths=None,included={})
        with self.assertRaisesRegex(ValueError,"signed transport"):
            s.approved_overlay(packet=b"{}",transport_pin="f"*64,**kw)
        data=s.dump(dict(schema=s.SCHEMA,revision="a"*40,predecessor={},retained={},proof=None))
        with self.assertRaisesRegex(ValueError,"public Git map"):
            s.approved_overlay(packet=data,transport_pin=s.sha(data),**kw)
    def synthetic_predecessor(self):
        pins={k:"a"*64 for k in ("unit1_projection_sha256","unit5_feedback_sha256","laboratory_expansion_sha256")}
        raw=s.dump(dict(commit=s.PARENT,archive={"sha256":s.ARCHIVE},files=self.old,content_pins=pins))
        m=s.dump(dict(schema="psn-pages-cumulative-v1",source_revision=s.PARENT,
                      inventory_sha256=s.sha(raw),inputs={n:"a"*64 for n in ("unit1.json","unit5.json","expansion.json")}))
        return raw,m,{"inventory":enc(raw),"manifest":enc(m),"signature":enc(b"\0"*64),"contentCommit":s.PARENT_CONTENT}
    def policy_read(self, policy):
        key=Path(__file__).with_name("cumulative-trusted.pem").read_bytes()
        return lambda repo,source,n: key if n=="cumulative-trusted.pem" else s.dump(policy)
    def test_unsigned_predecessor_and_wrong_pin_refused(self):
        _,_,parent=self.synthetic_predecessor()
        with self.assertRaisesRegex(ValueError,"Run 14 inventory"):
            s.authenticate_parent(None,None,parent)
    def test_actual_signature_check_rejects_unsigned_fixture(self):
        raw,manifest,parent=self.synthetic_predecessor()
        policy=json.loads(Path(__file__).with_name("cumulative-policy.json").read_bytes())
        with patch.object(s,"INVENTORY",s.sha(raw)),patch.object(s,"PARENT_MANIFEST",s.sha(manifest)),patch.object(s,"read_at",self.policy_read(policy)):
            with self.assertRaisesRegex(ValueError,"signature did not verify"):s.authenticate_parent(None,None,parent)
            with self.assertRaisesRegex(ValueError,"retained Run 14 transport"):
                s.authenticate_parent(None,None,{**parent,"contentCommit":"f"*40})
    def test_revoked_commit_and_manifest_refused_before_verifier(self):
        raw,manifest,parent=self.synthetic_predecessor()
        policy=json.loads(Path(__file__).with_name("cumulative-policy.json").read_bytes())
        variants=[({**policy,"revoked_commits":[s.PARENT_CONTENT]},"commit is revoked"),
                  ({**policy,"revoked_manifests":[s.sha(manifest)]},"manifest revoked")]
        for revoked,expected in variants:
            with patch.object(s,"INVENTORY",s.sha(raw)),patch.object(s,"PARENT_MANIFEST",s.sha(manifest)),patch.object(s,"read_at",self.policy_read(revoked)),patch.object(s,"verified_manifest") as verifier:
                with self.assertRaisesRegex(ValueError,expected):s.authenticate_parent(None,None,parent)
                verifier.assert_not_called()
    def test_fresh_owner_statement_binds_every_output(self):
        stmt=s.owner_statement("a"*40,"b"*64,s.PARENT_MANIFEST,self.old)
        self.assertEqual(stmt["assetSha256"],{**self.old,**self.changes})
        self.assertEqual(stmt["approvedChangedAssets"],self.changes)
        self.assertEqual(stmt["parentInventorySha256"],s.INVENTORY)
        self.assertEqual(stmt["expectedPublicArchiveSha256"],s.CANDIDATE)
        self.assertEqual(stmt["releaseSource"],"a"*40)
        with self.assertRaisesRegex(ValueError,"owner statement inputs"):
            s.owner_statement("a"*40,"b"*64,"c"*64,self.old)
    def test_fresh_owner_verifier_is_not_bypassed(self):
        # This is a mock boundary test, not an owner-signature success.
        records=[{"id":str(i)} for i in range(112)]
        data=s.dump(dict(schema=s.SCHEMA,revision="a"*40,predecessor={},retained=self.retained,proof=None))
        kw=dict(repo=None,source_tree=self.site,site=self.site,source="a"*40,packet=data,transport_pin=s.sha(data),
                staged_unit1=None,unit1_pin="b"*64,register=None,final_paths=set(self.current),included={})
        with patch.object(s,"RAW_MAP",s.sha(s.dump({}))),patch.object(s,"authenticate_parent",return_value=(self.old,s.PARENT_MANIFEST)),patch.object(s,"list_records",return_value=records),patch.object(s.subprocess,"check_output",return_value=s.dump(records[:15])),patch.object(s.subprocess,"run",return_value=SimpleNamespace(returncode=1)) as verify:
            with self.assertRaisesRegex(ValueError,"Fresh exact owner approval"):s.approved_overlay(**kw)
            self.assertIn("owner-proof.cjs",str(verify.call_args.args[0]))
            sent=json.loads(verify.call_args.kwargs["input"])
            self.assertIsNone(sent["proof"])
            self.assertEqual(sent["expected"]["assetSha256"],{**self.old,**self.changes})

    def test_source_revision_profile_and_duplicate_fields_refused(self):
        kw=dict(repo=None,source_tree=None,site=None,source="a"*40,staged_unit1=None,
                unit1_pin="b"*64,register=None,final_paths=None,included={})
        with patch.object(s,"RAW_MAP",s.sha(s.dump({}))),patch.object(s,"authenticate_parent") as auth:
            for data in (dict(schema="wrong-profile",revision="a"*40,predecessor={},retained={},proof=None),
                         dict(schema=s.SCHEMA,revision="c"*40,predecessor={},retained={},proof=None)):
                raw=s.dump(data)
                with self.assertRaisesRegex(ValueError,"public Git map"):
                    s.approved_overlay(packet=raw,transport_pin=s.sha(raw),**kw)
            raw=b'{"schema":"x","revision":"a","predecessor":{},"retained":{"dup":"a","dup":"b"},"proof":null}'
            with self.assertRaisesRegex(ValueError,"Duplicate JSON"):
                s.approved_overlay(packet=raw,transport_pin=s.sha(raw),**kw)
            auth.assert_not_called()
    def test_wrong_current_trusted_transport_key_rejected(self):
        raw,manifest,parent=self.synthetic_predecessor()
        policy=json.loads(Path(__file__).with_name("cumulative-policy.json").read_bytes())
        with patch.object(s,"INVENTORY",s.sha(raw)),patch.object(s,"PARENT_MANIFEST",s.sha(manifest)),patch.object(s,"read_at",self.policy_read({**policy,"trusted_key_sha256":"f"*64})),patch.object(s,"verified_manifest") as verifier:
            with self.assertRaisesRegex(ValueError,"approved bytes"):s.authenticate_parent(None,None,parent)
            verifier.assert_not_called()

if __name__=="__main__":main()
