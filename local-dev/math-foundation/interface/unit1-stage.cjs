/* Add Unit 1 links to an isolated overlay. The tracked portal stays unchanged. */
const portalPages = Object.freeze([
  'unit-01.html', 'unit-01-study-guide.html', 'unit-01-assignments-v210.html', 'unit-01-numericals.html',
  'textbook-exercise-status-v216.html', 'textbook-resource-finder.html', 'slo-study-finder.html'
]);
const discoveryPages = [
  'portal/index.html', 'portal/exam-quick-access.html', 'portal/unit-01-descriptive.html',
  'portal/simulations.html', 'student-guide.html'
];
const prototypePath = 'local-dev/math-foundation/interface/';
const releasePath = 'numerical-laboratory/interface/';
const sections = {
  example: 'Worked examples', assignment: 'In-chapter assignments', exercise: 'End-of-unit numericals'
};
const assignmentCrosswalk = {'assignment-1-1': 'AS01', 'assignment-1-2': 'AS02', 'assignment-1-3': 'AS03'};
const numericalCrosswalk = {
  'problem-01': ['NP01', true], 'problem-04': ['NP03'], 'problem-05': ['NP04'],
  'problem-06': ['NP05'], 'problem-07': ['NP08'], 'problem-08': ['EX04', true]
};
const studyCrosswalk = {
  'estimating': [['EX01', true]], 'derivation': [['EX02']],
  'propagation': [['EX03', true], ['EX04', true]]
};
const escape = text => String(text).replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

function appendAfter(html, anchor, insertion) {
  const index = html.indexOf(anchor);
  if (index < 0 || html.indexOf(anchor, index + anchor.length) !== -1) throw Error('Missing or ambiguous integration anchor: ' + anchor);
  const end = index + anchor.length;
  return html.slice(0, end) + insertion + html.slice(end);
}

function createOverlay(records, read, {review = true} = {}) {
  if (records.length === 0) return new Map();
  const route = '../' + (review ? prototypePath : releasePath);
  const source = new Map(records.map(record => [record.source.id, record]));
  const link = (record, label) => '<a data-lab-source="' + record.source.id + '" href="' + route + '#' +
    record.id + '"' + (label === 'Explore Interactively' ? ' aria-label="' + escape(label + ' — ' + record.title) + '"' : '') +
    '>' + escape(label || record.title) + '</a>';
  const catalogue = href => '<a data-unit1-lab href="' + route + (href || '') + '">Open the Numerical Laboratory</a>';
  const section = kinds => '<section class="unit1-lab-links" aria-labelledby="unit1-lab-title">' +
    '<h2 id="unit1-lab-title">Unit 1 Numerical Laboratory</h2>' +
    (review ? '<p role="note">Private review preview. Activities require teacher approval before student release.</p>' : '') +
    '<p>' + catalogue() + '</p>' + kinds.map(kind => {
      const matching = records.filter(record => record.kind === kind);
      return matching.length ? '<h3>' + sections[kind] + '</h3><ul>' +
        matching.map(record => '<li>' + link(record) + '</li>').join('') + '</ul>' : '';
    }).join('') + '</section>';
  function direct(html, anchor, mappings, tag) {
    const links = mappings.map(([suffix, related]) => {
      const record = source.get('PHYS11-U01-' + suffix);
      return record ? link(record, related ? 'Explore related textbook activity: ' + record.title : 'Explore Interactively') : '';
    }).filter(Boolean);
    if (!links.length) return html;
    const marker = 'id="' + anchor + '"';
    const start = html.indexOf(marker);
    const endHeading = html.indexOf('</' + tag + '>', start);
    if (start < 0 || endHeading < 0 || html.indexOf(marker, start + marker.length) !== -1)
      throw Error('Missing or ambiguous solution anchor: ' + anchor);
    return html.slice(0, endHeading + 5) + '<p class="unit1-lab-direct">' + links.join(' · ') + '</p>' +
      html.slice(endHeading + 5);
  }

  const paths = new Map();
  for (const name of portalPages) {
    const relative = 'portal/' + name;
    let html = read(relative);
    if (name === 'unit-01.html') {
      html = appendAfter(html, '<h2>Start learning</h2>', section(Object.keys(sections)));
    } else if (name === 'unit-01-assignments-v210.html') {
      for (const [anchor, suffix] of Object.entries(assignmentCrosswalk)) html = direct(html, anchor, [[suffix]], 'h2');
    } else if (name === 'unit-01-numericals.html') {
      html = appendAfter(html, '</h1>', section(['example', 'exercise']));
      for (const [anchor, mapping] of Object.entries(numericalCrosswalk)) html = direct(html, anchor, [mapping], 'h2');
    } else if (name === 'unit-01-study-guide.html') {
      for (const [anchor, mappings] of Object.entries(studyCrosswalk)) html = direct(html, anchor, mappings, 'h3');
      html = appendAfter(html, '</h1>', section(['example']));
    } else if (name === 'textbook-exercise-status-v216.html') {
      const marker = '<section class="unit-panel" id="unit-1" data-unit="1" aria-labelledby="unit-1-title">';
      html = appendAfter(html, marker, section(['exercise']));
    } else {
      html = appendAfter(html, '</h1>', section(name === 'slo-study-finder.html' ? ['example'] : Object.keys(sections)));
    }
    html = appendAfter(html, '<head>', '<link rel="stylesheet" href="' + route + 'stage-links.css">');
    paths.set(relative, html);
  }
  if (!review) {
    addDiscovery(paths, read, route);
    return paths;
  }
  const navigation = 'shared/navigation.js';
  const scopedAnchor = "if(unit.unit===1){\n      [";
  const nav = read(navigation);
  const drawerLink = {id: 'numerical-lab-unit1', category: 'PRACTISE',
    title: 'Unit 1 · Numerical Laboratory', href: route, access:'public-link'};
  paths.set(navigation, appendAfter(nav, scopedAnchor, '\n        ' + JSON.stringify(drawerLink) + ','));
  return paths;
}

