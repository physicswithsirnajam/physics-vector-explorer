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
const quantity = (value, unit) => ({value, unit, policy:{mode:'shortest'}});
function display(value, unit) {
  const q = LabMath.format(value, unit, {digits:5});
  // Remove insignificant trailing zeros only for plot and result labels.
  return (q.rounded ? '≈ ' : '') + Number(q.coefficient) +
    (q.exponent === null ? '' : ' × 10^(' + q.exponent + ')') + (q.unit ? ' ' + q.unit : '');
}
function typeset(target, id, values = {}) {
  LabMath.render(target, id, 1, values, byId('text-mode').checked || !nativeMath);
}
function svg(tag, attrs, content) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  if (content !== undefined) el.textContent = content;
  return el;
}
function plot(series, markers, bounds, xUnit, yUnit, summary) {
  const graph = byId('graph');
  const [xmin, xmax, ymax] = bounds;
  const X = x => 57 + (x - xmin) * 360 / (xmax - xmin);
  const Y = y => 175 - y * 150 / ymax;
  graph.replaceChildren(svg('title',{id:'chart-name'},byId('plot-title').textContent),
    svg('desc',{id:'chart-summary'}, summary));
  for (let i = 0; i <= 4; i++) {
    const x = xmin + (xmax - xmin) * i / 4, y = ymax * i / 4;
    graph.append(svg('line',{x1:X(x),x2:X(x),y1:25,y2:175,stroke:'#476569'}),
      svg('line',{x1:57,x2:417,y1:Y(y),y2:Y(y),stroke:'#476569'}),
      svg('text',{x:X(x),y:197,'text-anchor':'middle'},display(x,'1')),
      svg('text',{x:50,y:Y(y)+4,'text-anchor':'end'},display(y,'1')));
  }
  graph.append(svg('text',{x:58,y:15},yUnit),svg('text',{x:420,y:216,'text-anchor':'end'},xUnit));
  for (const [points, style] of series) {
    const d = points.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join(' ');
    graph.append(svg('path',{d, class:style, fill:'none','stroke-width':3}));
  }
  for (const [x,y,style] of markers) {
    const cx = X(x), cy = Y(y);
    const marker = style === 'nominal'
      ? svg('circle',{cx,cy,r:5,class:style})
      : svg('rect',{x:cx-7,y:cy-7,width:14,height:14,class:style});
    graph.append(marker);
  }
}
function table(xHead, yHead, rows, referenceHeading = '') {
  byId('ref-head').hidden = !referenceHeading;
  byId('ref-head').textContent = referenceHeading;
  byId('caption').textContent = byId('plot-title').textContent;
  byId('x-head').textContent = xHead;
  byId('y-head').textContent = yHead;
  byId('rows').replaceChildren(...rows.map(pair => {
    const tr = document.createElement('tr');
    for (const value of pair) tr.insertCell().textContent = value;
    return tr;
  }));
}
function renderEnergy(s) {
  typeset(byId('substitution'),'subEnergy',{mass:quantity(s.mass,'kg'),speed:quantity(s.speed,'m/s')});
  typeset(byId('intermediate'),'speedSquared',{speed:quantity(s.speed,'m/s')});
  byId('intermediate').append('Speed squared: ' + display(s.square,'m²/s²'));
  byId('result').textContent = display(s.result,'J');
  byId('givens').textContent = 'Cart mass ' + display(s.mass,'kg') + ', speed ' +
    display(s.speed,'m/s') + '. Classical, nonrelativistic motion. Reference cart ' + display(s.referenceMass,'kg') + '.';
  const fixed = byId('fixed-scale').checked;
  const comparison = s.ratio === null ? 'Both energies are zero, so the ratio is undefined.'
    : s.mass === s.referenceMass ? 'The current and reference energies are equal.'
    : 'Current energy is ' + display(s.ratio,'1') + ' times the reference energy.';
  const observation = 'At ' + display(s.speed,'m/s') + ', current energy is ' + display(s.result,'J') +
    ' and reference energy is ' + display(s.reference,'J') + '. ' + comparison +
    (fixed ? ' Fixed axes across all masses.' : ' The vertical scale adjusts to fit both curves.');
  byId('legend').textContent = 'Solid line and circle: current cart. Dashed line and square: ' +
    display(s.referenceMass,'kg') + ' reference cart.';
  byId('observation').textContent = observation + ' At fixed mass, doubling speed quadruples energy.';
  plot([[s.curve,'current-line'],[s.referenceCurve,'reference-line']],
    [[s.speed,s.reference,'reference-marker'],[s.speed,s.result,'nominal']],
    fixed ? s.fixedBounds : s.autoBounds,'Speed (m/s)','Energy (J)',observation);
  const samples = s.curve.flatMap(([x,y],i)=>i % 12 === 0 ? [[x,y,s.referenceCurve[i][1]]] : []);
  if (!samples.some(([x])=>x===s.speed)) samples.push([s.speed,s.result,s.reference]);
  samples.sort((a,b)=>a[0]-b[0]);
  table('Speed (m/s)','Current (J)',samples.map(row=>row.map(n=>display(n,'1'))),'Reference (J)');
}
function renderPower(s) {
  const values = {resistance:quantity(s.resistance,'ohm'),current:quantity(s.current,'A')};
  typeset(byId('substitution'),'subPower',values);
  const intermediate = byId('intermediate');
  intermediate.replaceChildren();
  const relative = document.createElement('div');
  typeset(relative,'relativeCurrent',{current:values.current,spread:quantity(s.spread,'A')});
  const expression = document.createElement('div');
  if (s.withinLimit) typeset(expression,'subSpread',{...values,spread:quantity(s.spread,'A')});
  else expression.textContent = 'Outside the 10% first-order teaching range. Use the exact bounds.';
  intermediate.append(relative,expression,
    'Relative current uncertainty: ' + display(100*s.fraction,'%') +
    (s.withinLimit ? '. First-order power uncertainty: ±' + display(s.firstOrder,'W') +
      ' (approximately ' + display(200*s.fraction,'%') + ').' : '.'));
  byId('result').textContent = display(s.result,'W');
  const summary = 'Exact bounded power interval: ' + display(s.lower,'W') + ' to ' + display(s.upper,'W') +
    '. Endpoints assume a bounded current and constant resistance.';
  byId('observation').textContent = summary;
  byId('givens').textContent = 'Current ' + display(s.current,'A') + ' ± ' + display(s.spread,'A') +
    '. Ideal resistor with fixed resistance ' + display(s.resistance,'ohm') + '. The input uncertainty is a bound.';
  byId('legend').textContent = 'Circle: nominal power. Squares: exact endpoints.' +
    (s.withinLimit ? ' The first-order uncertainty is reported below the graph.' : '') +
    ' The current axis is zoomed around the input.';
  plot([[s.curve,'current-line']],[[s.current-s.spread,s.lower,'endpoint-marker'],
    [s.current+s.spread,s.upper,'endpoint-marker'],[s.current,s.result,'nominal']],
    [s.curve[0][0],s.curve.at(-1)[0],s.curve.at(-1)[1]],'Current (A)','Power (W)',summary);
  table('Current (A)','Power (W)',[[s.current-s.spread,s.lower],[s.current,s.result],[s.current+s.spread,s.upper]]
    .map(([x,y])=>[display(x,'1'),display(y,'1')]));
}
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
  if (mode === 'kinetic') renderEnergy(state);
  else renderPower(state);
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
    if (['energy','power','subPower','subEnergy','subSpread','speedSquared','relativeCurrent'].includes(id)) continue;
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
