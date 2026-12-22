(() => {
 'use strict';
 const learn=document.querySelector('#learn'), explore=document.querySelector('#explore');
 const toolbar=document.createElement('div');toolbar.className='cohort-toolbar';
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;toolbar.append(b);return b};
 const projector=button('Projector view',()=>{
  const on=document.body.classList.toggle('cohort-projector');projector.setAttribute('aria-pressed',String(on));
 });
 projector.setAttribute('aria-pressed','false');
 addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('cohort-projector')){document.body.classList.remove('cohort-projector');projector.setAttribute('aria-pressed','false');projector.focus();}});
 button('Print worked example',()=>{const exploring=explore.getAttribute('aria-pressed')==='true';
  if(exploring){learn.click();update();}
  try{window.print();}finally{if(exploring){explore.click();update();}}});
 document.body.classList.add('cohort-u8');
 document.querySelector('header').classList.add('cohort-band');
 const brand=document.createElement('p');brand.className='cohort-print-brand';
 const logo=document.createElement('img');logo.src='/assets/branding/physics-with-sir-najam-logo.png';logo.alt='';
 brand.append(logo,'Physics with Sir Najam · Numerical Laboratory · Grade XI · Ungraded');document.querySelector('main').prepend(brand);
 const science=document.createElement('script');science.src='/shared/sitewide-science-print-v112.js?v=112';document.head.append(science);
 const boundaries=document.querySelector('main>details');
 let opened=false;
 addEventListener('beforeprint',()=>{if(boundaries&&!boundaries.open){boundaries.open=true;opened=true;}});
 addEventListener('afterprint',()=>{if(opened){boundaries.open=false;opened=false;}});
 document.querySelector('#graph').setAttribute('aria-describedby','interpretation');
 learn.closest('nav').after(toolbar);
 const callout=document.createElement('section');callout.id='cohort-worked';callout.className='cohort-nonessential';
 callout.innerHTML='<h2>Worked reference case</h2><p><strong>Given:</strong> P₁ = 100 kPa, V₁ = 2 L; P₂ = 250 kPa, V₂ = 5 L; n = 0.200 mol. The monatomic ideal gas follows two quasi-static routes. <strong>Find:</strong> work done by the gas, internal energy change and heat entering the gas for each route.</p><ol><li>Convert to SI: 100,000 and 250,000 Pa; 0.002 and 0.005 m³. The volume increase is 0.003 m³. One kPa·L is one joule.</li><li>Route A changes pressure first at fixed volume, so that leg does no work. Expansion follows at 250,000 Pa: W = 250,000 × 0.003 = 750 J.</li><li>Route B expands first at 100,000 Pa: W = 100,000 × 0.003 = 300 J. Its final constant-volume leg does no work.</li><li>Both routes: ΔU = 3(P₂V₂ − P₁V₁)/2 = 1.5 × (1,250 − 200) = 1,575 J.</li><li>Q = ΔU + W. Heat entering is 2,325 J on Route A and 1,875 J on Route B. The same endpoints fix ΔU, not the work or heat.</li></ol>';
 const hints=document.createElement('aside');hints.className='cohort-nonessential';hints.setAttribute('aria-label','Progressive hints');
 hints.innerHTML='<details><summary>Hint 1 · Identify the zero-work leg</summary><p>Compare the vertical segments: volume does not change, so no boundary work is done on that segment.</p></details><details><summary>Hint 2 · Compare the two areas</summary><p>Both horizontal legs cover the same change in volume. Compare the absolute pressures at which they occur.</p></details>';
 document.querySelector('#learning').after(callout,hints);
 const update=()=>{callout.hidden=explore.getAttribute('aria-pressed')==='true';};
 new MutationObserver(update).observe(explore,{attributes:true,attributeFilter:['aria-pressed']});update();
})();
