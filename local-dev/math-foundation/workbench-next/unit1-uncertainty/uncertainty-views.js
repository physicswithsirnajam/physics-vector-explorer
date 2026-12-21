'use strict';

const LabUncertaintyViews = (() => {
  const labels = {
    circle: ['uncCircle', 'uncGeometry', 'Area and circumference compared'],
    disc: ['uncArea', 'uncDisc', 'Area against radius'],
    resistance: ['uncResistance', 'uncResistanceSub', 'Resistance against current'],
    percentage: ['uncPercentage', 'uncPercentageSub', 'Weighted percentage contributions'],
    electrical: ['uncWatts', 'uncWattsSub', 'Power against current']
  };
  function typedValues(model, typed) {
    switch (model) {
      case 'circle': return {length: typed('radius')};
      case 'disc': return {centimetres: typed('radius')};
      case 'resistance': return {voltage: typed('voltage'), current: typed('current')};
      case 'percentage': return {px: typed('percentX'), py: typed('percentY'), pz: typed('percentZ')};
      case 'electrical': return {current: typed('current'), resistance: typed('resistor')};
    }
  }

  function givens(item, values) {
    return item.inputs.map(input => input.label + ' ' + values[input.id] + ' ' +
      ({ohm:'Ω'}[input.unit] || input.unit)).join(' · ');
  }

  function create(byId, typeset, chart) {
    const {svg, plot, table} = chart;
    const text = (id, content) => { byId(id).textContent = content; };
    const format = number => String(Number(number.toPrecision(6)));
    const percentage = fraction => format(100 * fraction) + '%';
    const interval = (item, unit) => '[' + format(item.lower) + ', ' + format(item.upper) + '] ' + unit;
    const formal = row => row.symbol + ' ≈ (' + LabUncertainty.formal(row.value, row.delta) + ') ' + row.unit;

    function finish(answer, steps, caption) {
      const output = byId('result');
      output.replaceChildren(...answer.map(value => {
        const line = document.createElement('span');
        line.textContent = value;
        return line;
      }));
      byId('intermediate').replaceChildren(...steps.map(value => {
        const line = document.createElement('div');
        line.textContent = value;
        return line;
      }));
      text('diagram-caption', caption);
    }

    function circles(state, item, values) {
      const {radius, unit, rows, comparison, showLinearArea} = state;
      const drawing = byId('staircase');
      drawing.toggleAttribute('hidden', false);
      byId('diagram').dataset.model = 'uncertainty';
      const scale = 56 / radius.upper;
      drawing.replaceChildren(
        ...[[radius.upper, 'outer-bound'], [radius.value, 'nominal-bound'], [radius.lower, 'inner-bound']]
          .map(([r, name]) => svg('circle', {cx: 88, cy: 86, r: r * scale, class: name})),
        svg('circle', {cx: 88, cy: 86, r: 3, class: 'centre'}),
        svg('line', {x1: 88, y1: 86, x2: 88 + radius.value * scale, y2: 86, class: 'dimension'}),
        svg('text', {x: 165, y: 54}, 'Outside · upper bound'),
        svg('text', {x: 165, y: 88}, 'Solid · nominal radius'),
        svg('text', {x: 165, y: 122}, 'Dashes · lower bound')
      );
      const citation = 'Radius bounds ' + interval(radius, unit) + '. Circle drawing normalized to the upper radius.';
      const reportable = row => row.exponent === 1 || showLinearArea;
      const steps = ['Δr/r = (' + format(radius.delta) + ' ' + unit + ')/(' + format(radius.value) + ' ' + unit + ') ≈ ' + percentage(radius.fraction) + '.',
        'Radii for hard bounds: (' + format(radius.value) + ' ± ' + format(radius.delta) + ') ' + unit + ' gives ' + interval(radius,unit) + '.',
        'Compute each endpoint independently: A = πr² at each bound' + (item.model==='circle'?'; C = 2πr at each bound.':'.'),
        'ΔA ≈ 2πrΔr (first-order)' + (item.model === 'circle' ? '; ΔC = 2πΔr (exact).' : '.')];
      if (item.model === 'disc') steps.push('SI radius = ' + format(state.metres.value) +
        ' m; absolute radius uncertainty = ' + format(state.metres.delta) + ' m. 1 m² = 10 000 cm².');
      for (const row of rows) {
        steps.push(row.symbol + ' nominal ≈ ' + format(row.value) + ' ' + row.unit +
          (reportable(row) ? '; ' + (row.exponent === 1 ? 'relative' : 'first-order relative') +
            ' uncertainty ' + percentage(row.fraction) + '; absolute uncertainty ≈ ' + format(row.delta) + ' ' + row.unit + '.'
            : '; use exact bounds outside the 10% teaching limit.'));
      }
      steps.push('π = 3.14 comparison: ' + comparison.map(row =>
        row.symbol + ' ≈ ' + format(row.value) + ' ' + row.unit +
        (reportable(row) ? ', Δ' + row.symbol + ' ≈ ' + format(row.delta) + ' ' + row.unit : '')).join(' · '));
      finish(rows.map(row => reportable(row) ? formal(row) : row.symbol + ' bounds ≈ ' + interval(row, row.unit)), steps, citation);

      text('interpretation', radius.delta===0?'Zero radius uncertainty collapses the exact output intervals to their nominal values.':
        showLinearArea?'Area bounds need not be symmetric. The first-order radius contribution is doubled for area; for circumference the proportional relationship is exact.':
        'Radius uncertainty exceeds the first-order area teaching cutoff. Use the exact area endpoints; any circumference interval still follows its linear rule.');
      const upper = radius.upper / radius.value, lower = radius.lower / radius.value;
      const curve = Array.from({length: 33}, (_, index) => [index / 16, (index / 16) ** 2]);
      const showCircumference = rows.length === 2;
      const description = 'Normalized to current nominal values. At r/r₀ = 1 both normalized outputs equal 1. Area is quadratic' +
        (showCircumference ? ' and circumference is linear.' : '.');
      plot([[curve, 'current-line'], ...(showCircumference ? [[[[0, 0], [2, 2]], 'reference-line']] : [])],
        [[lower, lower ** 2, 'endpoint-marker'], [upper, upper ** 2, 'endpoint-marker'], [1, 1, 'nominal']],
        [0, 2, 4], 'Radius / r₀', 'Output / nominal', description);
      text('legend', 'Solid: area. ' + (showCircumference ? 'Dashed: circumference. ' : '') + 'Circle: nominal. Squares: radius-bound area values.');
      text('observation', 'Exact bounded intervals · ' + rows.map(row => row.symbol + ' ' + interval(row, row.unit)).join(' · ') +
        '. Endpoints are rounded for display. The 10% cutoff for first-order area is a teaching limit.');
      table('Radius (' + unit + ')', 'Area (' + unit + '²)', [
        [radius.lower, rows[0].lower, rows[1]?.lower],
        [radius.value, rows[0].value, rows[1]?.value],
        [radius.upper, rows[0].upper, rows[1]?.upper]
      ].map(row => row.filter(value => value !== undefined).map(format)), showCircumference ? 'Circumference (' + unit + ')' : '');
    }

    function electrical(state, model) {
      const {current, other, result, symbol, unit} = state;
      const quotient = model === 'resistance';
      byId('diagram').dataset.model = 'power';
      byId('diagram').style.setProperty('--magnitude', current.value / 10);
      byId('diagram').dataset.stationary = 'false';
      const nominal = format(result.value) + ' ' + unit;
      const governing=quotient?'Nominal R = ('+format(other.value)+' V)/('+format(current.value)+' A) ≈ '+nominal+'.':
        'Nominal P = ('+format(current.value)+' A)²('+format(other.value)+' Ω) ≈ '+nominal+'.';
      const endpoint=(a,b)=>quotient?'('+format(a)+' V)/('+format(b)+' A)':'('+format(b)+' A)²('+format(a)+' Ω)';
      const steps = [governing,
        'Exact lower: '+endpoint(other.lower,quotient?current.upper:current.lower)+' ≈ '+format(result.lower)+' '+unit+'; upper: '+endpoint(other.upper,quotient?current.lower:current.upper)+' ≈ '+format(result.upper)+' '+unit+'.',
        'Current: ' + percentage(current.fraction) + '; ' + (quotient ? 'voltage: ' : 'resistance: ') + percentage(other.fraction) + '.',
        'First-order total = '+(quotient?'':'2 × ')+percentage(current.fraction)+' + '+percentage(other.fraction)+' ≈ '+percentage(result.fraction)+
        '; Δ'+symbol+' ≈ (' + format(result.value)+' '+unit+') × '+format(result.fraction)+' ≈ '+format(result.delta)+' '+unit+'.'];
      let answers = [formal({...result, symbol, unit})];
      if (!quotient) {
        const [digit, exponent] = result.value.toExponential(0).split('e');
        const shown = String(Number(exponent)).replace(/./g, char => char === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[char]);
        answers = ['(a) ' + digit + ' × 10' + shown + ' W',
          '(b) ' + (100 * current.fraction).toFixed(2) + '% · (c) ' + (100 * other.fraction).toFixed(2) + '%',
          '(d) ΔP ≈ ' + Number(result.delta.toPrecision(3)) + ' W', 'Paired report: ' + answers[0]];
      }
      finish(answers, steps, 'Circuit schematic · Nominal current ' + format(current.value) + ' A · ' + symbol + ' ≈ ' + nominal);
      const min = quotient ? Math.min(current.lower, current.value * 0.8) : 0;
      const max = Math.max(current.upper, current.value * 1.2);
      const evaluate = i => quotient ? other.value / i : other.value * i * i;
      const curve = Array.from({length: 33}, (_, index) => {
        const i = min + (max - min) * index / 32;
        return [i, evaluate(i)];
      });
      const points = quotient ? [[current.upper, result.lower], [current.lower, result.upper]]
        : [[current.lower, result.lower], [current.upper, result.upper]];
      const description = 'Solid curve varies only current and holds '+(quotient?'voltage':'resistance')+
        ' nominal. Squares use both changing inputs; they need not lie on the solid curve.';
      plot([[curve, 'current-line']], [...points.map(([x, y]) => [x, y, 'endpoint-marker']),
        [current.value, result.value, 'nominal']],
        [min, max, 1.05 * Math.max(result.upper, evaluate(min), evaluate(max))],
        'Current (A)', (quotient ? 'Resistance' : 'Power') + ' (' + unit + ')', description, 80);
      text('legend', description);
      const desc=byId('chart-summary');
      desc.textContent += ' Current bounds: '+interval(current,'A')+'. '+symbol+' bounds: '+interval(result,unit)+'.';
      text('observation', 'Exact bounded ' + symbol + ' interval: ' + interval(result, unit) +
        '. The first-order estimate is symmetric; exact bounds may be asymmetric.');
      table('Current (A)', symbol + ' (' + unit + ')',
        [points[0], [current.value, result.value], points[1]].map(row => row.map(format)));
    }

    function weighted(state) {
      const {parts, relative, percent} = state;
      const description = parts.map(item => item.label + ': ' + Math.abs(item.exponent) + ' × ' +
        format(item.value) + '% = ' + format(item.contribution) + '%').join(' · ');
      const graph = byId('graph');
      graph.replaceChildren(svg('title', {id:'chart-name'}, 'Weighted percentage contributions'),
        svg('desc', {id:'chart-summary'}, description),
        svg('text', {x: 30, y: 26}, 'Contribution (percentage points)'),
        svg('line', {x1: 25, y1: 175, x2: 425, y2: 175, stroke: '#9cb1c9'}));
      const maximum = Math.max(1, ...parts.map(item => item.contribution));
      for (const [i, item] of parts.entries()) {
        const x = 65 + i * 130, size = 110 * item.contribution / maximum;
        graph.append(svg('rect', {class:'uncertainty-bar', x, y:175-size, width:55, height:size}),
          svg('text', {x:x+27, y:168-size, 'text-anchor':'middle'}, format(item.contribution) + '%'),
          svg('text', {x:x+27, y:200, 'text-anchor':'middle'}, item.label));
      }
      byId('diagram').dataset.model = 'percentage';
      const drawing = byId('staircase');
      drawing.toggleAttribute('hidden', false);
      drawing.replaceChildren(svg('text', {x:26, y:52, class:'exponent-heading'}, 'X² ÷ (Y²Z)'),
        ...parts.map((item, i) => svg('text', {x:26, y:90+i*27},
          item.label + ': exponent ' + item.exponent + ' → weight ' + Math.abs(item.exponent))));
      finish(['≈ ' + format(percent) + '%'], [description, 'First-order total = '+parts.map(p=>format(p.contribution)+'%').join(' + ')+' = '+format(percent)+'%.',
        'For independent positive hard bounds, low uses smaller X and larger Y,Z; high reverses these. The normalized exact interval is ['+format(relative.lower)+', '+format(relative.upper)+'].'],
        'Exponent signs tell direction. Their magnitudes set the worst-case weights.');
      text('legend', 'Each bar shows the weighted contribution of one input.');
      text('observation', 'If these percentages are independent hard bounds on positive inputs: normalized A/A₀ ∈ [' +
        format(relative.lower) + ', ' + format(relative.upper) + ']. No nominal magnitude was supplied.');
      table('Input', 'Input (%)', parts.map(item => [item.label, format(item.value), format(item.contribution)]), 'Contribution (%)');
    }

    function render(item, state, values) {
      const model = item.model;
      const typed = id => {
        const {unit} = item.inputs.find(input => input.id === id);
        const entered = /^(?:\d+)(?:\.(\d{1,15}))?$/.exec(values[id]);
        return {value: Number(values[id]), unit,
          policy: entered ? {mode:'decimal', digits: entered[1]?.length ?? 0} : {mode:'shortest'}};
      };
      const substitutions = byId('substitution');
      typeset(substitutions, labels[model][1], typedValues(model, typed));
      if (model === 'circle') {
        const circumference = document.createElement('div');
        typeset(circumference, 'uncPerimeter', {length: typed('radius')});
        substitutions.append(circumference);
      }
      byId('staircase').toggleAttribute('hidden', true);
      if (model === 'circle' || model === 'disc') circles(state, item, values);
      else if (model === 'percentage') weighted(state);
      else electrical(state, model);
      text('givens', givens(item, values));
      text('plot-value', '');
    }
    return Object.freeze({render});
  }
  return Object.freeze({labels, create, givens});
})();
