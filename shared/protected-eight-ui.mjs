// Explicit protected resource mode reuses existing Builder and Engine DOM.
import {protectedEight as client} from './protected-eight.mjs';
import {configured} from './protected-eight-provider.mjs';
import {route,link,allocation} from './protected-eight-route.mjs';
const el=id=>document.getElementById(id);
const set=(id,value)=>{const e=el(id);if(e)e.textContent=value;};
const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const show=(id,yes)=>{const e=el(id);if(e)e.classList.toggle('hidden',!yes);};
const hide=(...ids)=>{for(const id of ids){const e=el(id);if(e){e.hidden=true;e.style.display='none';}}};
const reason='Protected ungraded practice unavailable. Return to the enrolled portal to check your current entitlement.';
const enable=(id,yes)=>{if(el(id))el(id).disabled=!yes;};
let revoked=false,sequence=0,busy=false,qs=[],checked=new Map(),chosen=new Map(),index=0;
function clear(){
 revoked=true;sequence++;qs=[];checked.clear();chosen.clear();
 for(const id of ['question','choices','stimulusPanel','feedbackBox','review','tags','question-reference','setupSummary','resultMeta','qcounter','answeredCount'])el(id)?.replaceChildren();
 for(const id of ['quickStartLink','pilotStartLink'])hide(id);
 for(const id of ['start','quiz','result'])show(id,false);
 if(el('builderForm')){el('builderForm').querySelectorAll('input,button,select').forEach(e=>e.disabled=true);set('validation',reason);set('availabilityCount','Unavailable');}
 if(el('loading')){show('loading',true);set('loading',reason);}
}
client.onUnavailable(clear);
for(const ev of ['pagehide','offline'])addEventListener(ev,clear);
document.addEventListener('psn-portal-shell-closed',clear);
async function verified(action){
 if(revoked||busy)return; busy=true; const at=sequence;
 try{await client.verify();if(at===sequence&&!revoked)await action(at);}catch{clear();}finally{busy=false;}
}
async function readUnits(units){
 const all=[];for(const u of units)all.push(...await client.list(u,'protected-ungraded'));return all;
}
const cleanPrint=()=>{document.body.classList.add('protected-practice-session');const css=node('style','@media print {body.protected-practice-session{visibility:hidden!important}}');document.head.append(css);};
async function builder(){
 const r=route(location.search);cleanPrint();
 hide('unit7-8-study-access','unit11-access','unit9-live-status','unit10-live-status','copy','download','plan-output','resetButton','mixU7U8','allUnits','clearUnits');
 el('builderForm').querySelectorAll('input,button,select').forEach(e=>e.disabled=true);
 set('board-note','Separate protected ungraded supporting practice. Existing 3,206 public questions and all scenario groups remain unchanged.');
 set('validation','Checking current Grade XI resource entitlement…');
 if(!r||!configured){clear();return;}
 try{
  qs=await readUnits([9,10]);if(revoked){qs=[];return;}
  const u=el('units');u.replaceChildren();for(const n of [9,10]){
   const label=node('label');label.className='unit-option';const cb=node('input');cb.type='checkbox';cb.name='unit';cb.value=n;cb.checked=r.units.includes(n);label.append(cb,node('span',n===9?'Unit 9 · Waves (2 protected originals)':'Unit 10 · Electrostatics (6 protected originals)'));u.append(label);
  }
  for(const [id,v] of [['scope','all'],['type','mcq'],['arrangement','grouped'],['selection','balanced'],['difficulty','balanced'],['timer','none'],['feedback','instant'],['slo','']])el(id).value=v;
  el('mode-practice').checked=true;el('preferUnseen').checked=false;el('shuffle').checked=false;
  document.querySelectorAll('input[name="cognitive"]').forEach(e=>e.checked=e.value==='Unspecified');
  enable('quantity',true);
  const update=()=>{
   const units=[...u.querySelectorAll('input:checked')].map(e=>Number(e.value)),max=units.reduce((n,x)=>n+(x===9?2:6),0),old=Number(el('quantity').value);
   el('quantity').replaceChildren(...Array.from({length:Math.max(0,max-units.length+1)},(_,i)=>{const n=i+units.length,o=node('option',n+' questions');o.value=n;return o;}));
   if(!units.length||revoked){el('quickStartLink').style.display='none';set('validation',revoked?reason:'Select Unit 9, Unit 10, or both.');return;}
   el('quantity').value=old>=units.length&&old<=max?old:max;
   const plan=allocation(qs,units,Number(el('quantity').value),window.PSNMultiUnitV56);
   set('availabilityCount',max+' protected standalone questions');set('availabilityNote','Verified Grade XI access. Immediate educational feedback only.');
   set('sum-quantity',el('quantity').value);set('sum-mode','Protected Learn & Practise');set('sum-arrangement','Standalone questions');set('sum-scope','Ungraded supporting practice');set('sum-units',units.join(', '));set('sum-time','Untimed');
   set('validation',plan.possible?'Protected practice ready. No scores, saving or downloads.':plan.reason);
   const a=el('quickStartLink');a.style.display=plan.possible?'inline-block':'none';a.href='practice-engine/index.html'+link(units,Number(el('quantity').value));
  };
  // Local identity-specific route only; the engine checks resource access again.
  u.addEventListener('change',update);el('quantity').addEventListener('change',update);el('builderForm').addEventListener('submit',e=>e.preventDefault());
  update();
 }catch{clear();}
}
function render(){
 if(revoked||!qs.length)return;const q=qs[index];set('qcounter','Question '+(index+1)+' of '+qs.length);set('answeredCount','');set('question-reference',q.id);set('tags','Unit '+q.unit+' · Ungraded practice');set('question',q.stem);
 el('progressFill').style.width=((index+1)/qs.length*100)+'%';
 const sp=el('stimulusPanel');sp.replaceChildren();show('stimulusPanel',Boolean(q.figure));if(q.figure){const img=node('img');img.alt=q.figure.alt;img.src='data:image/png;base64,'+q.figure.base64;img.style.maxWidth='100%';sp.append(img);}
 const answered=checked.has(q.id);el('choices').replaceChildren(...q.options.map(o=>{const label=node('label');label.className='option';const input=node('input');input.type='radio';input.name='answer';input.value=o.id;input.checked=chosen.get(q.id)===o.id;input.disabled=answered;input.addEventListener('change',()=>verified(()=>{chosen.set(q.id,o.id);render();}));label.append(input,node('span',o.id+'. '+o.text));return label;}));
 show('check',!answered);enable('check',chosen.has(q.id)&&!answered);enable('prev',index>0);enable('next',index<qs.length-1);show('feedbackBox',answered);if(answered){const f=checked.get(q.id);set('feedbackBox',(f.correct?'Correct. ':'Not quite. ')+f.explanation);}
}
async function engine(){
 const r=route(location.search,true);cleanPrint();hide('mcq-report-details','save-result','print','timer','showHint','stats','unitStats','sloStats','mixStats','mixNote','sloAuditNote','unit6SloAuditNote','unit7SloAuditNote','unit8SloAuditNote','unit9SloAuditNote','unit10SloAuditNote','retry');
 el('save-result')?.closest('.save-result-box')?.setAttribute('hidden','');
 set('pilotNotice','Protected ungraded supporting practice. No scores, persistence, report, printing or download. Previously viewed bytes cannot be erased.');
 if(!r||!configured){clear();return;}
 try{
  const all=await readUnits(r.units);if(revoked)return;
  const p=allocation(all,r.units,r.count,window.PSNMultiUnitV56);if(!p.possible)throw Error('selection');
  qs=p.allocations.flatMap(a=>all.filter(q=>q.unit===a.unit).slice(0,a.count));
  if(qs.length!==r.count||new Set(qs.map(q=>q.id)).size!==r.count)throw Error('selection');
  set('unitEyebrow','Grade XI · Protected practice');set('unitTitle','Units '+r.units.join(', ')+' · Learn & Practise');set('setupSummary',r.count+' standalone questions · immediate, ungraded feedback.');
  for(const a of document.querySelectorAll('a[href="../build-your-physics-test.html"]'))a.href='../build-your-physics-test.html'+link(r.units);
  show('loading',false);show('start',true);
  el('begin').addEventListener('click',()=>verified(()=>{show('start',false);show('quiz',true);render();}));
  el('prev').addEventListener('click',()=>verified(()=>{index=Math.max(0,index-1);render();}));
  el('next').addEventListener('click',()=>verified(()=>{index=Math.min(qs.length-1,index+1);render();}));
  el('check').addEventListener('click',()=>verified(async at=>{const q=qs[index],choice=chosen.get(q.id);if(!choice||checked.has(q.id))return;const f=await client.feedback(q.id,choice,'protected-ungraded');if(at===sequence&&!revoked){checked.set(q.id,f);render();}}));
  el('submit').textContent='Finish practice';el('submit').addEventListener('click',()=>verified(()=>{if(checked.size<qs.length&&!confirm('Finish this ungraded session before all questions have been reviewed?'))return;qs=[];checked.clear();chosen.clear();for(const id of ['question','choices','stimulusPanel','feedbackBox','tags','question-reference'])el(id).replaceChildren();show('quiz',false);show('result',true);set('resultMeta','Ungraded practice complete. Nothing was scored or saved.');for(const e of el('result').querySelectorAll('h3'))e.hidden=true;}));
  document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&qs.length&&!confirm('Leave and discard this unsaved protected practice?')){e.preventDefault();e.stopImmediatePropagation();}},true);
 }catch{clear();}
}
if(el('builderForm'))builder();else if(el('quiz'))engine();
