'use strict';
// Detached until the protected stage/transport supports a separately reviewed successor.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {recordSha256} = require('../interface/release-overlay.cjs');
const {requireProductionOwnerProof} = require('../unit5-successor/owner-proof.cjs');
const {requireExactApproved81Prefix, readApprovedRuntime} = require('./retained-prefix.cjs');

const SCHEMA = 'psn-lab-unit6-successor-v1';
const REPOSITORY = 'physicswithsirnajam/physics-vector-explorer';
const RELEASE_PARENT = '9c71a7eed75f58af03a404a249e719e9b49582b3';
const RETAINED_SHA = 'e8d4760f2bd31c5f9362760738c02a15489c10eb9f743c1066f69dd54112f13c';
const RUNTIME = 'numerical-laboratory/interface/approved-activities.js';
const RENDERER = 'numerical-laboratory/interface/unit6-models.js';
const INDEX = 'numerical-laboratory/interface/index.html';
const CATALOGUE = 'numerical-laboratory/interface/catalogue.js';
const INTERFACE = 'numerical-laboratory/interface/interface.js';
const DESK = 'portal/unit-06-numerical-laboratory.html';
const UNIT = 'portal/unit-06-learning-desk-v95a.html';
const ASSETS = Object.freeze([RUNTIME, INDEX, CATALOGUE, INTERFACE, RENDERER, DESK, UNIT]);
const ADDED_FILE_PATHS = Object.freeze([RENDERER, DESK]);
const SELECTION = Object.freeze([
  ['pr01-v2','unit6-continuity-draft-v2','independent',2],
  ['pr02-v2','unit6-hydrostatic-draft-v2','supplementary',2],
  ['pr03-d1','unit6-pod-pilot-d1','independent',1],
  ['pr04-d1','unit6-stokes-pilot-d1','supplementary',1],
  ['pr05-d1','unit6-bernoulli-pilot-d1','independent',1],
  ['pr06-d1','unit6-manifold-pilot-d1','independent',1],
  ['pr07-d1','unit6-torricelli-pilot-d1','independent',1],
].map(row=>Object.freeze(row)));
const INPUTS = [
  ['a1','a2','v1'], ['density','gravity','depth','surface'], ['mass','density','area','height'],
  ['radius','beadDensity','fluidDensity','viscosity','trialVelocity'],
  ['boreA','boreB','speedA','rise','gaugeA'],
  ['totalFlow','targetSpeed','allocationMode','outlets','selectedShare'],
  ['depth','diameter','surfaceArea','freeCondition'],
];
const TEXT = ['title','topic','question','required','objective','concept','assumptions','interpretation','misconception'];
const isText = v=>typeof v==='string'&&v.trim()&&v.length<=3500;
const isPin = v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
const revision = v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v);
const sha = v=>createHash('sha256').update(v).digest('hex');
const exact = (obj, keys)=>assert.deepEqual(Object.keys(obj || {}).sort(), [...keys].sort(),
  'Unexpected or missing keys');
function decodeCanonical(raw) {
  assert.ok(Buffer.isBuffer(raw)&&raw.length<=1024*1024,'Bounded canonical successor input required');
  const text=raw.toString('utf8');
  const parsed=JSON.parse(text);
  assert.ok(Buffer.from(JSON.stringify(parsed)+'\n','utf8').equals(raw),
    'Use exact canonical UTF-8 JSON; duplicate fields or ambiguous input are refused');
  return parsed;
}
function checkScope(entry, i) {
  exact(entry,['classification','academicEvidenceSha256','rightsEvidenceSha256','record']);
  const [id, model, classification, version]=SELECTION[i], r=entry.record;
  assert.equal(entry.classification,classification);
  assert.ok(isPin(entry.academicEvidenceSha256)&&isPin(entry.rightsEvidenceSha256),'Exact academic and rights evidence pins required');
  exact(r,['id','grade','subject','unit','kind','model','modes','version','review','publication','source','hints','inputs',...TEXT]);
  assert.deepEqual([r.id,r.model,r.version,r.unit,r.grade,r.subject,r.kind],
    ['lab-phys11-u06-'+id,model,version,'Unit 6','XI','Physics','exercise'],'Only the reviewed Unit 6 selection is allowed');
  assert.deepEqual(r.modes,['learn','explore']);
  assert.equal(r.publication,'Published · Ungraded Learn and Explore');
  assert.equal(r.review,'Approved · Exact selection');
  assert.ok(TEXT.every(k=>isText(r[k]))&&Array.isArray(r.hints)&&r.hints.length>=1&&r.hints.length<=6&&r.hints.every(isText));
  const s=r.source;
  // Deliberately no private lineage, numbered positions, assessment tags, or candidate SLOs in public runtime.
  exact(s,['id','type','label','status','teacherReviewRequired','strictSummativeEligible','alignment','slo']);
  assert.deepEqual([s.id,s.type,s.status,s.teacherReviewRequired,s.strictSummativeEligible,s.alignment],[
    'phys11-u06-'+id,'independent_original_practice','approved_exact_selection',false,false,classification,
  ]);
  assert.ok(isText(s.label));
  assert.deepEqual(s.slo,[]);
  assert.ok(Array.isArray(r.inputs));
  assert.deepEqual(r.inputs.map(f=>f.id).sort(),[...INPUTS[i]].sort());
  for(const f of r.inputs){
    const discrete=['allocationMode','outlets','freeCondition'].includes(f.id);
    exact(f,['id','label','unit','original','min','max','step',...(discrete?['discrete']:[])]);
    assert.ok(isText(f.label)&&isText(f.unit)&&[f.original,f.min,f.max,f.step].every(Number.isFinite));
    assert.ok(f.min<=f.original&&f.original<=f.max&&f.min<f.max&&f.step>0);
    if(discrete)assert.ok(f.discrete===true&&f.step===1&&Number.isInteger(f.original));
  }
}

