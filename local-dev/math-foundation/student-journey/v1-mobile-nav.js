'use strict';
(() => {
 const button=document.querySelector('#v1-mobile-menu');
 const nav=document.querySelector('#menu');
 const workspace=document.querySelector('#fixture-workspace');
 const small=matchMedia('(max-width: 680px)');
 const set=open=>{
  nav.hidden=small.matches&&!open;
  button.setAttribute('aria-expanded',String(small.matches&&open));
 };
 const resize=()=>{
  button.hidden=!small.matches;
  if(small.matches&&nav.contains(document.activeElement))button.focus();
  set(false);
 };
 button.onclick=()=>set(nav.hidden);
 addEventListener('keydown',event=>{
  if(event.key==='Escape'&&small.matches&&!workspace.hidden&&!nav.hidden&&(nav.contains(document.activeElement)||button===document.activeElement)){
   set(false);button.focus();
  }
 });
 nav.addEventListener('click',event=>{
  if(small.matches&&event.target.closest('a')){
   set(false);
   // Same-route links otherwise won't trigger the app's hashchange focus handling.
   if(event.target.closest('a').hash===location.hash)document.querySelector('#heading')?.focus();
  }
 });
 small.addEventListener('change',resize);resize();
})();
