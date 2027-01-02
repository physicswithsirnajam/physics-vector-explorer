/* Issue 617 — reusable grade-bound Physics unit learning desk.
   Presentational only: callers must first verify the single enrollment with
   Firestore. Protected resource links still require provider checks. */
export const SECTIONS=Object.freeze([
 ['learn','Learn — Understanding the unit',[
 ['concepts','Topic-wise notes and concepts'],['definitions','Definitions, laws and principles'],['slos','FBISE SLOs and SLO-based explanations / Q&A'],['formulas','Formulas and derivations (assumptions, units, limitations)'],['applications','Applications and misconceptions']]],
 ['solve','Solve — Textbook and numerical practice',[
 ['examples','Worked textbook examples'],['assignments','In-chapter assignments and activities'],['end-mcqs','End-of-unit MCQs'],['end-short','End-of-unit short responses'],['end-extended','End-of-unit extended / comprehensive responses'],['end-numericals','End-of-unit numerical problems'],['supplementary','Original supplementary and rights-cleared guidebook practice'],['solutions','Step-by-step solutions']]],
 ['explore','Explore — Interactive learning',[
 ['simulations','Simulations'],['visualisations','Diagrams, graphs and visualizations'],['numerical-lab','Numerical Laboratory'],['enhanced-labs','Enhanced learning labs and virtual experiments'],['practical','Practical and PBA activities'],['videos','Topic videos and demonstrations']]],
 ['practise','Practise — Examination preparation',[
 ['mcqs','Topic-wise straight, numerical, conceptual, graph and complete-scenario MCQs'],['slo-practice','SLO practice'],['response-practice','Short and extended response practice'],['unit-tests','Unit tests'],['builder','Grade-scoped single / mixed-unit Build Your Test'],['papers','FBISE-pattern papers and mock exams'],['feedback','Explanations, marking guidance and diagnostic feedback']]],
 ['revise','Revise — Printable learning resources',[
 ['notes','Full study notes'],['quick','Quick revision sheets'],['formula-sheets','Formula and derivation sheets'],['worksheets','Solved and unsolved worksheets'],['printable-mcqs','Printable MCQ banks and practice papers'],['presentations','Approved classroom presentations and download / print resources']]]
]);
const slots=new Set(SECTIONS.flatMap(s=>s[2].map(x=>x[0])));
const GRADE_COUNTS=Object.freeze({11:147,12:73,13:33,14:73}); // Run27 verified ordinary learner counts; not permission or public-bank counts.
const publishedAccess=new Set(['public-link','enrolled-protected']);
const documentRoot=()=>document.getElementById('grade-unit-framework');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function safeHref(raw,base){
 if(typeof raw!=='string'||!raw.trim())return null;
 try {const p=new URL(raw,base),site=new URL('../',base);return p.origin===site.origin&&p.pathname.startsWith(site.pathname)&&['https:','http:'].includes(p.protocol)?p.href:null;}catch{return null;}
}
function legacySlots(r){
 const id=r.id||'',kind=r.kind||'',category=r.category||'',label=id+' '+(r.title||'');
 if(kind==='numerical-laboratory')return ['numerical-lab'];
 if(r.access==='enrolled-protected')return ['concepts'];
 if(category==='REGISTERED LEARNERS'||category==='REVIEW'||category==='VIDEOS')return category==='VIDEOS'?['videos']:[];
 if(/formula-sheet/.test(id))return ['formulas','formula-sheets'];
 if(/numericals/.test(id))return ['examples','solutions'];
 if(/mcq.*key|worked-key/.test(id))return ['solutions','feedback'];
 if(/projector|discussion-slides|projector-discussion/.test(id))return ['presentations'];
 if(/slo-audit|fbise-audit/.test(id))return ['slos'];
 if(/slo-focus/.test(id))return ['slo-practice'];
 if(/descriptive/.test(id))return ['response-practice'];
 if(/assessment-pack/.test(id))return ['unit-tests','papers'];
 if(/concept-lab/.test(id))return ['enhanced-labs'];
 if(category==='SIMULATIONS'||category==='EXPLORE')return ['simulations'];
 if(category==='PRACTISE'&&/build-your-physics-test/.test(r.href||''))return ['builder','mcqs'];
 if(category==='PRACTISE'&&/mcq/.test(label))return ['mcqs'];
 if(category==='STUDY')return ['concepts'];
 return [];
}
export function resourcesBySlot(catalogue,grade,unit,base){
 if(![9,10,11,12].includes(grade?.grade)||!grade.units.includes(unit))throw Error('Grade-unit membership mismatch');
 const results=Object.fromEntries([...slots].map(s=>[s,[]]));
 function add(slot,r){
  if(!slots.has(slot)||!publishedAccess.has(r.access))return;
  const href=safeHref(r.href,base);
  if(!href||results[slot].some(x=>x.href===href))return;
  results[slot].push({id:r.id,title:r.title,href,access:r.access,detail:r.detail||''});
 }
 const records=[...(unit.resourceIds||[]).map(id=>catalogue.resources.find(r=>r.id===id)).filter(Boolean),...(grade.grade===11&&Array.isArray(unit.previewResources)?unit.previewResources:[])];
 // For new grades, every linked record must explicitly declare verified grade,
 // unit, slot and published status. Legacy Grade XI records predate that schema.
 for(const r of records){
   if(grade.grade!==11){
    if(r.grade!==grade.grade||r.unit!==unit.unit||r.publicationStatus!=='published')continue;
    for(const slot of r.slots||[])add(slot,r);
   }else if(!['progress','protected-lesson'].includes(r.id)){
    // Existing protected lessons only link to their established access check.
    const detail=r.access==='enrolled-protected'?'Provider authorization is checked when opened.':'Existing published Grade XI resource; current academic restrictions remain.';
    if(r.id==='explore'||r.id==='simulation-library'||r.id==='practice'||r.id==='blueprint')continue;
    for(const slot of legacySlots(r))add(slot,{...r,detail});
   }
 }
 if(grade.grade!==11)return results;
 const n=unit.unit, publicLink=(id,title,href,detail='Existing published provisional Grade XI resource.')=>({id,title,href,access:'public-link',detail});
 const protectedLink=(id,title,href,detail)=>({id,title,href,access:'enrolled-protected',detail});
 if(unit.landingHref)add('concepts',publicLink(unit.gradeUnitId+'-legacy-desk','Existing Unit '+n+' Learning Desk',unit.landingHref));
 for(const lesson of unit.additionalLearningPreviews||[]) {
  if(lesson.access!=='public-unscored-study-teacher-review')continue;
  add('concepts',publicLink(unit.gradeUnitId+'-topic-'+lesson.topic,lesson.title,lesson.href));
 }
 if(unit.learningPreviewHref)add('concepts',publicLink(unit.gradeUnitId+'-original-intro','Existing introductory lesson',unit.learningPreviewHref));
 if(unit.simulationCount>0&&unit.simulationHref)add('simulations',publicLink(unit.gradeUnitId+'-simulation-index',unit.simulationCount+' original simulations',unit.simulationHref));
 if(n<=10){
  const count=unit.questionBankCount||unit.partialTestBuilderMcqCount||0;
  if(count>0){const r=publicLink(unit.gradeUnitId+'-builder','Build Unit '+n+' test · '+count+' provisional MCQs', '../build-your-physics-test.html?unit='+n,'Ungraded browser practice; no new assessment credit.'); add('builder',r);add('mcqs',r);}
  // Numerical Laboratory is derived from the signed overlay's existing exact resource records, never inferred from a unit number.
 }
 if([3,6,9,10,11,12,13,14].includes(n)){
   const title='Check protected Unit '+n+' practice access'+(GRADE_COUNTS[n]?' · '+GRADE_COUNTS[n]+' verified eligible questions':'');
   const r=protectedLink(unit.gradeUnitId+'-protected-practice',title,'../build-your-physics-test.html?protected=cohorts-v2&units='+n,'Provider checks current enrolled-learner entitlement. Supporting ungraded practice; no scoring or saved results.');
   add('mcqs',r);add('builder',r);add('feedback',r);
 }
 if(unit.originalReferenceHref&&unit.directYouTubeCount>0)add('videos',publicLink(unit.gradeUnitId+'-video-index','Existing linked video index',unit.originalReferenceHref,'Published index; external-host availability may vary.'));
 if(unit.originalReferenceHref&&unit.originalPdfCount>0)add('notes',publicLink(unit.gradeUnitId+'-pdf-index','Existing linked PDF index',unit.originalReferenceHref,'Published source index, not a guarantee of external-host availability.'));
 if(n===7||n===8){
  if(unit.landingHref)add('concepts',publicLink(unit.gradeUnitId+'-topic-desk','Existing topic lessons',unit.landingHref));
 }
 if(n===8){
  for(const [id,href,title] of [['v322','./unit-08-v322-independent-selfcheck.html','12 independent self-checks'],['v324','./unit-08-v324-application-selfcheck.html','12 application checks'],['v332','./unit-08-v332-guide-set3-selfcheck.html','12 original guidebook practice MCQs'],['v337','./unit-08-v337-topic82-83-set4-selfcheck.html','12 gas work and gas-law checks']])add('supplementary',publicLink('g11-u08-'+id,title,href));
 }
 if(n===1){
  add('assignments',publicLink('g11-u01-assignment-preview','Three existing adapted in-chapter assignments','./unit-01-assignments-v210.html','Existing teacher-pack preview.'));
  add('examples',publicLink('g11-u01-worked-finder','Existing adapted worked numerical resource finder','./textbook-resource-finder.html?unit=1'));
  add('solutions',publicLink('g11-u01-response-finder','Existing explanatory descriptive practice finder','./descriptive-answer-finder.html?unit=1'));
 }
 if([6,8,9].includes(n)&&unit.landingHref)add('examples',publicLink(unit.gradeUnitId+'-worked-topic-desk','Existing topic learning desk and worked examples',unit.landingHref,'Provisional material; not a complete original textbook answer set.'));
 return results;
}
let lastGrade=null,selectedUnit=null,selectedCatalogue=null;
export function clearGradeUnitFramework(){
 const root=documentRoot();if(root){root.hidden=true;root.replaceChildren();}
 lastGrade=null;selectedUnit=null;selectedCatalogue=null;
}
export function renderGradeUnitFramework(catalogue,grade){
 const root=documentRoot();
 // A query parameter, local cache, or catalogue alone cannot select an enrolled grade.
 if(!root||!grade||String(grade.grade)!==document.body.dataset.psnEnrolledGrade){clearGradeUnitFramework();return;}
 const params=new URLSearchParams(location.search);
 if(lastGrade!==grade.grade||selectedCatalogue!==catalogue){
  lastGrade=grade.grade;selectedCatalogue=catalogue;
  selectedUnit=params.get('grade')===String(grade.grade)&&grade.units.some(u=>String(u.unit)===params.get('unit'))?Number(params.get('unit')):grade.units[0]?.unit;
 }
 root.replaceChildren();root.hidden=false;
 const heading=node('h3',grade.name+' · Physics unit workspaces'); root.append(heading);
 const explanation=node('p','Available means an existing published link; Coming Soon means there is no released resource in that slot. Protected resources require eligible enrolled-learner access.');root.append(explanation);
 if(!grade.units.length){root.append(node('p','Coming Soon — verified curriculum roster is not yet available. No unit names or resource links have been invented.'));return;}
 const picker=node('div',undefined,'psn-grade-unit-picker'), label=node('label','Choose a unit in your enrolled grade'), select=node('select');
 select.id='psn-grade-unit-select';label.htmlFor=select.id;
 for(const u of grade.units){const option=node('option','Unit '+u.unit+' — '+u.title);option.value=String(u.unit);select.append(option);}
 select.value=String(selectedUnit);picker.append(label,select);root.append(picker);
 const desk=node('div');desk.id='psn-grade-unit-desk';desk.setAttribute('aria-live','polite');root.append(desk);
 function update(){
  if(document.body.dataset.psnEnrolledGrade!==String(grade.grade)){clearGradeUnitFramework();return;}
  const unit=grade.units.find(u=>String(u.unit)===select.value);if(!unit)return;
  selectedUnit=unit.unit;desk.replaceChildren();
  desk.dataset.gradeUnitId=unit.gradeUnitId;
  desk.append(node('h4','Unit '+unit.unit+' — '+unit.title));
  const bySlot=resourcesBySlot(catalogue,grade,unit,new URL('./',location.href));
  for(const [section,title,definitions] of SECTIONS){
   const panel=node('details',undefined,'psn-grade-unit-section');panel.open=true;panel.dataset.section=section;
   const summary=node('summary',title);panel.append(summary);
   for(const [slot,label] of definitions){
    const row=node('div',undefined,'psn-grade-slot');row.dataset.slotId=slot;
    const state=node('span',bySlot[slot].length?'Available':'Coming Soon','psn-grade-state');state.dataset.status=bySlot[slot].length?'available':'coming-soon';
    row.append(node('h5',label),state);
    if(bySlot[slot].length){
     const list=node('ul',undefined,'psn-grade-slot-list');
     for(const r of bySlot[slot]){
      const item=node('li'),a=node('a',r.title);a.href=r.href;a.dataset.access=r.access;
      item.append(a);if(r.detail)item.append(node('small',' · '+r.detail));list.append(item);
     }row.append(list);
    }
    panel.append(row);
   }desk.append(panel);
  }
 }
 select.addEventListener('change',update);update();
}
