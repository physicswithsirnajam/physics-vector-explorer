'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash,generateKeyPairSync,sign}=require('node:crypto');
const {verifyAtStage,testOnlyDerive,ASSETS,SCHEMA}=require('./verify.cjs');
const {verifyPrefix, readApprovedRuntime, requireExactApproved81Prefix, publicSuffix}=require('./retained-prefix.cjs');
const {verifyExactDecision,decisionBytes}=require('../unit5-successor/owner-proof.cjs');

const SHA = value => createHash('sha256').update(value).digest('hex');
const asset = (records, successor=false)=>Buffer.from('globalThis.PSNApprovedActivities = '+JSON.stringify(records)+publicSuffix(successor));
const wire = envelope=>Buffer.from(JSON.stringify(envelope)+'\n');
const reviewSource='f'.repeat(40),revision='e'.repeat(40);
const kept=[{id:'fictional-retained',source:{type:'synthetic_fixture'}}];
const retainedAsset=asset(kept),runtimePath=ASSETS[0];
const syntheticPrefix=(raw,records)=>verifyPrefix(raw,records,SHA(retainedAsset),1);
const specs=[
  ['pr01-v2','unit6-continuity-draft-v2','independent',2,['a1','a2','v1']],
  ['pr02-v2','unit6-hydrostatic-draft-v2','supplementary',2,['density','gravity','depth','surface']],
  ['pr03-d1','unit6-pod-pilot-d1','independent',1,['mass','density','area','height']],
  ['pr04-d1','unit6-stokes-pilot-d1','supplementary',1,['radius','beadDensity','fluidDensity','viscosity','trialVelocity']],
  ['pr05-d1','unit6-bernoulli-pilot-d1','independent',1,['boreA','boreB','speedA','rise','gaugeA']],
  ['pr06-d1','unit6-manifold-pilot-d1','independent',1,['totalFlow','targetSpeed','allocationMode','outlets','selectedShare']],
  ['pr07-d1','unit6-torricelli-pilot-d1','independent',1,['depth','diameter','surfaceArea','freeCondition']],
];
const fresh = ()=>({
  schema:SCHEMA,revision,reviewSource,parentAssetSha256:'e8d4760f2bd31c5f9362760738c02a15489c10eb9f743c1066f69dd54112f13c',
  entries:specs.map(([short,model,classification,version,inputs])=>({
    classification,academicEvidenceSha256:'a'.repeat(64),rightsEvidenceSha256:'b'.repeat(64),
    record:{
      id:'lab-phys11-u06-'+short, grade:'XI', subject:'Physics', unit:'Unit 6',kind:'exercise',model,
      modes:['learn','explore'],version,review:'Approved · Exact selection',publication:'Published · Ungraded Learn and Explore',
      source:{id:'phys11-u06-'+short,type:'independent_original_practice',label:'Fictional',status:'approved_exact_selection',
        teacherReviewRequired:false,strictSummativeEligible:false,alignment:classification,slo:[]},
      hints:['Fictional hint'],
      inputs:inputs.map(id=>({id,label:'Fixture',unit:'fixture',original:2,min:1,max:3,step:1,
        ...(['allocationMode','outlets','freeCondition'].includes(id)?{discrete:true}:{})})),
      ...Object.fromEntries(['title','topic','question','required','objective','concept','assumptions','interpretation','misconception']
        .map(key=>[key,'Fictional '+key])),
    },
  })),assetSha256:{},proof:null,
});
const bind=(envelope, runtime=[...kept,...envelope.entries.map(x=>x.record)])=>{
  const generated=Object.fromEntries(ASSETS.map(name=>[name,name===runtimePath?asset(runtime,true):Buffer.from('fictional '+name)]));
  envelope.assetSha256=Object.fromEntries(ASSETS.map(name=>[name,SHA(generated[name])]));
  return {expectedReleaseSource:revision,expectedReviewSource:reviewSource,retainedAsset,generated};
};
const derive=(e,c)=>testOnlyDerive(wire(e),c,syntheticPrefix);
const {privateKey,publicKey}=generateKeyPairSync('ed25519');
const pem=publicKey.export({format:'pem',type:'spki'});
const envelope=fresh(),context=bind(envelope),{expected}=derive(envelope,context);
envelope.proof={statement:expected,signature:sign(null,decisionBytes(expected),privateKey).toString('base64')};
verifyExactDecision(derive(envelope,context).expected,envelope.proof,pem);
assert.throws(()=>verifyAtStage(wire(envelope),context),/original verified bytes/);
assert.throws(()=>verifyExactDecision(expected,null,pem));
assert.throws(()=>verifyExactDecision(expected,{...envelope.proof,statement:{
  ...expected,educatorApproval:'pending',
}},pem),/complete expected release/);
assert.throws(()=>verifyExactDecision(expected,{...envelope.proof,statement:{
  ...expected,originalRightsClearance:'not_cleared',
}},pem),/complete expected release/);
assert.throws(()=>verifyExactDecision(expected,envelope.proof,generateKeyPairSync('ed25519').publicKey.export({format:'pem',type:'spki'})));
assert.throws(()=>testOnlyDerive(Buffer.from(wire(envelope).toString().replace('"schema":','"schema":"duplicate","schema":')),
  context,syntheticPrefix),/canonical/);
