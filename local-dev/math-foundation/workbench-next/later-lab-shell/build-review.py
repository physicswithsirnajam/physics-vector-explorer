"""Generate strictly pinned private overlay files and a 24-record later-unit audit from exact public input."""
import argparse, csv, hashlib, json
from pathlib import Path
from urllib.parse import urlsplit
p=argparse.ArgumentParser()
p.add_argument('signed_public_site',type=Path);p.add_argument('fresh_overlay',type=Path)
a=p.parse_args(); here=Path(__file__).parent
routes=json.loads((here/'routes.json').read_text())
base=(a.signed_public_site/'portal').resolve()
proof=[]
for n,r in routes.items():
 raw=(base/n).read_bytes()
 assert hashlib.sha256(raw).hexdigest()==r['pageSHA256'],f'Wrong source bytes: {n}'
 s=raw.decode('utf8')
 marker='<main>' if r.get('implicitMain') is True else '</style>' if r.get('implicitHead') is True else '</head>'
 assert s.count(marker)==1,f'Invalid expected HTML entry structure: {n}'
 end=s.index(marker)+(len(marker) if r.get('implicitHead') is True else 0)
 include='<link rel="stylesheet" href="psn-private-later-shell.css"><script src="psn-private-later-shell.js" defer></script>'
 updated=s[:end]+include+s[end:]
 # Verify the sole byte change is inserting the new local presentation files.
 assert (updated[:end]+updated[end+len(include):]).encode('utf8')==raw
 s=updated
 proof.append((n,s))
register=here.parents[3]/'quality/governance/LAB_RENOVATION_ACTIVITY_REGISTER.csv'
rows=list(csv.DictReader(register.open(encoding='utf8')))
rows=[r for r in rows if int(r['unit']) in range(7,11)]
assert len(rows)==24 and len({r['id'] for r in rows})==24
targets={i for r in routes.values() for i in [r['id'],*r.get('additionalIds',[])]}
assert targets <= {r['id'] for r in rows}
a.fresh_overlay.mkdir(parents=False,exist_ok=False)
destination=a.fresh_overlay/'portal';destination.mkdir()
for name,body in proof: (destination/name).write_text(body,encoding='utf8',newline='')
(destination/'psn-private-later-shell.js').write_text('globalThis.PsnPrivateLaterLab='+json.dumps(routes,ensure_ascii=False)+';\n'+(here/'shell.js').read_text(),encoding='utf8')
(destination/'psn-private-later-shell.css').write_bytes((here/'shell.css').read_bytes())
with (a.fresh_overlay/'PRIVATE_ROUTE_AUDIT.csv').open('x',encoding='utf8') as f:
 w=csv.writer(f);w.writerow(('id','unit','canonical_path','source_public_file_exists','prior_record_status','current_adapter_scope'))
 for r in rows:
  path=urlsplit(r['canonical_path']).path
  assert path.startswith('portal/') and (a.signed_public_site/path).is_file()
  w.writerow((r['id'],r['unit'],r['canonical_path'],True,r['renovation_state'],'mounted_private' if r['id'] in targets else 'retained_unchanged_not_retested'))
print(f'24 later activity paths audited; {len(proof)} private adapter pages for {len(targets)} activity IDs; {24-len(targets)} unchanged IDs.')
