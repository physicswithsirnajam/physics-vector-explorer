'use strict';
/* Review-only extensions of the same in-memory Grade XI Journey, not live access control. */
globalThis.PsnPortalCohort = (() => {
 const nav={progress:'My Progress',builder:'Test Builder',labs:'Numerical Lab',v1challenge:'Learning Challenge'};
 const thermodynamics=[
  ['Pressure–volume work','pv','lab-phys11-u08-pv'],
  ['Gas laws and molecular quantities','gas','lab-phys11-u08-gas'],
  ['Thermal energy and work','transfer','lab-phys11-u08-transfer'],
  ['Actual and reversible heat engines','engine','lab-phys11-u08-engine'],
  ['Refrigerators and heat pumps','cop','lab-phys11-u08-cop'],
  ['Entropy','entropy','lab-phys11-u08-entropy'],
  ['Finite-temperature cooling comparison','extra','lab-phys11-u08-extra'],
 ];
 const unit8='/portal/unit-08-numerical-laboratory.html';
 const portalLink=(href,label)=>'<a href="'+href+'">'+label+'</a>';
 const note=text=>'<p class="notice">'+text+'</p>';
 const breadcrumbs=(link,u)=>'<p class="actions">'+link('dashboard','Dashboard')+link('hub','Learning Hub')+link('desk','Return to selected unit',u)+'</p>';
 const safeLab=u=>{
  const href=globalThis.PsnJourneyCatalogue?.routes?.[u]?.laboratory;
  return href==='/numerical-laboratory/interface/?unit=5'||href==='/portal/unit-09-numerical-laboratory.html' ? href:null;
 };
 const progressStages=[
  ['solve','Complete the calculation','Get a numerical result with the right unit.'],
  ['explain','Explain the relationship','Identify the condition that makes the method valid.'],
  ['transfer','Apply it to a new case','Use the method and justify the condition in a different situation.']
 ];
 function progressSnapshot(unit){
  const snap=globalThis.PsnV1Challenges?.progress?.(unit);
  if(!snap?.available||!snap.milestones)return null;
  return Object.fromEntries(progressStages.map(([id])=>[id,snap.milestones[id]===true]));
 }
 function progressView(u,{units,link,status}){
  const unit=units[u], latest=status(u);
  const records=Object.entries(units).map(([id,data])=>({id,data,steps:progressSnapshot(id)}));
  const selected=records.find(item=>item.id===u);
  const steps=selected.steps;
  const completed=steps?progressStages.filter(([id])=>steps[id]).length:0;
  const earned=item=>Boolean(item.steps&&progressStages.every(([id])=>item.steps[id]));
  const emblem=key=>'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none"><path d="M24 4 41 11v13c0 9-8 16-17 20C15 40 7 33 7 24V11z" fill="#142b45" stroke="#aa7820" stroke-width="2.5"/>'+
   (key==='energy'?'<path d="M14 33h6v-6h5v-6h6v-6m-5 0h5v5" stroke="#ffe5a9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M12 25q4-11 8 0t8 0 8 0" stroke="#ffe5a9" stroke-width="2.8" stroke-linecap="round"/>')+'</svg>';
  const collection=records.map(item=>'<li class="progress-badge" '+(earned(item)?'data-evidence-complete':'')+'>'+
    '<span class="progress-emblem" aria-hidden="true">'+emblem(item.id)+'</span>'+
    '<div><p class="progress-kicker">Unit '+item.data.num+' · '+item.data.title+'</p><h3>Transfer practice</h3>'+
    '<p class="progress-tag">'+(item.steps?(earned(item)?'Evidence complete in this tab':'Not yet demonstrated'):'Evidence not available')+'</p>'+
    link('v1challenge','Open '+item.data.title+' challenge',item.id)+'</div></li>').join('');
  const sample=earned(selected)?
    '<button type="button" id="progress-sample-toggle" aria-expanded="false" aria-controls="progress-recognition-sheet">Show sample completion note</button>'+
    '<article class="progress-sheet" id="progress-recognition-sheet" aria-labelledby="progress-sheet-title" hidden>'+
    '<div class="progress-sheet-brand"><img src="../../../assets/branding/physics-with-sir-najam-logo.png" width="52" height="52" alt="">Physics with Sir Najam</div>'+
    '<p class="progress-kicker">Private preview · Sample only</p>'+
    '<h3 id="progress-sheet-title" tabindex="-1">Practice completion note</h3>'+
    '<p class="progress-sheet-topic">Unit '+unit.num+' · '+unit.title+'</p>'+
    '<p>In this fictional session, the practice evidence shows a completed calculation, an explanation of the relationship, and application to one new example.</p>'+
    '<p class="progress-sheet-disclaimer">Not a grade, official certificate, or claim of course mastery. No personal details are included.</p>'+
    '<button id="progress-print-sample" type="button">Print sample note</button></article>':
    '<p>The optional sample note becomes available when the selected unit shows all three kinds of practice evidence.</p>';
  const reviewed=latest.rows.filter(row=>!row.seed).length;
  return {title:'My Progress',body:breadcrumbs(link,u)+
    '<div class="progress-review"><p class="notice">Private simulation only. No student record is kept. Starter examples are fictional, and this tab’s activity is cleared on reload or sign-out. Nothing here affects grades or access.</p>'+
    '<nav aria-label="Progress unit" class="progress-units">'+records.map(item=>'<a href="#progress/'+item.id+'"'+(item.id===u?' aria-current="location"':'')+'>'+item.data.title+'</a>').join('')+'</nav>'+
    '<section class="card progress-focus" aria-labelledby="progress-focus-heading"><p class="progress-kicker">Unit '+unit.num+' · '+unit.title+'</p>'+
    '<h2 id="progress-focus-heading">What you demonstrated</h2>'+
    '<p>'+ (steps?'<span class="progress-ticks" aria-hidden="true">'+progressStages.map(([id])=>'<span '+(steps[id]?'data-done':'')+'></span>').join('')+'</span><strong>'+completed+' of 3 evidence steps demonstrated</strong>':'<strong>Challenge evidence is not available in this view.</strong>')+'</p>'+
    '<ul class="progress-evidence">'+progressStages.map(([id,label,why])=>'<li><div><strong>'+label+'</strong><span>'+why+'</span></div>'+
       '<span class="progress-tag" '+(steps?.[id]?'data-done':'')+'>'+(steps?(steps[id]?'Demonstrated':'Not yet demonstrated'):'Unavailable')+'</span></li>').join('')+'</ul>'+
    '<p class="actions">'+link('v1challenge','Continue the optional challenge',u,true)+'</p></section>'+
    '<section class="card" aria-labelledby="progress-practice-heading"><h2 id="progress-practice-heading">Evidence for revision</h2>'+
    '<p>'+reviewed+' distinct practice prompts checked in this tab for this unit. Fictional starter results and regular practice inform revision; only optional challenge evidence earns a badge.</p>'+
    '<p>'+link('revision','See what informed the revision suggestion',u)+'</p></section>'+
    '<section class="card progress-collection" aria-labelledby="progress-collection-heading"><h2 id="progress-collection-heading">Badge collection</h2>'+
    '<p>A transfer badge requires a correct calculation, an explanation and application in a new case. Badges are optional and carry no ranking or school credit.</p><ul class="progress-badge-grid">'+collection+'</ul></section>'+
    '<section class="card progress-recognition" aria-labelledby="progress-recognition-heading"><h2 id="progress-recognition-heading">Optional printable recognition</h2>'+
    '<p>This sample describes the practice you demonstrated. It is not a downloadable learner credential.</p>'+sample+'</section></div>'};
 }
 function view(page,u,{units,link,card,status,achievementRows}) {
  const data=units[u];
  if(page==='v1challenge')return PsnV1Challenges.view(u,{link,title:data.title});
  if(page==='progress')return progressView(u,{units,link,status});
  if(page==='builder'){
   return {title:'Test Builder preview',body:breadcrumbs(link,u)+note('This preview builds an ungraded practice plan. No test is submitted, scored, or stored.')+
     '<form class="card" id="cohort-builder"><fieldset><legend>What would you like to practise?</legend><label for="cohort-unit">Grade XI unit</label><select id="cohort-unit"><option value="energy" '+(u==='energy'?'selected':'')+'>Unit 5 · Work and Energy</option><option value="waves" '+(u==='waves'?'selected':'')+'>Unit 9 · Waves</option></select></fieldset><button type="submit">Preview practice plan</button><p id="cohort-builder-result" role="status"></p><div id="cohort-builder-actions" class="actions" hidden></div></form>'+
     '<p>'+portalLink('/build-your-physics-test.html','Open the existing Grade XI Test Builder')+'</p>'};
  }
  if(page==='labs'){
   const current=safeLab(u);
   if(Array.isArray(globalThis.PsnV1LabIndex))
    return {title:'Numerical Laboratory',body:breadcrumbs(link,u)+note('Ungraded Learn and Explore. Existing activities, release classifications and canonical links are unchanged.')+
      '<p class="actions">'+portalLink('/numerical-laboratory/interface/?v1fixture=unit6#lab-phys11-u06-pr03-d1','Review Unit 6 graph placement')+' '+portalLink('/portal/unit-08-lab-pv-paths.html','Unit 8 P–V companion')+' '+link('hub','Back to the Learning Hub')+'</p>'};

   return {title:'Numerical Laboratory',body:breadcrumbs(link,u)+note('Ungraded Learn and Explore. Existing activities, release classifications and canonical links are unchanged.')+
    (current?'<p>'+portalLink(current,'Open Unit '+data.num+' Numerical Laboratory')+'</p>':'')+'<p>'+portalLink('/numerical-laboratory/interface/?v1fixture=unit6#lab-phys11-u06-pr03-d1','Review Unit 6 graph placement')+'</p>'+
    '<section class="card"><p class="label">Unit 8 · Thermodynamics</p><h2>Search the activity catalogue</h2><p>Choose a model, study its worked example, then change one quantity in Explore. The original model and variant controls open at the same address.</p>'+
    '<label for="cohort-lab-search">Search titles or topics</label> <input type="search" id="cohort-lab-search"><p id="cohort-lab-status" role="status">7 activities</p><ul class="cohort-lab-list">'+thermodynamics.map(([title,fragment,id])=>'<li data-lab-card="'+id+'">'+portalLink(unit8+'#'+fragment,title)+' <small>'+(fragment==='extra'?'Supplementary · ungraded':'Original practice · ungraded')+'</small></li>').join('')+'</ul><p>'+portalLink('/portal/unit-08-learning-desk-v320.html','Unit 8 Learning Desk')+' · '+portalLink('/portal/unit-08-lab-pv-paths.html','P–V companion: Same endpoints, different paths')+' · '+link('hub','Back to the Learning Hub')+'</p></section>'};
  }
  return null;
 }
 const dashboard=(u,{units,link,status,suggested})=>{
  const unit=units[u], steps=progressSnapshot(u);
  const demonstrated=steps?progressStages.filter(([id])=>steps[id]).length:0;
  const choice=suggested?units[suggested]:null;
  const fictional=Boolean(suggested&&status(suggested).rows.some(row=>row.seed));
  const lanes=[
   ['01','Find a unit','Choose a topic and open its learning desk.','hub','Open Learning Hub',''],
   ['02','Test an idea','Use a worked example, then change one quantity.','labs','Browse Numerical Laboratories',u],
   ['03','Practise the method','Plan ungraded practice without submitting a test.','builder','Plan ungraded practice',u]
  ];
  return '<div class="workspace-home">'+
   '<div class="workspace-feature"><section class="workspace-resume" aria-labelledby="workspace-next">'+
   '<p class="workspace-kicker">Suggested next step</p><h2 id="workspace-next">'+(choice?choice.skill:'Choose a skill to revisit')+'</h2>'+
   '<p>'+(choice?'Unit '+choice.num+' · '+choice.title+'. '+(fictional?'Uses fictional starter answers and any practice from this tab.':'Uses distinct practice answers from this tab.'):'No active suggestion. Choose what to revise or open any unit.')+'</p>'+
   link('revision','See why and choose revision',suggested||u,true)+'</section>'+
   '<section class="workspace-evidence" aria-labelledby="workspace-evidence-title">'+
   '<p class="workspace-kicker">Unit '+unit.num+' · '+unit.title+'</p><h2 id="workspace-evidence-title">Challenge evidence</h2>'+
   '<p>'+(steps?'<span class="workspace-evidence-ticks" aria-hidden="true">'+progressStages.map(([id])=>'<span '+(steps[id]?'data-done':'')+'></span>').join('')+'</span><strong>'+demonstrated+' of 3 steps demonstrated</strong>':'No challenge evidence available.')+'</p>'+
   '<div class="workspace-links">'+link('v1challenge','Try a challenge',u)+link('progress','See this tab’s practice evidence',u)+'</div></section></div>'+
   '<section aria-labelledby="workspace-students"><h2 id="workspace-students">Choose how to study</h2><ol class="workspace-lanes">'+
   lanes.map(([number,title,copy,page,label,target])=>'<li><span aria-hidden="true" class="workspace-number">'+number+'</span><h3>'+title+'</h3><p>'+copy+'</p>'+link(page,label,target)+'</li>').join('')+'</ol></section></div>';
 };
 const desk=(link,u)=>'<p class="actions">'+link('labs','Open Numerical Laboratory catalogue',u)+link('builder','Plan practice for this unit',u)+'</p>';
 const guide=(link,u)=>'<section class="card"><h2>Finding the right kind of practice</h2><p>Use the Unit Desk for worked examples, the Laboratory for experimenting and Test Builder when you want a practice plan.</p><p class="actions">'+link('labs','See the Laboratory catalogue',u)+link('builder','See the ungraded practice planner',u)+portalLink('/student-guide.html','Read the current portal Student Guide')+'</p></section>';
 function bind(page,u){
  globalThis.PsnV1Challenges?.bind(page,u);
  if(page==='progress'){
   const preview=document.querySelector('#progress-sample-toggle');
   const sheet=document.querySelector('#progress-recognition-sheet');
   if(preview&&sheet){
    preview.onclick=()=>{
     sheet.hidden=!sheet.hidden;
     preview.setAttribute('aria-expanded',String(!sheet.hidden));
     preview.textContent=sheet.hidden?'Show sample completion note':'Hide sample completion note';
    };
    document.querySelector('#progress-print-sample').onclick=()=>{
     if(sheet.hidden)return;
     document.body.classList.add('progress-printing');
     try{window.print();}
     finally{document.body.classList.remove('progress-printing');}
    };
   }
  }
  if(page==='builder'){
   const form=document.querySelector('#cohort-builder');
   const result=document.querySelector('#cohort-builder-result');
   const actions=document.querySelector('#cohort-builder-actions');
   document.querySelector('#cohort-unit').onchange=()=>{result.textContent='';actions.hidden=true;actions.replaceChildren();};
   form.onsubmit=event=>{
    event.preventDefault();
    const chosen=document.querySelector('#cohort-unit').value;
    if(!['energy','waves'].includes(chosen))return;
    result.textContent=(chosen==='energy'?'Work and Energy':'Waves')+': review the worked case, then try a different ungraded example.';
    const route=[['desk','Review the selected unit'],['practice','Try an ungraded example']];
    actions.replaceChildren(...route.map(([screen,label])=>{const el=document.createElement('a');el.href='#'+screen+'/'+chosen;el.className='act';el.textContent=label;return el;}));
    actions.hidden=false;
   };
  }
  if(page==='labs'){
   const field=document.querySelector('#cohort-lab-search'),status=document.querySelector('#cohort-lab-status');
   if(field)field.oninput=()=>{
    const tokens=field.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let matching=0;
    document.querySelectorAll('[data-lab-card]').forEach(li=>{
     li.hidden=!tokens.every(part=>li.textContent.toLowerCase().includes(part));if(!li.hidden)matching++;
    });
    status.textContent=matching===1?'1 activity':matching+' activities';
   };
  }
 }
 return {nav,view,dashboard,desk,guide,bind};
})();
