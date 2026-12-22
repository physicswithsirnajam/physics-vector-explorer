import tempfile
from pathlib import Path
import unittest
from dependency_audit import audit


class AuditTests(unittest.TestCase):
    def test_declared_links_relative_query_fragment_and_project_base(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);(root/'portal').mkdir()
            page=root/'portal/desk.html'
            page.write_text('<a href="./formula.html?rev=4#x">a</a><iframe src="/pilot/portal/formula%2ehtml"></iframe><a href="https://elsewhere.invalid/pilot/portal/formula.html">outside</a>',encoding='utf-8')
            result=audit(root,['portal/formula.html'],['portal/desk.html'],'/pilot/')
            self.assertEqual(len(result['legacy_references']),2)
            self.assertFalse(result['local_reference_clear'])
            page.write_text('<a href="/pilot/portal/authorize.html">b</a>',encoding='utf-8')
            result=audit(root,['portal/formula.html'],['portal/desk.html'],'/pilot/')
            self.assertTrue(result['local_reference_clear'])
            self.assertFalse(result['hosted_enforcement_verified'])
            self.assertFalse(result['deploy_allowed'])

    def test_manifest_link_in_nested_catalogue(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            (root/'catalogue.json').write_text('{"fields":{"resources":[{"href":"./retired.html#y"}]}}')
            self.assertEqual(len(audit(root,['retired.html'],['catalogue.json'])['legacy_references']),1)

    def test_missing_or_invalid_manifest_entry_not_a_pass(self):
        with tempfile.TemporaryDirectory() as d:
            for path in ['not-there.html','../x','https://x/a','/absolute.html']:
                with self.subTest(path=path),self.assertRaises(ValueError):
                    audit(d,['retired.html'],[path])
