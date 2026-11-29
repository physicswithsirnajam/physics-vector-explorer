/* V322: no persistence, no scoring, no accounts; answers are public study feedback only. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const elements={
    progress:$('sc-progress'),topic:$('sc-topic'),stem:$('sc-stem'),choices:$('sc-choices'),
    feedback:$('sc-feedback'),previous:$('sc-previous'),next:$('sc-next'),check:$('sc-check'),
    lesson:$('sc-lesson'),loading:$('sc-loading'),content:$('sc-content'),finish:$('sc-finish')
  };
  if(Object.values(elements).some(x=>!x))return;
  const state={questions:[],at:0,selections:new Map(),revealed:new Set()};
  const letters=['A','B','C','D'];
  function render(){
    const q=state.questions[state.at];
    const selection=state.selections.get(q.id);
    const revealed=state.revealed.has(q.id);
    elements.progress.textContent='Self-check '+(state.at+1)+' of '+state.questions.length;
    elements.topic.textContent='Topic '+q.topic+' · NBF lesson pages '+q.sourcePages;
    elements.stem.textContent=q.stem;
    elements.choices.replaceChildren();
    for(const o of q.options){
      const li=document.createElement('li');
      const label=document.createElement('label');
      const radio=document.createElement('input');
      radio.type='radio';radio.name='sc-answer';radio.value=o.id;
      radio.checked=selection===o.id;radio.disabled=revealed;
      radio.addEventListener('change',()=>{
        state.selections.set(q.id,o.id);
        elements.check.disabled=false;
      });
      const span=document.createElement('span');
      span.textContent=o.id+'. '+o.text;
      label.append(radio,span);
      li.append(label);
      elements.choices.append(li);
    }
    elements.feedback.replaceChildren();
    elements.feedback.hidden=!revealed;
    if(revealed){
      const status=document.createElement('strong');
      status.textContent=selection===q.correctOptionId?
        'Your choice is consistent with this lesson.':
        'Review this point: the source-based answer is '+q.correctOptionId+'.';
      const explanation=document.createElement('p');
      explanation.textContent=q.explanation;
      elements.feedback.append(status,explanation);
    }
    elements.lesson.href=q.sourceLesson;
    elements.previous.disabled=state.at===0;
    elements.next.disabled=state.at===state.questions.length-1;
    elements.check.disabled=revealed||!selection;
    elements.check.textContent=revealed?'Explanation revealed':'Check answer & explain';
    elements.finish.hidden=state.at!==state.questions.length-1;
  }
  elements.previous.addEventListener('click',()=>{if(state.at>0){state.at--;render();}});
  elements.next.addEventListener('click',()=>{if(state.at+1<state.questions.length){state.at++;render();}});
  elements.check.addEventListener('click',()=>{
    const q=state.questions[state.at];
    if(!state.selections.has(q.id))return;
    state.revealed.add(q.id);
    render();
    elements.feedback.focus();
  });
  fetch('../question-bank/grade-11/unit-08-v324-independent-application12.json',{cache:'no-store'})
    .then(r=>{if(!r.ok)throw Error('Self-check source is unavailable');return r.json();})
    .then(bank=>{
      if(bank.bankId!=='PSN-XI-U08-V324-INDEPENDENT-UNSCORED-APPLICATION-12'||bank.unit!==8||bank.questionCount!==12||bank.questions?.length!==12||
         bank.testBuilderEligible!==false||bank.schoolScoredEligible!==false)
        throw Error('Self-check source status is not valid for ungraded study');
      state.questions=bank.questions;
      elements.loading.hidden=true;
      elements.content.hidden=false;
      render();
    })
    .catch(()=>{
      elements.loading.textContent='This study check could not load. Please return to the Unit 8 Learning Desk and try again.';
      elements.loading.setAttribute('role','alert');
    });
})();
