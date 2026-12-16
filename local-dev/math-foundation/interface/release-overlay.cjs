/* Build an offline release overlay, or an explicitly isolated review overlay. */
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
const units = require('./units.cjs');
const expandedOriginalUnits = require('./expanded-original-units.cjs');
const {renderSourceCompanion} = require('./source-companion.cjs');
const {createOverlay, releasePath, replaceOnce} = require('./unit1-stage.cjs');

const revisionPattern = /^[0-9a-f]{40}$/;
const digestPattern = /^[0-9a-f]{64}$/;
const originalPracticeType = 'independent_original_practice';
const originalPracticeId = (id, unit) => typeof id === 'string' &&
  id.startsWith('phys11-u'+String(unit.number).padStart(2,'0')+'-original-alt') &&
  /-original-alt[0-9]{2}$/.test(id) && Object.hasOwn(unit.models,id);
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
  return validateRecords(file.records, {...units[1],models:modelById,slo:/^P-11-A-0[1-7]$/});
}

function recordSha256(record) {
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object'
      ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
  return createHash('sha256').update(JSON.stringify(canonical(record))).digest('hex');
}

function validateApprovedUnit(records, unit) {
  const validated = validateRecords(records, unit, false,
    unit.originalPractice ? originalPracticeType : 'original_nbf_textbook');
  if (unit.originalPractice && !unit.approvedRecordSha256) throw Error('Missing original practice fingerprints.');
  if (unit.approvedRecordSha256 && (
    Object.keys(unit.approvedRecordSha256).length !== Object.keys(unit.models).length ||
    !records.every(record => Object.hasOwn(unit.approvedRecordSha256, record?.source?.id) &&
      recordSha256(record) === unit.approvedRecordSha256[record.source.id]))) {
    throw Error('The selected student projection must match its reviewed fingerprints.');
  }
  return validated;
}

