(() => {
 'use strict';
 const get=id=>document.getElementById(id);
 const route=location.pathname.split('/').at(-1);
 const cf={
  'unit-09-lab-string-and-timing.html':{form:'form',out:'result',live:'u9-string-live',visual:['wave','timeWave']},
  'unit-09-lab-wave-receiver.html':{form:'controls',out:'results',live:'u9-receiver-live',visual:['setup','graph']},
  'unit-09-lab-radial-doppler.html':{form:'controls',out:'results',live:'observed',visual:['setup','graph']},
 }[route];
 if(!cf)return;
 const form=get(cf.form),output=get(cf.out),live=get(cf.live);
 const explore=get('explore'), nav=explore.closest('nav'),header=document.querySelector('header');
 if(!form||!output||!live||!nav||!header)return;
 document.body.classList.add('u9-v1');
 document.body.dataset.u9route=route.split('unit-09-lab-')[1].replace('.html','');
 nav.classList.add('u9-mode-nav');
 function make(tag,txt){const e=document.createElement(tag);e.textContent=txt;return e;}
 const button=make('button','Presentation view');button.type='button';button.id='u9-project';
 const printer=make('button','Print worksheet');printer.type='button';printer.id='u9-print';
 nav.append(button,printer);
 const brand=make('div','');brand.className='u9-print-brand';
 const logo=document.createElement('img');logo.src='/assets/branding/physics-with-sir-najam-logo.png';logo.alt='';
 brand.append(logo,make('span','Physics with Sir Najam · Grade XI · Unit 9 · Waves'));
 header.prepend(brand);
 const state=make('p','');state.className='u9-print-state';
 header.append(state);
 const board=make('section',''); board.className='u9-project-grid';board.id='u9-project-grid';
 const summary=make('p','');summary.className='u9-summary';summary.setAttribute('role','status');
 const inputs=make('div','');inputs.className='u9-project-controls';
 const visuals=make('div','');visuals.className='u9-project-visuals';
 board.append(summary,inputs,visuals);
 const parts=cf.visual.map(id=>get(id).closest('figure'));
 let active=false, printing=false;
 const anchors=new Map();
 function move(node,where){
  const mark=document.createComment('original location in private review');
  node.before(mark);anchors.set(node,mark);where.append(node);
 }
 function update(){
  const invalid=output.hidden;
  const isExplore=explore.getAttribute('aria-pressed')==='true';
  state.textContent=isExplore?'Explore worksheet · Current inputs':"Learn worksheet · Original inputs";
  printer.disabled=invalid;
  visuals.hidden=invalid;
  summary.textContent=invalid?'No valid calculation for the selected inputs. See the labelled range message.':
    cf.live==='observed'?'Detected '+live.textContent+' · Shift '+get('shift').textContent+' · '+get('relation').textContent:live.textContent;
 }
 function enter(focus=true){
  active=true;document.body.classList.add('u9-projecting');
  button.textContent='Exit presentation';button.setAttribute('aria-expanded','true');button.setAttribute('aria-controls',board.id);
  nav.closest('section') && document.body.dataset.u9route==='wave-receiver' ? nav.closest('section').after(board) : nav.after(board);
  move(form,inputs); for(const part of parts)move(part,visuals);
  update();if(focus){scrollTo(0,0);button.focus();}
 }
 function exit(focus=true){
  active=false;document.body.classList.remove('u9-projecting');
  button.textContent='Presentation view';button.setAttribute('aria-expanded','false');button.removeAttribute('aria-controls');
  for(const [node,mark] of anchors){mark.before(node);mark.remove();}
  anchors.clear();board.remove();update();if(focus)button.focus();
 }
 button.setAttribute('aria-expanded','false');
 button.addEventListener('click',()=>{if(active)exit();else enter();});
 addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();exit();}});
 printer.addEventListener('click',()=>{if(!output.hidden)window.print();});
 new MutationObserver(update).observe(output,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true,characterData:true});
 new MutationObserver(update).observe(explore,{attributes:true,attributeFilter:['aria-pressed']});
 // Put current calculations before a dedicated, branded model-and-measurement page.
 // Only our private receiver worksheet moves nodes, and restores them after printing.
 const receiverPrint=cf.live==='u9-receiver-live';
 const worksheetMoves=new Map();
 let worksheetSummary,worksheetVisual;
 function worksheetMove(node,to){
  const mark=document.createComment('original receiver location');
  node.before(mark);worksheetMoves.set(node,mark);to.append(node);
 }
 function mountReceiverWorksheet(){
  if(!receiverPrint||output.hidden||worksheetSummary)return;
  const readings=get('readings').parentElement;
  const worked=get('u9-receiver-work');
  const intro=nav.closest('section');
  worksheetSummary=make('section','');worksheetSummary.className='u9-worksheet-summary';
  const heading=make('h2','Receiver worksheet · given quantities and model assumptions');
  const given=make('p','');given.id='u9-printed-assumptions';
  given.textContent='Uniform incident beam perpendicular to the rectangular receiver; same medium and frequency (2 kHz), same exposure and receiver efficiency for the amplitude comparison. Intercepted power is not total source output.';
  const fields=make('dl','');fields.className='u9-print-fields';
  for(const id of ['inverse','input','width','height','time','eff','reference','target','change']){
   const input=get(id);
   const label=input.labels[0].textContent.trim().replace(/ +/g,' ');
   const isChoice=input.tagName==='SELECT';
   const value=isChoice?input.selectedOptions[0].textContent.trim():input.value;
   // Learn can retain the last edited input internally; use the active rendered original instead.
   const original={inverse:'Find local intensity from intercepted power',input:'18 W intercepted',width:'0.32',height:'0.25',time:'3.5',eff:'65',reference:'0.8',target:'Given amplitude factor, find intensity ratio',change:'1.5'};
   const learn=explore.getAttribute('aria-pressed')!=='true';
   const learnLabel=id==='input'?'Intercepted power through the face (W)':id==='change'?'Displacement amplitude factor':label;
   fields.append(make('dt',isChoice?(id==='inverse'?'Power and intensity method':'Amplitude method'):(learn?learnLabel:label)),
      make('dd',learn?original[id]:value));
  }
  worksheetSummary.append(heading,given,fields);
  intro.after(worksheetSummary);
  worksheetMove(worked,worksheetSummary);
  worksheetVisual=make('section','');worksheetVisual.className='u9-worksheet-visual';
  const continuing=make('header','');
  const continuationBrand=brand.cloneNode(true);
  continuationBrand.lastElementChild.textContent='Physics with Sir Najam · Waves · Receiver worksheet';
  continuing.append(continuationBrand,make('h2','Page 2 · Model, square-law graph and readings'));
  const visuals=make('div','');visuals.className='u9-worksheet-figures';
  worksheetVisual.append(continuing,visuals,readings.cloneNode(false));
  output.after(worksheetVisual);
  for(const part of parts)worksheetMove(part,visuals);
  worksheetVisual.lastElementChild.remove();
  worksheetMove(readings,worksheetVisual);
 }
 function restoreReceiverWorksheet(){
  if(!worksheetSummary)return;
  for(const [node,mark] of worksheetMoves){mark.before(node);mark.remove();}
  worksheetMoves.clear();worksheetSummary.remove();worksheetVisual.remove();worksheetSummary=worksheetVisual=null;
 }
 const printOpened=[];
 addEventListener('beforeprint',()=>{
  printing=active;if(active)exit(false);
  for(const details of document.querySelectorAll('details'))if(!details.open&&details.querySelector('summary')?.textContent.trim()==='Assumptions and limits'){
   details.open=true;printOpened.push(details);
  }
  mountReceiverWorksheet();update();
 });
 addEventListener('afterprint',()=>{restoreReceiverWorksheet();for(const details of printOpened.splice(0))details.open=false;if(printing)enter(false);printing=false;});
 update();
})();
