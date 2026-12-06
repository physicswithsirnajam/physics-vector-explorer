#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/*
 * V333 integration preflight — NOT a live student release.
 * Tests exact 36+12 in an isolated JS runtime, question integrity,
 * original NBF holds, old student routes/counters and no score saving.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const old=j('question-bank/grade-11/unit-08-v326-36-provisional-practice.json');
const source=j('question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json');
const frozen=j('quality/unit08/unit08-v331-first12-guide-anchored-teacher-qc-candidates.json');
const manifest=j('question-bank/manifest.json');
const cat=j('portal/learning-catalog.json');
const grade=manifest.grades.find(g=>g.grade===11),units=cat.grades.find(g=>g.grade===11).units;
const unit7=units.find(u=>u.unit===7),unit8=units.find(u=>u.unit===8);
const staged='shared/practice-bank-unit8-v333-staged.js';
const adapter=read(staged);
const oldText=JSON.stringify(old),sourceText=JSON.stringify(source),frozenText=JSON.stringify(frozen);
assert.equal(old.questionCount,36);assert.equal(old.scenarioGroupCount,3);
assert.equal(source.questionCount,12);assert.equal(source.testBuilderEligible,false);
assert.equal(frozen.publicStudentPractice,false);
assert.ok(frozen.questions.every(q=>q.status==='HOLD_FOR_SEPARATE_UNGRADED_RELEASE_QC'));
const sentinel={grade:11,unit:7,questions:[]};
const prior=Object.freeze({expected:Object.freeze({7:54,8:36}),names:Object.freeze({8:'original 36'}),
 async loadBank(u,base){
   assert.equal(base,'question-bank/grade-11/');
   if(u===8)return {unit:8,grade:11,questions:old.questions,bankId:old.bankId,
     schoolScoredEligible:false,studentScoreCloudSave:false,secureExam:false,title:'Original 36'};
   return sentinel;
 }});
