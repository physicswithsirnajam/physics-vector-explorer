(() => {
 'use strict';
 const $=id=>document.getElementById(id),e=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const route=location.pathname.split('/').at(-1);
 if(route==='unit-09-lab-beats-and-analyzer.html'){
   document.body.classList.add('u09-native-v1');
   const status=$('status'),print=$('print'),lesson=$('lesson');
   const update=()=>{print.disabled=Boolean(status.textContent.trim());};
   new MutationObserver(update).observe(status,{childList:true,subtree:true,characterData:true});
   new MutationObserver(update).observe(lesson,{attributes:true,attributeFilter:['hidden']});
   update();
   return;
 }
 if(route!=='unit-09-lab-air-column.html')return;
 document.body.classList.add('u09-air-v1');
 const nav=$('scenario').closest('nav'),form=$('inputs'), out=$('result'),header=document.querySelector('header');
 const worked=out.firstElementChild;
 const graphSummary=e('p');graphSummary.id='u09-graph-interpretation';out.children[1].insertBefore(graphSummary,out.children[1].querySelector('table'));
 const visuals=[...out.querySelectorAll('figure')];
 const title=header.querySelector('h1');
 header.firstElementChild.hidden=true;
 const brand=e('div');brand.className='u09-screen-brand';
 const logo=e('img');logo.src='/assets/branding/physics-with-sir-najam-logo.png';logo.alt='';
 brand.append(logo,e('span','Physics with Sir Najam · Unit 9 Waves · Ungraded Learn and Explore'));
 header.prepend(brand);
 const printBrand=brand.cloneNode(true);printBrand.className='u09-print-brand';header.prepend(printBrand);
 const printState=e('p');printState.className='u09-state';header.append(printState);
 const plotBrand=printBrand.cloneNode(true);out.children[1].prepend(plotBrand);
 const formula=e('p');formula.className='u09-math';worked.querySelector('h2').after(formula);
 const data=e('p');data.id='u09-current-values';formula.after(data);
 const deeper=e('details');deeper.id='u09-more-hints';
 const hint=e('summary','Hints and common mistakes'), hintbody=e('p');
 deeper.append(hint,hintbody);
 $('problem').before(deeper);
 const project=e('button','Presentation view'),printer=e('button','Print worksheet');
 project.type=printer.type='button';project.id='u09-final-project';printer.id='u09-final-print';
 project.setAttribute('aria-expanded','false');nav.append(project,printer);
 const board=e('div');board.className='u09-project-board';board.id='u09-final-board';
 const summary=e('div');summary.className='u09-project-summary';
 const result=e('strong');result.setAttribute('role','status');
 const boardFormula=e('div');boardFormula.className='u09-math';
 summary.append(result,boardFormula);
 const controls=e('div'), figures=e('div');figures.className='u09-project-figures';
 board.append(summary,controls,figures);
 let active=false,restorePrint=false;
 const anchors=new Map();
 function move(n,target){const anchor=document.createComment('signed air-column element');n.before(anchor);anchors.set(n,anchor);target.append(n);}
 function sync(){
  const isDesign=$('scenario').value==='design', explore=$('explore').getAttribute('aria-pressed')==='true';
  const invalid=out.hidden;
  const eq=isDesign?'Model: v ≈ 331 + 0.60T (m/s), λ = v/f, L₂ = 3λ/4.':'Model: ΔL = L₂ − L₁, λ = 2ΔL, v = fλ.';
  formula.textContent=eq;boardFormula.textContent=eq;
  title.textContent=isDesign?'Design the second water-column resonance':'Find sound speed from two water-column resonances';
  printState.textContent=(explore?'Explore worksheet · Current inputs':'Learn worksheet · Original inputs')+' · '+(isDesign?'Second resonance design':'Two measured resonances');
  hintbody.textContent=isDesign?'Begin with the temperature-adjusted sound speed. The second resonance in a tube closed at one end uses harmonic order 3, not 2.':
   'Use the difference of consecutive measured lengths so the fixed open-end correction cancels. The water surface is a displacement node, not a displacement antinode.';
  data.textContent=isDesign?(explore?'Selected temperature: '+$('temperature').value+' °C; fixed tone '+$('designHz').value+' Hz.':'Baseline: 24 °C and 425 Hz.')+
   ' Required: the geometric air length for the second resonance in the ideal model.':
   (explore?'Selected first length '+$('first').value+' m, second length '+$('second').value+' m, frequency '+$('hz').value+' Hz; starts at resonance '+$('ordinal').value+'.':
    'Baseline: first length 0.152 m, second length 0.488 m; frequency 500 Hz; starts at resonance 1.')+' Required: the sound speed.';
  const ordinal=isDesign||!explore?1:Number($('ordinal').value);
  graphSummary.textContent=invalid?'':'At the water surface both curves have a displacement node. State 1 has '+(ordinal-1)+
    ' internal '+(ordinal===2?'node':'nodes')+'; State 2 has '+ordinal+' internal '+(ordinal===1?'node':'nodes')+
    '. Each plotted effective endpoint is a displacement antinode.';
  $('plot-desc').textContent=invalid?'No valid displacement plot.':
   'Horizontal axis: distance from water in metres. State 1 is solid and state 2 is dashed. '+graphSummary.textContent;
  result.textContent=invalid?'No valid calculation. Read the range or consistency message.':$('answer').textContent;
  figures.hidden=invalid;printer.disabled=invalid;
 }
 function open(focus=true){
  active=true;document.body.classList.add('u09-air-project');nav.after(board);move(form,controls);visuals.forEach(n=>move(n,figures));
  project.setAttribute('aria-expanded','true');project.setAttribute('aria-controls',board.id);project.textContent='Exit presentation';sync();
  if(focus){scrollTo(0,0);project.focus();}
 }
 function close(focus=true){
  active=false;document.body.classList.remove('u09-air-project');
  for(const [n,mark]of anchors){mark.before(n);mark.remove();}anchors.clear();board.remove();
  project.setAttribute('aria-expanded','false');project.removeAttribute('aria-controls');project.textContent='Presentation view';sync();if(focus)project.focus();
 }
 project.addEventListener('click',()=>active?close():open());printer.addEventListener('click',()=>{if(!out.hidden)print();});
 addEventListener('keydown',event=>{if(active&&event.key==='Escape'){event.preventDefault();close();}});
 addEventListener('beforeprint',()=>{restorePrint=active;if(active)close(false);sync();});
 addEventListener('afterprint',()=>{if(restorePrint)open(false);restorePrint=false;});
 new MutationObserver(sync).observe(out,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(sync).observe($('answer'),{childList:true});
 new MutationObserver(sync).observe($('explore'),{attributes:true,attributeFilter:['aria-pressed']});
 $('scenario').addEventListener('input',sync);form.addEventListener('input',sync);sync();
})();
