'use strict';
const rules=PsnJourneyRules;
const cohort=globalThis.PsnPortalCohort;
const nav={'dashboard':'Dashboard','hub':'Learning Hub','desk':'Unit Desk','simulations':'Simulations','practice':'Practice','guide':'Guide','revision':'Revision'};
if(cohort)Object.assign(nav,cohort.nav);
const units={energy:{num:'05',title:'Work and Energy',skill:'Use the squared speed relationship',starter:'Kinetic energy for a 2 kg cart at 3 m/s is 9 J.'},waves:{num:'09',title:'Waves',skill:'Relate wave speed, frequency and wavelength',starter:'A 12 m/s wave at 4 Hz has wavelength 3 m.'}};
const qs={
 energy:[{id:'e1',prompt:'A 2 kg cart moves at 3 m/s. What is its kinetic energy?',opts:['3 J','6 J','9 J'],correct:2,why:'K = ½mv² = ½ × 2 × 3² = 9 J.'},{id:'e2',prompt:'The mass stays fixed and speed doubles. How does kinetic energy change?',opts:['It doubles','It quadruples','It is unchanged'],correct:1,why:'Speed is squared: (2v)² = 4v².'},{id:'e3',prompt:'A 2 kg cart has 16 J of kinetic energy. What is its speed?',opts:['4 m/s','8 m/s','16 m/s'],correct:0,why:'v = √(2K/m) = √(32/2) = 4 m/s.'}],
 waves:[{id:'w1',prompt:'A 12 m/s wave has frequency 4 Hz. What is its wavelength?',opts:['3 m','16 m','48 m'],correct:0,why:'λ = v/f = 12/4 = 3 m.'},{id:'w2',prompt:'At constant wave speed, frequency doubles. What happens to wavelength?',opts:['Doubles','Halves','Stays constant'],correct:1,why:'With v fixed, λ = v/f, so doubling f halves λ.'},{id:'w3',prompt:'A 6 Hz wave has wavelength 2 m. What is its speed?',opts:['3 m/s','8 m/s','12 m/s'],correct:2,why:'v = fλ = 6 × 2 = 12 m/s.'}]};
const history=[{id:'e1',unit:'energy',ok:false,seed:true},{id:'e2',unit:'energy',ok:false,seed:true},{id:'w1',unit:'waves',ok:true,seed:true}];
const evidence={energy:new Set(),waves:new Set()},predictions={},compared={energy:new Set(),waves:new Set()};
const steps=rules.evidenceSteps;
const transfer={
 energy:{question:'With mass fixed, the cart slows from 6 m/s to 3 m/s. What fraction of its previous kinetic energy remains?',options:['One half','One quarter','Four times'],right:1,why:'Speed is halved, so kinetic energy is multiplied by (½)² = ¼. The cart keeps one quarter of its original kinetic energy.',hint:'Halving speed is not halving kinetic energy. Compare the squares: 3² is 9 and 6² is 36.'},
 waves:{question:'A different source produces 3 Hz waves at 12 m/s. What is the wavelength if this source is changed to 6 Hz in the same model?',options:['8 m','4 m','2 m'],right:2,why:'Speed stays 12 m/s. At 6 Hz, wavelength is 12 ÷ 6 = 2 m, half the original 4 m.',hint:'This model fixes wave speed. Calculate wavelength from 12 m/s divided by 6 Hz, not from the frequency difference.'}
};
let lastCtx='energy',recognize={energy:false,waves:false},celebration=false,practicePick={},rendered='',routeName='';
const dismissed=new Set();
const points=u=>rules.achievement(evidence[u]).points;
const milestone=u=>rules.achievement(evidence[u]).milestone;
const stats=u=>'<p class="status-line"><strong><output id="points">'+points(u)+'</output> of 6 demo evidence points</strong> · <span id="milestone">'+milestone(u)+'</span></p><ul id="evidenceList">'+evidenceList(u)+'</ul>';
const evidenceList=u=>steps.map(([k,label,value])=>'<li>'+(evidence[u].has(k)?'Earned: ':'Still to do: ')+label+' ('+value+(value===1?' point':' points')+')</li>').join('');

