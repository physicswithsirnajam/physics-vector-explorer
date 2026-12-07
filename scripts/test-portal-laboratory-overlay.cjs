/* Code-only checks. This fixture carries no approved academic payload. */
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {createOverlay} = require('../local-dev/math-foundation/interface/unit1-stage.cjs');

const root = path.resolve(__dirname, '..');
const read = filename => readFileSync(path.join(root, filename), 'utf8');
const fixture = [{
  source:{id:'PHYS11-U01-EX01'}, kind:'example',
  id:'lab-phys11-u01-ex01', title:'Synthetic link fixture'
}];
const release = createOverlay(fixture, read, {review:false});
const url = '../numerical-laboratory/interface/';
const paths = [
  'portal/index.html', 'portal/exam-quick-access.html', 'portal/unit-01-descriptive.html',
  'portal/unit-01.html', 'portal/unit-01-study-guide.html', 'portal/unit-01-numericals.html',
  'portal/textbook-resource-finder.html', 'portal/slo-study-finder.html', 'portal/simulations.html'
];
for (const page of paths) {
  assert.ok(release.get(page).includes('href="' + url), page);
  assert.ok(!read(page).includes(url), 'Portal scope advertises an unavailable Lab: ' + page);
}
assert.ok(release.get('student-guide.html').includes('href="numerical-laboratory/interface/"'));
assert.ok(!release.get('portal/simulations.html').includes('or enhanced learning lab is currently mapped to Unit 1'));
const filename = 'portal/learning-catalog.json';
const baseline = JSON.parse(read(filename));
const catalog = JSON.parse(release.get(filename));
const lab = catalog.resources.pop();
assert.deepEqual([lab.kind, lab.category, lab.access, lab.href, lab.external],
  ['numerical-laboratory', 'EXPLORE', 'public-link', url, false]);
const unit = catalog.grades.find(grade => grade.grade === 11).units.find(unit => unit.unit === 1);
assert.equal(unit.resourceIds.shift(), lab.id);
assert.deepEqual(catalog, baseline, 'Preserve all other catalogue metadata and scope');
assert.equal(createOverlay([], read, {review:false}).size, 0);
const review = createOverlay(fixture, read);
for (const page of ['portal/index.html','portal/exam-quick-access.html','portal/simulations.html',filename,'student-guide.html']) {
  assert.ok(!review.has(page), 'Private review must not add discovery links to ' + page);
}
console.log('Scoped discovery, public catalogue integrity, private review isolation and existing links passed.');
