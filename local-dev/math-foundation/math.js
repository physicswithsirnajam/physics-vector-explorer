/* Only compiled IDs enter this API. Values are finite numbers in the declared unit. */
const LabMath = (() => {
  const namespace = 'http://www.w3.org/1998/Math/MathML';
  const units = Object.freeze({'1':'', kg:'kg', 'm/s':'m/s', 'm²/s²':'m²/s²', J:'J', A:'A',
    ohm:'Ω', W:'W', m:'m', cm:'cm', V:'V', 'm/s²':'m/s²', N:'N', '%':'%', mA:'mA'});
  function freezeTree(value) {
    if (value && typeof value === 'object') {
      Object.values(value).forEach(freezeTree);
      Object.freeze(value);
    }
  }
  if (typeof formulaCatalog !== 'undefined') freezeTree(formulaCatalog);
  function format(value, unit, {digits = 5, mode = 'significant', scientific = false} = {}) {
    if (!Number.isFinite(value) || !Object.hasOwn(units, unit)) throw RangeError('Invalid quantity');
    if (!Number.isInteger(digits) || digits > 15 ||
        (mode === 'decimal' ? digits < 0 : !['significant','shortest'].includes(mode) || digits < 1)) throw RangeError('Invalid precision');
    const n = Object.is(value, -0) ? 0 : value;
    const raw = mode === 'shortest' ? (scientific ? n.toExponential() : String(n))
      : scientific ? n.toExponential(mode === 'decimal' ? digits : digits - 1)
      : mode === 'decimal' ? n.toFixed(digits) : n.toPrecision(digits);
    const [coefficient, power] = raw.split('e');
    const exponent = power === undefined ? null : Number(power);
    const rounded = Math.abs(Number(raw) - n) > Number.EPSILON * Math.abs(n);
    const text = (rounded ? '≈ ' : '') + coefficient +
      (exponent === null ? '' : ' × 10^(' + exponent + ')') + (units[unit] ? ' ' + units[unit] : '');
    return {coefficient, exponent, rounded, unit: units[unit], text};
  }
  function node(name, ...children) {
    const el = document.createElementNS(namespace, name);
    el.append(...children);
    return el;
  }
  function numberToken(decimal) {
    return decimal.startsWith('-') ? node('mrow', node('mo', '−'), node('mn', decimal.slice(1))) : node('mn', decimal);
  }
  function quantity(q) {
    const row = node('mrow');
    if (q.rounded) row.append(node('mo', '≈'));
    row.append(numberToken(q.coefficient));
    if (q.exponent !== null) row.append(node('mo', '×'), node('msup', node('mn', '10'), numberToken(String(q.exponent))));
    if (q.unit) {
      const unit = node('mtext', '\u2009' + q.unit);
      row.append(unit);
    }
    return row;
  }
  function supportsMath() {
    const probe = node('mspace');
    probe.setAttribute('height', '27px');
    const math = node('math', probe);
    document.body.append(math);
    const supported = probe.getBoundingClientRect().height >= 26;
    math.remove();
    return supported;
  }
  function render(target, id, revision, values = {}, textOnly = false) {
    target.replaceChildren();
    if (!Object.hasOwn(formulaCatalog, id)) throw RangeError('Unknown formula');
    const formula = formulaCatalog[id];
    if (formula.revision !== revision || Object.keys(values).length !== Object.keys(formula.slots).length)
      throw RangeError('Unapproved revision or slot set');
    const numbers = Object.create(null);
    for (const [name, unit] of Object.entries(formula.slots)) {
      if (!Object.hasOwn(values, name) || values[name]?.unit !== unit) throw RangeError('Wrong slot: ' + name);
      numbers[name] = format(values[name].value, unit, values[name].policy);
    }
    if (textOnly) {
      target.textContent = formula.fallback.replace(/\{(\w+)\}/g, (_, key) => numbers[key].text);
      return;
    }
    function materialize(item) {
      if (typeof item === 'string') return document.createTextNode(item);
      if (Object.hasOwn(item, 'slot')) return quantity(numbers[item.slot]);
      const [name, attributes, children] = item;
      const el = node(name, ...children.map(materialize));
      for (const [attr, value] of Object.entries(attributes)) el.setAttribute(attr, value);
      return el;
    }
    const math = node('math', materialize(formula.tree));
    math.setAttribute('display', 'block');
    target.append(math);
  }
  return Object.freeze({format, render, supportsMath});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LabMath;