let fetches=0;
const context={PSNPracticeBankV55:prior,fetch:async(uri,args)=>{
 fetches++;
 assert.equal(uri,'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json');
 assert.equal(args.cache,'no-store');
 return {ok:true,json:async()=>source};
}};
vm.runInNewContext(adapter,context,{filename:staged,timeout:8000});
const stagedRuntime=context.PSNPracticeBankV55;
assert.notEqual(stagedRuntime,prior);
assert.equal(stagedRuntime.expected[7],54);
assert.equal(stagedRuntime.expected[8],48);
(async()=>{
 const borrowed=await stagedRuntime.loadBank(7,'question-bank/grade-11/');
 assert.equal(borrowed,sentinel,'Unit 7 remains untouched');
 const built=await stagedRuntime.loadBank(8,'question-bank/grade-11/');
 assert.equal(fetches,1);
 assert.equal(built.questions.length,48);
 assert.equal(built.bankId,'PSN-XI-U08-V333-STAGED-48-ORIGINAL-PROVISIONAL-UNSCORED');
 assert.equal(built.schoolScoredEligible,false);
 assert.equal(built.studentScoreCloudSave,false);
 assert.equal(built.secureExam,false);
 assert.equal(built.academicStatus,'V333-PREFLIGHT-ONLY-NOT-RELEASED-OR-CERTIFIED');
 assert.deepEqual(JSON.stringify(built.questions.slice(0,36)),JSON.stringify(old.questions),'36 previous questions immutable');
 assert.equal(new Set(built.questions.map(q=>q.id)).size,48);
 assert.equal(new Set(built.questions.map(q=>q.stem.toLowerCase().trim())).size,48,'New questions must not duplicate earlier exact stems');
 const scenarios=built.questions.filter(q=>q.stimulusSetId);
 assert.equal(scenarios.length,12);
 assert.equal(new Set(scenarios.map(q=>q.stimulusSetId)).size,3);
 assert.deepEqual([...new Set(scenarios.map(q=>q.stimulusSetId))].map(id=>scenarios.filter(q=>q.stimulusSetId===id).length),[4,4,4]);
 const appended=built.questions.slice(36),keys={A:0,B:0,C:0,D:0};
 for(let i=0;i<appended.length;i++){
  const q=appended[i],src=source.questions[i],orig=frozen.questions[i];
  assert.equal(q.id,src.id);
  assert.equal(q.sourceOriginalId,orig.id);
  assert.equal(q.stem,src.stem);
  assert.equal(q.correctOptionId,src.correctOptionId);
  assert.deepEqual(JSON.stringify(q.options),JSON.stringify(src.options));
  assert.equal(q.explanation,src.explanation);
  assert.equal(q.explanationHtml.includes('<p><strong>Step 1.</strong>'),true);
  assert.equal(q.explanationHtml.includes('<p><strong>Step 2.</strong>'),true);
  assert.match(q.explanationHtml,/<\/p><p>/);
  assert.equal(q.publicSelfPractice,true);
  for(const k of ['schoolScoredEligible','studentScoreCloudSave','secureExam','officialItemLevelCertified','originalTextbookExercise','originalGuidebookExercise'])assert.equal(q[k],false,q.id+' '+k);
  assert.equal(q.sloCodes.length,0);
  assert.equal(q.cognitiveLevel,'Unspecified');
  assert.equal(q.stimulusSetId,null);
  keys[q.correctOptionId]++;
 }
 assert.deepEqual(keys,{A:3,B:3,C:3,D:3});
 assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal,'V334 activates the already verified 36+12 overlay; V333 isolated adapter remains unchanged');
 assert.equal(unit7.partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(unit8.partialTestBuilderMcqCount,u8Live.count);
 assert.equal(unit8.assessmentStatus,'not-published');
 assert.equal(unit8.questionBankCount,0);
 assert.equal(unit8.cloudResultSaving,false);
 assert.equal(unit8.examReady,false);
 assert.equal(JSON.stringify(old),oldText);
 assert.equal(JSON.stringify(source),sourceText);
 assert.equal(JSON.stringify(frozen),frozenText);
 assert.equal(source.originalNbfHeldExerciseCount,50);
 assert.equal(source.priorTeacherAlternativesHeldCount,14);
 const holds50=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trim().split(/\r?\n/);
 const holds14=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trim().split(/\r?\n/);
 assert.equal(holds50.length,51);assert.equal(holds14.length,15);
 assert.ok(holds50.slice(1).every(x=>x.endsWith(',HOLD')));
 assert.ok(holds14.slice(1).every(x=>x.includes(',NO,NO,HOLD,')));
 const publicPaths=['build-your-physics-test.html','practice-engine/index.html','student-guide.html','shared/navigation.js',
  'portal/learning-hub.js','portal/exam-quick-access.html','portal/unit-08-learning-desk-v320.html'];
 for(const p of publicPaths){
  const str=read(p);
  assert.doesNotMatch(str,/practice-bank-unit8-v333-staged\.js/,'staged V333 loader must not appear on live page '+p);
  assert.doesNotMatch(str,/school-scored Unit 8 bank enabled|official per-item Unit 8 certification completed/i,'No unapproved scored/certified claims '+p);
 }
 assert.match(read('build-your-physics-test.html'),/shared\/practice-bank-unit8-v326\.js/);
 assert.match(read('practice-engine/index.html'),/shared\/practice-bank-unit8-v326\.js/);
 console.log('V333 PREFLIGHT PASS: prospective Unit8 36+12=48, total 2250+54+48=2352; 3 four-question scenarios intact, 12 matched steps and keys, all publisher and cloud/grade holds unchanged. Student pages now explicitly use the separate V334 live overlay with 48 / 2352.');
})().catch(e=>{console.error('V333 FAIL',e.stack||e);process.exitCode=1});
