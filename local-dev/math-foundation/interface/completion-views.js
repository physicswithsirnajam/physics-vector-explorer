'use strict';

const LabCompletionViews = (() => {
  function scientific(value, decimals = 5) {
    const [mantissa, power] = value.toExponential(decimals).split('e').map(Number);
    return mantissa + ' × 10' + superscript(power);
  }
  function superscript(value) {
    return String(value).replace(/./g, char => ({'-': '⁻', '.': '·'}[char] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[char]));
  }
  function givens(item, selected) {
    return item.inputs.map(({id, label, unit}) => label + ' = ' + selected[id] + (unit === 'exponent' ? '' : ' ' + unit)).join(' · ');
  }

  function create(byId, typeset, chart) {
    const {svg, table} = chart;
    const text = (id, value) => { byId(id).textContent = value; };
    const tuple = vector => '(' + vector.map(value => String(value).replace('-', '−')).join(', ') + ')';
    const symbols = {l: 'ℓ', angle: 'θ', rho: 'ρ', constant: '2'};
    function units(vector, labels) {
      return vector.map((power, index) => !power ? '' : labels[index] + (power === 1 ? '' : superscript(power)))
        .filter(Boolean).join(' ') || 'dimensionless';
    }
    function dimensional(item, state, selected, method) {
      const {rows, active} = state;
      text('givens', givens(item, selected));
      text('plot-value', '');
      text('legend', 'M = mass, L = length, T = time. Each tuple lists the exponents in that order.');
      text('observation', 'Add the contribution vectors. A denominator contributes negative powers.' +
        (active.target ? ' A dimensional match is necessary for a correct equation.' : ''));
      text('diagram-caption', active.label + ' · ' + tuple(active.result) +
        (active.target ? ' · target ' + tuple(active.target) : ''));
      const targetText = row => row.target ? (row.matches ? 'Matches' : 'Mismatch') : 'Computed';
      const answer = item.model === 'acceleration' ? active.label + ' · ' + targetText(active)
        : item.model === 'drag' ? units(active.result, ['kg', 'm', 's'])
        : rows.map(row => row.label + ': ' + units(row.result, ['M', 'L', 'T']) +
          (row.target ? ' · ' + targetText(row) : '')).join(' · ');
      text('result', answer + (item.model === 'pendulum' && active.matches
        ? ' · T scales as √(ℓ/g), with a dimensionless amplitude factor.' : ''));
      const source = byId('substitution');
      if (method.substitution) {
        typeset(source, method.substitution, Object.fromEntries(method.slots.map(id =>
          [id, {value: Number(selected[id]), unit: '1', policy: {mode:'shortest'}}])));
      } else text('substitution', active.label + ' → ' + tuple(active.result) + ' compared with ' + tuple(active.target));
      const equations = rows.map(row => {
        const line = document.createElement('div');
        line.textContent = row.label + ': ' + row.contributions.map(term => tuple(term.value)).join(' + ') + ' = ' + tuple(row.result);
        return line;
      });
      byId('intermediate').replaceChildren(...equations);
      const terms = active.contributions.map(term => [(symbols[term.symbol] || term.symbol) +
        (term.symbol === 'angle' ? ' (dimensionless)' : ' × power ' + String(term.power)), tuple(term.value), tuple(term.base)]);
      table('Term or expression', 'Exponents (M, L, T)', [
        ...terms, ...rows.map(row => [row.label, tuple(row.result), targetText(row)]),
        ...(active.target ? [['Target', tuple(active.target), 'Reference']] : [])
      ], 'Base exponents or check');
      byId('graph').toggleAttribute('hidden', true);
      byId('graph').replaceChildren();
    }
    function render(item, state, selected) {
      const method = LabUnit1Methods.methods[item.model];
      if (method.dimensional) {
        dimensional(item, state, selected, method);
        return;
      }
      const typed = value => ({value, unit: '1', policy: {mode: 'shortest', scientific: true}});
      typeset(byId('substitution'), method.substitution, {left: typed(state.left), right: typed(state.right)});
      text('givens', givens(item, selected));
      text('diagram-caption', method.labels[0] + ' ' + scientific(state.left) + ' · ' +
        method.labels[1] + ' ' + scientific(state.right));
      text('intermediate', scientific(state.left) + (method.product ? ' × ' : ' ÷ ') + scientific(state.right) +
        ' gives ' + scientific(state.result) + '. ' + ({computer: 'Seconds cancel, leaving operations.',
          heartbeat: 'Seconds cancel, leaving beats.', proton: 'Kilograms cancel in the mass ratio.',
          solar: 'Kilometres cancel in the diameter ratio.'}[item.model]));
      text('result', '≈ ' + scientific(state.result, 2) + ' ' + method.quantity);
      text('plot-value', '');
      text('legend', 'Positions show powers of ten. Equal horizontal distances represent equal multiplicative factors.');
      text('observation', 'Selected order of magnitude: 10' + superscript(state.order) +
        '. Nearest decade switches at √10 ≈ 3.16 times the lower power of ten.');
      const lo = Math.min(state.order, state.reference.order) - 1;
      const hi = Math.max(state.order, state.reference.order) + 1;
      const x = power => 44 + 362 * (power - lo) / (hi - lo);
      const graph = byId('graph');
      graph.replaceChildren(
        svg('title', {id:'chart-name'}, 'Powers-of-ten comparison'),
        svg('desc', {id:'chart-summary'}, 'Selected ' + scientific(state.result) +
          ', original ' + scientific(state.reference.result) + '. Horizontal axis is log base ten.'),
        ...[['Selected', state.result, 74, 'nominal'], ['Original', state.reference.result, 129, 'endpoint-marker']]
          .flatMap(([label, result, y, style]) => [
            svg('text', {x:44, y:y-22}, label),
            svg('line', {x1:44, x2:406, y1:y, y2:y, stroke:'#a3b6ca'}),
            svg('circle', {cx:x(Math.log10(result)), cy:y, r:6, class:style})
          ]),
        ...[lo, lo+Math.floor((hi-lo)/2), hi].map(power => svg('text',
          {x:x(power), y:173, 'text-anchor':'middle'}, '10' + superscript(power)))
      );
      table('Comparison', method.quantity[0].toUpperCase() + method.quantity.slice(1),
        [['Selected', scientific(state.result), '10' + superscript(state.order)],
          ['Original', scientific(state.reference.result), '10' + superscript(state.reference.order)]], 'Nearest decade');
    }
    return {render};
  }
  return {create, givens};
})();