function derive(raw, {expectedReleaseSource, expectedReviewSource, retainedAsset, generated}, verifyPrefix) {
  const envelope=decodeCanonical(raw);
  exact(envelope,['schema','revision','reviewSource','parentAssetSha256','entries','assetSha256','proof']);
  assert.ok(revision(expectedReleaseSource)&&revision(expectedReviewSource));
  assert.notEqual(expectedReleaseSource,RELEASE_PARENT,'Do not reuse the historical Unit 5 approval revision');
  assert.deepEqual([envelope.schema,envelope.revision,envelope.reviewSource,envelope.parentAssetSha256],
    [SCHEMA,expectedReleaseSource,expectedReviewSource,RETAINED_SHA],'Different approved release scope');
  exact(envelope.assetSha256,ASSETS);
  exact(generated,ASSETS); // Only the Unit 6 delta is supplied; legacy files remain with their original stager.
  for(const name of ASSETS){
    const asset=generated[name];
    assert.ok(Buffer.isBuffer(asset)&&asset.length>0&&asset.length<=4*1024*1024,'Unverified candidate asset');
    assert.ok(isPin(envelope.assetSha256[name]));
    assert.equal(sha(asset),envelope.assetSha256[name],'Exact renderer/site bytes changed');
  }
  assert.ok(Array.isArray(envelope.entries)&&envelope.entries.length===SELECTION.length);
  envelope.entries.forEach(checkScope);
  const runtime=readApprovedRuntime(generated[RUNTIME],true);
  verifyPrefix(retainedAsset,runtime);
  const retained=readApprovedRuntime(retainedAsset,false);
  assert.deepEqual(runtime.slice(retained.length),envelope.entries.map(({record})=>record),
    'Appended runtime must be exactly the selected original records in reviewed order');
  const expected = {
    schema:'psn-owner-exact-release-decision-v1',decision:'approve_exact_release',repository:REPOSITORY,
    profile:SCHEMA,intent:'public_ungraded_learn_and_explore_only',
    educatorApproval:'approve_exact_selected_ungraded_learn_and_explore',
    originalRightsClearance:'clear_publication_for_exact_selected_independent_originals_only',
    textbookDerivedMaterial:'excluded_and_held',
    releaseSource:expectedReleaseSource,reviewSource:expectedReviewSource,parentReleaseSource:RELEASE_PARENT,
    retainedAssetSha256:RETAINED_SHA,
    orderedRuntime:runtime.map(r=>[r.id,recordSha256(r)]),
    additions:envelope.entries.map(({record,classification,academicEvidenceSha256,rightsEvidenceSha256})=>
      ({id:record.id,model:record.model,version:record.version,classification,projectionSha256:recordSha256(record),
        academicEvidenceSha256,rightsEvidenceSha256})),
    assetSha256:envelope.assetSha256,
  };
  return {expected,proof:envelope.proof};
}

// Use only against bytes already composed and audited in the protected stager.
// Does not return candidate content or authorize dispatch; only returns a binding for audit.
function verifyAtStage(raw, context){
  const {expected,proof}=derive(raw,context,requireExactApproved81Prefix);
  assert.deepEqual(proof?.statement,expected,'Owner decision must bind the complete expected release.');
  // Existing production identity verification (no environment or caller key override).
  requireProductionOwnerProof(proof,expected.releaseSource);
  return {unit6EnvelopeSha256:sha(raw),ownerDecisionSha256:recordSha256(expected),
    selectedIds:expected.additions.map(r=>r.id),assetSha256:expected.assetSha256};
}
module.exports={verifyAtStage, ASSETS, ADDED_FILE_PATHS, SCHEMA};
// Unconnected pure derivation is shared only with local synthetic tests; never use it as an approval gate.
Object.defineProperty(module.exports,'testOnlyDerive',{value:derive});
