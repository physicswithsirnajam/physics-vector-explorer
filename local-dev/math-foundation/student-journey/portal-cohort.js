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
 function view(page,u,{units,link,card,status,achievementRows}) {
  const data=units[u];
  if(page==='v1challenge')return PsnV1Challenges.view(u,{link,title:data.title});
  if(page==='progress'){
   const e=status(u);
   return {title:'My Progress',body:breadcrumbs(link,u)+note('Fictional practice and work from this tab only. This is neither a grade nor an official measure of mastery.')+
    '<div class="grid">'+card('Unit '+data.num+' · '+data.title,e.c+' out of '+e.n+' distinct prompts answered correctly. Open Revision to see which evidence was used.',link('revision','Explain my revision suggestion','',true))+
    '<section class="card"><h2>Evidence from the challenge</h2>'+achievementRows(u)+'<p>'+link('challenge','Continue the optional challenge',u)+'</p></section></div>'};
  }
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
 const dashboard=(link,u)=>'<section class="card"><h2>Your study tools</h2><p>Return to the same unit from progress, practice planning and the lab.</p><p class="actions">'+link('progress','See this tab’s practice evidence',u)+link('builder','Plan ungraded practice',u)+link('labs','Browse Numerical Laboratories',u)+link('v1challenge','Try the V1 learning challenge',u)+'</p></section>';
 const desk=(link,u)=>'<p class="actions">'+link('labs','Open Numerical Laboratory catalogue',u)+link('builder','Plan practice for this unit',u)+'</p>';
 const guide=(link,u)=>'<section class="card"><h2>Finding the right kind of practice</h2><p>Use the Unit Desk for worked examples, the Laboratory for experimenting and Test Builder when you want a practice plan.</p><p class="actions">'+link('labs','See the Laboratory catalogue',u)+link('builder','See the ungraded practice planner',u)+portalLink('/student-guide.html','Read the current portal Student Guide')+'</p></section>';
 function bind(page,u){
  globalThis.PsnV1Challenges?.bind(page,u);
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
