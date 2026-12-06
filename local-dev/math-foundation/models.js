const LabModels = (() => {
  function read(raw, min, max, label) {
    if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).trim() === '' ||
        !Number.isFinite(Number(raw)) || Number(raw) < min || Number(raw) > max)
      throw RangeError(label + ' must be a number from ' + min + ' to ' + max + '.');
    return Number(raw);
  }
  const energyAt = (mass, speed) => mass * speed ** 2 / 2;
  const powerAt = (resistance, current) => resistance * current ** 2;
  const referenceMass = 2.4;
  const maxSpeed = 12;
  const maxMass = 10;
  function energy(m, v) {
    const mass = read(m, 0.1, maxMass, 'Mass');
    const speed = read(v, 0, maxSpeed, 'Speed');
    const curve = forMass => Array.from({length: maxSpeed * 4 + 1}, (_, i) => [i / 4, energyAt(forMass, i / 4)]);
    const result = energyAt(mass, speed);
    const reference = energyAt(referenceMass, speed);
    return {mass, speed, square: speed ** 2, result, reference, referenceMass,
      ratio: reference === 0 ? null : result / reference,
      curve: curve(mass), referenceCurve: curve(referenceMass),
      fixedBounds: [0, maxSpeed, energyAt(maxMass, maxSpeed)],
      autoBounds: [0, maxSpeed, energyAt(Math.max(mass, referenceMass), maxSpeed)]};
  }
  function power(i, d) {
    const current = read(i, 0.1, 8, 'Current');
    const spread = read(d, 0, 1, 'Absolute uncertainty');
    if (spread > current) throw RangeError('For this positive-current model, uncertainty must not exceed current.');
    const resistance = 6;
    const result = powerAt(resistance, current);
    const fraction = spread / current;
    // Include a visible neighbourhood when a zero uncertainty collapses the interval.
    const margin = Math.max(current * 0.15, spread);
    const min = Math.max(0, current - margin), max = current + margin;
    const curve = Array.from({length: 49}, (_, i) => {
      const x = min + (max - min) * i / 48;
      return [x, powerAt(resistance, x)];
    });
    return {current, spread, resistance, result, curve, fraction, firstOrder: 2 * resistance * current * spread,
      lower: powerAt(resistance, current - spread), upper: powerAt(resistance, current + spread),
      withinLimit: fraction <= 0.1 + 4 * Number.EPSILON};
  }
  const gravityLimits = Object.freeze({
    mass: Object.freeze([30, 150]),
    rise: Object.freeze([0, 8]),
    gravity: Object.freeze([8, 12])
  });
  function gravitational(m, h, g, baseline) {
    const mass = read(m, ...gravityLimits.mass, 'Mass');
    const rise = read(h, ...gravityLimits.rise, 'Vertical rise');
    const gravity = read(g, ...gravityLimits.gravity, 'Gravitational acceleration');
    const referenceMass = read(baseline.mass, ...gravityLimits.mass, 'Reference mass');
    const referenceGravity = read(baseline.gravity, ...gravityLimits.gravity, 'Reference gravity');
    const referenceRise = read(baseline.rise, ...gravityLimits.rise, 'Reference rise');
    const weight = mass * gravity;
    const referenceWeight = referenceMass * referenceGravity;
    const maxRise = gravityLimits.rise[1];
    return {mass, rise, gravity, weight, referenceWeight, referenceRise,
      result: weight * rise, referenceResult: referenceWeight * referenceRise,
      fixedBounds: [0, maxRise, gravityLimits.mass[1] * gravityLimits.gravity[1] * maxRise]};
  }
  return Object.freeze({energy, power, gravitational, gravityLimits, referenceMass, maxSpeed, maxMass});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LabModels;
