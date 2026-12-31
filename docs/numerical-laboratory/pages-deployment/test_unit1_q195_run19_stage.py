import base64
import json
import subprocess
import unittest
from pathlib import Path
from unittest.mock import patch

import unit1_q195_run19_stage as p

def enc(v): return base64.b64encode(v).decode()
class MemoryPath:
    def __init__(self, values, key=""):
        self.values, self.key = values, key
    def __truediv__(self, key): return MemoryPath(self.values, key)
    def read_bytes(self): return self.values[self.key]

class Contract(unittest.TestCase):
    def setUp(self):
        self.raw = {f"raw-{i}": f"raw{i}".encode() for i in range(392)}
        r6 = {k: ("live R6 "+k).encode() for k in p.R6_CHANGES}
        h04 = {k: ("live H04 "+k).encode() for k in p.H04_CHANGES}
        self.raw.update({**r6, **h04, p.COPY:b"old bank"})
        self.assertEqual(len(self.raw),398)
        self.paths = set(self.raw)
        generated = {f"ret-{i}": f"ret{i}".encode() for i in range(61)}
        generated[p.RUNTIME] = b"retained registry"
        self.old = {k:p.sha(v) for k,v in {**self.raw, **generated}.items()}
        self.new = b"new bank only"; self.expected = {**self.old,p.COPY:p.sha(self.new)}
        self.source = {**self.raw,p.COPY:self.new}
        drift = {"portal/index.html", *h04}
        for k in drift: self.source[k] = ("ordinary source "+k).encode()
        self.retained = {k:enc(v) for k,v in {**generated, **{k:self.raw[k] for k in drift}}.items()}
        self.site = MemoryPath(self.source)
        pins = patch.multiple(p, PARENT_MAP=p.sha(p.dump(self.old)),
            OUTPUT_MAP=p.sha(p.dump(self.expected)), OLD_COPY=self.old[p.COPY],
            NEW_COPY=self.expected[p.COPY], CHANGES={p.COPY:self.expected[p.COPY]},
            RUNTIME_PIN=self.old[p.RUNTIME],
            R6_CHANGES={k:self.old[k] for k in r6}, H04_CHANGES={k:self.old[k] for k in h04})
        pins.start(); self.addCleanup(pins.stop)
    def go(self, old=None, retained=None, paths=None):
        return p.derive(self.site,self.paths if paths is None else paths,
            self.old if old is None else old,self.retained if retained is None else retained)
    def test_exact_460_output_and_ordinary_bank(self):
        out,add=self.go()
        self.assertEqual(len(add),62); self.assertEqual(len(self.expected),460)
        self.assertNotIn(p.COPY,out)
        self.assertEqual({k:p.sha(out[k] if k in out else self.source[k]) for k in self.expected},self.expected)
    def test_bank_override_forbidden(self):
        with self.assertRaises(ValueError): self.go(retained={**self.retained,p.COPY:enc(self.new)})
    def test_wrong_ordinary_bank_and_parent_rejected(self):
        self.source[p.COPY]=b"wrong"
        with self.assertRaises(ValueError): self.go()
        self.source[p.COPY]=self.new
        with self.assertRaises(ValueError): self.go(old={**self.old,p.COPY:"f"*64})
    def test_retained_h04_and_r6_fail_closed(self):
        for k in ["portal/index.html", *p.H04_CHANGES]:
            with self.assertRaises(ValueError): self.go(retained={x:v for x,v in self.retained.items() if x!=k})
            with self.assertRaises(ValueError): self.go(retained={**self.retained,k:enc(b"wrong")})
        for k in set(p.R6_CHANGES)-{"portal/index.html"}:
            self.source[k]=b"wrong"
            with self.assertRaises(ValueError):self.go()
            self.source[k]=self.raw[k]
    def test_registry_and_scope_fail_closed(self):
        with self.assertRaises(ValueError):self.go(retained={**self.retained,p.RUNTIME:enc(b"wrong")})
        with self.assertRaises(ValueError):self.go(paths=self.paths-{"raw-1"})
        with self.assertRaises(ValueError):self.go(retained={**self.retained,"extra":enc(b"wrong")})
    def test_raw_reverse_delta_and_dormant_exclusion(self):
        raw={f"source-{i}":("a"*40) for i in range(395)}
        raw[p.COPY]=p.NEW_BLOB
        dormant={f"dormant-{i}":"b"*40 for i in range(7)}
        included={**raw,**dormant}
        before={**included,p.COPY:p.OLD_BLOB}
        with patch.multiple(p,OMITTED=dormant,RAW_CURRENT_MAP=p.sha(p.dump(included)),
                            RAW_PROJECTED_MAP=p.sha(p.dump(raw))):
            with patch.object(p,"verify_r6_raw",return_value=({},set(dormant))) as verify:
                self.assertEqual(p.verify_current_raw_selection(included),(raw,set(dormant)))
                verify.assert_called_once_with(before)
                p.verify_projected_raw_selection(raw)
            for wrong in [{**included,p.COPY:p.OLD_BLOB},{**included,"extra":"c"*40}]:
                with self.assertRaises(ValueError):p.verify_current_raw_selection(wrong)
            with self.assertRaises(ValueError):p.verify_projected_raw_selection(included)
    def test_owner_statement_exact_parent_and_single_change(self):
        st=p.owner_statement("a"*40,"b"*64,p.PARENT_MANIFEST,self.old)
        self.assertEqual(st["parentReleaseSource"],p.PARENT)
        self.assertEqual(st["parentPrivateContentCommit"],p.PARENT_CONTENT)
        self.assertEqual(st["approvedChangedAssets"],p.CHANGES)
        self.assertEqual(st["assetSha256"],self.expected)
        self.assertEqual(st["expectedPublicArchiveSha256"],p.CANDIDATE)
        with self.assertRaises(ValueError):p.owner_statement(p.PARENT,"b"*64,p.PARENT_MANIFEST,self.old)
        with self.assertRaises(ValueError):p.owner_statement("a"*40,"b"*64,"c"*64,self.old)
    def test_wrong_parent_transport_fails_before_signature(self):
        with self.assertRaises(ValueError):
            p.authenticate_parent(None,"a"*40,{"inventory":enc(b"wrong"),"manifest":enc(b"wrong"),"signature":enc(b"wrong"),"contentCommit":p.PARENT_CONTENT})

