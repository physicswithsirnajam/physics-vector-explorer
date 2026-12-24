"""Credential-free regression for the exact Run 15 editorial-only profile."""
import base64
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
from unittest.mock import patch
from types import SimpleNamespace
import unit8_editorial_successor_stage as s

def enc(b): return base64.b64encode(b).decode("ascii")
def shell():
    return b'<html><header class="topbar"><a href="./">Portal</a></header><section id="auth-screen">' + b"".join(
        b'<div id="' + x.encode() + b'"></div>' for x in (
        "panel-login", "panel-signup", "panel-reset", "panel-verify", "login-form",
        "signup-form", "reset-form", "google-signin")) + b'<a href="./privacy.html">Privacy</a></section></html>'

class EditorialStage(TestCase):
    def setUp(self):
        td=TemporaryDirectory(); self.addCleanup(td.cleanup);self.site=Path(td.name)
        self.original={s.LOADER:b"old loader","portal/index.html":shell(),s.RUNTIME:b"unchanged-runtime"}
        self.original.update({f"old{i}.txt":b"old" for i in range(456)})
        self.current={s.LOADER:b"new loader",s.ADDED:b"new editorial asset"}
        self.changes={p:s.sha(b) for p,b in self.current.items()}
        for p,b in self.current.items():self.put(p,b)
        self.old={p:s.sha(b) for p,b in self.original.items()}
        self.retained={p:enc(b) for p,b in self.original.items() if p!=s.LOADER}
        for k,v in {"CHANGES":self.changes,"OLD_LOADER":self.old[s.LOADER],
                    "PARENT_MAP":s.sha(s.dump(self.old)),"OUTPUT_MAP":s.sha(s.dump({**self.old,**self.changes}))}.items():
            change=patch.object(s,k,v);change.start();self.addCleanup(change.stop)
    def put(self,p,b):
        f=self.site/p;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b)
    def derive(self,retained=None,final=None,old=None):
        return s.derive(self.site,set(self.current) if final is None else final,
                        self.old if old is None else old,self.retained if retained is None else retained)
    def test_exact_scope_retention(self):
        out,added=self.derive()
        self.assertEqual(len(out),458)
        self.assertEqual(len(added),458)
        self.assertEqual({**{p:s.sha(b) for p,b in out.items()},**self.changes},{**self.old,**self.changes})
        self.put("old0.txt",self.original["old0.txt"])
        out2,add2=self.derive({p:b for p,b in self.retained.items() if p!="old0.txt"},set(self.current)|{"old0.txt"})
        self.assertNotIn("old0.txt",out2);self.assertNotIn("old0.txt",add2)
    def test_packet_cannot_override_ordinary_edited_source(self):
        for p in self.current:
            with self.assertRaises(ValueError):self.derive({**self.retained,p:enc(b"bad")})
            self.put(p,b"bad")
            with self.assertRaisesRegex(ValueError,"exact editorial source bytes"):self.derive()
            self.put(p,self.current[p])
    def test_extra_missing_mutated_retention_refused(self):
        for bad in ({**self.retained,"extra.txt":enc(b"x")},
                    {p:b for p,b in self.retained.items() if p!="old0.txt"},
                    {**self.retained,"old0.txt":enc(b"x")},
                    {p:b for p,b in self.retained.items() if p!=s.RUNTIME}):
            with self.assertRaises(ValueError):self.derive(bad)
    def test_extra_missing_paths_and_wrong_parent_refused(self):
        for bad in (set(self.current)|{"new.html"},set(self.current)-{s.ADDED}):
            with self.assertRaisesRegex(ValueError,"publication scope"):self.derive(final=bad)
        with self.assertRaisesRegex(ValueError,"predecessor map"):
            self.derive(old={**self.old,s.LOADER:"f"*64})
    def test_wrong_signedout_shell_refused_even_with_fixture_hash(self):
        raw=b"<a href='learn'>Learn</a>"
        old={**self.old,"portal/index.html":s.sha(raw)}
        with patch.object(s,"PARENT_MAP",s.sha(s.dump(old))),patch.object(s,"OUTPUT_MAP",s.sha(s.dump({**old,**self.changes}))):
            with self.assertRaisesRegex(ValueError,"Non-account link"):
                self.derive(old=old,retained={**self.retained,"portal/index.html":enc(raw)})
    def test_no_prior_source_as_successor(self):
        with self.assertRaisesRegex(ValueError,"owner statement inputs"):s.owner_statement(s.PARENT,"b"*64,s.PARENT_MANIFEST,self.old)
    def test_fresh_owner_statement_binds_every_output(self):
        stmt=s.owner_statement("a"*40,"b"*64,s.PARENT_MANIFEST,self.old)
        self.assertEqual(stmt["assetSha256"],{**self.old,**self.changes})
        self.assertEqual(stmt["approvedChangedAssets"],self.changes)
        self.assertEqual(stmt["parentInventorySha256"],s.INVENTORY)
        self.assertEqual(stmt["expectedPublicArchiveSha256"],s.CANDIDATE)
        self.assertEqual(stmt["releaseSource"],"a"*40)
        self.assertIn("exact_representation_and_source_rights",stmt["intent"])
        with self.assertRaisesRegex(ValueError,"owner statement inputs"):
            s.owner_statement("a"*40,"b"*64,"c"*64,self.old)
    def test_fresh_owner_verifier_is_not_bypassed(self):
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
        with self.assertRaisesRegex(ValueError,"Run 15 inventory"):
            s.authenticate_parent(None,None,parent)
    def test_actual_signature_check_rejects_unsigned_fixture(self):
        raw,manifest,parent=self.synthetic_predecessor()
        policy=json.loads(Path(__file__).with_name("cumulative-policy.json").read_bytes())
        with patch.object(s,"INVENTORY",s.sha(raw)),patch.object(s,"PARENT_MANIFEST",s.sha(manifest)),patch.object(s,"read_at",self.policy_read(policy)):
            with self.assertRaisesRegex(ValueError,"signature did not verify"):s.authenticate_parent(None,None,parent)
            with self.assertRaisesRegex(ValueError,"retained Run 15 transport"):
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


