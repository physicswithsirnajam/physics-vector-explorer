"""Fail-closed H04 profile contracts; synthetic fixtures only, no signing."""
import base64
import unittest
from unittest.mock import patch
import h04_discovery_successor_stage as p

def enc(raw): return base64.b64encode(raw).decode("ascii")

class Site:
    def __init__(self,data): self.data=data
    def __truediv__(self,name):
        raw=self.data[name]
        class Member:
            def read_bytes(self): return raw
        return Member()

class Contract(unittest.TestCase):
    def setUp(self):
        self.raw={f"raw-{i}": f"raw {i}".encode() for i in range(390)}
        self.raw.update({path: ("changed source-only "+path).encode() for path in p.RETAINED_ROUTES})
        self.raw.update({path: ("exact reviewed Git source "+path).encode() for path in p.CHANGES})
        self.old={**self.raw, **{f"ret-{i}":f"retained {i}".encode() for i in range(61)},p.RUNTIME:b"prior registry"}
        for path in p.RETAINED_ROUTES:
            self.old[path]=("prior published "+path).encode()
        for path,(marker,_) in p.INSERTIONS.items():
            self.old[path]=("prior retained HTML "+marker+" suffix").encode()
        self.old_hashes={k:p.sha(v) for k,v in self.old.items()}
        self.expected=dict(self.old_hashes)
        for path,(marker,insert) in p.INSERTIONS.items():
            self.expected[path]=p.sha(self.old[path].replace(marker.encode(),(insert+"\n"+marker).encode()))
        self.retained={k:enc(v) for k,v in self.old.items() if k not in self.raw or self.raw[k]!=v}
        self.pins=patch.multiple(p,PARENT_MAP=p.sha(p.dump(self.old_hashes)),
            OUTPUT_MAP=p.sha(p.dump(self.expected)),RUNTIME_PIN=self.old_hashes[p.RUNTIME],
            SOURCE_BYTES={k:p.sha(self.raw[k]) for k in p.CHANGES},
            OLD_BYTES={k:self.old_hashes[k] for k in p.CHANGES},
            CHANGES={k:self.expected[k] for k in p.CHANGES})
        self.pins.start();self.addCleanup(self.pins.stop)
    def go(self,retained=None,old=None,raw=None):
        raw=self.raw if raw is None else raw
        return p.derive(Site(raw),set(raw),self.old_hashes if old is None else old,
                        self.retained if retained is None else retained)
    def test_exact_two_copy_and_retained_routes(self):
        out,adds=self.go()
        self.assertEqual(len(adds),62);self.assertEqual(len(out),70)
        final={k:p.sha(out[k] if k in out else self.raw[k]) for k in self.expected}
        self.assertEqual(final,self.expected)
        self.assertEqual({k for k in final if final[k]!=self.old_hashes[k]},set(p.CHANGES))
        self.assertTrue(all(p.sha(out[k])==self.old_hashes[k] for k in p.RETAINED_ROUTES))
    def test_wrong_parent_map(self):
        with self.assertRaises(ValueError): self.go(old={**self.old_hashes,p.GUIDE:"f"*64})
    def test_wrong_source_byte(self):
        with self.assertRaises(ValueError): self.go(raw={**self.raw,p.GUIDE:b"wrong"})
    def test_extra_raw_public_path(self):
        with self.assertRaises(ValueError): self.go(raw={**self.raw,"unexpected":b"wrong"})
    def test_missing_or_extra_retained_path(self):
        for bad in [{k:v for k,v in self.retained.items() if k!=p.GUIDE},
                    {**self.retained,"unexpected":enc(b"bad")}]:
            with self.assertRaises(ValueError): self.go(retained=bad)
    def test_tampered_route_and_copy_rejected(self):
        for path in [p.EXAM, *p.RETAINED_ROUTES]:
            with self.assertRaises(ValueError): self.go(retained={**self.retained,path:enc(b"wrong")})
    def test_marker_not_unique_rejected(self):
        path=p.GUIDE;marker=p.INSERTIONS[path][0].encode();raw=marker+marker
        with patch.object(p,"OLD_BYTES",{**p.OLD_BYTES,path:p.sha(raw)}):
            with self.assertRaises(ValueError): p.transform(path,raw)
    def test_other_output_pin_rejected(self):
        with patch.object(p,"OUTPUT_MAP","f"*64):
            with self.assertRaises(ValueError): self.go()
    def test_exact_fresh_owner_statement(self):
        s=p.owner_statement("a"*40,"b"*64,p.PARENT_MANIFEST,self.old_hashes)
        self.assertEqual(s["assetSha256"],self.expected)
        self.assertEqual(s["approvedChangedAssets"],p.CHANGES)
        self.assertEqual(s["expectedPublicArchiveSha256"],p.CANDIDATE)
        self.assertEqual(s["parentPrivateContentCommit"],p.PARENT_CONTENT)
        for source,manifest in [(p.PARENT,p.PARENT_MANIFEST),("a"*40,"f"*64)]:
            with self.assertRaises(ValueError): p.owner_statement(source,"b"*64,manifest,self.old_hashes)

