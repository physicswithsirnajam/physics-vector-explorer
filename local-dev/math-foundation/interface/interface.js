'use strict';

const byId = id => document.getElementById(id);
const nativeMath = LabMath.supportsMath();
const mathsAsText = byId('text-mode');
const graphScale = byId('plot-scale');
// Optional model-specific physical setup; keep legacy Unit 1 views unchanged.
const physicalSetup = document.createElementNS('http://www.w3.org/2000/svg','svg');
for (const [key,value] of Object.entries({id:'physical-setup',viewBox:'0 0 390 200',role:'img','aria-labelledby':'physical-setup-title physical-setup-desc',hidden:''})) physicalSetup.setAttribute(key,value);
Object.assign(physicalSetup.style,{display:'block',width:'100%',maxHeight:'280px',border:'1px solid #d9e4ef',borderRadius:'.55rem',background:'#f2f6fa',fontFamily:'system-ui, sans-serif'});
byId('diagram').insertBefore(physicalSetup,byId('diagram-caption'));
const records = LabCatalogue.records;
const fields = ['grade', 'subject', 'unit', 'topic'];
const modelViews = {
  gravitational: {
    formula: 'gravLaw', answer: 'Estimated gravitational energy gain', plot: 'Energy gain against vertical rise'
  },
  energy: {
    formula: 'energy', answer: 'Kinetic energy', plot: 'Energy against speed', fixedScale: true,
    given: (s, show) => show(s.mass, 'kg') + ' cart at ' + show(s.speed, 'm/s'),
    diagram: (s, show) => 'Cart schematic · Mass: ' + show(s.mass, 'kg') + ' · Speed: ' + show(s.speed, 'm/s'),
    magnitude: s => s.speed / LabModels.maxSpeed
  },
  power: {
    formula: 'power', answer: 'Nominal power', plot: 'Power against current',
    given: (s, show) => show(s.resistance, 'ohm') + ' resistor, ' + show(s.current, 'A') + ' ± ' + show(s.spread, 'A'),
    diagram: (s, show) => 'Circuit schematic · Resistance: ' + show(s.resistance, 'ohm') + ' · Current: ' + show(s.current, 'A'),
    magnitude: s => s.current / 8
  }
};

function typeset(target, id, values = {}) {
  LabMath.render(target, id, 1, values, mathsAsText.checked || !nativeMath);
}

const views = LabModelViews.create(byId, typeset, () => mode !== 'explore' || graphScale.value === 'fixed');
const completionViews = LabCompletionViews.create(byId, typeset, views);
const uncertaintyViews = LabUncertaintyViews.create(byId, typeset, views);
let activity;
let mode;
let draft;
let controls;
let hintIndex;
let printState;

function originalInputs() {
  return Object.fromEntries(activity.inputs.map(input => [input.id, input.originalText ?? String(input.original)]));
}

function calculate(values, baseline) {
  return LabCatalogue.calculate(activity, values, baseline);
}

function gravitationalGivens(values) {
  return 'Mass ' + values.mass + ' kg · Vertical rise ' + values.rise + ' m · Gravity ' + values.gravity + ' m/s²';
}

function setText(values) {
  for (const [id, text] of Object.entries(values)) byId(id).textContent = text;
}

function refreshEquations() {
  for (const equation of document.querySelectorAll('.equation')) {
    if (equation.scrollWidth > equation.clientWidth + 1) {
      equation.tabIndex = 0;
      equation.setAttribute('aria-label', 'Scrollable equation');
    } else {
      equation.removeAttribute('tabindex');
      equation.removeAttribute('aria-label');
    }
  }
}

