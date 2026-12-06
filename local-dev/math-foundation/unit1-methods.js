'use strict';

const LabUnit1Methods = (() => {
  const control = (id, label, unit, min, max, step = 1, discrete = false) =>
    ({id, label, unit, min, max, step, discrete});
  const exponent = (id, label, min, max) => control(id, label, 'exponent', min, max, 1, true);
  const dimensions = {
    m: [1, 0, 0], l: [0, 1, 0], angle: [0, 0, 0], g: [0, 1, -2], t: [0, 0, 1],
    v: [0, 1, -1], x: [0, 1, 0], a: [0, 1, -2], F: [1, 1, -2], r: [0, 1, 0],
    P: [1, -1, -2], rho: [1, -3, 0], h: [0, 1, 0], constant: [0, 0, 0]
  };
  const dimControl = (id, label, step = 1) => control(id, label, 'exponent', -3, 4, step, true);
  function expression(label, terms, target) {
    const contributions = terms.map(([symbol, power]) => ({
      symbol, power, base: dimensions[symbol],
      value: dimensions[symbol].map(dimension => dimension * power || 0)
    }));
    const result = [0, 1, 2].map(index => contributions.reduce((sum, term) => sum + term.value[index], 0));
    return {label, contributions, result, target: dimensions[target],
      matches: target ? result.every((value, index) => value === dimensions[target][index]) : null};
  }

  const day = 86400;
  const year = 365 * day;
  const methods = {
    computer: {
      inputs: [control('days', 'Duration', 'days', 0.25, 10, 0.25),
        exponent('intervalPower', 'Seconds per operation, power of ten', -22, -10)],
      quantity: 'operations', labels: ['Elapsed time (s)', 'Time per operation (s)'],
      factors: ({days, intervalPower}) => [days * day, 10 ** intervalPower],
      expression: 'estimateRate', substitution: 'estimateDivide'
    },
    heartbeat: {
      inputs: [control('years', 'Lifetime', 'years', 1, 125),
        control('rate', 'Average rate', 'beats/s', 0.25, 4, 0.05)],
      quantity: 'beats', labels: ['Elapsed time (s)', 'Average rate (beats/s)'],
      factors: ({years, rate}) => [years * year, rate], product: true,
      expression: 'estimateCount', substitution: 'estimateMultiply'
    },
    proton: {
      inputs: [exponent('samplePower', 'Bacterium mass, power of ten in kg', -19, -12),
        exponent('referencePower', 'Comparison particle mass, power of ten in kg', -30, -24)],
      quantity: 'proton-mass equivalents', labels: ['Bacterium mass (kg)', 'Comparison particle mass (kg)'],
      factors: ({samplePower, referencePower}) => [10 ** samplePower, 10 ** referencePower],
      expression: 'estimateMass', substitution: 'estimateDivide'
    },
    solar: {
      inputs: [exponent('solarPower', 'Solar diameter, power of ten in km', 3, 9),
        exponent('particlePower', 'Comparison diameter, power of ten in km', -18, -9)],
      quantity: 'comparison diameters', labels: ['Solar diameter (km)', 'Comparison diameter (km)'],
      factors: ({solarPower, particlePower}) => [10 ** solarPower, 10 ** particlePower],
      expression: 'estimateDiameter', substitution: 'estimateDivide'
    },
    pendulum: {
      inputs: [dimControl('massPower', 'Mass power a', 0.5), dimControl('lengthPower', 'Length power b', 0.5),
        dimControl('gravityPower', 'Gravity power d', 0.5)],
      expression: 'dimPendulum', substitution: 'dimPendulumSub', dimensional: true,
      slots: ['massPower', 'lengthPower', 'gravityPower'],
      rows: ({massPower, lengthPower, gravityPower}) => [expression('Period model',
        [['m', massPower], ['l', lengthPower], ['g', gravityPower], ['angle', 1]], 't')]
    },
    acceleration: {
      inputs: [control('option', 'Expression option', 'option', 1, 4, 1, true)],
      expression: 'dimAccel', dimensional: true,
      rows: () => [
        expression('(a) v/t²', [['v', 1], ['t', -2]], 'a'),
        expression('(b) v/x²', [['v', 1], ['x', -2]], 'a'),
        expression('(c) v²/t', [['v', 2], ['t', -1]], 'a'),
        expression('(d) v²/x', [['v', 2], ['x', -1]], 'a')
      ]
    },
    expressions: {
      inputs: [dimControl('velocityPower', 'Velocity power in (a)'), dimControl('timePower', 'Time power in (b)')],
      expression: 'dimExpr', substitution: 'dimExprSub', dimensional: true, slots: ['velocityPower', 'timePower'],
      rows: ({velocityPower, timePower}) => [
        expression('(a) Velocity quotient', [['v', velocityPower], ['a', -1], ['x', -1]]),
        expression('(b) Acceleration product', [['a', 1], ['t', timePower], ['constant', -1]])
      ]
    },
    drag: {
      inputs: [dimControl('radiusPower', 'Radius power in drag law'), dimControl('speedPower', 'Speed power in drag law')],
      expression: 'dimDrag', substitution: 'dimDragSub', dimensional: true, slots: ['radiusPower', 'speedPower'],
      rows: ({radiusPower, speedPower}) => [expression('Coefficient c', [['F', 1], ['r', -radiusPower], ['v', -speedPower]])]
    },
    pressure: {
      inputs: [dimControl('densityPower', 'Density power'), dimControl('gravityPower', 'Gravity power'),
        dimControl('depthPower', 'Depth power')],
      expression: 'dimPressure', substitution: 'dimPressureSub', dimensional: true,
      slots: ['densityPower', 'gravityPower', 'depthPower'],
      rows: ({densityPower, gravityPower, depthPower}) => [expression('Right-hand side',
        [['rho', densityPower], ['g', gravityPower], ['h', depthPower]], 'P')]
    }
  };

  function values(method, raw) {
    return Object.fromEntries(method.inputs.map(({id, label, min, max, step, discrete}) => {
      const value = Number(raw[id]);
      if (raw[id] == null || String(raw[id]).trim() === '' || !Number.isFinite(value) ||
          value < min || value > max || (discrete && !Number.isInteger((value - min) / step))) {
        throw new RangeError(label + ' must be from ' + min + ' to ' + max + (discrete ? ' in steps of ' + step : '') + '.');
      }
      return [id, value];
    }));
  }

  function calculate(id, raw, original) {
    const method = methods[id];
    const selected = values(method, raw);
    if (method.dimensional) {
      const rows = method.rows(selected);
      return {rows, selected, active: rows[selected.option ? selected.option - 1 : 0]};
    }
    function compare(inputs) {
      const [left, right] = method.factors(inputs);
      const result = method.product ? left * right : left / right;
      const [coefficient, power] = result.toExponential(11).split('e').map(Number);
      return {left, right, result, coefficient, power, order: Math.floor(Math.log10(result) + 0.5)};
    }
    return {...compare(selected), reference: compare(values(method, original))};
  }

  return Object.freeze({methods, calculate});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LabUnit1Methods;
