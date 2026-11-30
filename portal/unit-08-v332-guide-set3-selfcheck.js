/* V332: independently authored Unit8 guidebook-anchored ungraded self-study.
 * No score, persistent storage, account lookup, cloud writes, or Test Builder import.
 * Two-step worked explanations use textContent (no unsafe HTML from JSON).
 */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const el={
  loading:$('sc-loading'),content:$('sc-content'),progress:$('sc-progress'),topic:$('sc-topic'),
  stem:$('sc-stem'),choices:$('sc-choices'),feedback:$('sc-feedback'),
  previous:$('sc-previous'),next:$('sc-next'),check:$('sc-check'),lesson:$('sc-lesson'),finish:$('sc-finish')
 };
 if(Object.values(el).some(x=>!x))return;
 const selected=new Map(),revealed=new Set(),state={questions:[],index:0};
 const letters=['A','B','C','D'];
 function show(){
  const q=state.questions[state.index],picked=selected.get(q.id),done=revealed.has(q.id);
  el.progress.textContent='Guide study check '+(state.index+1)+' of '+state.questions.length;
  el.topic.textContent='Topic '+q.topic+' · NBF printed p. '+q.sourcePages+' · Guide p. '+q.sourceGuidePages;
  el.stem.textContent=q.stem;
  el.choices.replaceChildren();
  for(const option of q.options){
   const li=document.createElement('li'),label=document.createElement('label');
   const radio=document.createElement('input'),span=document.createElement('span');
   radio.type='radio';radio.name='sc-answer';radio.value=option.id;
   radio.checked=picked===option.id;radio.disabled=done;
   radio.addEventListener('change',()=>{selected.set(q.id,option.id);el.check.disabled=false;});
   span.textContent=option.id+'. '+option.text;
   label.append(radio,span);li.append(label);el.choices.append(li);
  }
  el.feedback.replaceChildren();el.feedback.hidden=!done;
  if(done){
   const status=document.createElement('strong');
   status.textContent=picked===q.correctOptionId?'Correct according to this reviewed study explanation.':
    'Review this concept. Correct option: '+q.correctOptionId+'.';
   const title=document.createElement('p');title.textContent='Step-by-step solution:';
   const ordered=document.createElement('ol');ordered.className='sc-steps';
   for(const step of q.solutionSteps){
    const li=document.createElement('li');li.textContent=step;ordered.append(li);
   }
   const source=document.createElement('p');source.className='quiz-note';
   source.textContent='Original teaching question (not a publisher exercise). Source: NBF printed p. '+q.sourcePages+
    ' · Guide p. '+q.sourceGuidePages+'. Official item-level FBISE certification remains pending.';
   el.feedback.append(status,title,ordered,source);
  }
  el.lesson.href=q.sourceLesson;
  el.previous.disabled=state.index===0;
  el.next.disabled=state.index===state.questions.length-1;
  el.check.disabled=done||!picked;
  el.check.textContent=done?'Explanation revealed':'Check answer & explain';
  el.finish.hidden=state.index!==state.questions.length-1;
 }
 el.previous.addEventListener('click',()=>{if(state.index>0){state.index--;show();}});
 el.next.addEventListener('click',()=>{if(state.index+1<state.questions.length){state.index++;show();}});
 el.check.addEventListener('click',()=>{
  const q=state.questions[state.index];
  if(!selected.has(q.id))return;
  revealed.add(q.id);show();el.feedback.focus();
 });
 fetch('../question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',{cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error('Source unavailable');return r.json();})
 .then(bank=>{
  if(bank.bankId!=='PSN-XI-U08-V332-INDEPENDENT-GUIDE-ANCHORED-UNSCORED-SET3-12'||
     bank.status!=='public-original-ungraded-source-anchored-study-self-check-only'||
     bank.unit!==8||bank.questionCount!==12||bank.questions?.length!==12||
     bank.publicSelfPractice!==true||bank.schoolScoredEligible!==false||
     bank.testBuilderEligible!==false||bank.studentAccountOrCloudResultSaving!==false||
     bank.independentQualifiedTeacherCertified!==false||bank.officialIndividualQuestionSloCertified!==false||
     bank.originalNbfEndExerciseBank!==false||bank.originalNbfHeldExerciseCount!==50||
     bank.priorTeacherAlternativesHeldCount!==14||bank.liveTestBuilderUnit8QuestionsUnchanged!==36)
      throw Error('Unit8 self-check release boundaries mismatch');
  const ids=new Set();
  for(const q of bank.questions){
   if(!q||q.unit!==8||ids.has(q.id)||typeof q.stem!=='string'||!q.stem.trim()||
     !Array.isArray(q.solutionSteps)||q.solutionSteps.length!==2||
     q.solutionSteps.some(s=>typeof s!=='string'||!s.trim())||
     !Array.isArray(q.options)||q.options.map(o=>o.id).join('')!=='ABCD'||
     q.options.some(o=>!o.text?.trim())||!letters.includes(q.correctOptionId)||
     q.sourceLesson!=='./unit-08-topic81-thermal-equilibrium-v225.html'||
     q.testBuilderEligible!==false||q.schoolScoredEligible!==false||
     q.studentAccountOrCloudResultSaving!==false||q.qualifiedIndependentTeacherCertified!==false)
      throw Error('Invalid or uncertified student question');
   ids.add(q.id);
  }
  state.questions=bank.questions;el.loading.hidden=true;el.content.hidden=false;show();
 })
 .catch(()=>{
  el.loading.textContent='Set 3 cannot be loaded safely right now. Return to Unit 8 Learning Desk and try again.';
  el.loading.setAttribute('role','alert');
 });
})();