function render() {
  if (printState) return;
  const batch = LabUncertaintyViews.labels[activity.model];
  const method = LabUnit1Methods.methods[activity.model];
  const model = modelViews[activity.model];
  const extension = LabCatalogue.extension(activity.model);
  typeset(byId('symbol'), extension?.formula ?? method?.expression ?? (batch ? batch[0] : model.formula));
  const academic = activity.model === 'gravitational';
  byId('diagram').dataset.model = method || extension ? 'completion' : activity.model;
  byId('diagram').querySelector('.schematic').hidden = Boolean(extension);
  byId('staircase').toggleAttribute('hidden', !academic);
  for (const number of controls.values()) number.removeAttribute('aria-invalid');
  const original = LabCatalogue.modes[mode].basis === 'original';
  const baseline = originalInputs();
  const selected = original ? baseline : draft;
  let snapshot;
  try {
    snapshot = calculate(selected, baseline);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    setText({error: error.message, result: 'Unavailable', givens: 'No valid inputs selected.'});
    const invalid = [...controls.values()].filter(number => number.value === '' || !number.validity.valid);
    for (const number of invalid.length ? invalid : batch || method || extension ? [...controls.values()] : [controls.get('spread') || [...controls.values()][0]]) {
      number.setAttribute('aria-invalid', 'true');
    }
  }
  byId('print').disabled = !snapshot;
  byId('data').hidden = !snapshot;
  byId('graph').toggleAttribute('hidden', !snapshot);
  byId('diagram').hidden = !snapshot;
  const customSetup=Boolean(extension?.setup)||LabPhysicalSetups.supports(activity);
  physicalSetup.toggleAttribute('hidden', !snapshot || !customSetup);
  physicalSetup.replaceChildren();
  delete physicalSetup.dataset.activityId;
  delete physicalSetup.dataset.setupModel;
  delete byId('diagram').dataset.setupKind;
  const finishSetup=()=>{
    if (customSetup) {
      byId('staircase').toggleAttribute('hidden',true);
      byId('diagram').querySelector('.schematic').hidden=true;
      byId('diagram-caption').textContent=extension?.setup
        ? extension.setup(activity,snapshot,physicalSetup)
        : LabPhysicalSetups.render(activity,snapshot,selected,physicalSetup);
      physicalSetup.dataset.activityId=activity.id;
      byId('diagram').dataset.setupKind='custom';
    } else if (LabPhysicalSetups.kind(activity)==='legacy') {
      byId('staircase').setAttribute('role','img');
      byId('staircase').setAttribute('aria-hidden','false');
      byId('staircase').setAttribute('aria-label',byId('diagram-caption').textContent);
      byId('diagram').dataset.setupKind='legacy';
    }
  };
  if (!snapshot) {
    setText({substitution: '', intermediate: '', legend: '', observation: 'Enter valid values to restore the model.', caption: '', 'plot-value': ''});
    byId('graph').replaceChildren();
    byId('rows').replaceChildren();
    refreshEquations();
    return;
  }

  byId('error').textContent = '';
  if (extension) {
    extension.render(activity, snapshot, calculate(baseline, baseline), byId, views);
    finishSetup();
    refreshEquations();
    return;
  }
  if (method) {
    completionViews.render(activity, snapshot, selected);
    finishSetup();
    refreshEquations();
    return;
  }
  if (batch) {
    uncertaintyViews.render(activity, snapshot, selected);
    finishSetup();
    refreshEquations();
    return;
  }
  if (academic) {
    const typed = (value, unit, id) => {
      const entered = selected[id];
      const decimal = /^\d+(?:\.(\d{1,15}))?$/.exec(entered);
      return {value, unit, policy: decimal ? {mode: 'decimal', digits: decimal[1]?.length ?? 0} : {mode: 'shortest'}};
    };
    views.gravitational(snapshot, {typed, original});
    views.staircase(snapshot);
    setText({
      givens: gravitationalGivens(selected),
      'diagram-caption': 'Stair schematic · Vertical rise ' + selected.rise + ' m · Gain ' + byId('result').textContent
    });
    for (const button of byId('gravity-options').children)
      button.setAttribute('aria-pressed', String(Number(button.dataset.gravity) === snapshot.gravity));
  } else {
    views[activity.model](snapshot);
    setText({givens: model.given(snapshot, views.display), 'diagram-caption': model.diagram(snapshot, views.display)});
    const magnitude = model.magnitude(snapshot);
    byId('diagram').dataset.stationary = String(magnitude === 0);
    byId('diagram').style.setProperty('--magnitude', magnitude);
  }
  byId('plot-value').textContent = byId('result').textContent;
  finishSetup();
  refreshEquations();
}

