'use strict';
const byId = id => document.getElementById(id);
const nativeMath = LabMath.supportsMath();
const modes = {
  kinetic: {
    title: 'Kinetic energy', field: 'Mechanics', equation: 'energy',
    description: 'A cart moves at constant speed. Compare the effect of mass and speed on its kinetic energy.',
    inputs: [['mass','Cart mass','kg',0.1,10,2.4], ['speed','Speed','m/s',0,12,3]]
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
function plot(points, markers, bounds, xUnit, yUnit, summary) {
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
  graph.append(svg('path',{d:points.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join(' '),
    fill:'none',stroke:'#a3e2d0','stroke-width':3}));
  for (const [x,y,r] of markers)
    graph.append(svg('circle',{cx:X(x),cy:Y(y),r,fill:'#f6c361',stroke:'#152e33','stroke-width':2}));
}
function table(xHead, yHead, rows) {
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
  byId('intermediate').textContent = 'Speed squared: ' + display(s.square,'m²/s²');
  byId('result').textContent = display(s.result,'J');
  const observation = 'At fixed mass, doubling speed quadruples energy. The dot marks ' +
    display(s.speed,'m/s') + ' and ' + display(s.result,'J') + '.';
  byId('observation').textContent = observation;
  plot(s.curve,[[s.speed,s.result,6]],[0,12,s.curve.at(-1)[1]],'Speed (m/s)','Energy (J)',observation);
  const samples = s.curve.filter((_, i) => i % 12 === 0);
  if (!samples.some(([x])=>x===s.speed)) samples.push([s.speed,s.result]);
  samples.sort((a,b)=>a[0]-b[0]);
  table('Speed (m/s)','Energy (J)',samples.map(([x,y])=>[display(x,'1'),display(y,'1')]));
}
function renderPower(s) {
  const values = {resistance:quantity(s.resistance,'ohm'),current:quantity(s.current,'A')};
  typeset(byId('substitution'),'subPower',values);
  const intermediate = byId('intermediate');
  intermediate.replaceChildren();
  const expression = document.createElement('div');
  if (s.withinLimit) typeset(expression,'subSpread',{...values,spread:quantity(s.spread,'A')});
  else expression.textContent = 'Outside the 10% first-order teaching range. Use the exact bounds.';
  intermediate.append(expression,document.createElement('br'),
    'Relative current uncertainty: ' + display(100*s.fraction,'%') +
    (s.withinLimit ? '. First-order power uncertainty: ±' + display(s.firstOrder,'W') +
      ' (approximately ' + display(200*s.fraction,'%') + ').' : '.'));
  byId('result').textContent = display(s.result,'W');
  const summary = 'Exact bounded power interval: ' + display(s.lower,'W') + ' to ' + display(s.upper,'W') +
    '. Endpoints assume a bounded current and constant resistance.';
  byId('observation').textContent = summary;
  // The curve is sampled by the model, including the two endpoints and nominal point.
  plot(s.curve,[[s.current-s.spread,s.lower,4],[s.current+s.spread,s.upper,4],[s.current,s.result,6]],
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
    for (const id of ['substitution','intermediate','graph','rows','observation','caption','x-head','y-head'])
      byId(id).replaceChildren();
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
    if (['energy','power','subPower','subEnergy','subSpread'].includes(id)) continue;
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
