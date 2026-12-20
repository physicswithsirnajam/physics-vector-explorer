'use strict';
(() => {
 if(globalThis.PsnJourneyCatalogue?.schema!==1)return;
 let picked='', tested=false, explained=false, complete=false;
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
  document.querySelector('#transfer-work')?.remove();
  const h=location.hash||'#dashboard';
  if(!['#dashboard','#hub','#desk/waves','#revision'].includes(h))return;
  const full=h==='#desk/waves', section=make('section','');
  section.id='transfer-work';section.className='card';
  section.setAttribute('aria-labelledby','transfer-title');
  const title=make('h2','Waves: when two quantities change');title.id='transfer-title';
  section.append(title);
  if(!full){
   section.append(make('p',complete?'You compared both cases and identified why the wavelength stayed the same. This is not a grade or mastery claim.':tested?'You compared the cases. Explain why the ratios agree.':'Check whether the inverse-frequency rule still works when wave speed also changes.'));
   section.append(link(tested?'Return to the comparison':'Open the Waves Desk comparison','#desk/waves'));
  }else{
   section.append(make('p','A model of two waves: A travels at 12 m/s and has frequency 4 Hz; B travels at 18 m/s and has frequency 6 Hz. A and B need not be in the same medium. Predict how B’s wavelength compares.'));
   const form=make('form',''),field=make('fieldset','');field.append(make('legend','Make a prediction'));
   const status=make('output','');status.setAttribute('aria-live','polite');status.id='transfer-feedback';
   for(const [value,text] of choices){
    const label=make('label',''),radio=make('input','');radio.type='radio';radio.name='transfer-choice';radio.value=value;radio.checked=value===picked;
    radio.onchange=()=>{picked=value;tested=false;explained=false;complete=false;update('Prediction changed. Compare the two cases again.')};
    label.append(radio,' '+text);field.append(label);
   }
   const comparison=make('p','A: λ = (12 m/s)/(4 Hz) = 3 m. B: λ = (18 m/s)/(6 Hz) = 3 m.');
   const reasoning=make('fieldset','');reasoning.append(make('legend','Explain the comparison'));
   const why=[['constant','Wave speed did not change.'],['ratio','Speed and frequency increased by the same factor, so v ÷ f did not change.'],['frequency','Increasing frequency always decreases wavelength.']];
   for(const [value,text] of why){
    const label=make('label',''),radio=make('input','');radio.type='radio';radio.name='transfer-reason';radio.value=value;radio.checked=complete&&value==='ratio';
    radio.onchange=()=>{
     explained=true;complete=value==='ratio';
     update(complete?'That explains the result. Both ratios are 3 m.':'Check which quantities changed and compare their factors. Then try again.');
    };
    label.append(radio,' '+text);reasoning.append(label);
   }
   function update(message){comparison.hidden=!tested;reasoning.hidden=!tested;if(message!==undefined)status.textContent=message;}
   form.onsubmit=e=>e.preventDefault();
   field.append(button('Compare predictions with the model',()=>{
    if(!picked){update('Choose a prediction before comparing.');return;}
    tested=true;update(picked==='same'?'Both wavelengths match your prediction. Now explain why.':'The computed wavelengths are both 3 m. Compare what changed before explaining.');
   }));
   form.append(field,comparison,reasoning,status);section.append(form);update(explained&&complete?'Both ratios are 3 m.':'');
  }
  document.querySelector('main').append(section);
 }
 document.addEventListener('psn:journey-render',render);render();
})();
