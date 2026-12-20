'use strict';
(() => {
 const catalogue=globalThis.PsnJourneyCatalogue;
 if(catalogue?.schema!==1)return;
 const topics={
  energy:{label:'Unit 05 · Work and Energy',why:'First check that you can convert speed to m/s. Then test how doubling speed changes kinetic energy at fixed mass.'},
  waves:{label:'Unit 09 · Waves',why:'First identify which quantity is fixed. Then use v = fλ to predict what happens to wavelength when frequency changes.'}
 };
 let pending=null, removed=null;
 const el=(tag,content)=>{const e=document.createElement(tag);e.textContent=content;return e};
 const button=(label,change)=>{const b=el('button',label);b.type='button';b.className='secondary';b.onclick=change;return b};
 function paint(announce){
  if(document.querySelector('#fixture-workspace').hidden)return;
  document.querySelector('#session-plan')?.remove();
  const [page='dashboard',unit]=location.hash.slice(1).split('/');
  const route=page||'dashboard';
  if(!['dashboard','revision','desk'].includes(route)||route==='desk'&&!Object.hasOwn(topics,unit))return;
  const panel=el('section','');panel.id='session-plan';panel.className='card';
  panel.setAttribute('aria-labelledby','session-plan-title');
  const title=el('h2','This tab’s revision plan');title.id='session-plan-title';title.tabIndex=-1;panel.append(title);
  panel.append(el('p','Choose one next step. Nothing is sent or saved after reload; opening a real portal page may reset the plan.'));
  if(pending){
   const topic=topics[pending], destination=catalogue.routes[pending]?.desk;
   panel.append(el('h3',topic.label),el('p',topic.why));
   const review=el('a','Open the sample Unit Desk');
   review.href='#desk/'+pending;
   panel.append(review);
   if(typeof destination==='string'&&[/^\/portal\/unit-05\.html$/,/^\/portal\/unit-09-learning-desk-v387\.html$/].some(p=>p.test(destination))){
    const published=el('a','Open the published Unit Desk');published.href=destination;
    const row=el('p','');row.append(published);panel.append(row);
   }
   panel.append(button('Remove next step',()=>{removed=pending;pending=null;paint('Next step removed.')}));
  }else panel.append(el('p','No next step chosen. You can choose one from either sample Unit Desk.'));
  if(route==='desk'&&unit!==pending){
   panel.append(button('Use this as my next step',()=>{pending=unit;removed=null;paint('Next step selected.')}));
  }
  if(removed)panel.append(button('Undo removal',()=>{pending=removed;removed=null;paint('Next step restored.')}));
  if(announce)panel.append(el('p',announce));
  const main=document.querySelector('main'); main.append(panel);
  if(announce)title.focus();
 }
 document.addEventListener('psn:journey-render',()=>paint());
 paint();
})();
