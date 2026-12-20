/* Private layout pilot. The host has already authorized the learner's workspace. */
'use strict';
(() => {
 const workspace=document.querySelector('.workspace');
 const setup=workspace?.querySelector('.setup');
 const plot=workspace?.querySelector('.plot.comparison');
 const modes=document.querySelector('#modes');
 if(!workspace||!setup||!plot||!modes)return;
 const origin=document.createComment('original plot position');
 plot.before(origin);
 let printing=false;
 const update=()=>{
  const mode=modes.querySelector('[data-mode="explore"][aria-pressed="true"]');
  const active=!printing&&document.documentElement.dataset.psnPrivateEnrolledGrade==='11'
    &&location.hash==='#lab-phys11-u06-pr03-d1'&&Boolean(mode);
  if(active&&plot.parentElement!==setup){setup.append(plot);plot.classList.add('unit6-near-setup');}
  if(!active&&plot.parentElement===setup){origin.after(plot);plot.classList.remove('unit6-near-setup');}
 };
 new MutationObserver(update).observe(modes,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['data-psn-private-enrolled-grade']});
 addEventListener('hashchange',update);
 addEventListener('popstate',update);
 addEventListener('beforeprint',()=>{printing=true;update();});
 addEventListener('afterprint',()=>{printing=false;update();});
 update();
})();
