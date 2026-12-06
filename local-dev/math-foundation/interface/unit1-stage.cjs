/* Add Unit 1 links to an isolated overlay. The tracked portal stays unchanged. */
const portalPages = Object.freeze([
  'unit-01.html', 'unit-01-study-guide.html', 'unit-01-assignments-v210.html', 'unit-01-numericals.html',
  'textbook-exercise-status-v216.html', 'textbook-resource-finder.html', 'slo-study-finder.html'
]);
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
  const navigation = 'shared/navigation.js';
  const scopedAnchor = "if(unit.unit===1){\n      [";
  const nav = read(navigation);
  const drawerLink = {id: 'numerical-lab-unit1', category: 'PRACTISE',
    title: 'Unit 1 · Numerical Laboratory', href: route, access:'public-link'};
  paths.set(navigation, appendAfter(nav, scopedAnchor, '\n        ' + JSON.stringify(drawerLink) + ','));
  return paths;
}

module.exports = {createOverlay, portalPages, prototypePath, releasePath};
