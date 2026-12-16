'use strict';
const assert=require('node:assert/strict');
const {recordSha256}=require('../../interface/release-overlay.cjs');
const pins=require('./fingerprints.json');

function records() {
  assert.deepEqual(pins.map(p=>p.number),[7,8,9,10,11,12]);
  return pins.map(({name,number,sha256})=>{
    const r=require('./'+name+'.json');
    const id='phys11-u05-original-alt'+String(number).padStart(2,'0');
    assert.equal(recordSha256(r),sha256);
    assert.equal(r.id,'lab-'+id);
    assert.equal(r.source.id,id);
    assert.equal(r.model,'work-'+name);
    assert.deepEqual(r.modes,['learn','explore']);
    assert.equal(r.source.status,'candidate');
    assert.equal(r.source.type,'independent_original_practice');
    assert.equal(r.source.teacherReviewRequired,true);
    assert.equal(r.source.strictSummativeEligible,false);
    return r;
  });
}
// Add the review-only adapters to an offline copy, inside the existing model factory.
function attachAdapters(source) {
  const anchor='    ...workedModels,';
  const text=source.toString();
  assert.equal(text.split(anchor).length,2,'Expected the reviewed Laboratory registry.');
  return text.replace(anchor,anchor+'\n    ...Unit5MethodReview.build(energyAccount),');
}
module.exports={records,attachAdapters};