function addDiscovery(paths, read, route) {
  const title = 'Unit 1 Numerical Laboratory';
  const lab = (href = route) => '<a data-unit1-lab href="' + href + '">' + title + '</a>';
  const [dashboard, exam, descriptive, simulations, guide] = discoveryPages;
  let portal = read(dashboard);
  const historicalGuestAnchor = '<div class="public-demo">';
  const signInFirst = '<a class="psn-workspace-tab" data-enrolled-navigation data-workspace-tab="learn"';
  if (!portal.includes(signInFirst)) {
    // Frozen historical authoring inputs must reproduce their original bytes.
    // A new release cannot ship this layout: the final archive is gated separately.
    portal = replaceOnce(portal, historicalGuestAnchor,
      '<p class="privacy-inline-note">' + lab() + ' · Public Learn and Explore activities</p>' + historicalGuestAnchor);
  } else if (portal.includes(historicalGuestAnchor)) {
    throw Error('Sign-in-first portal contains a stale guest learning anchor.');
  }
  portal = appendAfter(portal, '<h2 class="section-title" id="student-top" data-workspace-panel="overview">Your learning home</h2>',
    '<p class="hub-explanation" data-workspace-panel="overview">' + lab() + ' · Explore interactive worked solutions</p>');
  paths.set(dashboard, portal);
  paths.set(exam, appendAfter(read(exam),
    '<li><a href="./unit-01-numericals.html">Ten worked numerical problems <span aria-hidden="true">↗</span></a></li>',
    '<li>' + lab() + '</li>'));
  paths.set(descriptive, appendAfter(read(descriptive), '</h1>',
    '<p>Explore measurement and uncertainty in the ' + lab() + '.</p>'));
  let library = replaceOnce(read(simulations),
    'hidden aria-label="Unit 1 study alternatives"><strong>Unit 1 study alternatives:</strong> No original interactive simulation or enhanced learning lab is currently mapped to Unit 1.',
    'aria-label="Unit 1 Numerical Laboratory"><strong>Numerical learning:</strong> ' + lab() +
      ' offers interactive worked examples, assignments and end-of-unit numericals. Unit 1 has no mapped standalone simulation.');
  library = replaceOnce(library, "unit1NextSteps.hidden=!(u==='1'&&!filtered.length&&!matchingLabs.length);",
    "unit1NextSteps.hidden=Boolean(u&&u!=='1');");
  paths.set(simulations, library);
  paths.set(guide, appendAfter(read(guide), '<a href="portal/unit-01.html">Open Learning Desk</a>',
    lab(releasePath)));

  const catalogPath = 'portal/learning-catalog.json';
  const catalog = JSON.parse(read(catalogPath));
  const unit = catalog.grades.find(grade => grade.grade === 11)?.units.find(unit => unit.unit === 1);
  const id = 'numerical-lab-unit1';
  if (!Array.isArray(unit?.resourceIds) || unit.resourceIds.includes(id) ||
      catalog.resources.some(resource => resource.id === id)) throw Error('Unexpected Unit 1 catalogue registration.');
  unit.resourceIds.unshift(id);
  catalog.resources.push({id, title, category:'EXPLORE', kind:'numerical-laboratory', href:route,
    public:true, external:false, access:'public-link',
    description:'Learn and Explore with interactive textbook numericals for Grade XI Physics, Unit 1.'});
  paths.set(catalogPath, JSON.stringify(catalog, null, 2) + '\n');
}

function replaceOnce(html, anchor, replacement) {
  const marked = appendAfter(html, anchor, replacement);
  const start = marked.indexOf(anchor);
  return marked.slice(0, start) + marked.slice(start + anchor.length);
}

module.exports = {createOverlay, portalPages, prototypePath, releasePath, replaceOnce};
