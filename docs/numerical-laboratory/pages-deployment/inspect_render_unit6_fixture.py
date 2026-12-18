"""Build a local-only synthetic browser tree and evaluate the exact browser scripts in VM."""
import argparse
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import tarfile
import zipfile

from compose import RESTRICTED
from compose_unit6_inner import ADDITIONS, REPLACEMENTS, RUNTIME, PARENT_SHA

SCRIPT_CHECK = r"""
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),a=require('node:assert/strict');
const stage=process.argv[1], dir=path.join(stage,'numerical-laboratory/interface');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const ctx=vm.createContext({console,assert:a});
vm.runInContext('window = globalThis;',ctx);
for(const m of html.matchAll(/<script src="([^"]+)"[^>]*><\/script>/g)){
  const src=m[1].split('?')[0];
  if(src.includes('shared/navigation')||src==='interface.js')continue;
  vm.runInContext(fs.readFileSync(path.resolve(dir,src),'utf8'),ctx,{filename:src});
}
const result=vm.runInContext(`(()=>{
  const selected=LabCatalogue.records.filter(x=>x.unit==='Unit 6');
  const checked=selected.map(x=>{
    const m=LabCatalogue.extension(x.model), input=Object.fromEntries(x.inputs.map(i=>[i.id,i.original]));
    const state=LabCatalogue.calculate(x,input,input);
    const result={...state};
    return [x.id,Unit6ActivityBadge(x),m.formula,Object.hasOwn(formulaCatalog,m.formula),
      typeof m.setup==='function',typeof m.render==='function',Object.keys(result).length];
  });
  return {retained:LabCatalogue.records.filter(x=>x.unit!=='Unit 6').length,checked};
})()`,ctx);
a.equal(result.retained,81); a.equal(result.checked.length,7);
a.equal(result.checked.filter(x=>x[1]==='Supplementary ungraded practice').length,2);
for(const r of result.checked)a.ok(r[3]&&r[4]&&r[5]&&r[6]>0,r[0]);
vm.runInContext(`(()=>{
  const r=LabCatalogue.records.find(x=>x.unit==='Unit 6');
  for(const candidate of [
    {...r,id:'lab-phys11-u06-unlisted'},
    {...r,version:1},
    {...r,unit:'Unit 5'},
    {...r,source:{...r.source,alignment:'supplementary'}},
    {...r,source:{...r.source,type:'synthetic_fixture'}},
    {...r,source:{...r.source,teacherReviewRequired:true}},
    {...r,modes:['learn','explore','test']},
  ])assert.throws(()=>LabCatalogue.validate([candidate]),/Invalid numerical activity/);
  globalThis.PSNPrivateActivities=[r];
  try{assert.throws(()=>LabCatalogue.validate([r]),/Invalid numerical activity/);}
  finally{delete globalThis.PSNPrivateActivities;}
})()`,ctx);
a.ok(Object.isFrozen(vm.runInContext('formulaCatalog',ctx)));
console.log('PASS actual browser script order in VM: exact 81 retained, seven valid student-form baselines, formulas and accessible setup/render hooks.');
"""

def main(stage, fixture, out):
    out = out.parent.resolve(strict=True) / out.name
    if (os.path.lexists(out) or out.parent!=fixture.resolve(strict=True).parent or
        out.parent.stat().st_mode & 0o077):
        raise ValueError("Fresh output next to its fixture in the disposable private directory required")
    for ancestor in (out.parent, *out.parent.parents):
        marker=ancestor / ".git"
        ordinary=marker.is_symlink() or marker.is_file() or (marker.is_dir() and next(marker.iterdir(),None) is not None)
        bare=(ancestor/"HEAD").is_file() and (ancestor/"objects").is_dir() and (ancestor/"refs").is_dir()
        if ordinary or bare:
            raise ValueError("Keep test output outside Git")
    stage_bytes=stage.read_bytes()
    if hashlib.sha256(stage_bytes).hexdigest()!="caec123c1bad534e2db71d4e17bdf1957b2819dadcd5fd29126a8d703d94eaf6":
        # The reviewed wrapper input pin comes from the authoritative review profile; do not weaken it.
        raise ValueError("Unexpected public stage wrapper pin")
    with zipfile.ZipFile(BytesIO(stage_bytes)) as archive, tarfile.open(fileobj=BytesIO(archive.read("artifact.tar"))) as tar:
        base={}
        for member in tar:
            if member.isdir():
                continue
            name=member.name.removeprefix("./")
            parts=PurePosixPath(name).parts
            if (not member.isfile() or name in base or not parts or ".." in parts or
                PurePosixPath(name).is_absolute() or (name!=".nojekyll" and not re.fullmatch(r"[A-Za-z0-9/_.-]+", name))):
                raise ValueError("Unexpected archived public path")
            base[name]=tar.extractfile(member).read()
    if (len(base)!=416 or set(base) & RESTRICTED or ADDITIONS & base.keys() or
        hashlib.sha256(base.get(RUNTIME,b"")).hexdigest()!=PARENT_SHA):
        raise ValueError("Unexpected retained public site paths or runtime")
    request=json.loads((fixture/"request.json").read_bytes())
    overlays={p:bytes.fromhex(b) for p,b in request["generated"].items()}
    if set(overlays)!=REPLACEMENTS.keys() | ADDITIONS | {RUNTIME} or not all(0<len(b)<=4*1024*1024 for b in overlays.values()):
        raise ValueError("Unexpected fixture overlay paths or size")
    combined={**base,**overlays}
    out.mkdir(mode=0o700)
    for name, raw in combined.items():
        f=out/name
        f.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
        with f.open("xb") as handle:
            handle.write(raw)
        f.chmod(0o600)
    subprocess.run(["node","-e",SCRIPT_CHECK,str(out)],check=True)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("stage",type=Path)
    p.add_argument("fixture",type=Path)
    p.add_argument("out",type=Path)
    args=p.parse_args()
    main(args.stage,args.fixture,args.out)
