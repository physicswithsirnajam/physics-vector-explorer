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
 const figure=setup.querySelector('#diagram');
 const figureHome=document.createComment('original model position');
 figure.before(figureHome);
 const projectorActivities=new Set(['#lab-phys11-u05-original-alt03','#lab-phys11-u05-original-alt04','#lab-phys11-u05-original-alt06','#lab-phys11-u05-original-alt07','#lab-phys11-u05-original-alt08','#lab-phys11-u05-original-alt09','#lab-phys11-u05-original-alt10']);
 const reviewedActivities=new Set();
 let printing=false;
 const update=()=>{
  const mode=modes.querySelector('[data-mode="explore"][aria-pressed="true"]');
  const projector=!printing&&document.documentElement.dataset.psnPrivateEnrolledGrade==='11'&&document.body.classList.contains('presentation')
    &&matchMedia('(min-width:960px) and (min-height:680px)').matches
    &&(reviewedActivities.has(location.hash)||projectorActivities.has(location.hash));
  const active=!printing&&!projector&&document.documentElement.dataset.psnPrivateEnrolledGrade==='11'
    &&reviewedActivities.has(location.hash)&&Boolean(mode);
  if(active&&plot.parentElement!==setup){setup.append(plot);plot.classList.add('unit5-near-setup');}
  if(!active&&plot.parentElement===setup){origin.after(plot);plot.classList.remove('unit5-near-setup');}
  if(projector){
   if(figure.parentElement!==plot)plot.prepend(figure);
   figure.dataset.psnPositionOwner='unit5';
  }else if(figure.dataset.psnPositionOwner==='unit5'){
   if(figure.parentElement===plot)figureHome.after(figure);
   delete figure.dataset.psnPositionOwner;
  }
 };
 addEventListener('resize',update);
 new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['class']});
 new MutationObserver(update).observe(modes,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['data-psn-private-enrolled-grade']});
 addEventListener('hashchange',update);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&projectorActivities.has(location.hash)&&document.body.classList.contains('presentation')){
   const toggle=document.getElementById('presentation');
   if(toggle){event.preventDefault();toggle.click();toggle.focus();}
  }
 });
 addEventListener('popstate',update);
 const printAnchors=new Map();
 let printBoard=null;
 const mountPrintBoard=()=>{
  if(printBoard||document.documentElement.dataset.psnPrivateEnrolledGrade!=='11'
    ||!(reviewedActivities.has(location.hash)||projectorActivities.has(location.hash)))return;
  const reasoning=workspace.querySelector('.reasoning');
  const calculation=workspace.querySelector('.calculation');
  if(!reasoning||!calculation)return;
  printBoard=document.createElement('div');printBoard.className='psn-unit5-print-board';
  const heading=document.createElement('header');heading.className='psn-unit5-print-continuation';
  const emblem=document.querySelector('.site-header .brand img')?.cloneNode(false);
  if(emblem){emblem.alt='';heading.append(emblem);}
  const title=document.createElement('strong');title.textContent=document.querySelector('#activity-title').textContent;
  heading.append(title,document.createTextNode(' · Model, graph and interpretation'));
  calculation.after(printBoard);printBoard.append(heading);
  for(const node of [setup,plot,reasoning]){
    const anchor=document.createComment('unit6 worksheet anchor');node.before(anchor);printAnchors.set(node,anchor);printBoard.append(node);
  }
 };
 const unmountPrintBoard=()=>{
  if(!printBoard)return;
  for(const [node,anchor] of printAnchors){anchor.before(node);anchor.remove();}
  printAnchors.clear(); printBoard.remove();printBoard=null;
 };
 addEventListener('beforeprint',()=>{printing=true;update();mountPrintBoard();});
 addEventListener('afterprint',()=>{unmountPrintBoard();printing=false;update();});
 update();
})();
