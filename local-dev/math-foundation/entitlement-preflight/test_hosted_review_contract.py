from datetime import datetime,timezone
import unittest
from hosted_review_contract import validate,EXPECTED


class HostReceiptTests(unittest.TestCase):
    def setUp(self):
        self.p={"project":"dummy-sandbox","origin":"https://preview.example.edu",
                "production_project":"actual-live","production_origin":"https://live.example.edu",
                "approval_reference":"Synthetic test stub, no approval",
                "cost_verified_zero":True,"evidence_revision":"1"*40,"synthetic":True,
                "identity_roles":dict(owner="o",operator="p",observer="s",eligible_fixture="e",denied_fixture="d"),
                "expected_blob_sha256":"a"*64,"rollback_mode":"paused-no-payload"}
        self.now=datetime(2026,1,1,tzinfo=timezone.utc)
        self.rows=[dict(case=k,status=v,payload_sha256="a"*64 if k=="eligible" else None,
            cache_control="private, no-store",captured_at=self.now.isoformat(),origin=self.p["origin"],
            project=self.p["project"],evidence_revision=self.p["evidence_revision"],synthetic=True)
            for k,v in EXPECTED.items()]

    def test_complete_shape_not_enforcement(self):
        r=validate(self.p,self.rows,self.now)
        self.assertTrue(r["all_declared_cases_match"])
        self.assertFalse(r["hosted_enforcement_verified"])
        self.assertFalse(r["production_release_authorized"])
        self.assertFalse(validate(self.p,self.rows[:-1],self.now)["all_declared_cases_match"])

    def test_collapsed_roles_and_same_project_rejected(self):
        self.p["identity_roles"]["observer"]="p"
        with self.assertRaises(ValueError):validate(self.p,self.rows,self.now)
        self.p["identity_roles"]["observer"]="s"
        self.p["project"]=self.p["production_project"]
        with self.assertRaises(ValueError):validate(self.p,self.rows,self.now)

    def test_body_leak_or_cache_or_wrong_revision_rejected(self):
        for key,value in [("payload_sha256","a"*64),("cache_control","public, max-age=600"),("evidence_revision","2"*40)]:
            bad=[{**self.rows[0],key:value},*self.rows[1:]]
            with self.subTest(field=key),self.assertRaises(ValueError):validate(self.p,bad,self.now)

    def test_duplicate_and_stale_rejected(self):
        with self.assertRaises(ValueError):validate(self.p,[*self.rows,self.rows[0]],self.now)
        bad=[{**self.rows[0],"captured_at":"2025-12-30T00:00:00Z"},*self.rows[1:]]
        with self.assertRaises(ValueError):validate(self.p,bad,self.now)

    def test_named_hosted_origin_required(self):
        for origin in ("https://127.0.0.1","https://[::1]","https://test.local",
                       "https://preview.example.edu/","https://preview.example.edu:443"):
            with self.subTest(origin=origin),self.assertRaises(ValueError):
                validate({**self.p,"origin":origin},self.rows,self.now)

    def test_cache_directives_are_exact_and_unambiguous(self):
        for header in ("private, x-no-store","private, no-store, public",
                       "private, no-store, max-age=3600","no-store, no-store"):
            with self.subTest(header=header),self.assertRaises(ValueError):
                validate(self.p,[{**self.rows[0],"cache_control":header},*self.rows[1:]],self.now)

    def test_identity_references_are_strings_and_distinct(self):
        for value in (None,["o"]," o"):
            roles={**self.p["identity_roles"],"observer":value}
            with self.subTest(value=value),self.assertRaises(ValueError):
                validate({**self.p,"identity_roles":roles},self.rows,self.now)
