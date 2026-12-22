'use strict';
(() => {
 const record=globalThis.PsnJourneyCatalogue;
 if(record?.schema!==1) return;
 const destinations=[['desk','Open the published Unit Desk'],['laboratory','Open the published Numerical Laboratory'],['simulations','Browse the published simulations']];
 function show(){
  if(document.querySelector('#fixture-workspace').hidden)return;
  const [kind,unit,...rest]=location.hash.slice(1).split('/');
  if(kind!=='desk'||rest.length||!Object.hasOwn(record.routes,unit)) return;
  const paths=record.routes[unit];
  const nav=document.createElement('nav');
  nav.setAttribute('aria-label','Published learning resources');
  nav.className='card';
  const intro=document.createElement('p');
  intro.textContent='Continue with the portal resources. Use your browser’s Back button to return to this private preview.';
  const list=document.createElement('ul');
  for(const [k,label] of destinations) {
   const href=paths[k];
   if(typeof href!=='string'||!/^\/(?:portal|numerical-laboratory)\/[a-z0-9./-]+(?:\?unit=[59])?$/.test(href)) continue;
   const item=document.createElement('li');
   const anchor=document.createElement('a');
   anchor.href=href;anchor.textContent=label;
   item.append(anchor);list.append(item);
  }
  if(list.childElementCount!==destinations.length) return;
  nav.append(intro,list);
  document.querySelector('main').append(nav);
 }
 document.addEventListener('psn:journey-render',show);
 show();
})();
