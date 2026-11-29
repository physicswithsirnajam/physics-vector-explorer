#!/usr/bin/env node
'use strict';
// V308: source/answer provenance and hard release gates for 12 NEW STAGED
// candidates. CI cannot independently sign off teacher science or FBISE SLOs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),json=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const stage=json('question-bank/grade-11/unit-07-v308-next12-staged-review.json');
const existing=json('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
const release=json('question-bank/grade-11/unit-07-v306-public-practice-release.json');
const manifest=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const checks=[
 ['7.1','quality/unit07/topic71-v154-80-source-bound-teacher-decision-queue.json','930f6f18bed3f61ad4fb6b7c4da294d9880b0ca1723aef092c1979390cbe1d58', [22,23,24,25]],
 ['7.2','quality/unit07/topic72-v168-all80-consolidated-academic-qc-no-keys.json','a721a7bbe5eecadcee17cb36e256a842795e586b74087fb6ced94c2b07683ada',[16,22,23,24]],
 ['7.3','quality/unit07/topic73-v173-all80-consolidated-academic-qc-no-keys.json','f92ca26d3fd794b07ee4b5bc94b8418575c3c36076b9b0805f8e209e0aa4b279',[20,25,26,27]]
];
assert.equal(stage.status,'STAGED-NOT-PUBLISHED');
assert.equal(stage.publicSelfPractice,false);
assert.equal(stage.ownerPublicSelfPracticePermission,false);
assert.equal(stage.teacherIndependentScienceApproval,false);
assert.equal(stage.individualFbiseSloCognitiveApproval,false);
assert.equal(stage.studentAvailableMcqCount,0);
assert.equal(stage.studentScoredReleaseCount,0);
assert.deepEqual(stage.publishedBaseline,{units1To6:2250,unit7Pilot:30,wholePortalPractice:2280,unit8:0});
assert.equal(stage.questions.length,12);
assert.deepEqual(stage.stagedTopicCounts,{'7.1':4,'7.2':4,'7.3':4});
assert.equal(existing.questions.length,30);
assert.equal(release.totalLivePilotQuestions,30);
assert.equal(release.publicSelfPractice,true);
assert.equal(release.studentScoreCloudSave,false);
const oldIds=new Set(existing.questions.map(q=>q.id));
const newIds=new Set(stage.questions.map(q=>q.id));
assert.equal(newIds.size,12);
assert.ok([...newIds].every(x=>!oldIds.has(x)),'No already-public first30 item may recur as a new staged question');
for(const [topic,registerPath,sourceSha,numbers] of checks){
 const register=json(registerPath);
 const items=stage.questions.filter(q=>q.topic===topic);
 assert.deepEqual(items.map(q=>q.sourceQuestionNumber),numbers);
 for(const q of items){
  const row=topic==='7.1'?register.entries.find(x=>x.sourceNumber===q.sourceQuestionNumber):
    topic==='7.2'?register.canonicalSourceRows.find(x=>x.sourceNumber===q.sourceQuestionNumber):
    register.originalRowSourceRegistry.find(x=>x.number===q.sourceQuestionNumber);
  assert.ok(row,'Original QC row exists for '+q.id);
  const qcHash=row.originalFullRowSha256||row.sha256||row.originalPrivateFullRowSha256;
  assert.equal(q.source.originalQcRowSha256,qcHash,'V308 must preserve existing original row fingerprint');
  assert.equal(q.source.documentSha256,sourceSha,'Exact owner source Word file SHA256 must match first-pass record');
  assert.equal(q.source.firstPassQcFile,registerPath);
  if(topic==='7.1')assert.equal(row.reviewQueuePriority,'STANDARD_PER_ITEM_TEACHER_REVIEW');
  if(topic==='7.2')assert.equal(row.firstPassIssue,'none');
  if(topic==='7.3')assert.equal(row.previousReviewPriority,'none');
  assert.equal(q.id,`XI-U07-T0${topic.replace(".","")}-Q${String(q.sourceQuestionNumber).padStart(3,"0")}`);
  assert.equal(q.active,false);
  assert.equal(q.release,'STAGED-NOT-PUBLISHED');
  assert.equal(q.boardEligible,false);
  assert.equal(q.schoolScoredEligible,false);
  assert.equal(q.studentScoreCloudSave,false);
  assert.equal(q.source.officialItemLevelCertified,false);
  assert.equal(q.source.teacherScienceSignoff,'PENDING');
  assert.equal(q.source.teacherCognitiveSignoff,'PENDING');
  assert.deepEqual(q.sloCodes,[]);
  assert.equal(q.cognitiveLevel,'Unspecified');
  assert.equal(q.assessmentClassification,'summative-topic-provisional');
  assert.equal(q.stimulusSetId,null);
  assert.equal(q.situationBased,false);
  assert.ok(q.stem.length>20);
  assert.ok(q.explanation.length>30);
  assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);
  assert.ok(q.options.every(o=>o.text.trim().length>3));
  assert.equal(new Set(q.options.map(o=>o.text.toLowerCase())).size,4,'Avoid duplicate distractors');
  assert.ok(q.options.some(o=>o.id===q.correctOptionId),'Original key must point to an actual A–D option');
  assert.ok(q.source.nbfPrintedPages.every(n=>Number.isInteger(n)&&n>=113&&n<=124));
 }
}
const grade=manifest.grades.find(x=>x.grade===11);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,2280);
assert.equal(grade.units.length,6);
assert.equal(grade.provisionalBrowserPracticeAdditions.length,1);
assert.equal(grade.provisionalBrowserPracticeAdditions[0].unit,7);
assert.equal(grade.provisionalBrowserPracticeAdditions[0].liveMcqCount,30);
assert.ok(!JSON.stringify(manifest).includes('v308'));
assert.ok(!JSON.stringify(catalog).includes('v308'));
assert.equal(catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===7).partialTestBuilderMcqCount,30);
assert.equal(catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===8).questionBankCount,0);
const adapter=fs.readFileSync(path.join(ROOT,'shared/practice-bank-unit7-v306.js'),'utf8');
assert.ok(!adapter.includes('v308'),'Staged Unit7 second batch must not become student-selectable through the existing adapter');
console.log('V308 PASS: 12 original keyed/hashed new Unit7 candidates; no compulsory first-pass flags; all teacher-science/SLO and student-release gates held; existing 2,280 public practice questions unchanged.');