def check_exact_bank(data):
    if p.sha(data)!=p.NEW_COPY: raise AssertionError("Wrong exact approved Unit 1 bank")
    bank=json.loads(data)
    records=bank["questions"]
    if len(records)!=275 or len({q["id"] for q in records})!=275: raise AssertionError("Changed Unit 1 identity count")
    q=next(q for q in records if q["id"]=="XI-U01-MCQ-0195")
    if q["sourceQuestionNumber"]!=195 or q["correctOptionId"]!="B" or not q["active"] or len(q["options"])!=4:
        raise AssertionError("Changed Q195 identity/key/availability")
    if not q["explanation"].strip() or not q["explanationHtml"].strip():
        raise AssertionError("Missing approved explanations")

class CommittedSource(unittest.TestCase):
    def test_current_exact_bank_and_raw_scope(self):
        repo=Path(__file__).resolve().parents[3]
        check_exact_bank((repo/p.COPY).read_bytes())
        policy=Path(__file__).with_name("exclude.txt").read_text(encoding="utf-8")
        rules=[l for l in policy.splitlines() if l and not l.startswith("#")]
        tree=subprocess.check_output(["git","-C",str(repo),"ls-tree","-rz","--full-tree","HEAD"])
        included={}
        for record in tree.split(b"\0"):
            if not record: continue
            fields, filename=record.split(b"\t",1)
            mode,kind,blob=fields.decode("ascii").split()
            path=filename.decode("utf-8")
            if any(path.startswith(rule) if rule.endswith("/") else path==rule for rule in rules): continue
            self.assertEqual(kind,"blob"); self.assertIn(mode,{"100644","100755"})
            included[path]=blob
        projected,omitted=p.verify_current_raw_selection(included)
        self.assertEqual(len(projected),396);self.assertEqual(len(omitted),7)
        p.verify_projected_raw_selection(projected)
        for altered in [{**included,p.COPY:p.OLD_BLOB},{**included,"unexpected":"f"*40}]:
            with self.assertRaises(ValueError):p.verify_current_raw_selection(altered)

if __name__=="__main__":
    # Generic packaging CI keeps this historical exact release contract reusable.
    # The exact committed-source lease is a separate pre-signing, one-version check.
    import sys
    loader=unittest.defaultTestLoader
    suite=loader.loadTestsFromTestCase(Contract)
    if sys.argv[1:]==["--verify-exact-source"]:
        suite.addTests(loader.loadTestsFromTestCase(CommittedSource))
    elif sys.argv[1:]:
        raise SystemExit("Usage: test_unit1_q195_run19_stage.py [--verify-exact-source]")
    raise SystemExit(not unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful())
