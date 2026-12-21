/* Private V1 workbench fixture: four radial-force records only. */
'use strict';
(() => {
  const ids=new Set(['01','02','03','06','07','08','09','10'].map(x=>'#lab-phys11-u04-original-alt'+x));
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
    document.documentElement.classList.toggle('psn-private-u4-radial',selected);
    if(active){
      if(diagram.parentElement!==plot)plot.prepend(diagram);
      diagram.dataset.psnPositionOwner='unit4';
    }else if(diagram.dataset.psnPositionOwner==='unit4'){
      if(diagram.parentElement===plot)anchor.after(diagram);
      delete diagram.dataset.psnPositionOwner;
    }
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
