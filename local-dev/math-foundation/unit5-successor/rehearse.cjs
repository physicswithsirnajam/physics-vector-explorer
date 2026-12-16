'use strict';
// Memory-only rehearsal of the successor, using the existing signed-profile staging harness's retained71 tree.
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {decisionBytes}=require('./owner-proof.cjs');
const {recordSha256}=require('../interface/release-overlay.cjs');
const {selected}=require('./profile.cjs');
const {composeOffline}=require('./render.cjs');

function filesFrom(root) {
  const files=new Map();
  const compose=path.join(__dirname,'../../../docs/numerical-laboratory/pages-deployment');
  const allow=JSON.parse(execFileSync('python3',['-B','-c',[
    'import json, compose as c',
    'sets = [v for k,v in vars(c).items() if k.startswith("LAB_") and isinstance(v,set)]',
    'print(json.dumps(sorted(set.union(*sets))))'
  ].join('\n')],{cwd:compose,encoding:'utf8'}));
  allow.push('portal/unit-03-motion-engine.js','portal/unit-03-collision-engine.js',
    'portal/assets/physics-with-sir-najam-official-logo.png','shared/navigation.css','shared/navigation.js',
    'shared/sitewide-science-print-v112.css','shared/print-watermark-v70.css');
  const directory=fs.realpathSync(root);
  for(const name of allow) {
    const file=path.join(directory,name);
    if(fs.realpathSync(file)!==file || !fs.statSync(file).isFile()) throw Error('Expected regular staged asset: '+name);
    files.set(name,fs.readFileSync(file));
  }
  return files;
}
function exactCheckout() {
  const git=(...args)=>execFileSync('git',args,{cwd:__dirname,encoding:'utf8'}).trim();
  if(git('status','--porcelain','--untracked-files=all')) {
    throw Error('Use a clean checkout of the exact source revision.');
  }
  return {revision:git('rev-parse','HEAD'),root:fs.realpathSync(git('rev-parse','--show-toplevel'))};
}
if(require.main===module) {
  const {revision}=exactCheckout();
  const {files,decision}=composeOffline(filesFrom(process.argv[2]),revision,selected().map(r=>r.projection));
  if(process.argv[3]==='--preimage') {
    process.stdout.write(decisionBytes(decision));
  } else if(process.argv[3]==='--request') {
    console.log(JSON.stringify({authorization:'pending',expectedDecision:decision,decisionSha256:recordSha256(decision),
      signingInputSha256:createHash('sha256').update(decisionBytes(decision)).digest('hex')},null,2));
  } else {
    const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'};
    const server=http.createServer((req,res)=>{
      const url=new URL(req.url,'http://localhost');
      const name=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
      if(req.method!=='GET' || !files.has(name)) return res.writeHead(404).end();
      res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'});
      res.end(files.get(name));
    });
    server.listen(0,'127.0.0.1',()=>console.log('Offline proposed successor: http://127.0.0.1:'+server.address().port+'/portal/unit-05.html'));
  }
}
module.exports={filesFrom,exactCheckout};