function validateRecords(records, unit, review = false, sourceType = 'original_nbf_textbook') {
  const ids = new Set();
  const originalPractice = sourceType === originalPracticeType;
  const status = originalPractice ? 'provisional_ai_reviewed' :
    review ? 'teacher_review_required' : 'approved_for_publication';
  return records.map(record => {
    const s = record?.source;
    const kind = originalPractice ? 'exercise' : {EX:'example', AS:'assignment', NP:'exercise'}[s?.id?.slice(-4, -2)];
    if (!fields(record, recordKeys) || !fields(s, sourceKeys) || !Object.hasOwn(unit.models, s.id) || record.model !== unit.models[s.id] || ids.has(s.id) ||
        record.id !== 'lab-' + s.id.toLowerCase() || record.grade !== 'XI' || record.subject !== 'Physics' ||
        record.unit !== unit.label || record.kind !== kind || s.type !== sourceType ||
        (unit.assessment && (s.assessment !== unit.assessment || s.kind !== kind)) ||
        s.status !== status || s.teacherReviewRequired !== review ||
        (originalPractice && (!originalPracticeId(s.id, unit) || s.printedPages !== 'Not applicable' ||
          s.textbookNumber !== 'Not applicable' || s.strictSummativeEligible !== false ||
          s.printedReference !== undefined || s.discrepancyFlags !== undefined)) ||
        !Array.isArray(record.modes) || record.modes.join(',') !== 'learn,explore' ||
        !Array.isArray(record.hints) || !record.hints.length || !record.hints.every(string) ||
        !Array.isArray(s.slo) || !s.slo.length || !fields(s.frameworkCognitiveLevels, s.slo) || !s.slo.every(code => unit.slo.test(code) &&
          (unit.frameworkLevel ? s.frameworkCognitiveLevels?.[code] === unit.frameworkLevel :
            unit.frameworkLevelBySlo ? s.frameworkCognitiveLevels?.[code] === unit.frameworkLevelBySlo[code] :
            ['Application', 'Understanding'].includes(s.frameworkCognitiveLevels?.[code]))) ||
        (unit.assessmentBySlo && (s.slo.length !== 1 || s.assessment !== unit.assessmentBySlo[s.slo[0]] ||
          s.kind !== kind || (s.assessment === 'Formative' && s.strictSummativeEligible !== undefined &&
            s.strictSummativeEligible !== false))) ||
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
    return {...record,
      review: originalPractice ? 'Provisionally AI-reviewed' : review ? 'Teacher review required' : 'Approved for student practice',
      publication: originalPractice ? 'Public, ungraded Learn and Explore' : review ? 'Private review only' : 'Student practice'};
  });
}

// Only the authenticated reader may associate an exact-owner proof with an expansion.
const successorProofs = new WeakMap();

function readApprovedExpansion(bytes, revision, digest, baseDigest, contracts = units) {
  if (!revisionPattern.test(revision) || !digestPattern.test(baseDigest) ||
      !digestPattern.test(digest) || createHash('sha256').update(bytes).digest('hex') !== digest) {
    throw Error('Expansion revision or digest does not match.');
  }
  const file = JSON.parse(bytes);
  if (file?.schema === 'psn-lab-expansion-unit5-81-v1') {
    if (contracts !== units || !fields(file,['schema','revision','baseProjectionSha256','units','additions','ownerProof']) ||
        file.revision !== revision || file.baseProjectionSha256 !== baseDigest || !Array.isArray(file.additions)) {
      throw Error('Invalid Unit 5 successor envelope.');
    }
    require('../unit5-successor/profile.cjs').checkProjections(file.additions);
    require('../unit5-successor/owner-proof.cjs').requireProductionOwnerProof(file.ownerProof,revision);
    // The outer authenticated envelope includes the exact predecessor content. Reuse its full validator.
    const prior = Buffer.from(JSON.stringify({schema:'psn-lab-expansion-v1',revision,
      baseProjectionSha256:baseDigest,units:file.units}));
    const expansion = readApprovedExpansion(prior,revision,createHash('sha256').update(prior).digest('hex'),baseDigest);
    successorProofs.set(expansion,{revision,projections:file.additions,statement:file.ownerProof.statement});
    return expansion;
  }
  if (!fields(file, ['schema', 'revision', 'baseProjectionSha256', 'units']) ||
      file.schema !== 'psn-lab-expansion-v1' || file.revision !== revision ||
      file.baseProjectionSha256 !== baseDigest || !Array.isArray(file.units) || !file.units.length) {
    throw Error('An expansion bound to the exact approved Unit 1 projection is required.');
  }
  if (contracts === units && file.units.some(entry=>entry?.unit===5)) contracts=expandedOriginalUnits;
  const requiredUnits = Object.values(contracts).filter(unit => unit.number > 1 && Object.keys(unit.models).length)
    .map(unit => unit.number).sort((a,b) => a - b);
  // Selecting Unit 5 requires the complete additive profile. Earlier signed shapes still replay.
  const minimum = contracts===expandedOriginalUnits ? requiredUnits.length :
    requiredUnits.filter(number => !contracts[number].optionalCumulativeExtension).length;
  if (file.units.length < minimum || file.units.length > requiredUnits.length ||
      !file.units.every((entry,index) => entry?.unit === requiredUnits[index])) {
    throw Error('The cumulative release must contain the exact approved unit set.');
  }
  return file.units.map(entry => {
    const unit = contracts[entry.unit];
    if (!fields(entry, ['unit', 'ownerReview', 'publicationRights', 'records']) ||
        entry.ownerReview !== (unit.originalPractice ? 'standing_policy_ai_reviewed' : 'approved_student_release') ||
        entry.publicationRights !== (unit.originalPractice ? 'independent_original_content' : 'cleared_for_publication') || !Array.isArray(entry.records) ||
        !entry.records.length || entry.records.length !== Object.keys(unit.models).length) {
      throw Error('An eligible unit and its exact approved record set are required.');
    }
    const prefix = 'PHYS11-U' + String(unit.number).padStart(2, '0') + '-';
    if (!entry.records.every(record => unit.originalPractice ? originalPracticeId(record?.source?.id, unit) :
      record?.source?.id?.startsWith(prefix))) throw Error('Wrong unit source ID.');
    return {unit, records:validateApprovedUnit(entry.records, unit)};
  });
}

function readPrivateReview(bytes, digest) {
  if (!digestPattern.test(digest) || createHash('sha256').update(bytes).digest('hex') !== digest) {
    throw Error('The private review digest does not match.');
  }
  const file = JSON.parse(bytes);
  const notesReview = file?.schema === 'psn-unit3-notes-review-v1';
  const unit = file?.schema === 'psn-unit2-review-v1' ? units[2] :
    notesReview || file?.schema === 'psn-unit3-print-review-v1' ? units[3] : null;
  if (!fields(file, ['schema','sourceSha256','ownerReview','publicationRights','records']) ||
      !unit || !digestPattern.test(file.sourceSha256) ||
      file.ownerReview !== 'pending' || file.publicationRights !== 'pending' ||
      !Array.isArray(file.records) || !file.records.length || file.records.length > 30 ||
      !file.records.every(record => /^PHYS11-U0[23]-(EX|AS|NP)[0-9]{2}$/.test(record?.source?.id) &&
        record.source.id.startsWith('PHYS11-U0' + unit.number + '-'))) {
    throw Error('Expected an explicitly held review manifest.');
  }
  const reviewed = validateRecords(file.records, {...unit,
    models:Object.fromEntries(file.records.map(record => [record.source.id,record.model]))}, true,
    notesReview ? 'private_teacher_notes' : 'original_nbf_textbook');
  return {unit,records:reviewed};
}

function assembleOverlay(records, read, expansion = [], {privateReview = false, reviewBase} = {}) {
  if (reviewBase && !privateReview) throw Error('Review discovery is private only.');
  const expanded = expansion.some(({unit})=>unit.number===5);
  const contracts = expanded ? expandedOriginalUnits : units;
  if (expanded && (privateReview || expansion.map(({unit})=>unit.number).join(',')!=='2,3,4,5' ||
      expansion.some(({unit,records})=>unit!==contracts[unit.number] ||
        records.length!==Object.keys(contracts[unit.number].models).length))) {
    throw Error('Unit 5 requires the exact complete cumulative original-practice profile.');
  }
  if (expanded) validateApprovedUnit(expansion[3].records.map(({review,publication,...record})=>record),contracts[5]);
  const cumulative = [...records, ...expansion.flatMap(entry => entry.records)];
  const reviewExpansion = expansion.filter(({records}) =>
    records.some(record => record.source.teacherReviewRequired));
  if (Boolean(reviewExpansion.length) !== privateReview || reviewExpansion.some(({records}) =>
    records.some(record => record.source.status !== 'teacher_review_required' || !record.source.teacherReviewRequired))) {
    throw Error('Held records require an explicit private review overlay and a uniformly held unit.');
  }
  const reviewUnits = reviewExpansion.map(({unit}) => unit.label);
  const validation = Vm.createContext({PSNApprovedActivities: cumulative, PSNStudentRelease: true,
    PSNAcademicOnly: true, PSNLabReviewUnits:reviewUnits});
  const root = 'local-dev/math-foundation/';
  const hasMotion = expansion.some(({unit}) => unit.number === 3);
  const rotation = expansion.filter(({unit}) => unit.number === 4);
  const hasRotation = rotation.length > 0;
  if (hasRotation) {
    if (privateReview || !hasMotion || rotation.length !== 1 ||
        rotation[0].records.length !== Object.keys(contracts[4].models).length) throw Error('Invalid Unit 4 release scope.');
    validateApprovedUnit(rotation[0].records.map(({review, publication, ...record}) => record), contracts[4]);
  }
  if (hasMotion && !privateReview) {
    const motionEntries = expansion.filter(({unit}) => unit.number === 3);
    const selected = motionEntries[0].records;
    if (motionEntries.length !== 1 || !selected.length || selected.length !== Object.keys(contracts[3].models).length) {
      throw Error('Motion activities are held for private review until the exact scope is selected.');
    }
    // Use the repository-owned contract, even when the caller passed a unit object.
    validateApprovedUnit(selected.map(({review, publication, ...record}) => record), contracts[3]);
  }
  const motionEngines = ['unit-03-motion-engine.js','unit-03-collision-engine.js'];
  if (hasMotion) {
    Vm.runInContext('globalThis.window = globalThis;',validation,{timeout:1000});
    for (const engine of motionEngines) {
      Vm.runInContext(read('portal/' + engine),validation,{filename:engine,timeout:1000});
    }
  }
  const validationFiles = ['models.js', 'uncertainty.js', 'unit1-methods.js',
    ...(expansion.length ? ['vectors.js'] : []), ...(hasMotion ? ['motion-review.js'] : []), ...(hasRotation ? ['rotation-practice.js'] : []), 'interface/catalogue.js'];
  for (const filename of validationFiles) {
    Vm.runInContext(read(root + filename), validation, {filename, timeout: 1000});
  }
  // A graph or an empty placeholder cannot satisfy the public Model Setup contract.
  // The private exact-artifact browser audit additionally checks actual rendered geometry.
  if (!privateReview) {
    Vm.runInContext(read(root + 'model-views.js'), validation, {filename:'model-views.js', timeout:1000});
    const missing = Vm.runInContext(`LabCatalogue.records.filter(item =>
      typeof LabCatalogue.extension(item.model)?.setup !== 'function' &&
      !LabPhysicalSetups.kind(item)).map(item => item.id)`, validation, {timeout:1000});
    if (missing.length) throw Error('Missing required Model Setup: ' + missing.join(', '));
  }
  const files = reviewBase ? new Map() : createOverlay(records, read, {review:false});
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
  if (privateReview) {
    index = replaceOnce(index, '<body class="psn-student-lab">', '<body class="psn-student-lab">' +
      '<p class="frame">Private ' + reviewUnits.join(' and ') + ' review · Academic and publication approval pending.</p>');
    index = replaceOnce(index, '<head>', '<head><meta name="robots" content="noindex,nofollow">');
  }
  if (expansion.length) {
    index = replaceOnce(index, '  <script src="catalogue.js" defer></script>',
      '  <script src="../vectors.js" defer></script>\n  <script src="catalogue.js" defer></script>');
    files.set('numerical-laboratory/vectors.js', read(base + 'vectors.js'));
    if (hasMotion) {
      const scripts = motionEngines.map(engine => '  <script src="../../portal/' + engine + '" defer></script>').join('\n');
      index = replaceOnce(index, '  <script src="../math.js" defer></script>',
        '  <script src="../motion-formulas.js" defer></script>\n  <script src="../math.js" defer></script>');
      files.set('numerical-laboratory/motion-formulas.js', read(base + 'motion-formulas.js'));
      index = replaceOnce(index, '  <script src="catalogue.js" defer></script>', scripts +
        '\n  <script src="../motion-review.js" defer></script>\n  <script src="catalogue.js" defer></script>');
      files.set('numerical-laboratory/motion-review.js', read(base + 'motion-review.js'));
    }
    if (hasRotation) {
      index = replaceOnce(index, '  <script src="../math.js" defer></script>',
        '  <script src="../rotation-formulas.js" defer></script>\n  <script src="../math.js" defer></script>');
      index = replaceOnce(index, '  <script src="catalogue.js" defer></script>',
        '  <script src="../rotation-practice.js" defer></script>\n  <script src="catalogue.js" defer></script>');
      for (const name of ['rotation-formulas.js','rotation-practice.js']) files.set('numerical-laboratory/' + name, read(base + name));
    }
    if (!privateReview || reviewBase) {
      addUnitDiscovery(files, reviewBase || read, privateReview ? reviewExpansion : expansion, privateReview);
    }
  }
  files.set(releasePath + 'index.html', index);
  files.set(releasePath + 'approved-activities.js',
    'globalThis.PSNApprovedActivities = ' + JSON.stringify(cumulative) +
    ';globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;' +
    (privateReview ? 'globalThis.PSNLabReviewUnits = ' + JSON.stringify(reviewUnits) + ';' : '') +
    (expansion.length ? 'globalThis.PSNLabUnits = ' +
      JSON.stringify([units[1], ...expansion.map(({unit}) => ({number:unit.number,label:unit.label,desk:unit.desk}))]) + ';' : ''));
  const successor=successorProofs.get(expansion);
  if (successor) {
    if (privateReview || reviewBase) throw Error('Successor requires the exact public predecessor profile.');
    const output=require('../unit5-successor/render.cjs').composeOffline(files,successor.revision,successor.projections);
    require('node:assert/strict').deepEqual(successor.statement,output.decision,'Owner decision differs from the assembled release.');
    return output.files;
  }
  return files;
}

function addUnitDiscovery(files, read, expansion, privateReview) {
  const path = 'portal/learning-catalog.json';
  const catalog = JSON.parse(files.get(path) ?? read(path));
  const grade = catalog.grades.find(item => item.grade === 11);
  for (const {unit, records} of expansion) {
    const row = grade?.units.find(item => item.unit === unit.number);
    const id = 'numerical-lab-unit' + unit.number;
    if (!row || row.landingHref !== './' + unit.desk || catalog.resources.some(item => item.id === id) ||
        !/^unit-[0-9]{2}[-a-z0-9]*\.html$/.test(unit.desk)) throw Error('Unreviewed or conflicting unit discovery route.');
    const href = '../' + releasePath + '?unit=' + unit.number;
    row.resourceIds.unshift(id);
    catalog.resources.push({id, title:unit.label + ' Numerical Laboratory', category:'EXPLORE',
      kind:'numerical-laboratory', href, public:true, external:false, access:'public-link',
      description:'Learn and Explore with interactive Grade XI Physics numericals.'});
    const label = privateReview ? unit.label + ' Numerical Laboratory · Private review' : unit.label + ' Numerical Laboratory';
    const link = '<a data-lab-unit="' + unit.number + '" href="' + href + '">' + label + '</a>';
    const insert = (page, anchor, html) => {
      const file = 'portal/' + page;
      files.set(file, replaceOnce(files.get(file) ?? read(file), anchor, anchor + html));
    };
    insert(unit.desk, '</h1>', '<p><a data-lab-unit="' + unit.number + '" href="' + href + '">Open the Numerical Laboratory</a>' +
      (privateReview ? ' · Private review' : '') + '</p>');
    if (unit.number === 2) {
      insert('exam-quick-access.html',
        '<li><a href="./unit-02.html">Unit 2 Learning Desk <span aria-hidden="true">↗</span></a></li>',
        '<li>' + link + '</li>');
    }
    if (unit.number === 3) {
      insert('exam-quick-access.html',
        '<li><a href="./unit-03-numericals.html">Textbook Numericals 3.1–3.8 (worked) <span aria-hidden="true">↗</span></a></li>',
        '<li>' + link + '</li>');
      const names = {EX:'Worked example', AS:'Assignment', NP:'End-of-unit numerical'};
      const activities = records.map(({source}) => {
        if (source.type === originalPracticeType && originalPracticeId(source.id, unit)) {
          return '<li><a href="' + href + '#lab-' + source.id + '">Original practice ' +
            Number(source.id.slice(-2)) + '</a></li>';
        }
        const match = /^PHYS11-U03-(EX|AS|NP)([0-9]{2})$/.exec(source.id);
        if (!match) throw Error('Invalid direct activity discovery ID.');
        return '<li><a href="' + href + '#lab-' + source.id.toLowerCase() + '">' +
          names[match[1]] + ' 3.' + Number(match[2]) + '</a></li>';
      });
      insert('unit-03-numericals.html', '</h1>',
        '<nav aria-label="Unit 3 Laboratory activities"><ul>' + activities.join('') + '</ul></nav>');
    }
    if (unit.number === 4 || unit.number === 5) {
      const activities = records.map(({source}) => {
        if (!originalPracticeId(source.id, unit)) throw Error('Invalid original activity link.');
        return '<li><a href="' + href + '#lab-' + source.id + '">Original practice ' + Number(source.id.slice(-2)) + '</a></li>';
      });
      insert(unit.desk, '</h1>', '<nav aria-label="Unit ' + unit.number + ' Laboratory activities"><ul>' + activities.join('') + '</ul></nav>');
      const examLink = unit.number===4 ? 'Browse Unit 4 simulations' : 'Explore Unit 5 simulations';
      insert('exam-quick-access.html', '<li><a href="./simulations.html?unit=' + unit.number + '">' + examLink + ' <span aria-hidden="true">↗</span></a></li>', '<li>' + link + '</li>');
      insert('simulations.html', '</h1>', '<p>' + link + ' · Interactive worked numericals</p>');
      insert('index.html', '<h2 class="section-title" id="student-top" data-workspace-panel="overview">Your learning home</h2>', '<p class="hub-explanation" data-workspace-panel="overview">' + link + '</p>');
    }
    if (!privateReview && (unit.number === 3 || unit.number === 4)) {
      const companion = renderSourceCompanion(unit.number, records, href);
      insert(unit.number === 3 ? 'unit-03-numericals.html' : unit.desk, '</h1>', companion);
    }
    if (unit.number === 2 || unit.number === 3) {
      insert('simulations.html', '</h1>', '<p>' + link + ' · Interactive worked numericals</p>');
      insert(unit.desk.replace('.html','-numericals.html'), '</h1>', '<p>' + link + ' · Learn and Explore</p>');
      insert('index.html', '<h2 class="section-title" id="student-top" data-workspace-panel="overview">Your learning home</h2>',
        '<p class="hub-explanation" data-workspace-panel="overview">' + link + '</p>');
    }
  }
  files.set(path, JSON.stringify(catalog, null, 2) + '\n');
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

module.exports = {readApprovedProjection, readApprovedExpansion, readPrivateReview, assembleOverlay, recordSha256};
