#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const reportPath=process.argv[2];
assert.ok(reportPath && path.isAbsolute(reportPath),'Expected absolute V305 generated report');
const r=JSON.parse(fs.readFileSync(reportPath,'utf8'));
assert.equal(r.version,'V305');assert.equal(r.existingPublicUnits1To6,2250);
assert.equal(r.unit7SourceCandidatesStaged,30);assert.equal(r.totalVerifiedSourceItems,2280);
assert.equal(r.testsExecuted,11);assert.equal(r.cases.length,11);
for(const t of r.cases){
 assert.equal(t.count,Object.values(t.sampledUnitCounts).reduce((a,b)=>a+b,0));
 assert.equal(t.uniqueSourceItemIds,true);assert.equal(t.noOrphanStimulusGroups,true);
 assert.equal(t.unit7UnreleasedSourcesRemainInactive,true);
 assert.equal(t.scoredAssessmentEnabled,false);assert.equal(t.cloudSaveEnabled,false);
 assert.equal(t.individualSloCertificationClaimed,false);
 assert.ok(t.units.every(u=>t.sampledUnitCounts[u]>=1));
}
for(const n of [4,10,20,30]){
 assert.ok(r.cases.some(t=>JSON.stringify(t.units)==='[7]'&&t.count===n));
 assert.ok(r.cases.some(t=>JSON.stringify(t.units)==='[1,7]'&&t.count===n));
}
for(const n of [10,20,30])assert.ok(r.cases.some(t=>JSON.stringify(t.units)==='[1,2,3,4,5,6,7]'&&t.count===n));
assert.deepEqual(r.release,{studentUnit7Published:false,studentUnit8Published:false,schoolScoring:false,firebaseMutation:false,ownerPermissionRecorded:false});
const stage=read('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
assert.equal(stage.status,'STAGED-NOT-PUBLISHED');
assert.ok(stage.questions.every(q=>q.active===false&&q.boardEligible===false&&q.schoolScoredEligible===false));
const manifest=read('question-bank/manifest.json');
assert.deepEqual(manifest.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount),[275,206,220,640,349,560]);
const catalog=read('portal/learning-catalog.json');
for(const n of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===n);
 assert.equal(u.questionBankCount,0);
 assert.equal(u.assessmentStatus,'not-published');
}
assert.equal(catalog.resources.length,59);
const builder=fs.readFileSync(path.join(ROOT,'build-your-physics-test.html'),'utf8');
const adapter=fs.readFileSync(path.join(ROOT,'shared/practice-bank-adapter-v55.js'),'utf8');
assert.ok(builder.includes('const liveBanks=Object.fromEntries([1,2,3,4,5,6]'));
assert.ok(adapter.includes('const expected={1:275,2:206,3:220,4:640,5:349,6:560}'));
console.log('V305 PASS: 11 provisional Unit7/mixed-bank dry-run plan checks; public manifests, website adapter and approvals unchanged.');
