/* Private V1 workbench fixture: four radial-force records only. */
'use strict';
(() => {
  const ids=new Set(['ex01','ex02','as01','np05'].map(x=>'#lab-phys11-u02-'+x));
  const plot=document.querySelector('.workspace .comparison');
  const diagram=document.querySelector('.setup #diagram');
  const workspace=document.querySelector('.workspace');
  const toggle=document.getElementById('presentation');
  if(!plot||!diagram||!workspace||!toggle) return;
  const anchor=document.createComment('canonical diagram location');
  diagram.before(anchor);
  const media=matchMedia('(min-width:960px) and (min-height:680px)');
  let printing=false;
  const sync=()=>{
    const selected=ids.has(location.hash), active=selected&&!printing&&media.matches&&document.body.classList.contains('presentation');
    document.documentElement.classList.toggle('psn-private-u2-components',selected);
    if(active&&diagram.parentElement!==plot)plot.prepend(diagram);
    if(!active&&diagram.parentElement===plot)anchor.after(diagram);
  };
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  addEventListener('hashchange',sync);
  media.addEventListener('change',sync);
  addEventListener('beforeprint',()=>{printing=true;sync()});
  addEventListener('afterprint',()=>{printing=false;sync()});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&ids.has(location.hash)&&document.body.classList.contains('presentation')) {
      event.preventDefault();toggle.click();toggle.focus();
    }
  });
  sync();
})();
