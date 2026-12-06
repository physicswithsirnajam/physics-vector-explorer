'use strict';
const byId = id => document.getElementById(id);
const nativeMath = LabMath.supportsMath();
const modes = {
  kinetic: {
    title: 'Kinetic energy', field: 'Mechanics', equation: 'energy',
    description: 'A cart moves at constant speed. Compare the effect of mass and speed on its kinetic energy.',
    inputs: [['mass','Cart mass','kg',0.1,LabModels.maxMass,LabModels.referenceMass], ['speed','Speed','m/s',0,LabModels.maxSpeed,3]]
  },
  uncertainty: {
    title: 'Power uncertainty', field: 'Electric circuits', equation: 'power',
    description: 'An ideal 6 Ω resistor carries a measured current. Compare a first-order estimate with exact bounds on its power.',
    inputs: [['current','Current','A',0.1,8,2], ['spread','Absolute uncertainty','A',0,1,0.1]]
  }
};
let mode = 'kinetic';
let printing = false;
let detailsWereOpen = false;
function typeset(target, id, values = {}) {
  LabMath.render(target, id, 1, values, byId('text-mode').checked || !nativeMath);
}
const views = LabModelViews.create(byId, typeset);
function update() {
  if (printing) return;
  const config = modes[mode];
  typeset(byId('symbol'),config.equation);
  const inputs = config.inputs.map(([id])=>byId(id));
  for (const el of inputs) el.removeAttribute('aria-invalid');
  let state;
  try {
    const values = inputs.map(el=>el.value);
    state = mode === 'kinetic' ? LabModels.energy(...values) : LabModels.power(...values);
  } catch (err) {
    const index = inputs.findIndex(el=>el.value==='' || !el.validity.valid);
    inputs[index < 0 ? 1 : index].setAttribute('aria-invalid','true');
    byId('error').textContent = err.message;
    for (const id of ['substitution','intermediate','graph','rows','observation','caption','x-head','y-head','ref-head','legend'])
      byId(id).replaceChildren();
    byId('givens').textContent = 'No valid inputs selected.';
    byId('result').textContent = 'Unavailable';
    return;
  }
  byId('error').textContent = '';
  if (mode === 'kinetic') views.energy(state);
  else views.power(state);
}
function setModel(next) {
  if (printing) return;
  mode = next;
  byId('scale-control').hidden = mode !== 'kinetic';
  byId('fixed-scale').checked = true;
  const config = modes[mode];
  for (const name of Object.keys(modes)) byId(name).setAttribute('aria-pressed',String(name===mode));
  for (const [id,text] of Object.entries({'model-title':config.title,field:config.field,
    description:config.description,'result-title':mode==='kinetic'?'Kinetic energy':'Nominal power',
    'plot-title':mode==='kinetic'?'Energy against speed':'Power against current'})) byId(id).textContent=text;
  byId('inputs').replaceChildren();
  for (const [id,title,unit,min,max,value] of config.inputs) {
    const row = document.createElement('div'); row.className='input-row';
    const label = document.createElement('label'); label.htmlFor=id; label.textContent=title+' ('+unit+')';
    const number = document.createElement('input'), slider=document.createElement('input');
    number.type='number'; number.id=id; number.setAttribute('aria-describedby','error');
    slider.type='range'; slider.setAttribute('aria-label',title+' slider ('+unit+')');
    for (const el of [number,slider]) {
      el.min=min; el.max=max; el.step='any'; el.value=value;
    }
    number.addEventListener('input',()=>{if(number.value!=='' && number.validity.valid) slider.value=number.value; update();});
    slider.addEventListener('input',()=>{number.value=slider.value; update();});
    row.append(label,number,slider); byId('inputs').append(row);
  }
  update();
}
function library() {
  const root = byId('library');
  root.replaceChildren();
  for (const [id, f] of Object.entries(formulaCatalog)) {
    if (/^(grav|unc|estimate|dim)/.test(id) || ['energy','power','subPower','subEnergy','subSpread','speedSquared','relativeCurrent'].includes(id)) continue;
    const card = document.createElement('article'); card.className='sample';
    const h=document.createElement('h3'); h.textContent=f.title;
    const target=document.createElement('div'); target.className='equation'; target.dataset.formula=id;
    typeset(target,id); card.append(h,target); root.append(card);
  }
}
function scrolling() {
  for (const el of document.querySelectorAll('.equation')) {
    if (el.scrollWidth>el.clientWidth+1) { el.tabIndex=0; el.setAttribute('aria-label','Scrollable equation'); }
    else {el.removeAttribute('tabindex');el.removeAttribute('aria-label');}
  }
}
for (const name of Object.keys(modes)) byId(name).addEventListener('click',()=>setModel(name));
byId('fixed-scale').addEventListener('change',update);
byId('reset').addEventListener('click',()=>setModel(mode));
byId('text-mode').checked=!nativeMath;
byId('text-mode').disabled=!nativeMath;
byId('text-mode').addEventListener('change',()=>{update();library();scrolling();});
byId('print').addEventListener('click',()=>window.print());
window.addEventListener('beforeprint',()=>{if(!printing) detailsWereOpen=byId('data').open; printing=true;byId('data').open=true;});
window.addEventListener('afterprint',()=>{printing=false;byId('data').open=detailsWereOpen;update();});
window.addEventListener('resize',scrolling);
setModel(mode);
library();
const observer=new ResizeObserver(scrolling);
observer.observe(document.querySelector('main'));
scrolling();
