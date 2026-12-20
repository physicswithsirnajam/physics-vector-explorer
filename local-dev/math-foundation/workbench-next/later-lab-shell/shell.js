/* Private review-only enhancement of pinned public Labs. No model changes, calls or persistence. */
'use strict';
(() => {
 const entry=globalThis.PsnPrivateLaterLab?.[location.pathname.split('/').pop()];
 if(!entry)return;
 const worked=document.querySelector(entry.worked),model=document.querySelector(entry.model);
 const explore=document.querySelector('#explore');
 if(!worked||!model||!explore)return;
 const e=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n};
 const button=(t,action)=>{const b=e('button',t);b.type='button';b.onclick=action;return b};
 const strip=e('aside','');strip.className='psn-private-tools';strip.setAttribute('aria-label','Laboratory review tools');
 const heading=e('h2','Model and solution tools');
 const controls=e('div','');controls.className='psn-private-buttons';
 const hiddenTarget=node=>Boolean(node.closest('[hidden]'));
 const jumps=new Map();
 for(const [label,target] of [['Jump to model and graph',model],['Jump to worked solution',worked]]){
  const b=button(label,()=>{
   if(hiddenTarget(target))return;
   target.tabIndex=-1;target.focus();target.scrollIntoView({block:'start'});
  });
  jumps.set(target,b);controls.append(b);
 }
 const projection=button('Classroom view',()=>{
  if(hiddenTarget(model))return;
  const on=document.body.classList.toggle('psn-private-projection');projection.setAttribute('aria-pressed',String(on));
  if(on){model.tabIndex=-1;model.focus();model.scrollIntoView({block:'start'});}
 });
 projection.setAttribute('aria-pressed','false');
 const leave=event=>{if(event.key==='Escape'&&document.body.classList.remove&&document.body.classList.contains('psn-private-projection')){
  document.body.classList.remove('psn-private-projection');projection.setAttribute('aria-pressed','false');projection.focus();
 }};
 document.addEventListener('keydown',leave);
 const print=button('Print model and solution',()=>{if(!hiddenTarget(model))window.print();});
 controls.append(projection,print);
 const exposure=()=>{
  for(const [target,control] of jumps)control.disabled=hiddenTarget(target);
  projection.disabled=print.disabled=hiddenTarget(model);
  if(projection.disabled){
   document.body.classList.remove('psn-private-projection');
   projection.setAttribute('aria-pressed','false');
  }
 };
 new MutationObserver(exposure).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});
 exposure();
 const details=e('details','');details.append(e('summary','Show step-by-step hints'));
 const context=e('p',''),list=e('ol',''),mistake=e('p',''); details.append(context,list,mistake);
 function coach(){
  const mode=entry.modeSource?(entry.learnCoach&&explore.getAttribute('aria-pressed')!=='true'?entry.learnCoach:document.querySelector(entry.modeSource).value):(location.hash.slice(1)||'planar');
  const data=entry.coach[mode]||entry.coach[Object.keys(entry.coach)[0]];
  details.open=false;context.textContent=data[0];list.replaceChildren(...data.slice(1,3).map(t=>e('li',t)));mistake.textContent='Common mistake: '+data[3];
 }
 if(entry.modeSource)document.querySelector(entry.modeSource).addEventListener('change',coach);
 if(entry.learnCoach){
  new MutationObserver(coach).observe(explore,{attributes:true,attributeFilter:['aria-pressed']});
  document.querySelector('#reset')?.addEventListener('click',()=>queueMicrotask(coach));
 }
 addEventListener('hashchange',coach);coach();
 if(entry.readableGraph){
  const svg=document.querySelector(entry.readableGraph);
  if(svg){
   const figure=svg.closest('figure');
   const plot=e('div','');plot.className='psn-private-plot-scroll';plot.id='psn-private-zoom-plot';
   svg.before(plot);plot.append(svg);
   const hint=e('p','Swipe the graph or use the arrow keys to see both axes.');
   hint.className='psn-private-plot-hint';hint.hidden=true;
   const zoom=button('Enlarge graph labels',()=>{
    const enlarged=plot.classList.toggle('plot-zoomed');
    zoom.setAttribute('aria-pressed',String(enlarged));
    zoom.textContent=enlarged?'Fit graph to width':'Enlarge graph labels';
    hint.hidden=!enlarged;
    if(enlarged){
     plot.tabIndex=0;plot.setAttribute('role','region');
     plot.setAttribute('aria-label','Enlarged graph; use horizontal arrow keys to inspect the axis');
     plot.focus();
    }else{
     plot.removeAttribute('tabindex');plot.removeAttribute('role');plot.removeAttribute('aria-label');
     plot.scrollLeft=0;zoom.focus();
    }
   });
   zoom.className='psn-private-plot-control';
   zoom.setAttribute('aria-controls',plot.id);zoom.setAttribute('aria-pressed','false');
   plot.addEventListener('keydown',event=>{
    if(!plot.classList.contains('plot-zoomed')||event.altKey||event.ctrlKey||event.metaKey)return;
    const delta=event.key==='ArrowLeft'?-90:event.key==='ArrowRight'?90:0;
    if(delta){event.preventDefault();plot.scrollLeft+=delta;}
    if(event.key==='Escape'){event.stopPropagation();zoom.click();}
   });
   if(figure)plot.before(zoom,hint);
  }
 }
 const stamp=e('p','Physics with Sir Najam · Private ungraded review');stamp.className='psn-private-print';
 strip.append(heading,controls,details);(entry.toolsBefore?document.querySelector(entry.toolsBefore)||worked:worked).before(strip);model.before(stamp);model.classList.add('psn-private-model');
})();
