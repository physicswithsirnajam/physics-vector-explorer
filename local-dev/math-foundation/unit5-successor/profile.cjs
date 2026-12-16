'use strict';
// Prepare deterministic records for an owner decision. This module grants no authority.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {recordSha256} = require('../interface/release-overlay.cjs');
const reviewDir = path.join(__dirname, '../unit5-review');
const reviewSource = 'dea111c37a59f791510d6a0d9448c3e7598d9469';
const retainedPin = 'df19ca38dab4e04b3eb871e455480e4d049b8efda9592808a09455b752320e5e';
const specPath = path.join(__dirname,'fingerprints.json');
const intent = 'Public ungraded Learn and Explore only';
const classifications = {
  'fbise-aligned-practice':'FBISE-aligned practice',
  'textbook-enrichment':'Textbook enrichment',
  'supplementary-teaching':'Supplementary teaching'
};

function normalize(candidate, classification) {
  // These are prospective content bytes. Owner authority is verified independently.
  const {review, publication, source, ...content} = candidate;
  const held = {...content,kind:'exercise',source:{...source,kind:'exercise',
    printedPages:'Not applicable',textbookNumber:'Not applicable',
    wording:'Independently authored original practice; not a textbook reconstruction'}};
  const projection = {...held,practiceScope:classification,source:{...held.source,
    assessment:classification==='fbise-aligned-practice' ? held.source.assessment : classifications[classification],
    status:'provisional_ai_reviewed',teacherReviewRequired:false}};
  const runtime = {...projection,review:'Provisionally AI-reviewed',publication:'Public, ungraded Learn and Explore'};
  return {held,projection,runtime};
}

function selected() {
  const raw=fs.readFileSync(specPath);
  assert.equal(createHash('sha256').update(raw).digest('hex'),'d2d8c4344ff96100f5368a10786020544b0bbb2d74a8b2c8543d1ac6565fceb5');
  const spec=JSON.parse(raw);
  return spec.orderedAdditions.map(entry=>{
    const candidate=JSON.parse(fs.readFileSync(path.join(reviewDir,entry.file)));
    assert.equal(candidate.id,entry.id);
    assert.equal(recordSha256(candidate),entry.candidateSha256);
    const {held,projection,runtime}=normalize(candidate,entry.scope);
    assert.equal(recordSha256(held),entry.heldSha256);
    assert.equal(recordSha256(projection),entry.projectionSha256);
    assert.equal(recordSha256(runtime),entry.runtimeSha256);
    return {...entry,projection,runtime};
  });
}

function checkProjections(records) {
  const selection=selected();
  assert.equal(records.length,selection.length,'Expected eight core and two supplementary records.');
  records.forEach((record,index)=>{
    assert.equal(record.id,selection[index].id,'Successor record order or identity changed.');
    assert.equal(recordSha256(record),selection[index].projectionSha256,'Normalized record differs from the exact selection.');
  });
  return selection;
}

function binding(releaseSource,retained,projections) {
  assert.match(releaseSource,/^[0-9a-f]{40}$/);
  assert.equal(retained.length,71);
  assert.equal(recordSha256(retained),retainedPin,'Retained content or order changed.');
  const additions=checkProjections(projections);
  // Bind both the private projection and the rendered content, including classification and order.
  return {schema:'psn-owner-exact-release-decision-v1',decision:'approve_exact_release',
    repository:'physicswithsirnajam/physics-vector-explorer',reviewSource,releaseSource,intent,
    retainedCanonicalSha256:retainedPin,
    orderedRuntime:[...retained.map(r=>[r.id,recordSha256(r)]),...additions.map(r=>[r.id,r.runtimeSha256])],
    additions:additions.map(({id,scope,projectionSha256})=>({id,scope,projectionSha256}))};
}
module.exports={selected,checkProjections,binding,reviewSource,retainedPin,intent,classifications};