const main=document.querySelector('main'), menu=document.querySelector('#menu');
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.querySelector('h1')?.focus();};
const link=(type,label,u='',primary=false)=>'<a '+(primary?'class="act" ':'')+'href="#'+(cohort&&['challenge','recognition'].includes(type)?'v1challenge':type)+(u?'/'+u:'')+'">'+label+'</a>';
const card=(title,body,action='')=>'<article class="card"><h2>'+title+'</h2><p>'+body+'</p>'+action+'</article>';
const status=u=>rules.practiceStatus(history,u);
const suggestion=()=>rules.suggestedUnit(Object.keys(units),history,dismissed);
const achievementRows=u=>{
 if(cohort)return PsnV1Challenges.summary(u);
 const e=rules.achievement(evidence[u]);
 const rows=[
  ['Model explanation',e.model,'Record a prediction, compare both model settings, and correctly explain the relationship.'],
  ['Apply it elsewhere',e.applied,'Do the model explanation, then solve the separate transfer problem.']
 ];
 return '<ul class="badge-list">'+rows.map(([name,earned,why])=>'<li data-earned="'+earned+'"><p><strong>'+name+'</strong> <span class="tag">'+(earned?'Earned this session':'Not yet earned')+'</span></p><p>'+why+'</p></li>').join('')+'</ul>';
};
function revisionContent(u){
 const suggested=suggestion(), summary=suggested?units[suggested].skill:'Choose any skill to practice';
 const blurb=suggested?'Suggested because at least two distinct prompts have been checked and one or more answers still need review. Start with the worked example, or pick a different skill.':'There is no active suggestion. A dismissed suggestion stays hidden for this tab, and one prompt is too little evidence to recommend revision.';
 return '<div class="revision-root"><p class="lede">Choose your next step using the practice evidence below. These are ungraded prompts, not assessed SLOs. Nothing is saved after reload.</p><section class="card revision-feature" aria-labelledby="suggested-label"><p class="label">Suggested next step</p><h2 id="suggested-label">'+summary+'</h2><p>'+blurb+'</p><p class="actions">'+(suggested?link('desk','Review the worked example',suggested,true)+' <button type="button" class="secondary" data-dismiss="'+suggested+'">Dismiss suggestion</button>':'')+link('hub','Browse the Learning Hub')+'</p>'+(dismissed.size?'<p class="quiet">A suggestion is hidden for this tab. <button type="button" class="secondary" id="restore">Restore suggestions</button></p>':'')+'</section><div class="grid">'+Object.entries(units).map(([key,v])=>{
 const a=status(key), reason=a.n<2?'A suggestion needs at least two different prompts. One correct or incorrect answer does not show that this is a strength or a weakness.':a.c===a.n?'All latest answers in this small sample were correct. Try another example if you want more evidence.':'One or more latest answers need review. Revisit the method, then practice a different example.';
 return '<article class="card"><p class="label">Unit '+v.num+' · '+v.title+'</p><h2>'+v.skill+'</h2><p class="evidence-count">'+(dismissed.has(key)&&a.label==='Review suggested'?'Suggestion hidden':a.label)+' · '+a.c+' correct of '+a.n+' distinct prompts.</p><p>'+reason+'</p><p class="actions">'+link('practice','Practice '+v.title,key,true)+'</p><details><summary aria-label="See why: '+v.title+'">See why</summary><p class="quiet">The latest result per prompt is shown once. Fictional starters are labelled.</p><ul>'+a.rows.map(k=>'<li>'+qs[key].find(q=>q.id===k.id).prompt+' <strong>'+(k.ok?'Correct':'Needs review')+'</strong>'+(k.seed?' (fictional history)':' (this session)')+'</li>').join('')+'</ul></details></article>';
 }).join('')+'</div><section class="card badge-panel" aria-labelledby="badge-head"><p class="label">Optional achievement preview</p><h2 id="badge-head">Evidence behind a badge</h2><p>Badges describe what you did in this tab. They are separate from practice recommendations, school grades, completion notes and course mastery. Repeating an action never adds extra points.</p><div class="grid">'+Object.entries(units).map(([key,v])=>'<section><h3>'+v.title+'</h3>'+achievementRows(key)+link('challenge','Open '+v.title+' challenge',key)+'</section>').join('')+'</div></section><p>'+link('desk','Choose the current unit instead',u)+'</p></div>';
}
const stage=(u)=>'<p class="actions">'+link('hub','All sample units')+' '+link('desk','Unit '+units[u].num+' desk',u)+'</p>';
function item(u){if(!practicePick[u])practicePick[u]=rules.nextPrompt(qs[u],history);return practicePick[u]}
const workspace=document.querySelector('#fixture-workspace');
const entry=document.querySelector('#fixture-entry');
function openSyntheticWorkspace(moveFocus=false) {
 entry.hidden=true; workspace.hidden=false; render();
 if(moveFocus)document.querySelector('#heading')?.focus();
}
document.querySelector('#fixture-grant').onclick=()=>openSyntheticWorkspace(true);
document.querySelector('#fixture-signout').onclick=()=>location.reload();
function render(){
 if(workspace.hidden)return;
 let [page,unit,extra]=location.hash.slice(1).split('/');if(page==='content'){main.querySelector('h1')?.focus();return}let invalid=!Object.hasOwn(nav,page)&&!['challenge','recognition'].includes(page)||Boolean(unit&&!Object.hasOwn(units,unit))||Boolean(extra);if(invalid&&page){page='guide';unit='';}page=page||'dashboard';if(Object.hasOwn(units,unit))lastCtx=unit;const u=lastCtx, t=units[u];if(cohort&&['challenge','recognition'].includes(page)){page='v1challenge';window.history.replaceState(null,'','#v1challenge/'+u);}routeName=page;
 menu.innerHTML=Object.entries(nav).map(([key,label])=>'<a '+(key===page?'aria-current="page" ':'')+'href="#'+key+(['desk','simulations','practice','labs','builder','progress','v1challenge'].includes(key)?'/'+u:'')+'">'+label+'</a>').join('');
 let title=nav[page],body='';
 const extraView=cohort?.view(page,u,{units,link,card,status,achievementRows,history});
 if(extraView)({title,body}=extraView);
 if(page==='dashboard'){title='Your next physics step';body='<p class="lede">Start from a recommendation or choose your own route. This is a fictional Grade XI dashboard with no sign-in.</p><div class="grid">'+card(suggestion()?'Recommended: '+units[suggestion()].skill:'Review your practice evidence',suggestion()?status(suggestion()).c+' correct of '+status(suggestion()).n+' distinct '+units[suggestion()].title+' prompts. You can choose either sample unit.':'Choose what to practice using the latest distinct answers. No active suggestion.',link('revision','See why and choose revision','',true))+card('Find a unit','Choose a desk, then Learn, Explore or Practice.',link('hub','Open Learning Hub','',true))+card('Optional learning challenge','Predict, check the model, and explain what changed. No score or leaderboard.',link('challenge','Try a challenge',u))+'</div>';}
 if(page==='hub'){title='Choose a unit';body='<p>Two representative Grade XI unit desks. All other portal content stays outside this prototype.</p><div class="grid">'+Object.entries(units).map(([k,v])=>card('Unit '+v.num+' · '+v.title,v.skill,link('desk','Open Unit '+v.num+' desk',k,true))).join('')+'</div>';}
 if(page==='desk'){title='Unit '+t.num+' · '+t.title;body=stage(u)+'<div class="grid">'+card('1 · Learn',t.starter,u==='energy'?'<p>K = ½mv²: multiply half the mass by speed squared. Use SI units.</p>':'<p>v = fλ: with speed fixed, wavelength and frequency vary inversely.</p>')+card('2 · Explore','Change one input and compare the resulting value.',link('simulations','Open interactive model',u,true))+card('3 · Practice','Try a different example with immediate explanations.',link('practice','Open ungraded practice',u,true))+'</div><p>'+link('challenge','Try the optional challenge',u)+'</p>';}
 if(page==='simulations'){title='Explore · '+t.title;body=stage(u)+'<p class="lede">'+(u==='energy'?'Fix the cart mass at 2 kg. The graph is kinetic energy versus speed.':'Fix wave speed at 12 m/s. The graph is wavelength versus frequency.')+'</p><div class="grid"><div class="card"><label for="slider">'+(u==='energy'?'Cart speed (m/s)':'Frequency (Hz)')+'</label><input id="slider" type="range" min="'+(u==='energy'?0:1)+'" max="6" step="1" value="'+(u==='energy'?3:4)+'"><p id="value"></p><p><output id="result" for="slider"></output></p><p id="relationship"></p></div><div class="card"><svg id="plot" viewBox="0 0 280 165" role="img" aria-labelledby="plot-title plot-desc"><title id="plot-title">Model relationship</title><desc id="plot-desc"></desc><path d="M35 15V126H246" fill="none" stroke="#294766" stroke-width="2"/><g id="ticks" fill="#172d45" font-size="9"></g><path id="curve" fill="none" stroke="#165a85" stroke-width="3"/><circle id="point" r="5" fill="#a43b0a"/><text x="40" y="14" id="yUnit" fill="#172d45" font-size="11"></text><text x="40" y="160" id="xUnit" fill="#172d45" font-size="11"></text></svg></div></div><p class="actions">'+link('practice','Try the worked method',u,true)+' '+(cohort?'':link('challenge','Return to challenge',u))+'</p>';}
 if(page==='practice'){const q=item(u);title='Practice · '+t.title;body=stage(u)+'<p class="notice">Ungraded example. This is not an assessed SLO or a saved test.</p><form id="practiceForm"><fieldset><legend>'+q.prompt+'</legend>'+q.opts.map((v,i)=>'<label class="option"><input type="radio" name="answer" value="'+i+'"> '+v+'</label>').join('')+'</fieldset><button type="submit">Check answer</button> <button type="button" class="secondary" id="next">Another example</button><div id="feedback" role="status"></div></form><p>'+link('revision','See revision evidence')+'</p>';}
 if(page==='guide'){title='Student guide';body=(invalid?'<p role="status" class="notice">That route is not available in this preview. Choose a link below.</p>':'')+'<div class="grid">'+card('Find your lesson','Open Learning Hub. Choose your unit before selecting a desk activity.',link('hub','Go to Learning Hub','',true))+card('Stay oriented','Unit Desk links return to the same unit from Explore and Practice.',link('desk','Return to current unit',u))+card('Know what is measured','Ungraded prompts suggest what to revisit. A completion note does not certify mastery.',link('revision','View evidence examples'))+'</div><details><summary>What this preview does not do</summary><p>No Firebase, student names, sign-in, persistence, actual points, rankings, certificate issuance or official curriculum grading.</p></details>';}
 if(page==='guide'&&cohort)body+=cohort.guide(link,u);
 if(page==='desk'&&cohort)body+=cohort.desk(link,u);
 if(page==='dashboard'&&cohort)body=cohort.dashboard(u,{units,link,status,suggested:suggestion()});
 if(page==='revision'){title='Choose what to revise';body=revisionContent(u);}
 if(page==='challenge'){
  title='Predict, explore, explain';const p=predictions[u],done=evidence[u].has('explain'),tr=transfer[u];
  body=stage(u)+'<p class="notice">Optional · ungraded · not an assessed skill. Demo points are for distinct evidence in this tab and never affect practice recommendations.</p><details><summary>Evidence and demo thresholds</summary><p>A prediction and a two-state comparison earn one point each. An explanation earns two more, unlocking the “Model explanation earned” achievement. A correct new example earns two more. Six means transfer demonstrated in this one demo, not academic mastery.</p></details>'+stats(u)+'<label class="option"><input id="celebrate-choice" type="checkbox" '+(celebration?'checked':'')+'> Enable a brief celebratory highlight (optional)</label><div class="grid"><section class="card"><h2>1 · Make a prediction</h2><p>'+(u==='energy'?'Predict what happens to kinetic energy when speed doubles.':'Predict what happens to wavelength when frequency doubles at the same speed.')+'</p><p class="actions"><button data-pred="0" aria-pressed="'+(p===0)+'">Doubles</button><button data-pred="1" aria-pressed="'+(p===1)+'">'+(u==='energy'?'Quadruples':'Halves')+'</button></p><p id="prediction" role="status">'+(p===undefined?'No prediction yet.':'Prediction: '+(p===0?'doubles':(u==='energy'?'quadruples':'halves'))+'. Check it with the model.')+'</p></section><section class="card"><h2>2 · Check the model</h2><p>Compare inputs 2 and 4 after your prediction. Return here when you can explain the difference.</p><p>'+ (evidence[u].has('compare')?(u==='energy'?'Observed: (2 m/s, 4 J) and (4 m/s, 16 J).':'Observed: (2 Hz, 6 m) and (4 Hz, 3 m).'):'Two states to compare.')+'</p>'+link('simulations','Open model and compare',u,true)+'</section><section class="card"><h2>3 · Explain the change</h2><p>Which relationship explains the result?</p><p class="actions"><button data-reason="1">'+(u==='energy'?'Energy depends on speed squared':'Wavelength is inversely proportional to frequency')+'</button><button data-reason="0">The output always doubles</button></p><p id="challenge-feedback" role="status">'+(done?'Challenge explanation completed.':'')+'</p><p id="recognition-next" '+(done?'':'hidden')+'>'+link('recognition','Preview optional completion note',u)+'</p></section></div><section class="card" id="transfer" '+(done?'':'hidden')+'><h2>4 · Apply it to a new case</h2><form id="transfer-form"><fieldset><legend>'+tr.question+'</legend>'+tr.options.map((option,i)=>'<label class="option"><input name="transfer" type="radio" value="'+i+'"> '+option+'</label>').join('')+'</fieldset><button type="submit">Check new case</button></form><p id="transfer-feedback" role="status">'+(evidence[u].has('transfer')?'Transfer example already completed. '+tr.why:'')+'</p></section><p id="celebrate-banner" class="milestone" hidden>Transfer demonstrated in this demo. Your progress came from explanation and a new example.</p>';
 }
 if(page==='recognition'){
  title='Optional completion note';
  body=stage(u)+(!evidence[u].has('explain')?'<p>Complete the optional challenge first.</p>'+link('challenge','Return to challenge',u):'<p>Printable preview only. Turn the note on if you want it. It describes an ungraded activity, not a grade, credential, or mastery certificate.</p><label class="option"><input type="checkbox" id="recognize" '+(recognize[u]?'checked':'')+'> Show example completion note</label><article class="card receipt" '+(recognize[u]?'':'hidden')+' id="receipt"><h2>Sample completion note</h2><p>Fictional learner completed the ungraded Predict, Explore, Explain challenge for '+t.title+'.</p><p>Evidence: a prediction, comparison of two simulated states, and a successful explanation. '+(evidence[u].has('transfer')?'Also completed one ungraded transfer example.':'The optional transfer example is not completed.')+'</p><p>No assessed mastery, official certification, or stored student record.</p><div class="actions"><button id="print" type="button">Print preview note</button></div></article><p>'+link('challenge','Return to challenge',u)+'</p>');
 }
 main.innerHTML='<p class="label">Grade XI · Private preview</p><h1 id="heading" tabindex="-1">'+title+'</h1>'+body;
 if(rendered&&rendered!==location.hash) document.querySelector('#heading').focus();rendered=location.hash||'#dashboard';bind(u);cohort?.bind(page,u);document.dispatchEvent(new Event('psn:journey-render'));
}
function bind(u){
 const find=q=>document.querySelector(q), put=(q,x)=>find(q).textContent=x;
 if(routeName==='simulations'){const slider=find('#slider'), energy=u==='energy', f=x=>energy?x*x:12/x, px=x=>35+(x-(energy?0:1))*211/(energy?6:5), py=y=>126-y*110/(energy?36:12);const update=()=>{const x=+slider.value,y=f(x);put('#value','Input: '+x+(energy?' m/s':' Hz'));put('#result',(energy?'Kinetic energy: ':'Wavelength: ')+Number(y.toFixed(2))+(energy?' J':' m'));put('#relationship',energy?'K = ½ × 2 × '+x+'²':'λ = 12 ÷ '+x);put('#plot-desc',energy?'Quadratic increase, starting at zero. '+x+' m/s gives '+y+' J.':'Inverse decrease. '+x+' Hz gives '+Number(y.toFixed(2))+' m.');put('#yUnit',energy?'Energy (J)':'Wavelength (m)');put('#xUnit',energy?'Speed (m/s)':'Frequency (Hz)');find('#ticks').innerHTML=(energy?[0,2,4,6]:[1,2,4,6]).map(n=>'<text x="'+px(n)+'" y="140" text-anchor="middle">'+n+'</text>').join('')+(energy?[0,12,24,36]:[0,4,8,12]).map(n=>'<text x="30" y="'+(py(n)+3)+'" text-anchor="end">'+n+'</text>').join('');find('#curve').setAttribute('d',Array.from({length:61},(_,i)=>{const x=(energy?0:1)+i*(energy?6:5)/60;return (i?'L':'M')+px(x)+' '+py(f(x))}).join(' '));find('#point').setAttribute('cx',px(x));find('#point').setAttribute('cy',py(y));};slider.oninput=()=>{const next=rules.observe(evidence[u],compared[u],+slider.value);evidence[u]=next.evidence;compared[u]=next.settings;update();};update();}
 if(routeName==='practice'){const q=item(u);find('#practiceForm').onsubmit=e=>{e.preventDefault();const choice=find('input[name=answer]:checked');if(!choice){put('#feedback','Choose an answer before checking.');return}const ok=+choice.value===q.correct;history.push({unit:u,id:q.id,ok});put('#feedback',(ok?'Correct. ':'Not quite. ')+q.why);};find('#next').onclick=()=>{practicePick[u]=rules.nextPrompt(qs[u],history,q.id);render();find('#heading').focus();};}
 if(routeName==='revision'){
  const dismiss=find('[data-dismiss]'), restore=find('#restore');
  if(dismiss)dismiss.onclick=()=>{dismissed.add(dismiss.dataset.dismiss);render();find('#suggested-label').setAttribute('tabindex','-1');find('#suggested-label').focus();};
  if(restore)restore.onclick=()=>{dismissed.clear();render();find('#suggested-label').setAttribute('tabindex','-1');find('#suggested-label').focus();};
 }
 if(routeName==='challenge'){
  function refresh(){put('#points',points(u));put('#milestone',milestone(u));find('#evidenceList').innerHTML=evidenceList(u);}
  const choice=find('#celebrate-choice'), banner=find('#celebrate-banner'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  choice.onchange=()=>{celebration=choice.checked;if(!celebration){banner.hidden=true;banner.classList.remove('celebrate');}};
  document.querySelectorAll('[data-pred]').forEach(btn=>btn.onclick=()=>{
   predictions[u]=Number(btn.dataset.pred);evidence[u]=rules.predict(evidence[u]);
   document.querySelectorAll('[data-pred]').forEach(other=>other.setAttribute('aria-pressed',String(other===btn)));
   put('#prediction','Prediction: '+btn.textContent+'. Compare the model before explaining.');refresh();
  });
  document.querySelectorAll('[data-reason]').forEach(btn=>btn.onclick=()=>{
   const result=rules.explain(evidence[u],Number(btn.dataset.reason)===1);
   if(result.code==='prediction-required'){put('#challenge-feedback','Make a prediction first.');return;}
   if(result.code==='comparison-required'){put('#challenge-feedback','Compare input values 2 and 4 in Explore before explaining.');return;}
   if(result.code==='retry'){put('#challenge-feedback',u==='energy'?'Try again: doubling speed takes energy from 4 J to 16 J, not 8 J. What happens when you square a doubled speed?':'Try again: doubling frequency takes wavelength from 6 m to 3 m, not 12 m. What must wavelength do when speed stays fixed?');return;}
   evidence[u]=result.evidence;refresh();
   put('#challenge-feedback',(predictions[u]===1?'Your prediction matches the relationship. ':'The model helps revise your prediction. ')+'Challenge explanation completed. Try an optional new case or preview your completion note.');
   find('#recognition-next').hidden=false;find('#transfer').hidden=false;
  });
  find('#transfer-form').onsubmit=event=>{
   event.preventDefault();const picked=find('input[name=transfer]:checked'),tr=transfer[u];
   if(!evidence[u].has('explain')){return;}
   if(!picked){put('#transfer-feedback','Choose a response before checking.');return;}
   const result=rules.transfer(evidence[u],Number(picked.value)===tr.right);
   if(result.code==='retry'){put('#transfer-feedback','Try again. '+tr.hint);return;}
   const fresh=result.first;evidence[u]=result.evidence;refresh();put('#transfer-feedback','Correct. '+tr.why+' Transfer demonstrated in this demo.');
   if(fresh&&celebration){banner.hidden=false;if(!motion.matches)banner.classList.add('celebrate');}
  };
 }
 if(find('#recognize')){find('#recognize').onchange=e=>{recognize[u]=e.target.checked;find('#receipt').hidden=!recognize[u];};find('#print').onclick=()=>window.print();}
}
addEventListener('hashchange',render);if(globalThis.PsnTestSyntheticGradeXI===true)openSyntheticWorkspace();
