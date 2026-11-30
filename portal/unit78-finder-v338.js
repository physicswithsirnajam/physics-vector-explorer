/* V338 — Units 7–8 public study-resource discovery for existing source finders.
 * Adds explicitly labelled teaching previews WITHOUT modifying frozen verified indexes,
 * certified exam status, original NBF exercise IDs or any student score.
 */
(function(){
 'use strict';
 const unit=document.getElementById('unit');
 if(!unit||!unit.options||!unit.querySelector('option[value="7"]')||!unit.querySelector('option[value="8"]'))return;
 const here=document.querySelector('main')||document.body;
 const mode=document.body.dataset.psnFinderScope;
 if(!['numericals','descriptive','slo'].includes(mode))return;
 const sourceNotice='Provisional source-linked teaching material only. This is NOT a verified original textbook end-exercise answer, graded examination, or certified item-level FBISE SLO/derivation.';
 const desk7='./unit-07-learning-desk-v320.html',desk8='./unit-08-learning-desk-v320.html';
 const status7='./textbook-exercise-status-v216.html?unit=7#unit-7';
 const status8='./textbook-exercise-status-v216.html?unit=8#unit-8';
 const make=(label,href,kind)=>({label,href,kind});
 const datasets={
  numericals:{
   7:[
    make('Unit 7 Learning Desk · source-linked topic overview',desk7+'#guided-practice','all'),
    make('Topic 7.2 · stress, strain and elastic-modulus calculator (teacher-created)', './unit-07-topic72-deformation-v162.html#calculator','source-related-practice'),
    make('Topic 7.3 · elastic potential-energy study', './unit-07-topic73-elastic-energy-v163.html','source-related-practice')
   ],
   8:[
    make('Unit 8 · six independently worked Example/Assignment 8.1–8.6 teaching adaptations',desk8+'#worked-example-finder','all'),
    make('Example 8.1 · ideal gas (independent teaching adaptation)','./unit-08-topic81-thermal-equilibrium-v225.html#example81','textbook-example'),
    make('Example 8.2 · gas expansion and compression (independent teaching adaptation)','./unit-08-topic82-kinetic-gases-work-v226.html#example82','textbook-example'),
    make('Example 8.3 · First Law of thermodynamics (independent teaching adaptation)','./unit-08-topic84-first-law-v228.html#example83','textbook-example'),
    make('Example 8.4 · Carnot-cycle efficiency (independent teaching adaptation)','./unit-08-topic88-carnot-engine-v232.html#example84','textbook-example'),
    make('Example 8.5 · refrigerator and COP (independent teaching adaptation)','./unit-08-topic89-refrigerator-v233.html#example85','textbook-example'),
    make('Example 8.6 · entropy and heat signs (independent teaching adaptation)','./unit-08-topic810-entropy-v234.html#example86','textbook-example')
   ]
  },
  descriptive:{
   7:[
    make('Unit 7 · study the three source-linked topic lessons',desk7+'#topic-lessons','all'),
    make('Topic 7.2 · deformation, stress and strain study','./unit-07-topic72-deformation-v162.html','all'),
    make('Topic 7.3 · elastic-energy concept study','./unit-07-topic73-elastic-energy-v163.html','all')
   ],
   8:[
    make('Unit 8 · ten original-source-based teaching topics',desk8+'#topic-lessons','all'),
    make('Topic 8.2 · kinetic theory and work by/on gas','./unit-08-topic82-kinetic-gases-work-v226.html','all'),
    make('Topic 8.4 · First Law and thermodynamic processes','./unit-08-topic84-first-law-v228.html','all'),
    make('Topic 8.7 · Second Law, Kelvin–Planck and Clausius','./unit-08-topic87-second-law-v231.html','all'),
    make('Topic 8.10 · entropy and energy concepts','./unit-08-topic810-entropy-v234.html','all')
   ]
  },
  slo:{
   7:[
    make('Unit 7 · source-linked topic guide; individual SLO approval pending',desk7+'#topic-lessons','all'),
    make('Topic 7.1 · crystal structures and classification','./unit-07-learning-intro-v145.html','slo-notes'),
    make('Topic 7.2 · deformation and elastic relations','./unit-07-topic72-deformation-v162.html','formulas'),
    make('Topic 7.3 · elastic potential energy','./unit-07-topic73-elastic-energy-v163.html','formulas')
   ],
   8:[
    make('Unit 8 · source-based lessons, not individually certified SLOs',desk8+'#topic-lessons','all'),
    make('8.1 · thermal equilibrium, ideal gas','./unit-08-topic81-thermal-equilibrium-v225.html','formulas'),
    make('8.2 · kinetic theory and gas work','./unit-08-topic82-kinetic-gases-work-v226.html','formulas'),
    make('8.3 · Boyle, Charles and Gay–Lussac relations','./unit-08-topic83-gas-laws-v227.html','formulas'),
    make('8.4 · First Law and energy conservation','./unit-08-topic84-first-law-v228.html','formulas'),
    make('8.5 · heat engine and petrol cycle','./unit-08-topic85-heat-engine-v229.html','slo-notes'),
    make('8.6 · reversible and irreversible processes','./unit-08-topic86-reversible-processes-v230.html','slo-notes'),
    make('8.7 · Second Law statements','./unit-08-topic87-second-law-v231.html','slo-notes'),
    make('8.8 · Carnot efficiency','./unit-08-topic88-carnot-engine-v232.html','formulas'),
    make('8.9 · refrigerators and coefficient of performance','./unit-08-topic89-refrigerator-v233.html','formulas'),
    make('8.10 · entropy changes','./unit-08-topic810-entropy-v234.html','formulas')
   ]
  }
 };
 const place=document.createElement('section');place.id='unit78-discovery';place.className='unit78-discovery';
 place.hidden=true;place.setAttribute('aria-labelledby','unit78-discovery-title');
 place.dataset.academicStatus='ungraded-source-linked-topic-navigation-not-certified-original-exercises';
 const heading=document.createElement('h2');heading.id='unit78-discovery-title';
 const intro=document.createElement('p');intro.className='unit78-intro';
 const items=document.createElement('ul');items.className='unit78-links';
 const aside=document.createElement('p');aside.className='unit78-warning';aside.textContent=sourceNotice;
 const statusLink=document.createElement('a');statusLink.className='unit78-original-status';
 place.append(heading,intro,items,aside,statusLink);
 const result=document.getElementById('results');
 if(result?.parentNode)result.parentNode.insertBefore(place,result);else here.append(place);
 const control=document.getElementById(mode==='descriptive'?'type':'kind');
 const search=document.getElementById('query');
 function render(){
  const current=unit.value;
  place.hidden=current!=='7'&&current!=='8';
  if(place.hidden)return;
  const which=Number(current),filter=control?.value||'all',term=search?.value.trim().toLowerCase()||'';
  heading.textContent='Unit '+which+' · available source-linked study and practice (provisional)';
  intro.textContent=mode==='numericals'?
    'The original individually authenticated numerical/exercise index is still separate. These are available teaching adaptations or topic calculators; no textbook exercise answer is being certified.':
    mode==='descriptive'?
    'Exact NBF short/comprehensive response question-number keys are not yet indexed for this unit. Use existing teaching lessons for concept review; these are NOT verified numbered answers.':
    'Topic-linked concept and formula resources are available; individual official summative/formative SLO and derivation certifications are still pending.';
  items.replaceChildren();
  const all=datasets[mode][which];
  const matched=all.filter(x=>{
   const typeOK=filter==='all'||x.kind==='all'||x.kind===filter||mode==='numericals'&&(filter==='source-related-practice'&&x.kind==='textbook-example');
   return typeOK&&(!term||x.label.toLowerCase().includes(term));
  });
  for(const entry of matched){
   const item=document.createElement('li'),link=document.createElement('a');
   link.textContent=entry.label;link.href=entry.href;
   item.append(link);items.append(item);
  }
  if(matched.length===0){
   const item=document.createElement('li');
   item.textContent='No individually matched preview link for this filter. The Unit Learning Desk remains available through Exam Quick Access.';
   items.append(item);
  }
  statusLink.href=which===7?status7:status8;
  statusLink.textContent='Read Unit '+which+' original textbook-exercise approval status';
 }
 unit.addEventListener('change',render);
 control?.addEventListener('change',render);
 search?.addEventListener('input',render);
 render();
})();