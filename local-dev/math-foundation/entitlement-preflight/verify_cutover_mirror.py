"""Read-only evidence check for the two exact local entitlement rehearsal states."""
import argparse,json
from hashlib import sha256
from pathlib import Path

EXPECTED='0897c414e38fc6c9c1a048c603ec4a99b4c3550c9af68b7107e6389c78894693'
ENTRY='portal/unit-02-resource-access.html'
OLD='portal/unit-02-formula-sheet.html'

def run(root, receipt):
    if (receipt['source_archive']!=EXPECTED or not receipt['no_real_resource_payload']
        or receipt['hosted_verified'] is not False or receipt['deploy_allowed'] is not False
        or receipt['total_references']!=10 or len(receipt['reference_rewrites'])!=5):
        raise ValueError('Unexpected scope; local evidence cannot grant deployment')
    inventories={}
    for mode in ('cutover','paused'):
        path=root/mode
        if path.is_symlink() or not path.is_dir():
            raise ValueError('Use the exact local rehearsal outputs')
        rows={}
        for entry in path.rglob('*'):
            if entry.is_symlink(): raise ValueError('Unexpected symbolic link')
            if entry.is_file(): rows[entry.relative_to(path).as_posix()]=sha256(entry.read_bytes()).hexdigest()
        if (len(rows)!=459 or rows!=receipt['scopes'][mode]['files'] or OLD in rows or ENTRY not in rows
            or not receipt['scopes'][mode]['sign_in_unchanged']):
            raise ValueError('Rehearsal tree is incomplete or outside reviewed bytes: '+mode)
        inventories[mode]=rows
    c,r=inventories['cutover'],inventories['paused']
    if set(c)!=set(r) or {p for p in c if c[p]!=r[p]}!={ENTRY}:
        raise ValueError('Paused rollback may differ from the rehearsal only at the generic entry')
    return {'files_each':459,'same_signin_bytes':c['portal/index.html']==r['portal/index.html'],'only_mode_change':ENTRY,
            'legacy_absent_in_both_local_trees':True,'separate_provider_verification_required':True,'hosted_verified':False,'deploy_allowed':False}
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('root',type=Path);p.add_argument('manifest',type=Path);a=p.parse_args()
    print(json.dumps(run(a.root,json.loads(a.manifest.read_text())),indent=2))
