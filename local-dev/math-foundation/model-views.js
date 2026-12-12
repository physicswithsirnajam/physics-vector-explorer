/* Shared scientific plots, accessible tables and typed calculation views. */
const LabModelViews = (() => {
  function create(byId, typeset, fixedScale = () => byId('fixed-scale').checked) {
    const quantity = (value, unit) => ({value, unit, policy:{mode:'shortest'}});
    function display(value, unit) {
      const q = LabMath.format(value, unit, {digits:5});
      // Remove insignificant trailing zeros only for plot and result labels.
      return (q.rounded ? '≈ ' : '') + Number(q.coefficient) +
        (q.exponent === null ? '' : ' × 10^(' + q.exponent + ')') + (q.unit ? ' ' + q.unit : '');
    }
    function svg(tag, attrs, content) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      if (content !== undefined) el.textContent = content;
      return el;
    }
    function plot(series, markers, bounds, xUnit, yUnit, summary, left = 57, tickLabel = value => display(value,'1')) {
      const graph = byId('graph');
      const [xmin, xmax, ymax] = bounds;
      const X = x => left + (x - xmin) * (417 - left) / (xmax - xmin);
      const Y = y => 175 - y * 150 / ymax;
      graph.replaceChildren(svg('title',{id:'chart-name'},byId('plot-title').textContent),
        svg('desc',{id:'chart-summary'}, summary));
      for (let i = 0; i <= 4; i++) {
        const x = xmin + (xmax - xmin) * i / 4, y = ymax * i / 4;
        graph.append(svg('line',{x1:X(x),x2:X(x),y1:25,y2:175,stroke:'#476569'}),
          svg('line',{x1:left,x2:417,y1:Y(y),y2:Y(y),stroke:'#476569'}),
          svg('text',{x:X(x),y:197,'text-anchor':'middle'},tickLabel(x)),
          svg('text',{x:left-7,y:Y(y)+4,'text-anchor':'end'},tickLabel(y)));
      }
      graph.append(svg('text',{x:left,y:15},yUnit),svg('text',{x:420,y:216,'text-anchor':'end'},xUnit));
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
      const fixed = fixedScale();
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
    function renderGravitational(s, {typed, original}) {
      const selected = {
        mass: typed(s.mass, 'kg', 'mass'),
        rise: typed(s.rise, 'm', 'rise'),
        gravity: typed(s.gravity, 'm/s²', 'gravity')
      };
      typeset(byId('substitution'), 'gravSub', selected);
      const intermediate = byId('intermediate');
      const weight = document.createElement('div');
      const work = document.createElement('div');
      const units = document.createElement('div');
      const weightValue = quantity(Number(s.weight.toPrecision(13)), 'N');
      typeset(weight, 'gravWeight', {weight: weightValue});
      typeset(work, 'gravWork', {weight: weightValue, rise: selected.rise});
      typeset(units, 'gravSI');
      intermediate.replaceChildren(weight, work, units);

      const energy = LabMath.format(s.result, 'J', {digits: 2, scientific: true});
      const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
      const exponent = String(energy.exponent).replace(/[0-9-]/g, digit => digit === '-' ? '⁻' : superscripts[digit]);
      byId('result').textContent = original ? '≈ ' + energy.coefficient + ' × 10' + exponent + ' J'
        : s.rise === 0 ? '0 J' : '≈ ' + display(s.result, 'J').replace(/^≈ /, '');
      const summary = 'The gradient is weight mg (J/m = N). Current slope ' + display(s.weight, 'N') +
        ', original slope ' + display(s.referenceWeight, 'N') + '. ' +
        (s.rise === 0 ? 'Zero vertical rise gives zero energy gain.' :
          'The selected point at ' + display(s.rise, 'm') + ' is ' + display(s.result, 'J') + '.');
      byId('legend').textContent = 'Solid line and circle: current estimate. Dashed line and square: original relationship and point. Fixed scales.';
      byId('observation').textContent = summary + ' At fixed mass and gravity, energy gain is directly proportional to vertical rise.';
      const maxRise = s.fixedBounds[1];
      plot([
        [[[0, 0], [maxRise, s.weight * maxRise]], 'current-line'],
        [[[0, 0], [maxRise, s.referenceWeight * maxRise]], 'reference-line']
      ], [[s.referenceRise, s.referenceResult, 'reference-marker'], [s.rise, s.result, 'nominal']],
      s.fixedBounds, 'Vertical rise (m)', 'Energy gain (J)', summary, 80);
      const heights = [...new Set([0, s.referenceRise, s.rise, maxRise / 2, maxRise])].sort((a, b) => a - b);
      table('Rise (m)', 'Current (J)', heights.map(h => [h, s.weight * h, s.referenceWeight * h]
        .map(value => display(value, '1'))), 'Original (J)');
    }

    function staircase(s) {
      const diagram = byId('staircase');
      const ground = 133, top = ground - 96 * s.rise / s.fixedBounds[1];
      const landing = 245;
      const profile = 'M18 ' + ground + ' H58' + Array.from({length: 6}, (_, i) =>
        ' V' + (ground + (top - ground) * (i + 1) / 6) + ' H' + (58 + (i + 1) * 28)).join('') + ' H285';
      diagram.replaceChildren(
        svg('line', {class: 'datum', x1: 15, y1: ground, x2: 365, y2: ground}),
        svg('path', {class: 'treads', d: profile, fill: 'none'}),
        svg('circle', {class: 'person', cx: landing + 8, cy: top - 32, r: 6}),
        svg('path', {class: 'person', d: 'M' + (landing + 8) + ' ' + (top - 25) +
          ' v13 m-8-6 l8-3 l8 5 m-8 4 l-7 12 m7-12 l7 12', fill: 'none'}),
        svg('text', {x: 18, y: 157}, 'Lower floor · reference level')
      );
      if (s.rise > 0) {
        diagram.append(
          svg('line', {class: 'datum', x1: 285, y1: top, x2: 365, y2: top}),
          svg('path', {class: 'dimension', d: 'M316 ' + top + ' V' + ground +
            (ground - top >= 13 ? ' m-4-5 l4 5 l4-5 M312 ' + (top + 5) + ' l4-5 l4 5' : ''), fill: 'none'}),
          svg('text', {x: 300, y: Math.max(22, top - 10)}, 'Δh')
        );
      } else {
        diagram.append(svg('text', {x: 288, y: ground - 12}, 'Zero rise'));
      }
    }

    return Object.freeze({energy: renderEnergy, power: renderPower, gravitational: renderGravitational, staircase, display, plot, table, svg});
  }
  return Object.freeze({create});
})();
