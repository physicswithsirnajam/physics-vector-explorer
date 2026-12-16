'use strict';
const assert=require('node:assert/strict');
const {recordSha256}=require('../../interface/release-overlay.cjs');
const current=require('../../interface/expanded-original-units.cjs')[5];
const framework=require('../../../../portal/unit-05-slo-audit.json').summativeTheorySLOs;
const previous=[
  ['guide-cycle','382a3a8cbb261fdcfaf1107e7866634b8b9ffd4d1212a2f7e1012a15b6269b24'],
  ['tow-survey','7013b01a89fddc35beaf89ac2563f2505fb7dbc624c6d76662994991c9f79ceb'],
  ['lamp-budget','59f6dd7c40f62682f7508263a7b30923896c362b7b92f4562b967095522826f8'],
  ['kinetic-derivation','f2f6c92dd173ed7ea6bd1a547ed9d3ca56127f4d7a76cf2923ae52576aa360e5']
].map(([file,pin])=>{
  const record=require('../'+file+'.json');
  assert.equal(recordSha256(record),pin);
  return record;
});
const records=[...previous,...require('./selection.cjs').records()];
assert.equal(new Set(records.map(r=>r.id)).size,10);
assert.deepEqual(Object.keys(current.approvedRecordSha256).sort(),['phys11-u05-original-alt01','phys11-u05-original-alt02']);
const mappings=['P-11-B-31','P-11-B-32',null,'P-11-B-29',null,'P-11-B-30',null,'P-11-B-32','P-11-B-32',null];
for (const [index,r] of records.entries()) {
  assert.equal(r.source.status,'candidate');
  assert.equal(r.source.teacherReviewRequired,true);
  assert.equal(r.source.strictSummativeEligible,false);
  assert.equal(r.source.id in current.models,false);
  const code=mappings[index];
  assert.deepEqual(r.source.slo,code ? [code] : []);
  if(code) {
    const outcome=framework.find(o=>o.code===code);
    assert.equal(r.source.assessment,outcome.formOfAssessment);
    assert.deepEqual(r.source.frameworkCognitiveLevels,{[code]:outcome.cognitiveLevel});
  } else assert.deepEqual(r.source.frameworkCognitiveLevels,{});
  assert.equal(new Set(r.inputs.map(i=>i.id)).size,r.inputs.length);
  for (const i of r.inputs) {
    assert.ok(i.unit && i.label);
    assert.ok([i.min,i.max,i.step,i.original].every(Number.isFinite));
    assert.ok(i.min<=i.original && i.original<=i.max && i.step>0 && i.min<i.max);
  }
}
console.log('PASS 10 canonical candidate payloads; exact scoped IDs, unchanged original hashes, SLO classifications, input quantities and exclusion from the 71-record contract.');