function makeControls() {
  controls = new Map();
  byId('inputs').replaceChildren(...activity.inputs.map(input => {
    const row = document.createElement('div');
    row.className = 'input-row';
    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = input.label + ' (' + input.unit + ')';
    const number = document.createElement('input');
    number.type = 'number';
    number.id = input.id;
    number.step = input.discrete ? input.step : 'any';
    number.setAttribute('aria-describedby', 'input-help error');
    controls.set(input.id, number);
    if (input.discrete) {
      number.min = input.min;
      number.max = input.max;
      number.value = draft[input.id];
      number.addEventListener('input', () => {
        draft[input.id] = number.value;
        render();
      });
      row.append(label, number);
      return row;
    }
    const slider = document.createElement('input');
    slider.type = 'range';
    // A continuous thumb represents an accepted typed value exactly. Slider actions use the teaching step.
    slider.step = 'any';
    slider.setAttribute('aria-label', input.label + ' slider (' + input.unit + ')');
    slider.setAttribute('aria-describedby', 'input-help error');
    for (const field of [number, slider]) {
      field.min = input.min;
      field.max = input.max;
      field.value = draft[input.id];
    }
    number.addEventListener('input', () => {
      draft[input.id] = number.value;
      if (number.value !== '' && number.validity.valid) slider.value = number.value;
      render();
    });
    const precision = String(input.step).split('.')[1]?.length ?? 0;
    const indexOf = value => (Number(value) - input.min) / input.step;
    const selectStep = index => {
      const value = Math.max(input.min, Math.min(input.max, input.min + index * input.step));
      number.value = slider.value = String(Number(value.toFixed(precision)));
      draft[input.id] = number.value;
      render();
    };
    slider.addEventListener('input', () => selectStep(Math.round(indexOf(slider.value))));
    slider.addEventListener('keydown', event => {
      const direction = {ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1}[event.key];
      if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const index = indexOf(slider.value);
      selectStep(direction > 0 ? Math.floor(index + 1e-8) + 1 : Math.ceil(index - 1e-8) - 1);
    });
    row.append(label, number, slider);
    return row;
  }));
}

