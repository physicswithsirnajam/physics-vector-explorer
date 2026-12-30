// Review-only scoped adapter derived from U11.1 provider primitives; no automatic portal globals or static fallback.
const PIN='f2d73f7f2d975a393b6c33e25aeddc4c9cfb849f6afccc98839a79770eedab90';
const RESOURCE='unit09-10-approved-eight';
const IDS=["XI-U09-PRIVATE-GAP-01","XI-U09-PRIVATE-GAP-02","XI-U10-PRIVATE-GAP-01","XI-U10-PRIVATE-GAP-02","XI-U10-PRIVATE-GAP-03","XI-U10-PRIVATE-GAP-04","XI-U10-PRIVATE-GAP-05","XI-U10-PRIVATE-GAP-06"];
const countFor=u=>u===9?2:u===10?6:0;
const need=v=>{if(!v)throw Error('Protected eight unavailable or invalid');};
const HEX=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const digest=async b=>HEX(await crypto.subtle.digest('SHA-256',b));
const isRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const nonempty=v=>typeof v==='string'&&Boolean(v.trim());
function publicOptions(options){
 need(Array.isArray(options)&&options.length===4);
 return options.map((o,i)=>{
  need(isRecord(o)&&o.id==='ABCD'[i]&&nonempty(o.text));
  return {id:o.id,text:o.text};
 });
}
function publicFigure(figure){
 if(figure==null)return null;
 need(isRecord(figure)&&figure.mime==='image/png'&&nonempty(figure.alt)&&
  typeof figure.base64==='string'&&figure.base64.length>=12&&figure.base64.length<150000&&
  figure.base64.length%4===0&&/^[A-Za-z0-9+/]+={0,2}$/.test(figure.base64)&&
  typeof figure.sha256==='string'&&/^[a-f0-9]{64}$/.test(figure.sha256));
 return {mime:figure.mime,alt:figure.alt,base64:figure.base64,sha256:figure.sha256};
}
// Whitelist nested fields explicitly. Never forward unknown option or figure metadata.
export function projectProtectedQuestion(q){
 need(isRecord(q)&&IDS.includes(q.id)&&q.grade===11&&q.unit===(q.id.startsWith('XI-U09-')?9:10)&&
  q.type==='single_choice'&&q.scenarioId===null&&nonempty(q.topic)&&nonempty(q.stem));
 return {id:q.id,grade:q.grade,unit:q.unit,topic:q.topic,type:q.type,stem:q.stem,
  options:publicOptions(q.options),figure:publicFigure(q.figure),scenarioId:null,
  scope:'ungraded-protected-learning',schoolScoredEligible:false,studentScoreCloudSave:false,secureExam:false};
}
export async function validateProtectedEight(raw){
 need(typeof raw==='string'&&raw.length<500000&&crypto.subtle);
 need(await digest(new TextEncoder().encode(raw))===PIN);
 const d=JSON.parse(raw);
 need(isRecord(d)&&d.schemaVersion===1&&d.grade===11&&d.resource===RESOURCE&&d.scope==='ungraded-protected-learning'&&Array.isArray(d.questions)&&d.questions.length===8&&Array.isArray(d.scenarios)&&d.scenarios.length===0);
 for (let i=0;i<8;i++) {
  const q=d.questions[i],projected=projectProtectedQuestion(q);
  need(q.id===IDS[i]&&q.unit===(i<2?9:10)&&projected.options.some(o=>o.id===q.correctOptionId)&&nonempty(q.explanation));
  if(projected.figure){const bytes=Uint8Array.from(atob(projected.figure.base64),c=>c.charCodeAt(0));need(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71&&await digest(bytes)===projected.figure.sha256);}
 }
 return d;
}
export function createProtectedEight(providerFactory=()=>import('./protected-eight-provider.mjs')){
 let uid=null,revision=0,unsubscribe=null,timer=null,initializing=null,bank=null;
 const listeners=new Set();
 function clear(){
  revision++;uid=null;bank=null;clearInterval(timer);timer=null;if(unsubscribe)unsubscribe();unsubscribe=null;initializing=null;for(const listener of listeners)listener();
 }
 async function load(){
  const at=revision;try{
   const provider=await providerFactory();need(provider.configured===true);const receipt=await provider.read();need(receipt.uid&&(!uid||uid===receipt.uid));
   const next=await validateProtectedEight(receipt.payload);need(revision===at);uid=receipt.uid;bank=next;
   if(!initializing){
    initializing=provider.observe(nextUid=>{if(nextUid!==uid)clear();}).then(stop=>{if(at!==revision){stop();return;}unsubscribe=stop;timer=setInterval(()=>fresh().catch(()=>{}),15000);timer.unref?.();}).catch(()=>clear());
   }
   await initializing;need(revision===at&&uid&&bank);return bank;
  }catch{if(at===revision)clear();throw Error('Protected Units 9–10 practice unavailable.');}
 }
 async function fresh(){need(uid&&bank);return load();}
 async function list(unit,mode){
  need(mode==='protected-ungraded'&&countFor(unit)>0);const b=await load();
  // Deliberately keyless projection. No answer-bearing data exposed by list().
  const qs=b.questions.filter(q=>q.unit===unit);need(qs.length===countFor(unit));
  return qs.map(projectProtectedQuestion);
 }
 async function feedback(id,chosen,mode){
  need(mode==='protected-ungraded'&&IDS.includes(id)&&/^[ABCD]$/.test(chosen));const b=await fresh();const q=b.questions.find(q=>q.id===id);need(q);
  return {id:q.id,chosen,correct:chosen===q.correctOptionId,explanation:q.explanation,ungraded:true};
 }
 return Object.freeze({list,feedback,clear,verify:async()=>Boolean(await fresh()),onUnavailable:f=>{listeners.add(f);return ()=>listeners.delete(f)},summary:()=>uid&&bank?{grade:11,resource:RESOURCE,counts:{9:2,10:6},mode:'protected-ungraded'}:null});
}
export const protectedEight=createProtectedEight();
if(typeof window==='object'){
 addEventListener('pagehide',protectedEight.clear);addEventListener('offline',protectedEight.clear);
 addEventListener('pageshow',e=>{if(e.persisted)protectedEight.clear();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&protectedEight.summary())protectedEight.verify().catch(()=>{});});
 document.addEventListener('psn-portal-shell-closed',protectedEight.clear);
}