const otherSelection=fresh();otherSelection.entries[0].record.title='Second fictional title';
assert.throws(()=>verifyExactDecision(derive(otherSelection,bind(otherSelection)).expected,envelope.proof,pem),/complete expected release/);
const evidenceChange=fresh();evidenceChange.entries[0].rightsEvidenceSha256='c'.repeat(64);
assert.throws(()=>verifyExactDecision(derive(evidenceChange,bind(evidenceChange)).expected,envelope.proof,pem),/complete expected release/);
const checks=[
  [e=>e.schema='psn-lab-unit6-private-review-v1',/release scope/],
  [e=>e.parentAssetSha256='0'.repeat(64),/release scope/],
  [e=>e.revision='0'.repeat(40),/release scope/],
  [e=>e.reviewSource='0'.repeat(40),/release scope/],
  [e=>e.entries.pop(),/length/],
  [e=>e.entries.push(e.entries[0]),/length/],
  [e=>e.entries[1].record.id=e.entries[0].record.id,/reviewed Unit 6 selection/],
  [e=>e.entries[1].classification='independent',/supplementary/],
  [e=>e.entries[1].record.source.slo=['invented'],/deep-equal/],
  [e=>e.entries[2].record.model='unknown',/reviewed Unit 6 selection/],
  [e=>e.entries[2].record.source.type='original_nbf_textbook',/independent_original_practice/],
  [e=>e.entries[2].record.source.printedPages='1',/missing keys/],
  [e=>e.entries[2].record.source.teacherReviewRequired=true,/deep-equal/],
  [e=>e.entries[2].record.source.strictSummativeEligible=true,/deep-equal/],
  [e=>e.entries[2].record.publication='Held · Private review',/Ungraded/],
  [e=>e.entries[2].rightsEvidenceSha256='',/evidence pins/],
  [e=>e.entries[2].record.inputs[0].min=NaN,/assert/],
  [e=>e.entries[2].record.extraTeacherContent='never allowed',/missing keys/],
  [e=>e.entries[5].record.inputs[2].discrete=false,/assert/],
];
for(const [mutate,error] of checks){const e=fresh(); mutate(e); assert.throws(()=>derive(e,bind(e)),error);}
for(const altered of [[],[{id:'changed-retained'}],[{...kept[0],altered:true}]]){
  const e=fresh();assert.throws(()=>derive(e,bind(e,[...altered,...e.entries.map(x=>x.record)])),/Retained|duplicate/);
}
const swapped=fresh(),rows=swapped.entries.map(e=>e.record);[rows[0],rows[1]]=[rows[1],rows[0]];
assert.throws(()=>derive(swapped,bind(swapped,[...kept,...rows])),/Appended runtime/);
const tampered=fresh(),tamperedContext=bind(tampered);tamperedContext.generated[ASSETS[4]]=Buffer.from('altered');
assert.throws(()=>derive(tampered,tamperedContext),/bytes changed/);
const unexpected=fresh(),unexpectedContext=bind(unexpected);unexpectedContext.generated['portal/unit-06-private-review.html']=Buffer.from('disallowed');
assert.throws(()=>derive(unexpected,unexpectedContext),/missing keys/);
const invalidSuffix = [
  x=>x.replace('PSNAcademicOnly = true','PSNAcademicOnly = false'),
  x=>x.replace('PSNStudentRelease = true','PSNStudentRelease = false'),
  x=>x+'globalThis.unexpected=true;',
  x=>x.replace('unit-05.html','unit-06-private-review.html'),
  x=>x.replace('unit-06-numerical-laboratory.html','unit-06-private-review.html'),
  x=>x.replace('globalThis.PSNLabUnits =', 'globalThis.PSNLabReviewUnits ='),
];
for (const mutate of invalidSuffix) {
  const e=fresh(), c=bind(e);
  c.generated[runtimePath]=Buffer.from(mutate(c.generated[runtimePath].toString('utf8')));
  e.assetSha256[runtimePath]=SHA(c.generated[runtimePath]);
  assert.throws(()=>derive(e,c),/public flags or desk list/);
}
console.log('PASS fictional proof and 39 fail-closed scope, asset, retained-parent, input, suffix and proof controls.');
if(process.argv[2]){
  const raw=fs.readFileSync(process.argv[2]);
  const original=readApprovedRuntime(raw,false);
  assert.equal(original.length,81);
  const appended=[...original,{id:'fictional-unique-test-only'}];
  requireExactApproved81Prefix(raw,readApprovedRuntime(asset(appended,true),true));
  for(const mutate of invalidSuffix.filter((_,i)=>i!==4)){
    assert.throws(()=>readApprovedRuntime(Buffer.from(mutate(raw.toString('utf8'))),false),/public flags or desk list/);
  }
  console.log('PASS actual independently pinned public 81 asset, 81+1 test-only prefix and five malformed parent suffixes.');
}