function setMode(next) {
  if (printState || !activity.modes.includes(next) || !LabCatalogue.modes[next].basis) return;
  mode = next;
  const explore = LabCatalogue.modes[mode].basis === 'exploration';
  for (const button of byId('modes').children) {
    if (!button.disabled) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
  byId('reset').hidden = !explore;
  byId('inputs').hidden = !explore;
  byId('input-help').hidden = !explore;
  byId('scale-control').hidden = !explore || !modelViews[activity.model]?.fixedScale;
  const academic = activity.model === 'gravitational';
  byId('gravity-options').hidden = !explore || !academic;
  setText({
    basis: (activity.source.type === 'original_nbf_textbook')
      ? (explore ? 'Exploration worksheet · Selected values' : 'Original textbook solution · ' + (academic ? 'Adopted estimates' : LabUnit1Methods.methods[activity.model] ? 'Original values and assumptions' : 'Source measurements'))
      : (explore ? 'Exploration values · The original question stays fixed.' : 'Original values · Switch to Explore to vary the inputs.'),
    'calculation-title': explore ? 'Live calculation' : 'Worked solution'
  });
  render();
}

function selectActivity(item, focus = false) {
  if (printState) return;
  if (item === activity) {
    if (focus) byId('activity-title').focus();
    return;
  }
  activity = item;
  const unit = globalThis.PSNLabUnits?.find(entry => entry.label === item.unit);
  if (unit) {
    const desk = new URL('../../portal/' + unit.desk, location.href);
    const breadcrumb = document.querySelector('.lab-portal-context ol li:nth-child(2) a');
    const returnLink = document.querySelector('.lab-desk-return');
    if (breadcrumb && returnLink) {
      breadcrumb.textContent = unit.label;
      breadcrumb.href = returnLink.href = desk.href;
      document.querySelector('script[data-psn-unit]').dataset.psnUnit = unit.number;
    }
  }
  const fullLabLink = byId('open-full-lab');
  if (fullLabLink) fullLabLink.hash = item.id;
  const model = modelViews[item.model];
  const batch = LabUncertaintyViews.labels[item.model];
  const method = LabUnit1Methods.methods[item.model];
  draft = originalInputs();
  graphScale.value = 'fixed';
  hintIndex = 0;
  byId('hints').replaceChildren();
  byId('hint').disabled = false;
  byId('mistake').open = false;
  byId('data').open = Boolean(method?.dimensional);
  const originalPractice = item.source.type === 'independent_original_practice';
  const academic = ['original_nbf_textbook','private_teacher_notes'].includes(item.source.type);
  const original = calculate(draft, draft);
  const extension = LabCatalogue.extension(item.model);
  document.body.dataset.academic = String(academic);
  document.body.dataset.batch = String(Boolean(batch || method));
  document.body.dataset.dimensional = String(Boolean(method?.dimensional));
  byId('source-commentary').hidden = !item.sourceCommentary;
  byId('input-help').textContent = item.inputs.every(input => input.discrete)
    ? 'Use the arrow keys or type an allowed value.' : 'Type a value or use the arrow keys on a slider.';
  byId('source-comparison').hidden = !batch && !method;
  byId('assessment-line').hidden = !(academic || originalPractice);
  setText({
    context: 'Grade ' + item.grade + ' · ' + item.subject + ' · ' + item.unit + ' · ' + (originalPractice ? 'Original practice' : LabCatalogue.kinds[item.kind]),
    'activity-title': item.title,
    'assessment-line': originalPractice ? 'Ungraded practice · FBISE outcome: ' +
      item.source.slo[0] + ' · ' + item.source.assessment + ' · ' +
      item.source.frameworkCognitiveLevels[item.source.slo[0]] + ' · Task: ' + item.source.cognitiveDemand
      : academic ? item.source.wording + (item.source.type === 'private_teacher_notes' ? ' · Notes source: ' : ' · Printed pp. ') + item.source.printedPages +
      ' · ' + item.source.assessment + ' · Framework: ' +
      item.source.slo.map(code => item.source.slo.length > 1 ? code + ' ' + item.source.frameworkCognitiveLevels[code] : item.source.frameworkCognitiveLevels[code]).join(', ') + ' · Task: ' + item.source.cognitiveDemand : '',
    'original-question': item.question,
    'original-values-label': academic && !batch && !method && !extension ? 'Adopted estimation assumptions' : 'Original givens',
    'original-givens': method || (extension && item.originalGivens?.length) ? item.originalGivens.join(' · ') : extension
      ? item.inputs.map(input => input.label + ' ' + draft[input.id] + ' ' + input.unit).join(' · ') : batch ? LabUncertaintyViews.givens(item, draft)
      : academic ? gravitationalGivens(draft) : model.given(original, views.display),
    required: item.required,
    objective: item.objective, concept: item.concept, assumptions: item.assumptions,
    interpretation: item.interpretation, misconception: item.misconception,
    'source-commentary': item.sourceCommentary ? (extension ? 'Source and review note · ' : 'Original textbook commentary · ') + item.sourceCommentary : '',
    'result-title': batch || method || extension ? 'Calculated result' : model.answer,
    'plot-title': extension ? extension.title : method ? (method.dimensional ? 'Dimensional exponent table' : 'Powers-of-ten comparison') : batch ? batch[2] : model.plot,
    'source-comparison': batch || method ? (item.source.printedReference
      ? 'Printed reference (original): ' + item.source.printedReference : 'No printed answer accompanies this question.') : '',
    'hint-status': ''
  });
  const sourceId = document.createElement('span');
  sourceId.className = 'source-identifier';
  sourceId.textContent = '(' + item.source.id + ')';
  byId('source-line').replaceChildren(item.topic + ' · ' + item.source.label + ' ', sourceId, ' · ' +
    (item.source.slo.length ? 'SLO: ' + item.source.slo.join(', ') : 'SLO unassigned') + ' · ' + item.review);
  for (const button of byId('modes').children) {
    button.disabled = !item.modes.includes(button.dataset.mode) || !LabCatalogue.modes[button.dataset.mode].basis;
  }
  makeControls();
  setMode('learn');
  updateSelection();
  if (focus) byId('activity-title').focus();
}

function updateSelection() {
  for (const button of byId('activities').querySelectorAll('button')) {
    if (button.dataset.activity === activity?.id) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
}

function restoreFromHash() {
  const linked = records.find(item => '#' + item.id === location.hash);
  const requested = globalThis.PSNLabUnits?.find(unit => String(unit.number) === new URLSearchParams(location.search).get('unit'));
  const unitStart = requested && records.find(item => item.unit === requested.label);
  const unavailable = Boolean(location.hash && location.hash !== '#activity' && !linked && globalThis.PSNAcademicOnly);
  byId('activity').hidden = unavailable;
  byId('unavailable-activity').hidden = !unavailable;
  if (!unavailable && (linked || !activity || !location.hash)) selectActivity(linked || unitStart || records[0]);
}

function refreshCatalogue() {
  const facets = Object.fromEntries(['kind', ...fields].map(field => [field, byId(field).value]));
  const matches = LabCatalogue.filter(records, byId('search').value, facets);
  byId('match-count').textContent = matches.length === 1 ? '1 activity' : matches.length + ' activities';
  byId('activities').replaceChildren(...matches.map(item => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.activity = item.id;
    const kind = document.createElement('span');
    kind.className = 'activity-kind';
    kind.textContent = (item.source.type === 'independent_original_practice' ? 'Original practice' : LabCatalogue.kinds[item.kind]) + ' · ' + item.publication;
    const title = document.createElement('strong');
    title.textContent = item.title;
    button.append(kind, title);
    button.addEventListener('click', () => {
      history.pushState(null, '', '#' + item.id);
      restoreFromHash();
      byId('activity-title').focus();
      if (matchMedia('(max-width: 810px)').matches) byId('catalogue-panel').open = false;
    });
    li.append(button);
    return li;
  }));
  updateSelection();
}

for (const [value, text] of Object.entries(LabCatalogue.kinds)) byId('kind').add(new Option(text, value));
for (const field of fields) {
  const label = document.createElement('label');
  const select = document.createElement('select');
  label.htmlFor = select.id = field;
  label.textContent = field[0].toUpperCase() + field.slice(1);
  select.add(new Option('All', ''));
  for (const value of new Set(records.map(item => item[field]))) select.add(new Option(value, value));
  byId('facets').append(label, select);
  if (field === 'unit' && globalThis.PSNLabUnits) {
    const chosen = globalThis.PSNLabUnits.find(unit => String(unit.number) === new URLSearchParams(location.search).get('unit'));
    if (chosen) select.value = chosen.label;
  }
  select.addEventListener('change', refreshCatalogue);
}
for (const [key, definition] of Object.entries(LabCatalogue.modes)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.mode = key;
  button.textContent = definition.label;
  if (!definition.basis) {
    button.setAttribute('aria-label', definition.label + ' (planned)');
    button.title = 'Planned learning mode';
  }
  button.addEventListener('click', () => setMode(key));
  byId('modes').append(button);
}

if (globalThis.PSNStudentRelease) byId('preview-scope').textContent = globalThis.PSNLabUnits?.length > 1
  ? 'Grade XI Physics · Numerical Laboratory' : 'Grade XI Physics · Unit 1';
else if (globalThis.PSNPrivateActivities?.length) byId('preview-scope').textContent = 'Private development review';
for (const button of byId('gravity-options').children) button.addEventListener('click', () => {
  const control = controls.get('gravity');
  control.value = button.dataset.gravity;
  control.dispatchEvent(new Event('input'));
});
byId('kind').addEventListener('change', refreshCatalogue);
byId('search').addEventListener('input', refreshCatalogue);
byId('reset').addEventListener('click', () => {
  draft = originalInputs();
  graphScale.value = 'fixed';
  makeControls();
  render();
});
byId('hint').addEventListener('click', () => {
  const hint = document.createElement('li');
  hint.textContent = activity.hints[hintIndex++];
  byId('hints').append(hint);
  byId('hint-status').textContent = 'Hint ' + hintIndex + ' of ' + activity.hints.length + ' revealed.';
  byId('hint').disabled = hintIndex === activity.hints.length;
});
byId('presentation').addEventListener('click', event => {
  const shown = document.body.classList.toggle('presentation');
  event.currentTarget.setAttribute('aria-pressed', String(shown));
  event.currentTarget.textContent = shown ? 'Exit presentation' : 'Presentation view';
});
graphScale.addEventListener('change', render);
mathsAsText.checked = !nativeMath;
mathsAsText.disabled = !nativeMath;
mathsAsText.addEventListener('change', render);
byId('print').addEventListener('click', () => window.print());
window.addEventListener('beforeprint', () => {
  if (printState) return;
  printState = {tableOpen: byId('data').open};
  byId('data').open = !byId('data').hidden;
});
window.addEventListener('afterprint', () => {
  if (!printState) return;
  byId('data').open = printState.tableOpen;
  printState = null;
  render();
});
window.addEventListener('hashchange', restoreFromHash);
window.addEventListener('popstate', restoreFromHash);
const compact = matchMedia('(max-width: 810px)');
byId('catalogue-panel').open = !compact.matches;
compact.addEventListener('change', event => { byId('catalogue-panel').open = !event.matches; });
refreshCatalogue();
restoreFromHash();
new ResizeObserver(refreshEquations).observe(byId('activity'));
