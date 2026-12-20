import datetime as dt
import json
from pathlib import Path
import tempfile
import unittest

from audit_journal import run, open_new, _record
from audit_checkpoint import scope, VERSION


class DurableAuditTest(unittest.TestCase):
    def test_disposable_run_and_resume(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'new-audit'
            old = dt.datetime.now(dt.timezone.utc) - dt.timedelta(minutes=5)
            exact = scope('a'*40, 'b'*64, 'c'*64, 'https://example.invalid/', '44', old.isoformat())
            targets = {'public.html': [5, 'a'*64], 'hold': None, 'other': [1, 'b'*64]}
            open_new(path, exact)
            with self.assertRaises(FileExistsError):
                open_new(path, exact)
            passed, missing, reused = run(path, exact, targets, lambda k, v:k=='public.html', 1)
            self.assertEqual((list(passed), missing, reused), (['public.html'], ['hold','other'], 0))
            (path/'segment-interrupted.partial').write_text('truncated')
            calls = []
            def probe(key, expected):
                calls.append(key)
                return True
            passed, missing, reused = run(path, exact, targets, probe, 2)
            self.assertEqual((sorted(passed), missing, reused), (sorted(targets), [], 1))
            self.assertEqual(sorted(calls), ['hold','other'])
            self.assertEqual(passed['hold']['status'], 404)
            with self.assertRaises(ValueError):
                run(path, dict(exact, runId='45'), targets, self.fail)
            self.assertEqual(len(list(path.glob('segment-*.json'))), 3)

    def test_ambiguous_or_freshness_failures(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'new-audit'
            now = dt.datetime.now(dt.timezone.utc)
            exact = scope('a'*40, 'b'*64, 'c'*64, 'https://example.invalid/', '44',
                          (now-dt.timedelta(minutes=180)).isoformat())
            open_new(path, exact)
            name = path/'segment-trial.json'
            stale = {'expected':None,'status':404,'checkedAt':(now-dt.timedelta(minutes=130)).isoformat()}
            _record(name, {'version':VERSION,'scope':exact,'passed':{'deny':stale}})
            with self.assertRaises(FileExistsError):
                _record(name, {})
            self.assertEqual(json.loads(name.read_text())['passed']['deny'], stale)
            self.assertEqual(run(path, exact, {'deny':None}, lambda *args:True, 1)[2], 0)
            _record(path/'segment-future.json', {'version':VERSION,'scope':exact,'passed':{'deny':{
                **stale, 'checkedAt':(now+dt.timedelta(minutes=5)).isoformat()}}})
            with self.assertRaises(ValueError):
                run(path, exact, {'deny':None}, self.fail, 1)


if __name__=='__main__':
    unittest.main()
