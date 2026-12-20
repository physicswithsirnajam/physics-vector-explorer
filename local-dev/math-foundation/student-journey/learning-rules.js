/* Shared by the local-only browser fixture and the deterministic Node tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PsnJourneyRules = factory();
})(globalThis, function () {
  'use strict';
  const evidenceSteps = Object.freeze([
    Object.freeze(['predict', 'Prediction recorded', 1]),
    Object.freeze(['compare', 'Compared two model states', 1]),
    Object.freeze(['explain', 'Explained the result', 2]),
    Object.freeze(['transfer', 'Applied it to a new case', 2])
  ]);
  // Ordered latest results per prompt; latest submission never becomes a second item.
  function practiceStatus(history, unit) {
    const rows = [...new Map(history.filter(a => a.unit === unit).map(a => [a.id, a])).values()];
    const n = rows.length, c = rows.filter(a => a.ok).length;
    return { rows: rows.map(a => ({...a})), n, c, label: n < 2 ? 'Insufficient evidence' :
      c === n ? 'Promising practice evidence' : 'Review suggested' };
  }
  function suggestedUnit(units, history, dismissed) {
    return units.find(unit => !dismissed.has(unit) && practiceStatus(history, unit).label === 'Review suggested');
  }
  function nextPrompt(items, history, excludedId) {
    const eligible = items.filter(item => item.id !== excludedId);
    if (!eligible.length) return undefined;
    const last = item => history.findLastIndex(a => a.id === item.id);
    return eligible.reduce((best, item) => last(item) < last(best) ? item : best);
  }
  const award = (set, key) => { const next = new Set(set); next.add(key); return next; };
  function predict(before) { return award(before, 'predict'); }
  function observe(before, settings, value) {
    if (!before.has('predict') || (value !== 2 && value !== 4))
      return { evidence: before, settings };
    const updated = award(settings, value);
    return { evidence: updated.has(2) && updated.has(4) ? award(before, 'compare') : before, settings: updated };
  }
  function explain(before, correct) {
    if (!before.has('predict')) return { code:'prediction-required', evidence:before };
    if (!before.has('compare')) return { code:'comparison-required', evidence:before };
    if (correct !== true) return { code:'retry', evidence:before };
    return { code:'explained', evidence:award(before,'explain') };
  }
  function transfer(before, correct) {
    if (!before.has('predict') || !before.has('compare') || !before.has('explain')) return { code:'explanation-required', evidence:before, first:false };
    if (correct !== true) return { code:'retry', evidence:before, first:false };
    return { code:'transferred', evidence:award(before,'transfer'), first:!before.has('transfer') };
  }
  function achievement(evidence) {
    const points = evidenceSteps.reduce((score,[k,,weight]) => score + (evidence.has(k) ? weight : 0), 0);
    const model = evidence.has('predict') && evidence.has('compare') && evidence.has('explain');
    const applied = model && points === 6 && evidence.has('transfer');
    return { points, model, applied, milestone: applied ? 'Transfer demonstrated (demo mastery threshold)' :
      model ? 'Model explanation earned' : 'Gather evidence' };
  }
  return Object.freeze({evidenceSteps, practiceStatus, suggestedUnit, nextPrompt, predict, observe, explain, transfer, achievement});
});
