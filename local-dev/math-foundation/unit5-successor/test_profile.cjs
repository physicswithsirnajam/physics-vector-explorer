'use strict';
const assert=require('node:assert/strict');
const {generateKeyPairSync,sign,createHash}=require('node:crypto');
const {selected,checkProjections,binding}=require('./profile.cjs');
const {verifyExactDecision}=require('./owner-proof.cjs');
const {recordSha256,readApprovedExpansion}=require('../interface/release-overlay.cjs');

const selection=selected();
const manifest=require('./fingerprints.json');
assert.deepEqual(selection.map(({projection,runtime,...r})=>r),manifest.orderedAdditions);
const reviewed=require('../../../docs/numerical-laboratory/pages-deployment/UNIT5_FINAL_REVIEW_SELECTION.json');
assert.deepEqual(selection.map(r=>[r.id,r.file,r.scope,r.candidateSha256]),
  [...reviewed.core,...reviewed.supplementary].map(r=>[r.id,r.file,r.classification,r.canonicalSha256]));
const records=selection.map(r=>r.projection);
checkProjections(records);
assert.deepEqual(selection.map(r=>r.id.slice(-2)),['03','04','06','07','08','09','10','11','05','12']);
assert.deepEqual(records.filter(r=>!r.source.slo.length).map(r=>[r.id.slice(-2),r.practiceScope]),[
  ['07','textbook-enrichment'],['09','textbook-enrichment'],['05','supplementary-teaching'],['12','supplementary-teaching']]);
for(const operation of [
  r=>r.pop(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].source.slo.push('P-11-B-45'),
  r=>r[3].source.slo.push('P-11-B-32'),r=>r[0].modes.push('test'),r=>r[0].source.type='original_nbf_textbook',
  r=>r[8].practiceScope='fbise-aligned-practice',r=>r[0].inputs[0].original++,
  r=>r[0].source.id='PHYS11-U05-NP01',r=>r[0].question+='!',r=>r[9].id=r[8].id
]) {
  const altered=structuredClone(records);
  operation(altered);
  assert.throws(()=>checkProjections(altered));
}
assert.throws(()=>binding('1'.repeat(40),Array.from({length:71},(_,n)=>({id:'fixture-'+n})),records),/Retained/);

// The disposable owner signs ONLY a synthetic statement from a fictional repository.
const expected={schema:'psn-owner-exact-release-decision-v1',decision:'approve_exact_release',repository:'fixture/fixture',
  releaseSource:'a'.repeat(40),reviewSource:'b'.repeat(40),intent:'Synthetic test only',
  orderedRuntime:[['fixture-01','f'.repeat(64)]],additions:[]};
const owner=generateKeyPairSync('ed25519');
const pem=owner.publicKey.export({type:'spki',format:'pem'});
function makeProof(statement) {
  const bytes=Buffer.from('PSN:exact-owner-decision:v1\n'+recordSha256(statement)+'\n');
  return {statement,signature:sign(null,bytes,owner.privateKey).toString('base64')};
}
const ok=makeProof(expected);
verifyExactDecision(expected,ok,pem);
const changedSignature=Buffer.from(ok.signature,'base64');changedSignature[0]^=1;
for(const proof of [null,false,{}, {...ok,signature:changedSignature.toString('base64')}, {...ok,approved:true},{...ok,signature:'false'}, {...ok,signerKey:pem},
  makeProof({...expected,decision:false}),makeProof({...expected,decision:'selection_only'}),makeProof({...expected,decision:'progression'}),
  makeProof({...expected,releaseSource:'c'.repeat(40)}),makeProof({...expected,intent:'different'}),
  makeProof({...expected,orderedRuntime:[]})]) assert.throws(()=>verifyExactDecision(expected,proof,pem));
assert.throws(()=>verifyExactDecision(expected,ok,null));
const stranger=generateKeyPairSync('ed25519');
assert.throws(()=>verifyExactDecision(expected,ok,stranger.publicKey.export({type:'spki',format:'pem'})));

// A valid disposable proof must still fail through the actual production reader.
for(const ownerProof of [null,false,ok,{approved:true,publicKey:pem},
  {...ok,statement:{...expected,repository:'physicswithsirnajam/physics-vector-explorer'}}]) {
  const bytes=Buffer.from(JSON.stringify({schema:'psn-lab-expansion-unit5-81-v1',revision:expected.releaseSource,
    baseProjectionSha256:'0'.repeat(64),units:[],additions:records,ownerProof}));
  assert.throws(()=>readApprovedExpansion(bytes,expected.releaseSource,createHash('sha256').update(bytes).digest('hex'),'0'.repeat(64)),
    /exact-owner|owner identity|owner decision|Expected values|exact owner/i);
}
console.log('PASS ten frozen projection/runtime hashes, exact order, ungraded scopes, content mutations, disposable positive proof, negative proofs and production refusal.');
