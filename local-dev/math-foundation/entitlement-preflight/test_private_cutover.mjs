import test from 'node:test';
import a from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {makeRun14Bridge,RESOURCE,pathOf} from './run14-adapter.mjs';

const root=process.env.PSN_PRIVATE_CUTOVER_ROOT;
const receipt=JSON.parse(readFileSync(process.env.PSN_PRIVATE_CUTOVER_MANIFEST,'utf8'));
const entry='portal/unit-02-resource-access.html', content='Synthetic vector lesson: resolve a practice displacement of four abstract units.';
const project='demo-psn-cutover-r6-local-fixture';
const active=uid=>({uid,grade:11,board:'fbise',type:'independent',status:'active'});
const grant=uid=>({...active(uid),course:RESOURCE.course,resource:RESOURCE.id,basis:'free',startsAt:1,endsAt:80});
const payload={grade:11,board:'fbise',unit:2,status:'published',type:'lesson',accessTier:'enrolled',
 title:'Synthetic vector lesson',summary:'Access fixture only',slo:'',body:content};
const sha=data=>createHash('sha256').update(data).digest('hex');

async function setup(t,phase='cutover'){
 const map=new Map([[pathOf.enrollment('local-eligible'),active('local-eligible')],
 [pathOf.grant('local-eligible'),grant('local-eligible')],[pathOf.enrollment('local-other'),{...active('local-other'),grade:9}],
 [pathOf.grant('local-other'),grant('local-other')],[pathOf.lesson,payload]]);
 const state={phase,now:10,providerRevoked:false,providerUnavailable:false};
 const auth={app:{options:{projectId:project}},async verifyIdToken(token,checkRevoked){
  a.equal(checkRevoked,true);
  if(state.providerUnavailable)throw Error('Synthetic provider unavailable');
  if(state.providerRevoked)throw Object.assign(Error('Synthetic revoked'),{code:'auth/id-token-revoked'});
  const m=/^fixture-(eligible|other|staff)\.local\.stub$/.exec(token);
  if(!m)throw Object.assign(Error('Unrecognized synthetic ID'),{code:'auth/invalid-id-token'});
  const uid='local-'+m[1];
  return {uid,sub:uid,aud:project,iss:'https://securetoken.google.com/'+project,exp:90,email_verified:true,teacher:m[1]==='staff'};
 }};
 const bridge=makeRun14Bridge({auth,serverProject:project,clock:()=>state.now,
  makeStore:()=>({doc:path=>path,runTransaction:async f=>f({get:async path=>({exists:map.has(path),data:()=>map.get(path)})})})});
 const server=createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname===RESOURCE.endpoint&&state.phase==='cutover')return bridge(req,res);
  const p=url.pathname.slice(1), pin=receipt.scopes[state.phase].files[p];
  if(req.method!=='GET'||!pin||url.search){res.writeHead(404,{'Cache-Control':'no-store'});return res.end('Not available');}
  const value=readFileSync(join(root,state.phase,p));
  if(sha(value)!==pin){res.writeHead(503,{'Cache-Control':'no-store'});return res.end('Not available');}
  res.writeHead(200,{'Cache-Control':'no-store','Content-Type':p.endsWith('.json')?'application/json':'text/html; charset=utf-8'});
  res.end(value);
 }).listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
 async function request(path,code,label){
  const r=await fetch('http://127.0.0.1:'+server.address().port+path,{headers:label?{Authorization:'Bearer fixture-'+label+'.local.stub'}:{}});
  a.equal(r.status,code,path);
  a.match(r.headers.get('cache-control'),/no-store/);
  const text=await r.text();
  if(code!==200||path!==RESOURCE.endpoint)a.ok(!text.includes(content));
  return text;
 }
 return {map,state,request};
}

test('all actual discovery entries route to a generic no-payload page; sign-in bytes preserved',async t=>{
 const s=await setup(t);
 a.equal(receipt.total_references,10);
 for(const [name,count] of Object.entries(receipt.reference_rewrites)){
  const page=await s.request('/'+name,200);
  a.equal((page.match(/unit-02-resource-access\.html/g)||[]).length,count);
  a.doesNotMatch(page,/unit-02-formula-sheet\.html/);
 }
 const landing=await s.request('/'+entry,200);
 a.match(landing,/request this resource/);
 for(const id of ['g1','g2','g3','g4','traps'])a.ok(landing.includes('id="'+id+'"'));
 a.match(landing,/Return to Unit 2 Learning Desk/);
 a.doesNotMatch(await s.request('/portal/index.html',200),/unit-02-resource-access\.html/);
});

test('cutover denies direct old path, anonymous and wrong enrollment; matched authorized projection only',async t=>{
 const s=await setup(t);
 await s.request(RESOURCE.legacy,404,'eligible');
 await s.request(RESOURCE.endpoint,401);
 await s.request(RESOURCE.endpoint,403,'other');
 await s.request(RESOURCE.endpoint,403,'staff');
 const body=JSON.parse(await s.request(RESOURCE.endpoint,200,'eligible'));
 a.deepEqual([body.grade,body.id,body.body],[11,RESOURCE.id,content]);
 s.map.set(pathOf.grant('local-eligible'),{...grant('local-eligible'),status:'revoked'});
 await s.request(RESOURCE.endpoint,403,'eligible');
 s.map.set(pathOf.grant('local-eligible'),grant('local-eligible'));
 s.state.now=80;await s.request(RESOURCE.endpoint,403,'eligible');s.state.now=10;
 s.state.providerRevoked=true;await s.request(RESOURCE.endpoint,401,'eligible');s.state.providerRevoked=false;
 s.state.providerUnavailable=true;await s.request(RESOURCE.endpoint,503,'eligible');
});

test('paused rollback keeps discovery and unrelated learning but restores no public payload or authorization',async t=>{
 const s=await setup(t);
 await s.request(RESOURCE.endpoint,200,'eligible');
 s.map.delete(pathOf.grant('local-eligible'));
 s.state.phase='paused';
 a.match(await s.request('/'+entry,200),/temporarily unavailable/);
 for(const name of Object.keys(receipt.reference_rewrites))await s.request('/'+name,200);
 await s.request(RESOURCE.legacy,404);await s.request(RESOURCE.endpoint,404,'eligible');
 await s.request('/portal/unit-03.html',200);
 s.state.phase='cutover';await s.request(RESOURCE.endpoint,403,'eligible');
 a.equal(receipt.hosted_verified,false);a.equal(receipt.deploy_allowed,false);
});
