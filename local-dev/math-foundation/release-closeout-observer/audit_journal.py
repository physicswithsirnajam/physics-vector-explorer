"""Review-only durable journal for the read-only release audit.

Only the operator's local, trusted output directory may be used. This file
writes no provider state and cannot authorize a change or prove completion.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
import datetime as dt
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[3] /
                      'docs/numerical-laboratory/pages-deployment'))
from audit_checkpoint import VERSION, read_checkpoint

FORMAT = 'psn-read-only-audit-journal/1'


def open_new(directory, scope):
    directory.mkdir(exist_ok=False)
    _record(directory / 'scope.json', {'format': FORMAT, 'scope': scope})


def _record(path, data):
    # Atomic publication without replacing an earlier successful row.
    temporary = path.with_suffix('.partial')
    payload = json.dumps(data, sort_keys=True, separators=(',', ':')) + '\n'
    with temporary.open('x', encoding='utf-8') as stream:
        stream.write(payload)
        stream.flush()
        import os
        os.fsync(stream.fileno())
    # Atomic no-overwrite hard link on the same filesystem; a crash before
    # linking leaves only a .partial, which is intentionally never reused.
    path.hardlink_to(temporary)
    temporary.unlink()


def run(directory, scope, targets, probe, workers=8):
    if type(workers) is not int or not 1 <= workers <= 12:
        raise ValueError('Use 1–12 workers')
    if directory.is_symlink() or not directory.is_dir():
        raise ValueError('Expected a trusted local directory')
    if json.loads((directory / 'scope.json').read_text()) != {'format': FORMAT, 'scope': scope}:
        raise ValueError('Journal scope does not match the verified release')
    prior = {}
    for file in directory.glob('segment-*.json'):
        if file.is_symlink() or not file.is_file():
            raise ValueError('Expected regular local evidence file')
        for key, value in read_checkpoint(file, scope, targets).items():
            if key not in prior or prior[key]['checkedAt'] < value['checkedAt']:
                prior[key] = value
    succeeded = dict(prior)
    failed = []
    remaining = sorted(set(targets) - prior.keys())
    def work(key):
        expected = targets[key]
        try:
            ok = probe(key, expected)
        except (OSError, TimeoutError):
            ok = False
        if ok is not True:
            return key, None
        return key, {'expected': expected, 'status': 404 if expected is None else 200,
                     'checkedAt': dt.datetime.now(dt.timezone.utc).isoformat()}
    # Separate file per observed success. A run never claims completion until
    # every required inventory and denial target has fresh exact evidence.
    import uuid
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for future in as_completed([pool.submit(work, key) for key in remaining]):
            key, row = future.result()
            if row is None:
                failed.append(key)
                continue
            _record(directory / f'segment-{uuid.uuid4().hex}.json',
                    {'version': VERSION, 'scope': scope, 'passed': {key: row}})
            succeeded[key] = row
    return succeeded, sorted(failed), len(prior)
