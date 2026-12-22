"""Freeze one canonical review fixture; no production-facing build or publish step."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import json
import runpy

HERE=Path(__file__).resolve().parent
def output(zipper,name,data):
    path=ZipInfo(name)
    path.external_attr=0o100644<<16
    zipper.writestr(path,data,compress_type=ZIP_DEFLATED,compresslevel=8)

def main():
    p=ArgumentParser(description=__doc__);p.add_argument('baseline',type=Path);p.add_argument('output',type=Path)
    args=p.parse_args()
    args.output.mkdir(parents=True)
    m=runpy.run_path(str(HERE.parents[1]/'student-journey/serve-cohort.py'))
    original=m['load'](args.baseline)
    catalogue=m['catalogue_script'](original)
    data=original.copy()
    m['mount_reviewed_cohorts'](data)
    m['mount_synthetic_journey'](data,'enrolled')
    prefix=m['PREFIX']
    for name in sorted(m['SCRIPTS']):
        target='index.html' if name=='index.template' else name
        data[prefix+target]=(m['HERE']/name).read_bytes()
    data[prefix+'v1-lab-index-data.js']=catalogue
    assert data['/numerical-laboratory/interface/approved-activities.js']==original['/numerical-laboratory/interface/approved-activities.js']
    assert data['/_psn-journey/fixture-mode.mjs']==b'export const fixtureState="enrolled";\n'
    paths={k.lstrip('/'):v for k,v in data.items()}
    inv={k:sha256(v).hexdigest() for k,v in sorted(paths.items())}
    with ZipFile(args.output/'site.zip','w') as z:
        for k in inv:output(z,k,paths[k])
        output(z,'SITE-INVENTORY.json',(json.dumps(inv,indent=2)+'\n').encode())
    site_pin=sha256((args.output/'site.zip').read_bytes()).hexdigest()
    (args.output/'preview.py').write_text((HERE/'preview.py').read_text().replace('__SITE_ARCHIVE_SHA256__',site_pin),encoding='utf-8')
    (args.output/'Start-PSN-Preview.cmd').write_bytes((HERE/'Start-PSN-Preview.cmd').read_bytes().replace(b'\r\n',b'\n').replace(b'\n',b'\r\n'))
    print(len(inv),site_pin)

if __name__=='__main__':main()
