/* One private projector controller for the two Unit 2 cohorts. */
'use strict';
(() => {
  const ids=new Set(['ex01','ex02','as01','np05'].map(x=>'#lab-phys11-u02-'+x));
  const products=new Set(document.querySelector('link[href="/private-review/unit2-products/layout.css"]')?
   ['as03','np01','np03','np04'].map(x=>'#lab-phys11-u02-'+x):[]);
  const final=new Set(document.querySelector('link[href="/private-review/unit2-final/layout.css"]')?
   ['ex03','as02','np02'].map(x=>'#lab-phys11-u02-'+x):[]);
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
    const selected=ids.has(location.hash), product=products.has(location.hash), geometry=final.has(location.hash), active=(selected||product||geometry)&&!printing&&media.matches&&document.body.classList.contains('presentation');
    document.documentElement.classList.toggle('psn-private-u2-components',selected);
    document.documentElement.classList.toggle('psn-private-u2-products',product);
    document.documentElement.classList.toggle('psn-private-u2-final',geometry);
    if(active){
      if(diagram.parentElement!==plot)plot.prepend(diagram);
      diagram.dataset.psnPositionOwner=geometry?'unit2-final':product?'unit2-products':'unit2-components';
    }else if(['unit2-components','unit2-products','unit2-final'].includes(diagram.dataset.psnPositionOwner)){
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
    if(event.key==='Escape'&&(ids.has(location.hash)||products.has(location.hash)||final.has(location.hash))&&document.body.classList.contains('presentation')) {
      event.preventDefault();toggle.click();toggle.focus();
    }
  });
  sync();
})();
