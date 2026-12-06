/* Pure bounded-measurement and first-order worst-case models for the Unit 1 review. */
const LabUncertainty = (() => {
  const parameter = (id, label, unit, min, max, step) => Object.freeze({id, label, unit, min, max, step});
  const circle = (unit, max) => Object.freeze([
    parameter('radius', 'Radius', unit, 0.1, max, 0.1),
    parameter('radiusError', 'Radius uncertainty', unit, 0, max / 3, 0.01)
  ]);
  const inputs = Object.freeze({
    circle: circle('m', 30),
    disc: circle('cm', 10),
    resistance: Object.freeze([
      parameter('voltage', 'Voltage', 'V', 0.1, 20, 0.1), parameter('voltageError', 'Voltage uncertainty', 'V', 0, 3, 0.01),
      parameter('current', 'Current', 'A', 0.1, 10, 0.1), parameter('currentError', 'Current uncertainty', 'A', 0, 3, 0.001)
    ]),
    percentage: Object.freeze(['X', 'Y', 'Z'].map(letter =>
      parameter('percent' + letter, letter + ' uncertainty', '%', 0, 20, 0.1))),
    electrical: Object.freeze([
      parameter('resistor', 'Resistance', 'ohm', 0.1, 40, 0.1), parameter('resistorError', 'Resistance uncertainty', 'ohm', 0, 8, 0.01),
      parameter('current', 'Current', 'A', 0.1, 10, 0.1), parameter('currentError', 'Current uncertainty', 'A', 0, 3, 0.01)
    ])
  });

  function measurement(value, delta, name, positiveLower = false) {
    if (delta > value || (positiveLower && delta === value))
      throw RangeError(name + ' uncertainty must ' + (positiveLower ? 'be smaller than' : 'not exceed') + ' its nominal value.');
    return {value, delta, fraction: delta / value, lower: value - delta, upper: value + delta};
  }

  function powerProduct(factors, coefficient = 1) {
    const evaluate = key => factors.reduce((p, [measured, power]) => p * measured[key(measured, power)] ** power, coefficient);
    const value = evaluate(() => 'value');
    const fraction = factors.reduce((total, [m, exponent]) => total + Math.abs(exponent) * m.fraction, 0);
    return {value, fraction, delta: value * fraction,
      lower: evaluate((_, exponent) => exponent >= 0 ? 'lower' : 'upper'),
      upper: evaluate((_, exponent) => exponent >= 0 ? 'upper' : 'lower')};
  }

  function convertLength(value, from, to, power = 1) {
    const metres = {m: 1, cm: 0.01};
    return value * (metres[from] / metres[to]) ** power;
  }

  function formal(value, delta) {
    if (delta === 0) return String(Number(value.toPrecision(8))) + ' ± 0';
    const exponent = Math.floor(Math.log10(delta));
    const digits = delta / 10 ** exponent < 3 ? 2 : 1;
    // Find the last place from the significant-digit result, accounting for carry.
    const [coefficient, power] = delta.toExponential(digits - 1).split('e');
    const place = Number(power) - (coefficient.split('.')[1]?.length || 0);
    const rounded = Number(delta.toPrecision(digits));
    if (place > 0) {
      const factor = 10 ** place;
      return String(Math.round(value / factor) * factor) + ' ± ' + rounded;
    }
    return value.toFixed(-place) + ' ± ' + rounded.toFixed(-place);
  }

  function geometry(values, asDisc) {
    const radius = measurement(values.radius, values.radiusError, 'Radius');
    const unit = asDisc ? 'cm' : 'm';
    const metres = measurement(convertLength(radius.value, unit, 'm'), convertLength(radius.delta, unit, 'm'), 'Radius');
    const row = (name, symbol, exponent, scale, pi = Math.PI) => {
      const derived = powerProduct([[metres, exponent]], scale * pi);
      for (const field of ['value', 'delta', 'lower', 'upper']) derived[field] = convertLength(derived[field], 'm', unit, exponent);
      return {...derived, name, symbol, unit: unit + (exponent === 2 ? '²' : ''), exponent};
    };
    const shapes = [['Area', 'A', 2, 1]];
    if (!asDisc) shapes.push(['Circumference', 'C', 1, 2]);
    return {radius, unit, metres, rows: shapes.map(shape => row(...shape)),
      comparison: shapes.map(shape => row(...shape, 3.14)),
      showLinearArea: radius.fraction <= 0.1 + Number.EPSILON};
  }

  function calculate(model, raw) {
    const values = Object.fromEntries(inputs[model].map(({id, label, min, max}) => {
      const entry = raw[id];
      const value = Number(entry);
      if ((typeof entry !== 'number' && typeof entry !== 'string') || String(entry).trim() === '' ||
          !Number.isFinite(value) || value < min || value > max)
        throw RangeError(label + ' must be a number from ' + min + ' to ' + max + '.');
      return [id, value];
    }));
    if (model === 'circle' || model === 'disc') return geometry(values, model === 'disc');
    if (model === 'percentage') {
      const exponents = [2, -2, -1];
      const parts = Object.values(values).map((value, i) => ({
        label: 'XYZ'[i], value, exponent: exponents[i], contribution: value * Math.abs(exponents[i])
      }));
      const relative = powerProduct(parts.map(({value, exponent}) => [measurement(1, value / 100, 'Fraction'), exponent]));
      return {parts, relative, percent: parts.reduce((sum, item) => sum + item.contribution, 0)};
    }
    const quotient = model === 'resistance';
    const current = measurement(values.current, values.currentError, 'Current', quotient);
    const other = quotient
      ? measurement(values.voltage, values.voltageError, 'Voltage')
      : measurement(values.resistor, values.resistorError, 'Resistance');
    const result = powerProduct([[other, 1], [current, quotient ? -1 : 2]]);
    return {current, other, result, unit: quotient ? 'Ω' : 'W', symbol: quotient ? 'R' : 'P'};
  }

  return Object.freeze({inputs, calculate, formal});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LabUncertainty;
