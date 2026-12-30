/* Private integration candidate. No static data, protected keys or activated bank.
 * Uses existing practice adapter and a separately configured server-authorized read.
 * A legitimate enrolled browser receives feedback bytes; not secure exam secrecy.
 */
(function(root){
'use strict';
const providerURL=new URL('./protected-unit11-provider.mjs',document.currentScript.src).href;
const pin='059089018b51820d5dcd3e195735346b29a08ff05cba38dee4b7c30e4e72ca0e';
const module=()=>import(providerURL);
let revision=0,uid=null,unsubscribe=null,timer=null,initializing=null,listeners=new Set();
const reason='Protected Unit 11.1 is unavailable. Verify your Grade XI entitlement; no fallback questions are provided.';
function clear(){
 revision++;uid=null;clearInterval(timer);timer=null;if(unsubscribe)unsubscribe();unsubscribe=null;initializing=null;
 for(const notify of listeners)notify(reason);
}
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const need=(v)=>{if(!v)throw Error('Protected projection verification failed');};
async function validate(raw){
 need(typeof raw==='string'&&raw.length<100000&&crypto.subtle);
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
 need(digest===pin);
 const d=JSON.parse(raw);
 need(d.schemaVersion===1&&d.grade===11&&d.unit===11&&d.resource==='unit11-1-first10'&&d.scope==='ungraded-protected-learning'&&d.questions.length===10&&d.scenarios.length===1);
 const s=d.scenarios[0];need(Array.isArray(s.assumptions)&&s.assumptions.length===3&&s.assumptions.every(x=>typeof x==='string'&&x.length>0)&&s.members.length===4);
 const ids=d.questions.map(q=>q.id);need(new Set(ids).size===10&&s.members.every((id,i)=>id===ids[6+i]));
 const questions=d.questions.map((q,i)=>{
  need(q.grade===11&&q.unit===11&&q.type==='single_choice'&&q.topic==='11.1'&&
    q.id==='XI-U11-T111-PRIVATE-'+String(i+1).padStart(2,'0')&&q.scenarioId===(i<6?null:s.id)&&
    q.options.length===4&&q.options.map(o=>o.id).join('')==='ABCD'&&q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&q.options.some(o=>o.id===q.correctOptionId)&&typeof q.stem==='string'&&typeof q.explanation==='string');
  const stimulus=i<6?'':s.stimulus+'\nAssumptions: '+s.assumptions.join(' • ');
  return {id:q.id,grade:11,unit:11,topic:q.topic,type:q.type,active:true,stem:q.stem,
   options:q.options.map(o=>({id:o.id,text:o.text})),correctOptionId:q.correctOptionId,explanation:q.explanation,
   sourceQuestionNumber:i+1,stimulusSetId:q.scenarioId,stimulusText:stimulus,stimulusHtml:stimulus?'<p>'+esc(stimulus)+'</p>':'',
   assessmentClassification:'protected-original-provisional',cognitiveLevel:'Unspecified',difficulty:'Unspecified',
   sloCodes:[],source:{document:'Independent author protected practice',topic:'11.1'},secureExam:false};
 });
 return {schemaVersion:1,bankVersion:'protected-u11-first10-'+pin,bankId:'protected-u11-first10',unit:11,grade:11,questions,secureExam:false,publicSelfPractice:false};
}
async function load(){
 const at=revision;
 try{
  const p=await module();if(!p.configured)throw Error(reason);
  const data=await p.read();const bank=await validate(data.payload);
  if(at!==revision||(uid&&uid!==data.uid))throw Error(reason);
  uid=data.uid;
  if(!initializing){
   initializing=p.observe(next=>{if(next!==uid)clear();}).then(stop=>{
    if(at!==revision){stop();return;}unsubscribe=stop;
    timer=setInterval(()=>verify().catch(()=>{}),15000);
   }).catch(()=>clear());
  }
  await initializing;if(at!==revision)throw Error(reason);
  return bank;
 }catch{if(at===revision)clear();throw Error(reason);}
}
async function verify(){if(!uid)throw Error(reason);await load();return true;}
function onUnavailable(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
function parseRoute(search){
 const p=new URLSearchParams(search),single=p.getAll('unit'),multi=p.getAll('units'),all=[...single,...multi];
 const protectedRequest=all.some(v=>v.split(',').some(x=>Number(x.trim())===11));
 if(!all.length)return {valid:true,units:[1],protectedRequest:false};
 if(all.length!==1)return {valid:false,units:[],protectedRequest};
 const vals=multi.length?multi[0].split(','):[single[0]];
 const valid=vals.every(v=>/^(?:[1-9]|10|11)$/.test(v))&&new Set(vals).size===vals.length;
 return {valid,units:valid?vals.map(Number):[],protectedRequest};
}
root.PSNProtectedUnit11=Object.freeze({load,verify,clear,onUnavailable,parseRoute,configured:async()=>{try{return Boolean((await module()).configured)}catch{return false}},summary:()=>uid?{grade:11,unit:11,count:10,scope:'ungraded-protected-learning'}:null});
addEventListener('pagehide',clear);addEventListener('offline',clear);
addEventListener('pageshow',e=>{if(e.persisted)clear();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&uid)verify().catch(()=>{});});
document.addEventListener('psn-portal-shell-closed',clear);
if(root.PSNPracticeBankV55){
 const prior=root.PSNPracticeBankV55;
 root.PSNPracticeBankV55=Object.freeze({...prior,names:Object.freeze({...prior.names,11:'Electricity · 11.1 protected practice'}),
  loadBank:(unit,basePath)=>unit===11?load():prior.loadBank(unit,basePath)});
}
})(window);