class RawSelection(unittest.TestCase):
    def setUp(self):
        common={f"raw-{i}":str(i) for i in range(388)}
        self.old={**common,**{k:pair[0] for k,pair in p.RAW_DELTA.items() if pair[0] is not None},
                  **{k:pair[0] for k,pair in p.SOURCE_BLOBS.items()}}
        baseline={**self.old,**{k:pair[1] for k,pair in p.RAW_DELTA.items()}}
        self.current={**baseline,**{k:pair[1] for k,pair in p.SOURCE_BLOBS.items()}}
        self.pins=patch.multiple(p,RAW_PARENT_MAP=p.sha(p.dump(self.old)),
            RAW_CURRENT_MAP=p.sha(p.dump(baseline)))
        self.pins.start();self.addCleanup(self.pins.stop)
    def test_selection(self):
        selected,omitted=p.verify_current_raw_selection(self.current)
        self.assertEqual(len(selected),396);self.assertEqual(len(omitted),7)
        self.assertEqual(omitted,set(p.OMITTED));self.assertEqual(set(selected),set(self.old))
        p.verify_projected_raw_selection(selected)
    def test_new_source_mismatch_rejected(self):
        for path in [p.GUIDE,p.EXAM,*p.OMITTED,*p.RETAINED_ROUTES]:
            with self.assertRaises(ValueError):
                p.verify_current_raw_selection({**self.current,path:"bad"})
    def test_extra_and_missing_rejected(self):
        for bad in [{**self.current,"unexpected":"bad"},
                    {k:v for k,v in self.current.items() if k!="raw-1"}]:
            with self.assertRaises(ValueError): p.verify_current_raw_selection(bad)
    def test_wrong_parent_pin_rejected(self):
        with patch.object(p,"RAW_PARENT_MAP","f"*64):
            with self.assertRaises(ValueError): p.verify_current_raw_selection(self.current)
    def test_unfiltered_rejected(self):
        with self.assertRaises(ValueError): p.verify_projected_raw_selection(self.current)
class ComposedSources(unittest.TestCase):
    def test_actual_unit5_compose_order_and_exact_exam_pin(self):
        # Synthetic structural feedback only, no teacher keys or approved private inputs.
        from pathlib import Path
        from compose import BANK, STUDENT, unit5, decode
        import json
        repo=Path(__file__).resolve().parents[3]
        import subprocess
        class HistoricalComposeSite:
            def __truediv__(self,name):
                data=subprocess.check_output(["git","-C",str(repo),"show","ad5e7cedfa8b9fc1547138445bbd226a72c6c0ce:"+name])
                class Member:
                    def read_bytes(self): return data
                    def read_text(self): return data.decode("utf-8")
                return Member()
        historical=HistoricalComposeSite()
        raw={path:(historical/path).read_bytes() for path in (p.GUIDE,p.EXAM)}
        self.assertEqual(p.sha(raw[p.EXAM]),
                         "1bb37cbec30499a3395e5bb43ab4c29317505b80b327265a15da7dd24464a088")
        revision="a"*40
        sets={}
        for label,student in zip(("A","B"),STUDENT,strict=True):
            questions=decode((historical/(BANK+student)).read_bytes())["questions"]
            sets[label]=[dict(id=q["id"],correctOptionId=q["options"][0]["id"],
                              explanation="Synthetic structural fixture only.") for q in questions]
        payload=json.dumps(dict(schema="psn-unit5-feedback-v1",revision=revision,sets=sets)).encode()
        composed=unit5(historical,payload,revision)
        self.assertEqual(len(composed),13)
        self.assertEqual(p.sha(composed[p.EXAM]),
                         "db427423c0ae11ded31b7b4f92435249f57901849435308eeaa98de67a50f99a")
        with self.assertRaisesRegex(ValueError,"Wrong exact H04 source bytes: portal/exam-quick-access.html"):
            p.verify_composed_sources(Site(raw))
        applied={**raw,p.EXAM:composed[p.EXAM]}
        p.verify_composed_sources(Site(applied))
        for path in (p.GUIDE,p.EXAM):
            with self.assertRaisesRegex(ValueError,"Wrong exact H04 source bytes"):
                p.verify_composed_sources(Site({**applied,path:applied[path]+b" "}))

if __name__=="__main__": unittest.main(verbosity=2)
