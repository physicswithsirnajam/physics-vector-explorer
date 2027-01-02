/* Review-only reusable schema-2 adapter. No initialization or defaults to real access.
 * Inject only the separately authorized provider's configuredFor/read/observe.
 * Digest validation supplements provider enforcement, never replaces it. */
const need=(x)=>{if(!x)throw Error('Protected practice unavailable')};
const hex=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const utf=s=>new TextEncoder().encode(s);
const text=x=>typeof x==='string'&&x.trim().length>0;
const exact=(o,keys)=>o&&Object.keys(o).sort().join('|')===keys.slice().sort().join('|');
const descriptorKeys=['resource','unit','topic','prefix','count','groups','pin','assets'];
const BUNDLE_SPECS=Object.freeze({
 'units03-06-11to14-reviewed-thirty-nine':Object.freeze({units:'3,6,11,12,13,14',counts:Object.freeze([4,4,10,8,8,5]),count:39,groups:5,figureCount:4,figureless:'U06-PRIVATE-LINKED-VENTURI-R1'}),
 'units11to14-reviewed-thirty-four':Object.freeze({units:'11,12,13,14',counts:Object.freeze([10,10,4,10]),count:34,groups:3,figureCount:3,figureless:''}),
 'units11to14-reviewed-fifty-four':Object.freeze({units:'11,12,13,14',counts:Object.freeze([20,12,7,15]),count:54,groups:5,figureCount:4,figureless:'XI-U14-T145-PRIVATE-S01'}),
 "unit11-reviewed-seventy-one-a":Object.freeze({units:"11",counts:Object.freeze([26]),count:26,groups:3,figureCount:3,figureless:""}),
 "unit11-reviewed-seventy-one-b":Object.freeze({units:"11",counts:Object.freeze([20]),count:20,groups:3,figureCount:3,figureless:""}),
 "unit11-reviewed-seventy-one-c":Object.freeze({units:"11",counts:Object.freeze([25]),count:25,groups:6,figureCount:5,figureless:"XI-U11-T118-R3-PRIVATE-S03"}),
 "units12-14-reviewed-sixty-two":Object.freeze({units:"12,14",counts:Object.freeze([25,37]),count:62,groups:5,figureCount:2,figureless:"XI-U14-T147-PRIVATE-S01,XI-U14-T141-R3-PRIVATE-S01,XI-U14-T142-R4-PRIVATE-S01"})
});
const bundleKeys=['resource','units','count','groups','pin','assets','identities','figureless'];
const descriptor=(d)=>{
 if(d&&Object.hasOwn(BUNDLE_SPECS,d.resource)){
  const spec=BUNDLE_SPECS[d.resource];
  need(exact(d,bundleKeys)&&Array.isArray(d.units)&&d.units.join(',')===spec.units&&d.count===spec.count&&d.groups===spec.groups&&/^[a-f0-9]{64}$/.test(d.pin)&&Array.isArray(d.assets)&&d.assets.length===spec.figureCount&&new Set(d.assets).size===spec.figureCount&&d.assets.every(x=>/^[a-f0-9]{64}$/.test(x))&&Array.isArray(d.figureless)&&d.figureless.length===(spec.figureless?spec.figureless.split(',').length:0)&&d.figureless.join(',')===spec.figureless&&exact(d.identities,d.units.map(String)));
  const counts=spec.counts,ids=d.units.flatMap((u,i)=>{const a=d.identities[u];need(Array.isArray(a)&&a.length===counts[i]&&a.every(text));return a});need(new Set(ids).size===d.count);
  return Object.freeze({...d,units:Object.freeze([...d.units]),assets:Object.freeze([...d.assets]),figureless:Object.freeze([...d.figureless]),identities:Object.freeze(Object.fromEntries(d.units.map(u=>[u,Object.freeze([...d.identities[u]])])))});
 }
 need(exact(d,descriptorKeys)&&/^unit1[1-4]-[123]-reviewed-(ten|eight|three|sixteen|six)$/.test(d.resource)&&[11,12,13,14].includes(d.unit)&&typeof d.topic==='string'&&/^XI-U1[1-4]-T1[1-4][123]-PRIVATE-$/.test(d.prefix)&&Number.isInteger(d.count)&&d.count>0&&d.count<=16&&[0,1,2].includes(d.groups)&&/^[a-f0-9]{64}$/.test(d.pin)&&Array.isArray(d.assets)&&d.assets.length===d.groups&&d.assets.every(x=>/^[a-f0-9]{64}$/.test(x)));
 return Object.freeze({...d,assets:Object.freeze([...d.assets])});
};
const TABLE_GROUP='XI-U14-T142-R4-PRIVATE-S01';
function exactScenarioTable(stimulus){
 const lines=stimulus.split('\n');need(lines.length===2&&text(lines[0]));
 const rows=lines[1].split('; ').map(row=>row.split(' | '));
 need(rows.length===6&&rows.every(row=>row.length===3&&row.every(text))&&new Set(rows[0]).size===3&&new Set(rows.slice(1).map(row=>row[0])).size===5&&rows.slice(1).every(row=>/^\d+$/.test(row[1])&&/^\d+$/.test(row[2])));
 return Object.freeze({preamble:lines[0],headers:Object.freeze(rows[0]),rows:Object.freeze(rows.slice(1).map(Object.freeze))});
}
async function inspectBundle(raw,d){
 need(typeof raw==='string'&&utf(raw).length<250000&&await hex(utf(raw))===d.pin);
 const x=JSON.parse(raw);need(exact(x,['schemaVersion','grade','units','resource','scope','questions','scenarios'])&&x.schemaVersion===2&&x.grade===11&&x.units?.join(',')===d.units.join(',')&&x.resource===d.resource&&x.scope==='ungraded-protected-learning'&&Array.isArray(x.questions)&&x.questions.length===d.count&&Array.isArray(x.scenarios)&&x.scenarios.length===d.groups);
 const qmap=new Map(),groups=[],figures=new Map(),seen=new Set(),groupIds=new Set(),assets=new Set(),figureless=new Set();
 for(const q of x.questions){
  need(exact(q,['id','grade','unit','topic','type','stem','options','scenarioId','correctOptionId','explanation','fourOptionScientificRationales'])&&d.units.includes(q.unit)&&d.identities[q.unit].includes(q.id)&&!qmap.has(q.id)&&q.grade===11&&typeof q.topic==='string'&&q.topic.startsWith(q.unit+'.')&&q.type==='single_choice'&&text(q.stem)&&Array.isArray(q.options)&&q.options.length===4&&q.options.every((o,j)=>exact(o,['id','text'])&&o.id==='ABCD'[j]&&text(o.text))&&q.options.some(o=>o.id===q.correctOptionId)&&text(q.explanation)&&Array.isArray(q.fourOptionScientificRationales)&&q.fourOptionScientificRationales.length===4&&q.fourOptionScientificRationales.every((r,j)=>exact(r,['optionId','provisionalCorrect','rationale'])&&r.optionId==='ABCD'[j]&&r.provisionalCorrect===(r.optionId===q.correctOptionId)&&text(r.rationale)));
  qmap.set(q.id,q);
 }
 for(const u of d.units)need([...qmap.values()].filter(q=>q.unit===u).map(q=>q.id).join('|')===d.identities[u].join('|'));
 for(const s of x.scenarios){
  need(exact(s,['id','title','stimulus','members','figure'])&&text(s.id)&&!groupIds.has(s.id)&&text(s.title)&&text(s.stimulus)&&Array.isArray(s.members)&&s.members.length===4&&new Set(s.members).size===4);groupIds.add(s.id);
  const u=qmap.get(s.members[0])?.unit;need(d.units.includes(u));
  for(const id of s.members){need(qmap.has(id)&&!seen.has(id)&&qmap.get(id).unit===u&&qmap.get(id).scenarioId===s.id);seen.add(id)}
  if(s.figure===null){need(d.figureless.includes(s.id)&&!figureless.has(s.id));figureless.add(s.id)}else{
   const f=s.figure;need(exact(f,['mimeType','sha256','alt','bytesBase64'])&&f.mimeType==='image/png'&&text(f.alt)&&typeof f.bytesBase64==='string'&&d.assets.includes(f.sha256)&&!assets.has(f.sha256));
   const bytes=Uint8Array.from(atob(f.bytesBase64),c=>c.charCodeAt(0));need(bytes.length>=8&&bytes.slice(0,8).join(',')==='137,80,78,71,13,10,26,10'&&await hex(bytes)===f.sha256);assets.add(f.sha256);figures.set(s.id,{bytes,alt:f.alt});
  }
  const table=d.resource==='units12-14-reviewed-sixty-two'&&s.id===TABLE_GROUP?exactScenarioTable(s.stimulus):null;
  groups.push({id:s.id,title:s.title,stimulus:s.stimulus,members:[...s.members],...(table?{table}:{})});
 }
 need(assets.size===d.assets.length&&figureless.size===d.figureless.length);
 for(const q of qmap.values())need((q.scenarioId===null&&!seen.has(q.id))||(seen.has(q.id)&&groupIds.has(q.scenarioId)));
 return {qmap,groups,figures};
}
async function inspect(raw,d){
 if(d.units)return inspectBundle(raw,d);
 need(typeof raw==='string'&&utf(raw).length<250000&&await hex(utf(raw))===d.pin);
 const x=JSON.parse(raw);need(exact(x,['schemaVersion','grade','unit','resource','scope','questions','scenarios'])&&x.schemaVersion===2&&x.grade===11&&x.unit===d.unit&&x.resource===d.resource&&x.scope==='ungraded-protected-learning'&&Array.isArray(x.questions)&&x.questions.length===d.count&&Array.isArray(x.scenarios)&&x.scenarios.length===d.groups);
 const qmap=new Map(),groups=[],figures=new Map(),seen=new Set();
 for(const [i,q] of x.questions.entries()){
  need(exact(q,['id','grade','unit','topic','type','stem','options','scenarioId','correctOptionId','explanation','fourOptionScientificRationales'])&&(q.id===d.prefix+String(i+1).padStart(2,'0')||(d.resource==='unit11-3-reviewed-sixteen'&&i>=10&&q.id==='XI-U11-T113-R2-PRIVATE-'+String(i-9).padStart(2,'0')))&&!qmap.has(q.id)&&q.grade===11&&q.unit===d.unit&&q.topic===d.topic&&q.type==='single_choice'&&text(q.stem)&&Array.isArray(q.options)&&q.options.length===4&&q.options.every((o,j)=>exact(o,['id','text'])&&o.id==='ABCD'[j]&&text(o.text))&&q.options.some(o=>o.id===q.correctOptionId)&&text(q.explanation)&&Array.isArray(q.fourOptionScientificRationales)&&q.fourOptionScientificRationales.length===4);
  qmap.set(q.id,q);
 }
 for(const s of x.scenarios){
  need(exact(s,['id','title','stimulus','members','figure'])&&text(s.id)&&!figures.has(s.id)&&text(s.title)&&text(s.stimulus)&&Array.isArray(s.members)&&s.members.length===4&&new Set(s.members).size===4);
  const f=s.figure;need(exact(f,['mimeType','sha256','alt','bytesBase64'])&&f.mimeType==='image/png'&&text(f.alt)&&typeof f.bytesBase64==='string'&&d.assets.includes(f.sha256));
  const binary=atob(f.bytesBase64);const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));need(bytes.length>=8&&bytes.slice(0,8).join(',')==='137,80,78,71,13,10,26,10'&&await hex(bytes)===f.sha256);
  for(const id of s.members){need(qmap.has(id)&&!seen.has(id)&&qmap.get(id).scenarioId===s.id);seen.add(id)}
  figures.set(s.id,{bytes,alt:f.alt});groups.push({id:s.id,title:s.title,stimulus:s.stimulus,members:[...s.members]});
 }
 for(const q of qmap.values())need((q.scenarioId===null&&!seen.has(q.id))||(seen.has(q.id)&&figures.has(q.scenarioId)));
 return {qmap,groups,figures};
}
/* Allocation takes keyless verified prompts. Every selected unit must be included.
 * For protected participation all linked scenario blocks are atomic, even random.
 * Does not change the existing legacy planner. Caller may pass eligible legacy banks
 * ONLY when normalized with exact complete-group membership and already authorized. */
