const LabModels = (() => {
  function read(raw, min, max, label) {
    if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).trim() === '' ||
        !Number.isFinite(Number(raw)) || Number(raw) < min || Number(raw) > max)
      throw RangeError(label + ' must be a number from ' + min + ' to ' + max + '.');
    return Number(raw);
  }
  const energyAt = (mass, speed) => mass * speed ** 2 / 2;
  const powerAt = (resistance, current) => resistance * current ** 2;
  function energy(m, v) {
    const mass = read(m, 0.1, 10, 'Mass');
    const speed = read(v, 0, 12, 'Speed');
    const curve = Array.from({length: 49}, (_, i) => [i / 4, energyAt(mass, i / 4)]);
    return {mass, speed, square: speed ** 2, result: energyAt(mass, speed), curve};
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
  return Object.freeze({energy, power});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LabModels;
