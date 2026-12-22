/* Apply the local worksheet independently of physics, screen layout and current model. */
(() => {
 'use strict';
 const root=document.documentElement;
 const shared=location.pathname.startsWith('/numerical-laboratory/interface/');
 root.classList.add('psn-a4',shared?'shared':'late');
 if(!shared){
  const band=document.createElement('div');band.className='psn-a4-brand';
  const image=document.createElement('img');image.src='/assets/branding/physics-with-sir-najam-logo.png';image.alt='';
  band.append(image,'Physics with Sir Najam · Numerical Laboratory');document.querySelector('main').prepend(band);
 }
 // Print the boundary with its heading even when the learner left the disclosure closed.
 let changed=[];
 addEventListener('beforeprint',()=>{
  for(const details of document.querySelectorAll('details:has(#limits)')){
   if(!details.open){details.open=true;changed.push(details);}
  }
 });
 addEventListener('afterprint',()=>{changed.forEach(details=>{details.open=false;});changed=[];});
})();
