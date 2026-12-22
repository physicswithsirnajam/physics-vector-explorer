import json, hashlib, sys, zipfile, re
from pathlib import Path, PurePosixPath

pins = (
  ('R4', '2e74b6ba39d3cd698c633022de297dd7bb98bc6326b71e4cf1be8f0924e74e43','PSN_Run14_One_Resource_Entitlement_Migration_Review_R4.zip'),
  ('R5', 'c6603f42b13b8b0417add914c9592bee02ccb2f70e4bcb858b69a39437476111','PSN_Run14_Entitlement_Firebase_Emulator_Verification_R5.zip'),
)
out = []
def sha(data): return hashlib.sha256(data).hexdigest()
for (label, expected, name), arg in zip(pins, sys.argv[1:], strict=True):
    p = Path(arg)
    assert p.name == name and sha(p.read_bytes()) == expected
    with zipfile.ZipFile(p) as z:
        names = z.namelist()
        assert len(set(names)) == len(names) and z.testzip() is None
        assert all(not (PurePosixPath(n).is_absolute() or '..' in PurePosixPath(n).parts or '\\\\' in n) for n in names)
        entries = {}
        for l in z.read('SHA256SUMS').decode().splitlines():
            if not l.strip(): continue
            match = re.fullmatch(r'([a-f0-9]{64}) [ *](.+)', l)
            assert match, l
            h, n = match.groups()
            assert n not in entries and sha(z.read(n)) == h, n
            entries[n] = h
        assert set(entries) == {n for n in names if not n.endswith('/')} - {'SHA256SUMS'}
        assert entries['run14-adapter.mjs'] == 'a956bd5456747b29ad24115dcbe269221a0cb867f84ffcad2a2504bab5be3b9f'
        out.append(dict(archive=name, sha256=expected, verified_members=len(entries), label=label, manifest_entry_names=sorted(entries), adapter_sha256=entries['run14-adapter.mjs'], fresh_library_retrieval=True, hosted_enforcement_verified=False))
print(json.dumps(out,indent=2))
