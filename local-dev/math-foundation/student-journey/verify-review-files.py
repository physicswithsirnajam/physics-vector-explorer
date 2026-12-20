"""Fail before starting a downloaded private preview with incomplete local files."""
import hashlib
from pathlib import Path, PurePosixPath
import re
import sys

root=Path(sys.argv[1]).resolve(strict=True)
manifest=root/'SHA256SUMS'
seen=set()
for line in manifest.read_text(encoding='utf-8').splitlines():
    expected,sep,name=line.partition('  ')
    rel=PurePosixPath(name)
    if sep!='  ' or not re.fullmatch('[0-9a-f]{64}',expected) or not name or '\\' in name or ':' in name or str(rel)!=name or rel.is_absolute() or '..' in rel.parts or name in seen:
        raise SystemExit('Invalid preview manifest entry.')
    p=root.joinpath(*rel.parts)
    if not p.is_file() or not p.resolve(strict=True).is_relative_to(root) or any(q.is_symlink() for q in [p,*list(p.parents)[:len(rel.parts)-1]]) or hashlib.sha256(p.read_bytes()).hexdigest()!=expected:
        raise SystemExit('Private preview file missing or changed: '+name)
    seen.add(name)
required={'public-run14.tar','START-V1-REVIEW.cmd','preview/student-journey/serve-cohort.py','preview/student-journey/verify-review-files.py','overlays/portal/psn-private-later-shell.js'}
actual={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and p!=manifest}
if not required<=seen or seen!=actual:
    raise SystemExit('Private preview folder does not match its manifest. Extract it into a new folder.')
print(f'{len(seen)} private preview files verified. This does not authorize publication.')
