/* Build an offline overlay from independently approved student projections only. */
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const modelById = Object.fromEntries(Object.entries({
  EX01:'gravitational', EX02:'pendulum', EX03:'resistance', EX04:'disc',
  AS01:'computer', AS02:'acceleration', AS03:'circle',
  NP01:'heartbeat', NP02:'expressions', NP03:'percentage', NP04:'drag',
  NP05:'pressure', NP06:'proton', NP07:'solar', NP08:'electrical'
}).map(([suffix, model]) => ['PHYS11-U01-' + suffix, model]));
const academicIds = Object.keys(modelById);
const Vm = require('node:vm');
const {createOverlay, releasePath, replaceOnce} = require('./unit1-stage.cjs');

const revisionPattern = /^[0-9a-f]{40}$/;
const digestPattern = /^[0-9a-f]{64}$/;
const interfaceFiles = ['catalogue.js', 'completion-views.js', 'interface.css', 'interface.js', 'stage-links.css', 'uncertainty-views.js'];
const foundationFiles = ['lab.css', 'catalog.js', 'math.js', 'model-views.js', 'models.js', 'uncertainty.js', 'unit1-methods.js'];
const sourceKeys = ['id', 'label', 'type', 'kind', 'textbookNumber', 'printedPages', 'wording', 'slo', 'assessment',
  'frameworkCognitiveLevels', 'cognitiveDemand', 'status', 'teacherReviewRequired', 'printedReference',
  'discrepancyFlags', 'strictSummativeEligible'];
const recordKeys = ['id', 'grade', 'subject', 'unit', 'topic', 'kind', 'title', 'source', 'model', 'modes',
  'question', 'required', 'originalGivens', 'inputs', 'objective', 'concept', 'assumptions', 'interpretation',
  'misconception', 'hints', 'sourceCommentary'];
const inputKeys = ['id', 'label', 'unit', 'step', 'min', 'max', 'original', 'originalText', 'discrete'];

function fields(value, allowed) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).every(key => allowed.includes(key));
}
function string(value) {
  return typeof value === 'string' && value.trim() && value.length <= 4000;
}

function readApprovedProjection(bytes, revision, digest) {
  if (!revisionPattern.test(revision) || !digestPattern.test(digest) ||
      createHash('sha256').update(bytes).digest('hex') !== digest) throw Error('Approval revision or projection digest does not match.');
  const file = JSON.parse(bytes);
  if (!fields(file, ['schema', 'revision', 'ownerReview', 'publicationRights', 'records']) ||
      file.schema !== 'psn-unit1-student-v1' || file.revision !== revision ||
      file.ownerReview !== 'approved_student_release' || file.publicationRights !== 'cleared_for_publication' ||
      !Array.isArray(file.records) || file.records.length === 0 || file.records.length > academicIds.length)
    throw Error('An approved student projection is required.');
  const ids = new Set();
  return file.records.map(record => {
    const s = record?.source;
    const kind = {EX:'example', AS:'assignment', NP:'exercise'}[s?.id?.slice(-4, -2)];
    if (!fields(record, recordKeys) || !fields(s, sourceKeys) || !academicIds.includes(s.id) || record.model !== modelById[s.id] || ids.has(s.id) ||
        record.id !== 'lab-' + s.id.toLowerCase() || record.grade !== 'XI' || record.subject !== 'Physics' ||
        record.unit !== 'Unit 1' || record.kind !== kind || s.type !== 'original_nbf_textbook' ||
        s.status !== 'approved_for_publication' || s.teacherReviewRequired !== false ||
        !Array.isArray(record.modes) || record.modes.join(',') !== 'learn,explore' ||
        !Array.isArray(record.hints) || !record.hints.length || !record.hints.every(string) ||
        !Array.isArray(s.slo) || !s.slo.length || !fields(s.frameworkCognitiveLevels, s.slo) || !s.slo.every(code => /^P-11-A-0[1-7]$/.test(code) &&
          ['Application', 'Understanding'].includes(s.frameworkCognitiveLevels?.[code])) ||
        !Array.isArray(record.inputs) || !record.inputs.length || !record.inputs.every(input => fields(input, inputKeys) &&
          [input.id, input.label, input.unit].every(string) && [input.original, input.min, input.max, input.step].every(Number.isFinite)) ||
        ![record.title, record.question, record.required, record.objective, record.topic, record.model,
          record.concept, record.assumptions, record.interpretation, record.misconception,
          s.label, s.printedPages, s.assessment, s.wording, s.textbookNumber, s.cognitiveDemand].every(string) ||
        (s.discrepancyFlags !== undefined && (!Array.isArray(s.discrepancyFlags) || !s.discrepancyFlags.every(string))) ||
        (s.printedReference != null && !string(s.printedReference)) ||
        (record.sourceCommentary !== undefined && !string(record.sourceCommentary)) ||
        (record.originalGivens !== undefined && (!Array.isArray(record.originalGivens) || !record.originalGivens.every(string)))) {
      throw Error('Invalid, duplicated or held student record.');
    }
    ids.add(s.id);
    return {...record, review: 'Approved for student practice', publication: 'Student practice'};
  });
}