if (process.argv[3]){
  // Only run in the disposable test checkout. This never uses or replaces an existing key.
  const dir=process.argv[3];
  const trial=fresh();
  if(process.argv[5]==='--physical-demo'){
    // Independent fictional values chosen only to reach each student-form model.
    const demo=[
      [27,21,-.72], [1041,9.7,1.7,103], [4.4,986,.071,.24],
      [.41,2045,923,.33,5.5], [53,47,.67,-.24,-3.8],
      [1.42,1.6,0,4,.40], [.59,11,.064,1],
    ];
    for (const [i,entry] of trial.entries.entries()){
      entry.record.title='Fictional renderer check '+(i+1);
      for(const [j,input] of entry.record.inputs.entries()){
        const v=demo[i][j];
        input.original=v;
        input.min=input.discrete?Math.min(0,v):v-.01;
        input.max=input.discrete?Math.max(1,v+1):v+.01;
        input.step=input.discrete?1:.01;
      }
    }
  }
  const approved=fs.readFileSync(process.argv[2]);
  const trialContext=bind(trial,[...readApprovedRuntime(approved,false),...trial.entries.map(e=>e.record)]);
  trialContext.retainedAsset=approved;
  if(process.argv[4]){
    const assets=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
    assert.deepEqual(Object.keys(assets).sort(),ASSETS.slice(1).sort());
    for(const key of Object.keys(assets)){
      trialContext.generated[key]=Buffer.from(assets[key],'hex');
      trial.assetSha256[key]=SHA(trialContext.generated[key]);
    }
  }
  const decision=testOnlyDerive(wire(trial),trialContext,requireExactApproved81Prefix).expected;
  trial.proof={statement:decision,signature:sign(null,decisionBytes(decision),privateKey).toString('base64')};
  const tmpKey=path.join(__dirname,'../unit5-successor/owner-approval-trusted.pem');
  fs.writeFileSync(tmpKey,pem,{flag:'wx',mode:0o600});
  assert.equal(verifyAtStage(wire(trial),trialContext).selectedIds.length,7);
  const unsigned={...trial,proof:null};
  assert.throws(()=>verifyAtStage(wire(unsigned),trialContext),/complete expected release/);
  const stale={...trialContext,expectedReviewSource:'0'.repeat(40)};
  assert.throws(()=>verifyAtStage(wire(trial),stale),/release scope/);
  const tampered={...trialContext,generated:{...trialContext.generated,[ASSETS[4]]:Buffer.from('tampered')}};
  assert.throws(()=>verifyAtStage(wire(trial),tampered),/bytes changed/);
  const request={releaseSource:revision,reviewSource,generated:Object.fromEntries(
    Object.entries(trialContext.generated).map(([name,bytes])=>[name,bytes.toString('hex')])),
    fixtureSha256:SHA(wire(trial)),unsignedSha256:SHA(wire(unsigned)),
  };
  fs.writeFileSync(path.join(dir,'fixture.json'),wire(trial),{flag:'wx',mode:0o600});
  fs.writeFileSync(path.join(dir,'unsigned.json'),wire(unsigned),{flag:'wx',mode:0o600});
  fs.writeFileSync(path.join(dir,'request.json'),wire(request),{flag:'wx',mode:0o600});
  console.log('PASS actual enrolled-key call path with ephemeral fixture key; unsigned, stale and tampered refused.');
}
