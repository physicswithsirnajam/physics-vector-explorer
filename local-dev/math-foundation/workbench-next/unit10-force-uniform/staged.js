(() => {
 'use strict';
 const lab=document.body.dataset.lab;if(!['force','uniform'].includes(lab))return;
 const get=id=>document.getElementById(id),el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;};
 const controls=get('controls'),data=get('data'),mode=get('explore'),output=get('output'), worked=get('worked'),layout=output.querySelector('.vgrid');
 const holder=mode.parentElement;
 document.body.classList.add('u10-voltage-v1');
 const present=el('button','Presentation view'),printer=el('button','Print worksheet');
 present.type=printer.type='button';present.setAttribute('aria-expanded','false');holder.append(present,printer);
 const brand=el('header','');brand.className='u10-print-brand';
 const img=el('img','');img.src='/assets/branding/physics-with-sir-najam-logo.png';img.alt='';
 brand.append(img,el('strong','Physics with Sir Najam · Grade XI · Unit 10 · Electrostatics'));
 document.querySelector('main').prepend(brand);
 const context=el('p','');context.className='u10-print-state';worked.prepend(context);
 const continuation=el('header','');continuation.className='u10-print-brand u10-continuation';
 continuation.append(img.cloneNode(),el('strong','Physics with Sir Najam · Electrostatics · Page 2 · Diagram, graph and values'));
 output.prepend(continuation);
 const panel=el('section','');panel.id='u10-projection';panel.className='u10-projection';
 const summary=el('p','');summary.className='u10-live-summary';summary.setAttribute('role','status');
 const fields=el('div',''),visuals=el('div','');const formula=el('p','');formula.className='u10-projected-formula';panel.append(summary,formula,fields,visuals);
 const anchors=new Map();let active=false,printRestore=false;
 const append=(n,target)=>{const mark=document.createComment('original Unit 10 node');n.before(mark);anchors.set(n,mark);target.append(n);};
 const refresh=()=>{
  const bad=output.hidden; const modeKey=location.hash; const line=lab==='force'?(modeKey==='#pair'?'Signed force: Fₓ = kQ₁Q₂/r²':'Vector force: F = Σ(kQq/r²)(Δr/r)'):(modeKey==='#work'?'ΔV = −EᵧΔz · Wₑ = −qΔV · Wg = −mgΔz':'Eᵧ = −ΔV/D · Fnet = qEᵧ − mg'); if(formula.textContent!==line)formula.textContent=line;
  printer.disabled=bad;visuals.hidden=bad;context.textContent=(mode.getAttribute('aria-pressed')==='true'?'Explore worksheet · current inputs':'Learn worksheet · original inputs')+' · '+get('variant-title').textContent;
  const ds=[...data.querySelectorAll('dt,dd')].map(n=>n.textContent);
  const want=lab==='force'?(location.hash==='#pair'?['Interaction','Force magnitude']:['Net magnitude','Direction']):(location.hash==='#work'?['Potential change','Work by electric field','Work by gravity']:['Signed net force','Vertical acceleration']); const fallback=ds.filter((_,i)=>i%2===0).slice(0,2); if(!want.some(k=>ds.includes(k)))want.push(...fallback);
  summary.textContent=bad?'No solution at these inputs. Read the warning before proceeding.':want.map(label=>ds.includes(label)?label+': '+ds[ds.indexOf(label)+1]:'').filter(Boolean).join(' · ');
 };
 function open(focus=true){active=true;document.body.classList.add('u10-project');holder.closest('section').after(panel);append(controls,fields);append(layout,visuals);
  present.textContent='Exit presentation';present.setAttribute('aria-expanded','true');present.setAttribute('aria-controls',panel.id);refresh();
  if(focus){scrollTo(0,0);present.focus();}}
 function close(focus=true){active=false;document.body.classList.remove('u10-project');
  for(const [n,mark]of anchors){mark.before(n);mark.remove();}anchors.clear();panel.remove();
  present.textContent='Presentation view';present.setAttribute('aria-expanded','false');present.removeAttribute('aria-controls');refresh();if(focus)present.focus();}
 present.addEventListener('click',()=>active?close():open());
 printer.addEventListener('click',()=>{if(!output.hidden)print();});
 addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();close();}});
 addEventListener('beforeprint',()=>{printRestore=active;if(active)close(false);refresh();});
 addEventListener('afterprint',()=>{if(printRestore)open(false);printRestore=false;});
 new MutationObserver(refresh).observe(output,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(refresh).observe(data,{childList:true,subtree:true,characterData:true});
 new MutationObserver(refresh).observe(mode,{attributes:true,attributeFilter:['aria-pressed']});
 refresh();
})();
