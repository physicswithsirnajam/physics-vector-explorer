'use strict';
globalThis.PsnV1Challenges = (() => {
 const exercise={
  energy:{prediction:'With the same cart mass, predict what happens when speed doubles.',pred:'Changes by the square of the speed ratio',solve:'A 2 kg cart moves at 5 m/s. Enter its kinetic energy in joules.',answer:25,wrong:'Use half the mass times speed squared. Keep the unit J.',reason:'The same mass and squared speed give four times the energy when speed doubles.',transfer:'The same cart slows from 6 m/s to 3 m/s. Enter the fraction of the original energy as a decimal.',newAnswer:.25,condition:'The mass stays the same.',wrongCondition:'The cart’s mass must halve when its speed halves.',newWrong:'Square the speed ratio: compare 3² with 6².'},
  waves:{prediction:'At fixed wave speed, predict what happens when frequency doubles.',pred:'Wavelength halves',solve:'A wave travels at 12 m/s at a frequency of 5 Hz. Enter its wavelength in metres.',answer:2.4,wrong:'Divide the speed by the frequency. The result is in metres.',reason:'At fixed speed, frequency times wavelength must stay constant.',transfer:'A fixed 3 Hz source sends a wave across a stationary boundary. The speed falls from 12 m/s to 6 m/s. Enter the wavelength in the second medium, in metres.',newAnswer:2,condition:'The source remains at 3 Hz. The boundary changes speed and wavelength, not frequency.',wrongCondition:'The frequency halves at the boundary because wave speed halves.',newWrong:'Use the speed in the second medium and the frequency fixed by the source.'},
 };
 const states={energy:{seen:new Set()},waves:{seen:new Set()}};
 const reasonable=(input,expected)=>input.value.trim()!==''&&Number.isFinite(input.valueAsNumber)&&Math.abs(input.valueAsNumber-expected)<1e-8;
 const field=(id,label)=>'<label for="'+id+'">'+label+'</label><p><input id="'+id+'" type="number" step="any" inputmode="decimal" required></p>';
 const completed=s=>Number(Boolean(s.solve))*2+Number(Boolean(s.explain))*2+Number(Boolean(s.transfer))*2;
 const observation=(s,u)=>s.seen.has(2)&&s.seen.has(4)
  ? (u==='waves'?'At 2 and 4 Hz the wavelength was 6 and 3 m. ':'At 2 and 4 m/s the energy was 4 and 16 J. ')+(s.prediction==='right'?'The observations support your prediction.':'The observations do not support your prediction. Use them to revise the relationship.')
  : 'Compare settings 2 and 4 to see how the result changes.';
 const summary=u=>{const s=states[u];return '<p>'+completed(s)+' of 6 ungraded practice points · '+(s.transfer?'Transfer practice badge earned this session.':'Badge not yet earned. Solve, explain, and apply it in a new case.')+'</p>';};
 const renderSteps=s=>[
  ['Predict',s.predicted],['Explore two inputs',s.seen.has(2)&&s.seen.has(4)],['Solve the numerical',s.solve],['Explain the method',s.explain],['Transfer to a new case',s.transfer],
 ].map(([label,yes])=>'<li>'+label+': '+(yes?'done':'not yet')+'</li>').join('');
 function view(unit,{link,title}){
  const q=exercise[unit],s=states[unit];if(!q)return null;
  return {title:'Predict, Explore, Solve, Explain',body:'<section class="v1-stage">'+
  '<p class="label">'+title+' · Optional ungraded challenge</p><p class="notice">Practice points only, not a grade. Two points each for the numerical, a correct explanation and a new application. Predictions and button presses earn none. All evidence disappears when you leave.</p>'+
  '<p><strong id="v1-points">'+completed(s)+' of 6</strong> practice points</p><ul id="v1-step-status">'+renderSteps(s)+'</ul>'+
  '<section class="card"><h2>1 · Predict</h2><p>'+q.prediction+'</p><button type="button" data-v1-predict="right">Record my prediction: '+q.pred+'</button> <button type="button" class="secondary" data-v1-predict="retry">Record my prediction: It doubles</button></section>'+
  '<section class="card"><h2>2 · Explore</h2><p>Use the model to compare input values 2 and 4, then return to the challenge.</p><p id="v1-observation">'+observation(s,unit)+'</p>'+link('simulations','Open the same unit model',unit,true)+'</section>'+
  '<form class="card" id="v1-solve"><h2>3 · Solve</h2>'+field('v1-solve-value',q.solve)+'<button>Check this calculation</button></form>'+
  '<form class="card" id="v1-explain"><fieldset><legend>4 · Explain your result</legend><label class="option"><input type="radio" name="why" value="correct"> '+q.reason+'</label><label class="option"><input type="radio" name="why" value="wrong"> The result always changes by the same additive amount.</label></fieldset><button>Check my explanation</button></form>'+
  '<form class="card" id="v1-transfer"><h2>5 · Apply it to a new case</h2>'+field('v1-transfer-value',q.transfer)+'<fieldset><legend>Which physical condition justifies your calculation?</legend><label class="option"><input type="radio" name="v1-condition" value="right"> '+q.condition+'</label><label class="option"><input type="radio" name="v1-condition" value="wrong"> '+q.wrongCondition+'</label></fieldset><button>Check the new case</button></form>'+
  '<div class="card"><h2>Recognition</h2><p id="v1-badge">'+(s.transfer?'Transfer practice badge earned this session.':'Badge criteria: solve, explain and apply the method in a new case.')+'</p><label class="option"><input id="v1-celebrate-opt" type="checkbox" '+(s.celebrate?'checked':'')+'> Show an optional milestone highlight</label><p class="milestone" id="v1-celebration" hidden>New case completed. Take a moment to notice what you understood.</p><button class="secondary" type="button" id="v1-note" '+(s.transfer?'':'disabled')+'>Show sample completion note</button><div id="v1-recognition" hidden><h3>Sample completion recognition</h3><p>Fictional learner: completed this ungraded calculation, explanation, and application. Not a grade, official certificate, or claim of course mastery.</p><button type="button" id="v1-print">Print sample note</button></div></div>'+
  '<p id="v1-feedback" class="status-line" role="status"></p><p class="actions">'+link('revision','Return to my revision suggestions')+'</p></section>'};
 }
 function bind(page,unit){
  const q=exercise[unit],s=states[unit];if(!q)return;
  const $=sel=>document.querySelector(sel);
  if(page==='simulations'){
   const slider=$('#slider');
   if(slider){
    let el=document.createElement('a');el.href='#v1challenge/'+unit;el.className='act';el.textContent='Return to V1 challenge';
    const ps=document.createElement('p');ps.append(el);document.querySelector('main').append(ps);
    slider.addEventListener('input',()=>{if(s.predicted&&[2,4].includes(Number(slider.value)))s.seen.add(Number(slider.value));});
   }
  }
  if(page!=='v1challenge')return;
  const feedback=(text,form)=>{const status=$('#v1-feedback');if(form&&form!==status.parentNode)form.append(status);status.textContent=text;};
  const refresh=()=>{
   $('#v1-points').textContent=completed(s)+' of 6';$('#v1-step-status').innerHTML=renderSteps(s);
   $('#v1-note').disabled=!s.transfer;$('#v1-badge').textContent=s.transfer?'Transfer practice badge earned this session.':'Badge criteria: solve, explain and apply the method in a new case.';
  };
  document.querySelectorAll('[data-v1-predict]').forEach(b=>b.onclick=()=>{s.predicted=true;s.prediction=b.dataset.v1Predict;$('#v1-observation').textContent=observation(s,unit);feedback('Prediction recorded. Compare both model settings next.',b.parentNode);refresh();});
  const solve=$('#v1-solve');solve.onsubmit=e=>{e.preventDefault();
   if(!s.predicted||!s.seen.has(2)||!s.seen.has(4)){feedback('Compare model settings 2 and 4 before solving.',solve);return;}
   if(!reasonable($('#v1-solve-value'),q.answer)){feedback(q.wrong+' Try again.',solve);return;}
   s.solve=true;refresh();feedback('Correct. Now justify the relationship in words.',solve);
  };
  const explain=$('#v1-explain');explain.onsubmit=e=>{e.preventDefault();
   if(!s.solve){feedback('Solve the numerical before explaining it.',explain);return;}
   if($('input[name=why]:checked')?.value!=='correct'){feedback('Revisit the variable you kept fixed, then try again.',explain);return;}
   s.explain=true;refresh();feedback('That reasoning fits the model. Try the new case next.',explain);
  };
  const transfer=$('#v1-transfer');transfer.onsubmit=e=>{e.preventDefault();
   if(!s.explain){feedback('Explain the original case before attempting transfer.',transfer);return;}
   if(!reasonable($('#v1-transfer-value'),q.newAnswer)){feedback(q.newWrong+' Try again.',transfer);return;}
   if($('input[name=v1-condition]:checked')?.value!=='right'){feedback('The number is not enough. Check which physical condition still holds in the new case.',transfer);return;}
   const first=!s.transfer;s.transfer=true;refresh();feedback('You applied the method to a new case.',transfer);
   if(first&&s.celebrate)$('#v1-celebration').hidden=false;
  };
  $('#v1-celebrate-opt').onchange=e=>{s.celebrate=e.target.checked;if(!s.celebrate)$('#v1-celebration').hidden=true;};
  $('#v1-note').onclick=()=>{if(s.transfer)$('#v1-recognition').hidden=!$('#v1-recognition').hidden;};
  $('#v1-print').onclick=()=>{document.body.classList.add('v1-print-note');try{window.print();}finally{document.body.classList.remove('v1-print-note');}};
 }
 return {view,bind,summary};
})();
