'use strict';

const LabCatalogue = (() => {
  const kinds = Object.freeze({
    example: 'Worked example',
    assignment: 'In-chapter assignment',
    exercise: 'End-of-unit numerical'
  });
  const modeDefinitions = Object.freeze({
    learn: {label: 'Learn', basis: 'original'},
    explore: {label: 'Explore', basis: 'exploration'},
    solve: {label: 'Solve'},
    test: {label: 'Test'},
    teacher: {label: 'Teacher'}
  });
  const fixtures = [
    {
      id: 'cart-energy', grade: 'XI', subject: 'Physics', unit: 'Mechanics fixture',
      topic: 'Kinetic energy', kind: 'example', title: 'Kinetic energy of a cart', model: 'energy',
      source: {id: 'synthetic-cart-v1', label: 'Original synthetic fixture', slo: []},
      review: 'Synthetic review only', publication: 'Development only', modes: ['learn', 'explore'],
      question: 'A 2.4 kg cart moves at 3 m/s along a straight track. Find its kinetic energy and predict what happens if its speed doubles.',
      objective: 'Distinguish the linear effect of mass from the squared effect of speed.',
      required: 'Kinetic energy in joules and the factor by which it changes when speed doubles.',
      concept: 'Kinetic energy measures the energy associated with motion. At a fixed speed, two carts of different masses can have different energies.',
      assumptions: 'Classical, nonrelativistic motion. Speed is a magnitude. The reference cart always has a mass of 2.4 kg.',
      interpretation: 'Doubling mass doubles the energy at the same speed. Doubling speed gives four times the energy at the same mass.',
      misconception: 'Doubling speed does not simply double the kinetic energy. Square the speed before multiplying by half the mass.',
      hints: ['Identify the cart’s mass and speed. Use kilograms and metres per second.',
        'Kinetic energy is one half times mass times the square of speed.',
        'Compare the squared speeds at the same mass. The factor of one half cancels in the ratio.'],
      inputs: [
        {id: 'mass', label: 'Cart mass', unit: 'kg', min: 0.1, max: LabModels.maxMass, step: 0.1, original: LabModels.referenceMass},
        {id: 'speed', label: 'Speed', unit: 'm/s', min: 0, max: LabModels.maxSpeed, step: 0.1, original: 3}
      ]
    },
    {
      id: 'resistor-power', grade: 'XI', subject: 'Physics', unit: 'Electric circuits fixture',
      topic: 'Power and uncertainty', kind: 'assignment', title: 'Power in a resistor', model: 'power',
      source: {id: 'synthetic-resistor-v1', label: 'Original synthetic fixture', slo: []},
      review: 'Synthetic review only', publication: 'Development only', modes: ['learn', 'explore'],
      question: 'An ideal 6 Ω resistor carries 2.00 A with a bounded uncertainty of ±0.10 A. Find its nominal power and compare the first-order uncertainty with the exact bounds.',
      objective: 'Compare a symmetric first-order estimate with the exact interval of a squared quantity.',
      required: 'Nominal power, first-order uncertainty within the teaching range, and the exact lower and upper powers.',
      concept: 'Power is proportional to current squared at fixed resistance. Equal current changes can produce unequal power changes.',
      assumptions: 'Resistance stays fixed at 6 Ω. Current is nonnegative, and the uncertainty is a bound. The first-order teaching range is up to 10% relative current uncertainty.',
      interpretation: 'The exact bounds can be asymmetric around the nominal power. The first-order estimate uses the local slope and is reported only within the teaching range.',
      misconception: 'Doubling the relative current uncertainty approximates the relative power uncertainty locally. It does not give the exact interval.',
      hints: ['Calculate power using the central current and the fixed resistance.',
        'Find the two current endpoints by subtracting and adding the absolute uncertainty.',
        'Apply the same squared-current formula to each endpoint. Compare with the slope-based estimate.'],
      inputs: [
        {id: 'current', label: 'Current', unit: 'A', min: 0.1, max: 8, step: 0.01, original: 2},
        {id: 'spread', label: 'Absolute uncertainty', unit: 'A', min: 0, max: 1, step: 0.01, original: 0.1}
      ]
    }
  ];

  function freeze(object) {
    Object.values(object).forEach(value => {
      if (value && typeof value === 'object') freeze(value);
    });
    return Object.freeze(object);
  }

  function extension(model) {
    if (typeof LabRotationPractice !== 'undefined' && Object.hasOwn(LabRotationPractice.models, model)) return LabRotationPractice.models[model];
    if (typeof LabMotionReview !== 'undefined' && Object.hasOwn(LabMotionReview.models, model)) return LabMotionReview.models[model];
    if (typeof LabVectorPilot !== 'undefined' && Object.hasOwn(LabVectorPilot.models, model)) return LabVectorPilot.models[model];
  }

  function calculate(item, values, baseline) {
    const extended = extension(item.model);
    if (extended) {
      for (const {id, label, min, max} of item.inputs) {
        const raw = values[id];
        const value = typeof raw === 'string' && raw.trim() ? Number(raw) : raw;
        if (!Number.isFinite(value) || value < min || value > max) {
          throw new RangeError(label + ' must be between ' + min + ' and ' + max + '.');
        }
      }
      return extended.calculate(values);
    }
    if (Object.hasOwn(LabUnit1Methods.methods, item.model)) return LabUnit1Methods.calculate(item.model, values, baseline);
    return Object.hasOwn(LabUncertainty.inputs, item.model)
      ? LabUncertainty.calculate(item.model, values)
      : LabModels[item.model](...item.inputs.map(input => values[input.id]), baseline);
  }

  function validate(records) {
    const ids = new Set(), sources = new Set();
    const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    for (const item of records) {
      const review = globalThis.PSNLabReviewUnits?.includes(item.unit);
      const originalPractice = item.source.type === 'independent_original_practice';
      const notesDerived = item.source.type === 'private_teacher_notes';
      const academic = item.source.type === 'original_nbf_textbook' || notesDerived;
      if (notesDerived && !review) throw new TypeError('Notes-derived activities require private review.');
      const statusOK = globalThis.PSNStudentRelease && !review ? item.source.teacherReviewRequired === false &&
        item.source.status === 'approved_for_publication' : item.source.teacherReviewRequired === true &&
        item.source.status === 'teacher_review_required';
      const sourceId = item.source.id;
      const sourceOK = originalPractice
        ? globalThis.PSNStudentRelease && !review && (
          item.unit === 'Unit 3' && /^phys11-u03-original-alt(0[1-9]|1[0-8])$/.test(sourceId) ||
          item.unit === 'Unit 4' && /^phys11-u04-original-alt(0[1-9]|1[0-9]|2[0-5])$/.test(sourceId) ||
          item.unit === 'Unit 5' && /^phys11-u05-original-alt0[12]$/.test(sourceId)) &&
          item.id === 'lab-' + sourceId && item.source.status === 'provisional_ai_reviewed' &&
          item.source.teacherReviewRequired === false && item.source.strictSummativeEligible === false &&
          item.modes.join(',') === 'learn,explore'
        : academic
        ? /^PHYS[0-9]{2}-U[0-9]{2}-(EX|AS|NP)[0-9]{2}$/.test(sourceId) &&
          item.id === 'lab-' + sourceId.toLowerCase() && statusOK
        : identifier.test(sourceId);
      if (typeof item.id !== 'string' || !identifier.test(item.id) || ids.has(item.id) ||
          typeof sourceId !== 'string' || !sourceOK ||
          sources.has(sourceId.toLowerCase()) || !Object.hasOwn(kinds, item.kind) ||
          (!extension(item.model) && !Object.hasOwn(LabUnit1Methods.methods, item.model) && !Object.hasOwn(LabUncertainty.inputs, item.model) &&
            (!Object.hasOwn(LabModels, item.model) || typeof LabModels[item.model] !== 'function')) ||
          !Array.isArray(item.source.slo) || !item.modes.includes('learn') ||
          new Set(item.modes).size !== item.modes.length ||
          !item.modes.every(mode => Object.hasOwn(modeDefinitions, mode)) ||
          new Set(item.inputs.map(input => input.id)).size !== item.inputs.length ||
          item.inputs.some(input => !/^[a-z][a-zA-Z0-9-]*$/.test(input.id) || !Number.isFinite(input.original) ||
            !Number.isFinite(input.min) || !Number.isFinite(input.max) ||
            !Number.isFinite(input.step) || input.step <= 0 || input.min >= input.max ||
            input.original < input.min || input.original > input.max ||
            (input.originalText !== undefined && (typeof input.originalText !== 'string' ||
              !/^[-+]?\d+(?:\.\d+)?$/.test(input.originalText) || Number(input.originalText) !== input.original)))) {
        throw new TypeError('Invalid numerical activity: ' + item.id);
      }
      const original = Object.fromEntries(item.inputs.map(input => [input.id, input.original]));
      calculate(item, original, original);
      ids.add(item.id);
      sources.add(sourceId.toLowerCase());
    }
    return freeze(records);
  }

  function filter(records, query, facets) {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return records.filter(item => Object.entries(facets).every(([key, value]) => !value || item[key] === value) &&
      terms.every(term => [item.title, item.grade, item.subject, item.unit, item.topic, kinds[item.kind],
        item.id, item.source.id, ...item.source.slo].some(text => text.toLowerCase().includes(term))));
  }

  return Object.freeze({records: validate([...(globalThis.PSNPrivateActivities || globalThis.PSNApprovedActivities || []), ...(globalThis.PSNAcademicOnly ? [] : fixtures)]), kinds, modes: freeze(modeDefinitions), filter, validate, calculate, extension});
})();