function assembleOverlay(records, read) {
  const validation = Vm.createContext({PSNApprovedActivities: records, PSNStudentRelease: true, PSNAcademicOnly: true});
  const root = 'local-dev/math-foundation/';
  for (const filename of ['models.js', 'uncertainty.js', 'unit1-methods.js', 'interface/catalogue.js']) {
    Vm.runInContext(read(root + filename), validation, {filename, timeout: 1000});
  }
  const files = createOverlay(records, read, {review:false});
  const base = 'local-dev/math-foundation/';
  for (const filename of interfaceFiles) files.set(releasePath + filename, read(base + 'interface/' + filename));
  for (const filename of foundationFiles) files.set('numerical-laboratory/' + filename, read(base + filename));
  let index = read(base + 'interface/index.html')
    .replace('  <meta name="robots" content="noindex,nofollow">\n', '')
    .replaceAll('../../../', '../../').replace('private-activity.js', 'approved-activities.js');
  index = replaceOnce(index, '  <script src="../../shared/sitewide-science-print-v112.js?v=112" defer></script>\n', '');
  index = replaceOnce(index, "connect-src 'none'", "connect-src 'self'");
  index = replaceOnce(index, '  <link rel="stylesheet" href="../lab.css">',
    '  <link rel="stylesheet" href="../../shared/navigation.css?v=nav1">\n' +
    '  <script src="../../shared/navigation.js?v=nav1" data-psn-unit="1" data-psn-compact-embed defer></script>\n' +
    '  <link rel="stylesheet" href="../lab.css">');
  index = replaceOnce(index, '<body>', '<body class="psn-student-lab">');
  index = replaceOnce(index, '<div class="frame topbar">', '<div class="frame topbar">' +
    '<div class="lab-portal-context"><nav aria-label="Breadcrumb"><ol>' +
    '<li><a href="../../portal/">Grade XI Physics</a></li>' +
    '<li><a href="../../portal/unit-01.html">Unit 1</a></li>' +
    '<li aria-current="page">Numerical Laboratory</li></ol></nav>' +
    '<a class="lab-desk-return" href="../../portal/unit-01.html">Return to Unit Learning Desk</a>' +
    '<a id="open-full-lab" href="./" target="_blank" rel="noopener">Open full laboratory (new tab)</a></div>');
  files.set(releasePath + 'index.html', index);
  files.set(releasePath + 'approved-activities.js',
    'globalThis.PSNApprovedActivities = ' + JSON.stringify(records) +
    ';globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;');
  return files;
}

if (require.main === module) {
  const [projection, revision, digest, parent] = process.argv.slice(2);
  if (!parent) throw Error('Usage: node release-overlay.cjs PROJECTION EXACT_REVISION SHA256 OUTPUT_PARENT');
  const root = path.resolve(__dirname, '../../..');
  const actual = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
  if (actual !== revision || execFileSync('git', ['-C', root, 'status', '--porcelain', '--untracked-files=all']).length) throw Error('Check out the exact approved revision first.');
  const parentReal = fs.realpathSync(parent);
  if (parentReal === root || parentReal.startsWith(root + path.sep)) throw Error('The overlay must stay outside the source checkout.');
  const records = readApprovedProjection(fs.readFileSync(projection), revision, digest);
  const files = assembleOverlay(records, name => fs.readFileSync(path.join(root, name), 'utf8'));
  const destination = fs.mkdtempSync(path.join(parentReal, 'psn-unit1-overlay-'));
  for (const [name, contents] of files) {
    const output = path.join(destination, name);
    fs.mkdirSync(path.dirname(output), {recursive:true});
    fs.writeFileSync(output, contents, {flag:'wx'});
  }
  console.log(destination);
}

module.exports = {readApprovedProjection, assembleOverlay};
