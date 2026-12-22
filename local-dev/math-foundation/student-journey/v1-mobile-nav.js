'use strict';
(() => {
 const button=document.querySelector('#v1-mobile-menu'), nav=document.querySelector('#menu');
 const workspace=document.querySelector('#fixture-workspace');
 const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text??''});
 const closeUnits=()=>{nav.querySelectorAll('details[open]').forEach(d=>d.open=false);};
 const set=open=>{
  nav.hidden=!open;
  button.setAttribute('aria-expanded',String(open));
 };
 function mount(){
  if(workspace.hidden||nav.querySelector('.v1-unit-menu'))return;
  const ix=globalThis.PsnV1LabIndex;
  if(!Array.isArray(ix)||!ix.length)return;
  const heading=document.querySelector('#heading'), active=nav.contains(document.activeElement);
  const group=make('details');group.className='v1-unit-menu';
  group.append(make('summary','Browse Units'));
  const rows=make('ul');
  for(const u of ix){
   const li=make('li'), sub=make('details');sub.dataset.unit=String(u.n);sub.setAttribute('name','v1-unit-resources');
   const links=make('ul');
   for(const resource of u.resources??[]){
    const item=make('li'), a=make('a',resource.label);
    a.href=resource.href;item.append(a);links.append(item);
   }
   if(!links.children.length)continue;
   sub.append(make('summary','Unit '+u.n+' · '+u.title),links);li.append(sub);rows.append(li);

  }
  group.append(rows);
  const planned=globalThis.PsnV1PlannedUnits;
  if(planned?.length) group.append(make('p','Planned units: '+planned.join(', ')+'. No published resources in this workspace.'));
  const desk=nav.querySelector('a[href^="#desk/"]');
  if(desk&&desk.getAttribute('aria-current')!=='page')desk.remove();
  const links=[...nav.querySelectorAll(':scope > a')];
  const primary=make('div');primary.className='v1-menu-groups';
  const primaryList=make('ul');
  const keyOf=link=>link.hash.slice(1).split('/')[0];
  for(const [key,label] of [['dashboard','Dashboard'],['hub','Learning Hub'],['progress','My Progress'],['simulations','Simulations'],['labs','Numerical Laboratory'],['builder','Build a Test'],['revision','Revision and Challenges']]){
   const link=links.find(link=>keyOf(link)===key);
   if(!link)continue;
   link.textContent=label;
   const li=make('li');li.append(link);primaryList.append(li);
  }
  primary.append(primaryList);
  const shortcuts=make('div');shortcuts.className='v1-menu-groups';
  for(const [label,keys] of [['Additional practice',['practice','v1challenge']],['Help',['guide']],['Current unit',['desk']]]){
   const section=make('details'), list=make('ul');section.append(make('summary',label));
   for(const link of links){
    if(!keys.includes(keyOf(link))||!nav.contains(link))continue;
    const li=make('li');li.append(link);list.append(li);
   }
   if(list.children.length){section.append(list);shortcuts.append(section);}
  }
  const overview=globalThis.PsnV1NavOverview;
  if(overview?.length){
   const section=make('details'), list=make('ul');section.append(make('summary','Assessment and resource tools'));
   for(const item of overview){const li=make('li'), a=make('a',item.label);a.href=item.href;li.append(a);list.append(li);}
   section.append(list);shortcuts.append(section);
  }
  nav.append(primary,group,shortcuts);
  const current=document.querySelector('#v1-menu-context');
  if(current)current.textContent=' · '+(nav.querySelector('[aria-current=page]')?.textContent||'Workspace');
  if(active&&heading)heading.focus();
 }
 button.onclick=()=>{if(!nav.hidden)closeUnits();set(nav.hidden);};
 addEventListener('keydown',event=>{
  if(event.key!=='Escape'||workspace.hidden||nav.hidden)return;
  const focus=document.activeElement;
  if(!nav.contains(focus)&&button!==focus)return;
  const disclosed=focus.closest?.('details[open]');
  if(disclosed){disclosed.open=false;disclosed.querySelector('summary').focus();}
  else {closeUnits();set(false);button.focus();}
  event.preventDefault();
 });
 nav.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(link.hash===location.hash&&link.pathname===location.pathname) document.querySelector('#heading')?.focus();
  closeUnits();
  set(false);
 });
 document.addEventListener('psn:journey-render',mount);
 button.hidden=false;mount();set(false);
})();