export function planAtomic(banks,units,count,arrangement='grouped'){
 need(Array.isArray(banks)&&Array.isArray(units)&&units.length>0&&new Set(units).size===units.length&&units.every(u=>Number.isInteger(u)&&u>=1&&u<=14)&&Number.isInteger(count)&&count>=units.length&&count<=60&&['grouped','random','scenario'].includes(arrangement));
 const options=[];
 for(const unit of units){
  const matching=banks.filter(b=>b.unit===unit);need(matching.length===1);const bank=matching[0];need(Array.isArray(bank.questions)&&Array.isArray(bank.scenarios));
  const qById=new Map(bank.questions.map(q=>[q.id,q]));const ids=new Set(qById.keys());need(ids.size===bank.questions.length);const grouped=new Set(),blocks=[],scenarioIds=new Set();
  for(const s of bank.scenarios){need(text(s.id)&&!scenarioIds.has(s.id)&&Array.isArray(s.members)&&s.members.length>1&&new Set(s.members).size===s.members.length&&s.members.every(id=>ids.has(id)&&!grouped.has(id)&&qById.get(id).scenarioId===s.id));scenarioIds.add(s.id);for(const id of s.members)grouped.add(id);blocks.push([...s.members]);}
  for(const q of bank.questions){need(q.unit===unit&&Boolean(q.scenarioId)===grouped.has(q.id));if(!grouped.has(q.id)&&arrangement!=='scenario')blocks.push([q.id]);}
  const dp=new Map([[0,[]]]);for(const part of blocks)for(const [k,v] of [...dp]){const n=k+part.length;if(n<=count&&!dp.has(n))dp.set(n,[...v,part]);}options.push([...dp].filter(([k])=>k>0));
 }
 let plans=new Map([[0,{score:0,parts:[]}]]);const target=count/units.length;
 for(const [i,opts] of options.entries()){const next=new Map();for(const [sum,p] of plans)for(const [n,blocks] of opts){if(sum+n>count)continue;const score=p.score+(n-target)**2,prev=next.get(sum+n);if(!prev||score<prev.score)next.set(sum+n,{score,parts:[...p.parts,{unit:units[i],blocks}]});}plans=next;}
 const result=plans.get(count);return result?{possible:true,parts:result.parts,count}:{possible:false,reason:'No complete-group allocation includes every selected unit.'};
}
export function createProtectedPracticeV2({provider=null,descriptors=[],urlAPI=globalThis.URL,eventTarget=null,documentTarget=null}={}){
 const registry=new Map();for(const item of descriptors){const d=descriptor(item);need(!registry.has(d.resource));registry.set(d.resource,d);}
 let revision=0,uid=null,loaded=new Map(),subscriptions=new Map(),objects=new Set(),images=new Set(),interval=null;
 const listeners=new Set(),events=[];
 function releaseFigures(){for(const im of images){im.removeAttribute('src');im.remove();}images.clear();for(const u of objects)urlAPI.revokeObjectURL(u);objects.clear();}
 function clear(){revision++;uid=null;clearInterval(interval);interval=null;for(const s of subscriptions.values())try{s()}catch{}subscriptions.clear();loaded.clear();releaseFigures();for(const notify of listeners)notify();}
 function bind(target,type,fn){if(target){target.addEventListener(type,fn);events.push([target,type,fn]);}}
 bind(eventTarget,'pagehide',clear);bind(eventTarget,'offline',clear);bind(eventTarget,'pageshow',e=>{if(e.persisted)clear()});bind(documentTarget,'psn-portal-shell-closed',clear);bind(documentTarget,'visibilitychange',()=>{if(!documentTarget.hidden&&uid)verifyAll().catch(()=>{})});
 async function load(resource){
  const d=registry.get(resource),at=revision;
  try{
   need(d&&provider&&provider.configuredFor(resource));
   const response=await provider.read(resource);need(at===revision&&text(response.uid)&&(!uid||uid===response.uid));
   const bank=await inspect(response.payload,d);need(at===revision&&(!uid||uid===response.uid));uid=response.uid;
   if(!subscriptions.has(resource)){const stop=await provider.observe(next=>{if(next!==uid)clear()},resource);need(typeof stop==='function');if(at!==revision){stop();throw Error('Session changed')}if(subscriptions.has(resource))stop();else subscriptions.set(resource,stop);}
   need(at===revision&&uid===response.uid);loaded.set(resource,bank);if(!interval)interval=setInterval(()=>verifyAll().catch(()=>{}),15000);
   return {resource,...(d.units?{units:[...d.units]}:{unit:d.unit}),questions:[...bank.qmap.values()].map(q=>({id:q.id,grade:q.grade,unit:q.unit,topic:q.topic,type:q.type,stem:q.stem,options:q.options.map(o=>({...o})),scenarioId:q.scenarioId})),scenarios:bank.groups.map(s=>({...s,members:[...s.members]})),scope:'ungraded-protected-learning'};
  }catch(e){const absent=d&&Object.hasOwn(BUNDLE_SPECS,d.resource)&&!loaded.has(resource)&&e?.code==='PSN_OPTIONAL_UNAVAILABLE';if(at===revision)clear();if(absent){const out=Error('Optional protected resource unavailable');out.code='PSN_OPTIONAL_UNAVAILABLE';throw out}throw Error('Protected practice unavailable')}
 }
 async function verifyAll(){const at=revision;for(const resource of [...loaded.keys()]){need(at===revision);await load(resource);}need(at===revision);return true}
 async function feedback(resource,id,selected){need(loaded.has(resource)&&typeof selected==='string'&&'ABCD'.includes(selected)&&selected.length===1);await load(resource);const q=loaded.get(resource)?.qmap.get(id);need(q);return {correctOptionId:q.correctOptionId,explanation:q.explanation,selected,correct:selected===q.correctOptionId};}
 async function displayFigure(resource,scenarioId,container){need(loaded.has(resource));await load(resource);const f=loaded.get(resource)?.figures.get(scenarioId);need(f&&container?.ownerDocument);const img=container.ownerDocument.createElement('img');img.alt=f.alt;const src=urlAPI.createObjectURL(new Blob([f.bytes],{type:'image/png'}));objects.add(src);images.add(img);img.src=src;container.append(img);return img;}
 function destroy(){clear();for(const [t,e,f] of events)t.removeEventListener(e,f);events.length=0;listeners.clear();}
 return Object.freeze({load,feedback,displayFigure,hasFigure(resource,scenarioId){return loaded.get(resource)?.figures.has(scenarioId)===true},releaseFigures,clear,destroy,verifyAll,onUnavailable(fn){listeners.add(fn);return()=>listeners.delete(fn)}});
}
