/* V337: original NBF-based Topic 8.2/8.3 standalone self-check Set 4.
 * No account, grades, storage, Firebase, analytics or central Test Builder import.
 * Only textContent/DOM nodes are used for untrusted JSON display.
 */
(function(){
 'use strict';
 const byId=id=>document.getElementById(id);
 const el={
  loading:byId('sc-loading'),content:byId('sc-content'),progress:byId('sc-progress'),
  topic:byId('sc-topic'),stem:byId('sc-stem'),choices:byId('sc-choices'),
  stimulus:byId('sc-stimulus'),stimulusText:byId('sc-stimulus-text'),
  feedback:byId('sc-feedback'),previous:byId('sc-previous'),
  next:byId('sc-next'),check:byId('sc-check'),lesson:byId('sc-lesson'),finish:byId('sc-finish')
 };
 if(Object.values(el).some(x=>!x))return;
 const chosen=new Map(),revealed=new Set(),state={questions:[],index:0};
 const letters=['A','B','C','D'];
 function render(){
  const q=state.questions[state.index],answer=chosen.get(q.id),done=revealed.has(q.id);
  el.progress.textContent='Original Set 4 check '+(state.index+1)+' of '+state.questions.length;
  el.topic.textContent='Topic '+q.topic+' · NBF printed p. '+q.sourcePages;
  el.stem.textContent=q.stem;
  const withStimulus=Boolean(q.stimulusSetId&&q.stimulusText);
  el.stimulus.hidden=!withStimulus;
  el.stimulusText.textContent=withStimulus?q.stimulusText:'';
  el.choices.replaceChildren();
  for(const option of q.options){
   const li=document.createElement('li'),label=document.createElement('label');
   const radio=document.createElement('input'),span=document.createElement('span');
   radio.type='radio';radio.name='sc-answer';radio.value=option.id;radio.checked=answer===option.id;radio.disabled=done;
   radio.addEventListener('change',()=>{chosen.set(q.id,option.id);el.check.disabled=false});
   span.textContent=option.id+'. '+option.text;
   label.append(radio,span);li.append(label);el.choices.append(li);
  }
  el.feedback.replaceChildren();
  el.feedback.hidden=!done;
  if(done){
   const status=document.createElement('strong');
   status.textContent=answer===q.correctOptionId?
     'Correct according to the provisional, independently checked explanation.':
     'Review this concept. Correct option: '+q.correctOptionId+'.';
   const key=document.createElement('p');
   key.textContent='Answer: '+q.correctOptionId+'. '+q.options.find(o=>o.id===q.correctOptionId).text;
   const heading=document.createElement('p');
   heading.textContent='Step-by-step reasoning:';
   const steps=document.createElement('ol');
   steps.className='sc-steps';
   for(const value of q.solutionSteps){
    const li=document.createElement('li');li.textContent=value;steps.append(li);
   }
   const source=document.createElement('p');source.className='quiz-note';
   source.textContent='Original author-created teaching check; source: NBF Grade XI Unit 8 printed p. '+q.sourcePages+
     '. Not an original textbook/guidebook exercise. Independent qualified-teacher and official item-level FBISE certification are pending.';
   el.feedback.append(status,key,heading,steps,source);
  }
  el.lesson.href=q.sourceLesson;
  el.previous.disabled=state.index===0;
  el.next.disabled=state.index===state.questions.length-1;
  el.check.disabled=done||!answer;
  el.check.textContent=done?'Explanation revealed':'Check answer & explain';
  el.finish.hidden=state.index!==state.questions.length-1;
 }
 el.previous.addEventListener('click',()=>{if(state.index>0){state.index--;render();}});
 el.next.addEventListener('click',()=>{if(state.index<state.questions.length-1){state.index++;render();}});
 el.check.addEventListener('click',()=>{
  const q=state.questions[state.index];
  if(!chosen.has(q.id))return;
  revealed.add(q.id);render();el.feedback.focus();
 });
 fetch('../question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json',{cache:'no-store'})
 .then(response=>{if(!response.ok)throw Error('Question source unavailable');return response.json();})
 .then(bank=>{
  if(bank.schemaVersion!==1||
     bank.bankId!=='PSN-XI-U08-V337-SET4-12-ORIGINAL-TOPIC82-83-UNSCORED'||
     bank.status!=='public-provisional-original-ungraded-standalone-self-check-only'||
     bank.grade!==11||bank.unit!==8||bank.questionCount!==12||bank.questions?.length!==12||
     bank.scenarioSetCount!==1||bank.scenarioQuestionCount!==4||
     bank.publicSelfPractice!==true||bank.studentUngradedPractice!==true||
     bank.originalNbfEndExerciseBank!==false||bank.originalNbfHeldExerciseCount!==50||
     bank.priorTeacherAlternativesHeldCount!==14||bank.testBuilderEligible!==false||
     bank.schoolScoredEligible!==false||bank.studentAccountOrCloudResultSaving!==false||
     bank.officialIndividualQuestionSloCertified!==false||bank.independentQualifiedTeacherCertified!==false||
     bank.secureExam!==false||bank.liveTestBuilderUnit8QuestionsUnchanged!==48||
     bank.liveTestBuilderTotalUnchanged!==2352||bank.guidebookIndependentSourceCheckPerformed!==false)
   throw Error('Set 4 academic source and ungraded release boundaries mismatch');
  const seen=new Set(),stems=new Set(),groups=new Map();
  for(const [i,q] of bank.questions.entries()){
   const groupExpected=i>=6&&i<=9;
   if(!q||q.id!=='XI-U08-V337-SET4-SC'+String(i+1).padStart(2,'0')||
      q.reviewCandidateId!=='XI-U08-V335-NBF-C'+String(i+1).padStart(2,'0')||
      q.unit!==8||q.grade!==11||!q.topic?.startsWith(i<6?'8.2':'8.3')||
      seen.has(q.id)||stems.has(q.stem?.trim().toLowerCase())||
      !Array.isArray(q.options)||q.options.map(o=>o.id).join('')!=='ABCD'||
      new Set(q.options.map(o=>o.text?.trim().toLowerCase())).size!==4||
      !letters.includes(q.correctOptionId)||q.options.some(o=>!o.text?.trim())||
      !Array.isArray(q.solutionSteps)||q.solutionSteps.length!==2||
      q.solutionSteps.some(x=>typeof x!=='string'||!x.trim())||
      typeof q.stem!=='string'||q.stem.trim().length<80||
      !['./unit-08-topic82-kinetic-gases-work-v226.html','./unit-08-topic83-gas-laws-v227.html'].includes(q.sourceLesson)||
      q.sourceLesson!==(i<6?'./unit-08-topic82-kinetic-gases-work-v226.html':'./unit-08-topic83-gas-laws-v227.html')||
      q.originalTextbookExercise!==false||q.originalGuidebookExercise!==false||
      q.sourceGuideAnswerCopied!==false||q.officialIndividualSloCertified!==false||
      q.cognitiveCertified!==false||q.qualifiedIndependentTeacherCertified!==false||
      q.publicUngradedLessonSelfCheck!==true||q.testBuilderEligible!==false||
      q.schoolScoredEligible!==false||q.studentAccountOrCloudResultSaving!==false||
      q.secureExam!==false||Boolean(q.stimulusSetId)!==groupExpected)
    throw Error('Set 4 question content or safety guard changed at question '+(i+1));
   seen.add(q.id);stems.add(q.stem.trim().toLowerCase());
   if(q.stimulusSetId){if(!q.stimulusText||q.stimulusText.length<140)throw Error('Incomplete scenario');
    groups.set(q.stimulusSetId,(groups.get(q.stimulusSetId)||[]).concat(q.stimulusText));}
  }
  if(groups.size!==1||[...groups.values()][0].length!==4||
     new Set([...groups.values()][0]).size!==1)throw Error('One full four-question scenario is required');
  state.questions=bank.questions;el.loading.hidden=true;el.content.hidden=false;render();
 })
 .catch(()=>{
  el.loading.textContent='Set 4 cannot be loaded safely right now. Please return to the Unit 8 Learning Desk and try again.';
  el.loading.setAttribute('role','alert');
 });
})();