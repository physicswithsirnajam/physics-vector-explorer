'use strict';
// Fingerprints and validates a HELD owner-review selection; never produces a release projection.
const {strict:assert}=require('node:assert');
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {recordSha256}=require('../local-dev/math-foundation/interface/release-overlay.cjs');
const root=path.resolve(__dirname,'..'), lab='local-dev/math-foundation/', drafts=lab+'unit5-review/';
const sha=x=>createHash('sha256').update(x).digest('hex');
const read=name=>fs.readFileSync(path.join(root,name));
const json=name=>JSON.parse(read(name));
const spec=JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(spec.schema,'psn-unit5-owner-review-v1');
assert.equal(spec.ownerExactApproval,'pending');
assert.equal(spec.signingAuthorized,false);
assert.equal(spec.publicationAuthorized,false);
assert.equal(spec.retainedActivityCount,71);
assert.equal(spec.heldTextbookCount,11);
const priorPins=new Map([
  ['03','382a3a8cbb261fdcfaf1107e7866634b8b9ffd4d1212a2f7e1012a15b6269b24'],
  ['04','7013b01a89fddc35beaf89ac2563f2505fb7dbc624c6d76662994991c9f79ceb'],
  ['06','f2f6c92dd173ed7ea6bd1a547ed9d3ca56127f4d7a76cf2923ae52576aa360e5'],
]);
const sloMap=Object.fromEntries(json('portal/unit-05-slo-audit.json').summativeTheorySLOs.map(s=>[s.code,s.cognitiveLevel]));
const seen=new Set(), seenCore=new Set();
const readSelection=(row,role)=>{
  assert.ok(/^(?:methods\/)?[-a-z0-9]+\.json$/.test(row.file));
  const record=json(drafts+row.file);
  assert.equal(record.grade,'XI');assert.equal(record.subject,'Physics');assert.equal(record.unit,'Unit 5');
  const suffix=/^lab-phys11-u05-original-alt(\d{2})$/.exec(record.id)?.[1];
  assert.ok(suffix&&suffix!=='01'&&suffix!=='02','Expected a distinct independently authored candidate.');
  assert.equal(record.source.id,'phys11-u05-original-alt'+suffix);
  assert.ok(!seen.has(suffix));seen.add(suffix);
  if(role==='proposed-core') seenCore.add(suffix);
  if(suffix==='05') assert.equal(role,'supplementary-option');
  assert.equal(record.source.type,'independent_original_practice');
  assert.equal(record.source.status,'candidate');assert.equal(record.source.teacherReviewRequired,true);
  assert.equal(record.source.strictSummativeEligible,false);
  assert.deepEqual(record.modes,['learn','explore']);
  assert.equal(record.publication,'Development only');
  const fingerprint=recordSha256(record);
  if(priorPins.has(suffix)) assert.equal(fingerprint,priorPins.get(suffix),'Prior progression-approved payload changed.');
  assert.equal(row.id,record.id);
  assert.equal(row.canonicalSha256,fingerprint);
  assert.ok(['fbise-aligned-practice','textbook-enrichment','supplementary-teaching'].includes(row.classification));
  const slos=record.source.slo;
  if(row.classification==='fbise-aligned-practice') {
    assert.ok(slos.length&&slos.every(s=>Object.hasOwn(sloMap,s)&&record.source.frameworkCognitiveLevels[s]===sloMap[s]));
  } else {
    assert.deepEqual(slos,[], 'Do not invent direct FBISE alignment for an enrichment item.');
    assert.deepEqual(record.source.frameworkCognitiveLevels,{});
  }
  // Normalize future exercise fields in memory, but retain all pending review and rights flags.
  const {review,publication,source,...content}=record;
  const normalizedHeld={...content,kind:'exercise',source:{...source,kind:'exercise',
    printedPages:'Not applicable',textbookNumber:'Not applicable',
    wording:'Independently authored original practice; not a textbook reconstruction'}};
  assert.equal(normalizedHeld.source.status,'candidate');
  assert.equal(normalizedHeld.source.teacherReviewRequired,true);
  return {...row,role,model:record.model,slo:slos,normalizedHeldSha256:recordSha256(normalizedHeld),
    mode:'Public ungraded Learn and Explore only, if separately approved'};
};
const selected=spec.core.map(row=>readSelection(row,'proposed-core'));
const supplementary=spec.supplementary.map(row=>readSelection(row,'supplementary-option'));
for(const id of priorPins.keys()) assert.ok(seenCore.has(id),'All three previously progressed originals must remain in core.');
assert.ok(supplementary.some(r=>r.id.endsWith('alt05')),'Keep ALT05 separate.');
assert.ok(selected.some(r=>r.coverage?.includes('AS02'))&&selected.some(r=>r.coverage?.includes('NP05')));
const register=json('docs/numerical-laboratory/pages-deployment/SOURCE_POSITION_REGISTER.json').units.find(u=>u.unit===5);
assert.equal(register.numberedPositions.length,11);
assert.ok(register.numberedPositions.every(r=>r.status==='held_rights_and_academic_review'));
const localRuntime=[
  ...fs.readdirSync(path.join(root,lab)).filter(f=>/\.js$/.test(f)).map(f=>lab+f),
  ...fs.readdirSync(path.join(root,lab,'interface')).filter(f=>/\.(?:js|css|html)$/.test(f)).map(f=>lab+'interface/'+f),
  drafts+'methods/models.js',drafts+'methods/graphs.css',drafts+'methods/selection.cjs',
  'portal/unit-03-motion-engine.js','portal/unit-03-collision-engine.js',
].sort().map(file=>[file,sha(read(file))]);
const review={approvalScope:'Public, ungraded Learn and Explore; no assessed or graded eligibility.',
  baseline:71,retainedCanonicalSha256:spec.retainedCanonicalSha256,
  coreCandidateCount:selected.length,totalWithCore:71+selected.length,
  optionalSupplementaryCount:supplementary.length,totalWithSeparateSupplementaryApproval:71+selected.length+supplementary.length,
  heldTextbookCount:11,selected,supplementary,localRuntime,ownerExactApproval:'pending',signed:false,productionEligible:false};
const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
console.log(JSON.stringify({revision,reviewPackageSha256:recordSha256(review),...review},null,2));
