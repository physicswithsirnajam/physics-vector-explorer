/* Generic Unit 6 Learn/Explore panel. Contains no scenario settings. */
'use strict';
(() => {
  if (typeof document === 'undefined') return;
  const doc = document;
  const NS = 'http://www.w3.org/2000/svg';
  const MAX_POINTS = 401;
  const own = (obj, key) => obj != null && Object.hasOwn(obj, key);
  const asText = x => typeof x === 'string' && x.trim().length > 0;
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const number = x => x === 0 ? '0' : String(Number(x.toPrecision(6)));
  const invalid = text => { throw new RangeError(text); };
  const el = (name, value) => {
    const node = doc.createElement(name);
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const svgEl = (name, attributes = {}, value) => {
    const node = doc.createElementNS(NS, name);
    for (const [key, val] of Object.entries(attributes)) node.setAttribute(key, String(val));
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const row = (values, headings = false) => {
    const tr = el('tr');
    for (const value of values) {
      const cell = el(headings ? 'th' : 'td', value);
      if (headings) cell.scope = 'col';
      tr.append(cell);
    }
    return tr;
  };
  function inputs(spec, controls) {
    const values = Object.create(null);
    for (const f of spec.fields) {
      const raw = controls[f.id];
      if (typeof raw === 'string' && raw.trim() === '') invalid('Enter a value for ' + f.label + '.');
      if (typeof raw !== 'string' && typeof raw !== 'number') invalid('Enter a value for ' + f.label + '.');
      const n = Number(raw);
      if (!Number.isFinite(n)) invalid('Enter a finite value for ' + f.label + '.');
      if (n < f.min || n > f.max) invalid(f.label + ' must be between ' + f.min + ' and ' + f.max + '.');
      values[f.id] = n;
    }
    return values;
  }
  function validateResult(data) {
    const pair = p => Array.isArray(p) && p.length === 2 && p.every(finite);
    if (!data || !asText(data.equation) || !Array.isArray(data.steps) || !data.steps.length ||
        !data.steps.every(asText) || !Array.isArray(data.results) || !data.results.length ||
        !data.results.every(r => Array.isArray(r) && r.length === 2 && r.every(asText)) ||
        !asText(data.graph?.xLabel) || !asText(data.graph?.yLabel) ||
        !Array.isArray(data.graph.points) || !data.graph.points.length ||
        data.graph.points.length > MAX_POINTS || !data.graph.points.every(pair) || !pair(data.graph.marker))
      invalid('This method did not return a complete set of results.');
    return data;
  }
  function graphPanel(graph, id) {
    const plot = [...graph.points, graph.marker];
    function bounds(values) {
      let min = Math.min(...values), max = Math.max(...values);
      if (min === max) {
        const pad = Math.max(1, Math.abs(min) * .1);
        min -= pad; max += pad;
      }
      if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(max-min))
        invalid('The graph range is not representable.');
      return [min,max];
    }
    const [xmin,xmax] = bounds(plot.map(p => p[0]));
    const [ymin,ymax] = bounds(plot.map(p => p[1]));
    const left = 60, right = 363, top = 16, bottom = 155;
    const x = a => left+(right-left)*(a-xmin)/(xmax-xmin);
    const y = b => bottom-(bottom-top)*(b-ymin)/(ymax-ymin);
    const figure = el('figure');
    const art = svgEl('svg', {viewBox:'0 0 380 195', role:'img', 'aria-labelledby':id+'-title '+id+'-desc'});
    art.style.cssText = 'display:block;width:100%;height:auto;background:#fff;border:1px solid #cbd5e1;color:#132b45';
    art.append(
      svgEl('title', {id:id+'-title'}, graph.yLabel+' versus '+graph.xLabel),
      svgEl('desc', {id:id+'-desc'}, 'The curve shows calculated values. The circle marks the selected result. Values are provided in the following table.'),
      svgEl('path', {d:'M'+left+' '+top+'V'+bottom+'H'+right,fill:'none',stroke:'#29445f','stroke-width':1.5}),
    );
    const coords = graph.points.map(([a,b]) => x(a).toFixed(2)+','+y(b).toFixed(2)).join(' ');
    if (graph.points.length>1) art.append(svgEl('polyline',{points:coords,fill:'none',stroke:'#155e75','stroke-width':2.5}));
    else art.append(svgEl('circle',{cx:x(graph.points[0][0]),cy:y(graph.points[0][1]),r:3,fill:'#155e75'}));
    art.append(svgEl('circle', {cx:x(graph.marker[0]),cy:y(graph.marker[1]),r:5,fill:'#fff',stroke:'#8a4e13','stroke-width':2.5}));
    const tick = (a,b,text,anchor) => svgEl('text',{x:a,y:b,'text-anchor':anchor,fill:'#132b45','font-size':11},text);
    art.append(tick(left,174,number(xmin),'start'),tick(right,174,number(xmax),'end'),
      tick(left-5,top+5,number(ymax),'end'),tick(left-5,bottom,number(ymin),'end'));
    const caption = el('figcaption','Horizontal axis: '+graph.xLabel+' · Vertical axis: '+graph.yLabel);
    const table = el('table');
    const title = el('caption','Calculated graph values');
    const thead = el('thead'); thead.append(row(['Point',graph.xLabel,graph.yLabel],true));
    const tbody = el('tbody');
    tbody.append(row(['Selected',number(graph.marker[0]),number(graph.marker[1])]));
    for (const [a,b] of graph.points) tbody.append(row(['Curve',number(a),number(b)]));
    table.append(title,thead,tbody);
    const alternate = el('details');
    alternate.append(el('summary','Show graph values'),table);
    figure.append(art,caption,alternate);
    return figure;
  }
  function setup(key) {
    if(!['panel-force','paired-streams','inverse-density'].includes(key))return null;
    const inverse=key==='inverse-density', predicted=key==='paired-streams';
    const fig=el('figure'), name='unit6-method-setup';
    const art=svgEl('svg',{viewBox:'0 0 390 148',role:'img','aria-labelledby':name+'-title '+name+'-desc'});
    art.style.cssText='display:block;width:100%;height:auto;background:#f5f9fd;border:1px solid #cbd5e1';
    const note=inverse?'Two measured static pressures and mean speeds along one raised pipe; the example is schematic. Signed elevation can be positive or negative.'
      :predicted?'Separate ideal paths share the specified upstream total pressure at equal height. Two face pressures push inward onto one stationary partition.'
      :'Two independently measured pressures push inward on equal faces of one stationary partition. Positive normal direction is from the front face to the back face.';
    art.append(svgEl('title',{id:name+'-title'},inverse?'Static taps and elevation datum':'Opposing pressures on a partition'),
      svgEl('desc',{id:name+'-desc'},note));
    const txt=(x,y,str)=>art.append(svgEl('text',{x,y,fill:'#132b45','font-size':12},str));
    const line=(d,stroke='#245b76',width=2,fill='none')=>art.append(svgEl('path',{d,fill,stroke,'stroke-width':width}));
    if(inverse){
      line('M24 80H146L237 38H352V70H245L154 112H24Z','#245b76',2,'#d4e9f3');
      line('M76 81V58M294 39V18');
      line('M49 95H114m0 0-7-5m7 5-7 5M267 54H328m0 0-7-5m7 5-7 5','#875910');
      line('M361 53V95m0-42-4 7m4-7 4 7m-4 35-4-7m4 7 4-7','#245b76');
      txt(52,52,'Tap A');txt(269,13,'Tap B');txt(53,130,'Measured vₐ');txt(263,88,'Measured vᵦ');txt(305,111,'zᵦ − zₐ');
    }else{
      line('M185 39H205V103H185Z','#245b76',2,'#b7d6e8');
      line('M60 67H171m0 0-8-5m8 5-8 5M330 67H218m0 0 8-5m-8 5 8 5','#875910');
      line('M246 112H315m0 0-7-5m7 5-7 5');
      txt(54,53,'First-side pressure');txt(233,53,'Second-side pressure');
      txt(143,122,'Equal face areas');txt(246,135,'Positive normal');
      txt(22,22,predicted?'Assume equal height and a shared upstream total pressure':'Measure both pressures against the same reference');
    }
    fig.append(art,el('figcaption',note));
    return fig;
  }
  function view(answer, id, key) {
    const section = el('div');
    const steps = el('ol');
    for (const line of answer.steps) steps.append(el('li',line));
    const results = el('dl');
    for (const [label,value] of answer.results) results.append(el('dt',label),el('dd',value));
    const schematic=setup(key);
    if(schematic)section.append(el('h3','Model setup'),schematic);
    section.append(el('h3','Equation'),el('p',answer.equation),el('h3','Calculation steps'),steps,
      el('h3','Results'),results,el('h3','Graph'),graphPanel(answer.graph,id));
    return section;
  }
  function start() {
    const mount = doc.querySelector('[data-unit6-variants]');
    if (!mount) return;
    const library = typeof LabUnit6Methods === 'undefined' ? null : LabUnit6Methods;
    const defaultSet = typeof Unit6VariantDefaults === 'undefined' ? null : Unit6VariantDefaults;
    if (!library?.specs || !defaultSet) return;
    const keys = Object.keys(library.specs).filter(key => /^[a-z][a-z0-9-]{0,63}$/.test(key) &&
      own(defaultSet,key) && defaultSet[key] && typeof defaultSet[key] === 'object');
    if (!keys.length) return;
    let key = new URLSearchParams(location.search).get('method');
    if (!keys.includes(key)) key = keys[0];
    let mode = 'learn';
    let fields = Object.create(null);
    let draft = Object.create(null);
    const selector = el('select');
    selector.id = 'unit6-method-choice';
    for (const method of keys) {
      const option = el('option',asText(library.specs[method]?.title) ? library.specs[method].title : method);
      option.value = method;
      selector.append(option);
    }
    selector.value = key;
    const label = el('label','Choose a method');
    label.htmlFor = selector.id;
    const toolbar = el('div');
    toolbar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:.55rem';
    const learn = el('button','Learn'), explore = el('button','Explore'), reset = el('button','Reset to Learn values');
    for (const b of [learn,explore,reset]) b.type = 'button';
    const title = el('h3');
    const premise = el('p');
    const controls = el('fieldset');
    const status = el('p');
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
    const error = el('p');
    error.setAttribute('role','alert');
    const output = el('div');
    output.id = 'unit6-method-output';
    for (const b of [learn,explore,reset]) b.setAttribute('aria-controls',output.id);
    toolbar.append(label,selector,learn,explore,reset);
    mount.append(toolbar,title,premise,controls,status,error,output);

    function spec() {
      const model = library.specs[key];
      if (!model || !asText(model.title) || !asText(model.premise) || !Array.isArray(model.fields) ||
          !model.fields.length || model.fields.length > 12 || typeof model.solve !== 'function' ||
          !model.fields.every(f => typeof f.id === 'string' && /^[a-z][a-zA-Z0-9-]{0,47}$/.test(f.id) &&
            asText(f.label) && typeof f.unit === 'string' && [f.min,f.max,f.step].every(finite) &&
            f.min < f.max && f.step > 0 && own(defaultSet[key],f.id) && finite(defaultSet[key][f.id])) ||
          new Set(model.fields.map(f=>f.id)).size !== model.fields.length)
        invalid('Method is unavailable.');
      return model;
    }
    function showError(problem) {
      output.replaceChildren(); // Never leave a previous valid diagram, result or step visible.
      status.textContent = '';
      error.textContent = problem instanceof RangeError ? problem.message : 'This method is unavailable.';
    }
    function calculate() {
      error.textContent = '';
      output.replaceChildren();
      try {
        const active = spec();
        const values = inputs(active, mode === 'learn' ? defaultSet[key] : draft);
        const answer = validateResult(active.solve(values));
        output.append(view(answer,'unit6-method-current-graph',key));
        status.textContent = mode === 'learn' ? 'Showing fixed Learn values.' : 'Showing updated Explore values.';
      } catch (problem) { showError(problem); }
    }
    function refreshMode() {
      learn.setAttribute('aria-pressed',String(mode==='learn'));
      explore.setAttribute('aria-pressed',String(mode==='explore'));
      reset.hidden = mode==='learn';
      for (const f of Object.keys(fields)) {
        fields[f].readOnly = mode==='learn';
        fields[f].value = mode==='learn' ? defaultSet[key][f] : draft[f];
      }
      calculate();
    }
    function showMethod() {
      controls.replaceChildren();
      fields = Object.create(null);
      draft = Object.create(null);
      mode = 'learn';
      title.textContent = ''; premise.textContent = '';
      try {
        const active = spec();
        title.textContent = active.title;
        premise.textContent = active.premise;
        controls.append(el('legend','Method inputs'));
        for (const f of active.fields) {
          const field = el('input');
          const id = 'unit6-method-input-'+f.id;
          const name = el('label',f.label+(f.unit.trim() ? ' ('+f.unit+')' : ''));
          name.htmlFor = field.id = id;
          field.type = 'number'; field.min = f.min; field.max = f.max; field.step = f.step;
          field.style.cssText='display:block;width:100%;max-width:15rem;box-sizing:border-box';
          draft[f.id] = defaultSet[key][f.id];
          field.addEventListener('input', () => { if (mode==='explore') { draft[f.id]=field.value; calculate(); } });
          fields[f.id] = field;
          const box = el('div'); box.style.cssText='padding:.2rem 0';
          box.append(name,field); controls.append(box);
        }
      } catch (problem) { showError(problem); return; }
      refreshMode();
    }
    selector.addEventListener('change', () => { if (keys.includes(selector.value)) { key = selector.value; showMethod(); } });
    learn.addEventListener('click', () => { mode='learn'; refreshMode(); });
    explore.addEventListener('click', () => { mode='explore'; refreshMode(); });
    reset.addEventListener('click', () => { draft=Object.assign(Object.create(null),defaultSet[key]); refreshMode(); });
    showMethod();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
