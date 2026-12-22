'use strict';
(() => {
 if(globalThis.PsnJourneyCatalogue?.schema!==1)return;
 let picked='', tested=false, explained=false, complete=false, novel=false;
 const make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
 const button=(text,action)=>{const b=make('button',text);b.type='button';b.className='secondary';b.onclick=action;return b};
 const link=(text,href)=>{const a=make('a',text);a.href=href;return a};
 const controls=make('details','');
 controls.id='journey-reading';
 controls.append(make('summary','Reading and session options'));
 const large=button('Larger text: off',()=>{const on=document.documentElement.classList.toggle('student-large-text');large.textContent='Larger text: '+(on?'on':'off');large.setAttribute('aria-pressed',String(on))});
 large.setAttribute('aria-pressed','false');
 controls.append(large,make('p','End this demo and clear practice, revision choices, and reading options.'),button('Reset this entire session',()=>location.reload()));
 document.querySelector('header').append(controls);
 const choices=[['smaller','The wavelength shrinks'],['same','The wavelength stays the same'],['larger','The wavelength grows']];
 function render(){
  if(document.querySelector('#fixture-workspace').hidden)return;
  document.querySelector('#transfer-work')?.remove();
  const h=location.hash||'#dashboard';
  if(!['#dashboard','#hub','#desk/waves','#revision'].includes(h))return;
  const full=h==='#desk/waves', section=make('section','');
  section.id='transfer-work';section.className='card';
  section.setAttribute('aria-labelledby','transfer-title');
  const title=make('h2','Waves: when two quantities change');title.id='transfer-title';
  section.append(title);
  if(!full){
   section.append(make('p',novel?'You compared changing speed and fixed speed in two different situations. This remains ungraded practice.':complete?'You compared both cases and identified why the wavelength stayed the same. This is not a grade or mastery claim.':tested?'You compared the cases. Explain why the ratios agree.':'Check whether the inverse-frequency rule still works when wave speed also changes.'));
   section.append(link(tested?'Return to the comparison':'Open the Waves Desk comparison','#desk/waves'));
  }else{
   section.append(make('p','A model of two waves: A travels at 12 m/s and has frequency 4 Hz; B travels at 18 m/s and has frequency 6 Hz. A and B need not be in the same medium. Predict how B’s wavelength compares.'));
   const form=make('form',''),field=make('fieldset','');field.append(make('legend','Make a prediction'));
   const status=make('output','');status.setAttribute('aria-live','polite');status.id='transfer-feedback';
   for(const [value,text] of choices){
    const label=make('label',''),radio=make('input','');radio.type='radio';radio.name='transfer-choice';radio.value=value;radio.checked=value===picked;
    radio.onchange=()=>{picked=value;tested=false;explained=false;complete=false;novel=false;update('Prediction changed. Compare the two cases again.')};
    label.append(radio,' '+text);field.append(label);
   }
   const comparison=make('p','A: λ = (12 m/s)/(4 Hz) = 3 m. B: λ = (18 m/s)/(6 Hz) = 3 m.');
   const reasoning=make('fieldset','');reasoning.append(make('legend','Explain the comparison'));
   const why=[['constant','Wave speed did not change.'],['ratio','Speed and frequency increased by the same factor, so v ÷ f did not change.'],['frequency','Increasing frequency always decreases wavelength.']];
   for(const [value,text] of why){
    const label=make('label',''),radio=make('input','');radio.type='radio';radio.name='transfer-reason';radio.value=value;radio.checked=complete&&value==='ratio';
    radio.onchange=()=>{
     explained=true;complete=value==='ratio';if(!complete)novel=false;
     update(complete?'That explains the result. Both ratios are 3 m.':'Check which quantities changed and compare their factors. Then try again.');
    };
    label.append(radio,' '+text);reasoning.append(label);
   }
   const extension=make('section','');
   extension.setAttribute('aria-label','Try a new wave situation');
   extension.append(make('h3','Try a new wave situation'));
   extension.append(make('p','A source on the same uniform string now changes from 5 Hz to 10 Hz. In the ideal model the string tension and mass per unit length are unchanged, so the wave speed remains 15 m/s. The first wavelength was 3 m. Find the new wavelength and explain the change.'));
   const masteryStatus=make('output','');masteryStatus.setAttribute('aria-live','polite');
   const badge=make('details','');
   badge.append(make('summary','Show the optional learning badge'),
    make('p','Wave model comparer. You used λ = v/f to reason through two different conditions. This practice note resets with the tab and is not a grade, certificate, or proof of course mastery.'));
   const result=make('fieldset','');result.append(make('legend','New wavelength'));
   const basis=make('fieldset','');basis.append(make('legend','Why it changes'));
   const options=(block,name,entries)=>{
    for(const [value,text] of entries){
     const label=make('label',''),radio=make('input','');
     radio.type='radio';radio.name=name;radio.value=value;
     radio.checked=novel&&value==='yes';
     radio.onchange=()=>{novel=false;badge.hidden=true;badge.open=false;masteryStatus.textContent='';};
     label.append(radio,' '+text);block.append(label);
    }
   };
   options(result,'wave-length',[['a','3 m'],['yes','1.5 m'],['b','6 m']]);
   options(basis,'wave-basis',[['a','The speed doubles with frequency.'],['b','Wavelength always stays the same.'],['yes','The speed stays fixed while frequency doubles.']]);
   extension.append(result,basis,button('Check this new situation',()=>{
    const r=result.querySelector(':checked'), q=basis.querySelector(':checked');
    if(!r||!q){masteryStatus.textContent='Choose a value and a reason.';return;}
    novel=r.value==='yes'&&q.value==='yes';
    masteryStatus.textContent=novel?
     'The wavelength halves: (15 m/s)/(10 Hz) = 1.5 m. Here only frequency changes; previously speed and frequency changed together.':
     'Compare what stays fixed. Divide the unchanged 15 m/s by the new frequency, then retry.';
    badge.hidden=!novel;
   }),masteryStatus,badge);
   function update(message){
    comparison.hidden=!tested;reasoning.hidden=!tested;extension.hidden=!complete;badge.hidden=!novel;
    if(!novel)badge.open=false;
    if(message!==undefined)status.textContent=message;
   }
   form.onsubmit=e=>e.preventDefault();
   field.append(button('Compare predictions with the model',()=>{
    if(!picked){update('Choose a prediction before comparing.');return;}
    tested=true;update(picked==='same'?'Both wavelengths match your prediction. Now explain why.':'The computed wavelengths are both 3 m. Compare what changed before explaining.');
   }));
   form.append(field,comparison,reasoning,status,extension);section.append(form);update(explained&&complete?'Both ratios are 3 m.':'');
  }
  document.querySelector('main').append(section);
 }
 document.addEventListener('psn:journey-render',render);render();
})();