class SourcePins(TestCase):
    def test_two_exact_editorial_assets_and_four_immutable_banks(self):
        import hashlib
        repo=Path(__file__).resolve().parents[3]
        for p,pin in s.CHANGES.items():self.assertEqual(s.sha((repo/p).read_bytes()),pin,p)
        banks={"unit-08-v416-topic84-10-original-provisional-ungraded.json":"0f176cc279af5ae6eae4aab822c7b4e1e47914f1",
               "unit-08-v417-topic84-9-original-provisional-ungraded.json":"1f711f5f75f3b1aa391be31b542d1b78b8886ed8",
               "unit-08-v418-topic84-17-original-provisional-ungraded.json":"858bfd6102e1448d0101e4e76ff4f66ea413b804",
               "unit-08-v420-topic84-15-original-provisional-ungraded.json":"1f21644989709e11b83eb1f87edfd148e00706df"}
        all_records={}
        for name,pin in banks.items():
            raw=(repo/"question-bank/grade-11"/name).read_bytes()
            self.assertEqual(hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest(),pin)
            for q in json.loads(raw)["questions"]:all_records[q["id"]]=q
        payload=json.loads((repo/s.ADDED).read_bytes())
        expected=[2,20,21,49,50,56,26,33,34,42]
        self.assertEqual([r["id"] for r in payload["changes"]],[f"PHYS11-U08-T8.4-PARTA-Q{n:02d}" for n in expected])
        for e in payload["changes"]:
            q=all_records[e["id"]]
            self.assertEqual(e["expectedKey"],q["correctOptionId"])
            self.assertEqual(e["expectedOptions"],q["options"])
            for k,v in e["expected"].items():self.assertEqual(q[k],v)
            self.assertEqual(set(e["replacement"]),{"stem","explanation","fourOptionScientificRationales"})
            self.assertFalse(q.get("stimulusSetId"))
            self.assertEqual(e["replacement"]["explanation"],next(x["rationale"] for x in e["replacement"]["fourOptionScientificRationales"] if x["provisionalCorrect"]))

if __name__=="__main__":main()
