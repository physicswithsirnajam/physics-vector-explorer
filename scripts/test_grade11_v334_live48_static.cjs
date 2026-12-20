#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V334 public UNGRADED 48-item release regression.
 * Source V326=36 and V332=12 never edited; their source-level holds remain.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const old=j('question-bank/grade-11/unit-08-v326-36-provisional-practice.json');
const guide=j('question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json');
const manifest=j('question-bank/manifest.json');
const catalog=j('portal/learning-catalog.json');
const grade=manifest.grades.find(g=>g.grade===11);
const u8=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
const c8=catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===8);
const source36=JSON.stringify(old),source12=JSON.stringify(guide);
const need=(yes,msg)=>assert.ok(yes,msg);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.underlyingV326OriginalCount,36);
assert.equal(u8.additionalV332GuideTopicCount,12);
assert.equal(u8.publicRuntimeLoader,u8Live.loader);
assert.equal(c8.partialTestBuilderMcqCount,u8Live.count);
assert.equal(c8.questionBankCount,0);
assert.equal(c8.assessmentStatus,'not-published');
assert.equal(c8.cloudResultSaving,false);
assert.equal(c8.examReady,false);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
assert.equal(u8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(u8.independentTeacherAlternativesHeldCount,14);
assert.equal(old.questionCount,36);
assert.equal(old.scenarioGroupCount,3);
assert.equal(guide.questionCount,12);
assert.equal(guide.testBuilderEligible,false);
assert.equal(guide.schoolScoredEligible,false);
assert.equal(guide.studentAccountOrCloudResultSaving,false);
assert.equal(guide.originalNbfHeldExerciseCount,50);
assert.equal(guide.priorTeacherAlternativesHeldCount,14);
const prior=Object.freeze({expected:Object.freeze({7:54}),names:Object.freeze({7:'unit7'}),
 async loadBank(){throw Error('Unexpected legacy source call');}});
let fetchCount=0;
const ctx={PSNPracticeBankV55:prior,fetch:async(url,args)=>{
 fetchCount++;
 assert.equal(args.cache,'no-store');
 const filename=String(url).split('/').pop();
 const dataset=filename==='unit-08-v326-36-provisional-practice.json'?old:
   filename==='unit-08-v332-original-guide-set3-12-ungraded.json'?guide:null;
 need(dataset,'Unregistered source was loaded: '+url);
 return {ok:true,json:async()=>dataset};
}};
vm.runInNewContext(read('shared/practice-bank-unit8-v326.js'),ctx,{timeout:8000,filename:'v326.js'});
assert.equal(ctx.PSNPracticeBankV55.expected[8],36);
vm.runInNewContext(read('shared/practice-bank-unit8-v334-live.js'),ctx,{timeout:8000,filename:'v334.js'});
assert.equal(ctx.PSNPracticeBankV55.expected[8],48);
(async()=>{
 const out=await ctx.PSNPracticeBankV55.loadBank(8,'question-bank/grade-11/');
 assert.equal(fetchCount,2,'V334 must fetch precisely 36+12 sources');
 assert.equal(out.questions.length,48);
 assert.equal(out.bankId,'PSN-XI-U08-V334-LIVE-48-ORIGINAL-PROVISIONAL-UNSCORED');
 assert.equal(out.academicStatus,'V334-UNSCORED-BROWSER-PRACTICE-NOT-SCHOOL-RELEASE-OR-CERTIFIED');
 assert.equal(out.schoolScoredEligible,false);
 assert.equal(out.studentScoreCloudSave,false);
 assert.equal(out.secureExam,false);
 assert.equal(out.officialPerItemSloCertified,false);
 assert.equal(out.independentHumanTeacherCertified,false);
 assert.equal(JSON.stringify(out.questions.slice(0,36)),JSON.stringify(old.questions),'V326 36 must remain byte-identical');
 assert.equal(new Set(out.questions.map(q=>q.id)).size,48,'No duplicate IDs');
 assert.equal(new Set(out.questions.map(q=>q.stem.trim().toLowerCase())).size,48,'No duplicate stems');
 const groups=out.questions.filter(q=>q.stimulusSetId);
 assert.equal(groups.length,12);
 assert.equal(new Set(groups.map(q=>q.stimulusSetId)).size,3);
 for(const id of new Set(groups.map(q=>q.stimulusSetId)))
  assert.equal(groups.filter(q=>q.stimulusSetId===id).length,4,'No partial scenario');
 const extra=out.questions.slice(36);
 for(let i=0;i<12;i++){
  const q=extra[i],src=guide.questions[i];
  assert.equal(q.id,src.id);
  assert.equal(q.stem,src.stem);
  assert.equal(q.correctOptionId,src.correctOptionId);
  assert.equal(JSON.stringify(q.options),JSON.stringify(src.options));
  assert.equal(q.explanation,src.explanation);
  need(q.explanationHtml.includes('Step 1.')&&q.explanationHtml.includes('Step 2.'),'No missing two-step explanation');
  assert.equal(q.sourceOriginalId,src.reviewCandidateId);
  assert.equal(q.stimulusSetId,null);
  assert.equal(q.officialItemLevelCertified,false);
  assert.equal(q.schoolScoredEligible,false);
  assert.equal(q.studentScoreCloudSave,false);
  assert.equal(q.originalTextbookExercise,false);
  assert.equal(q.originalGuidebookExercise,false);
  assert.equal(q.cognitiveLevel,'Unspecified');
  assert.equal(q.sloCodes.length,0);
 }
 const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html');
 for(const p of [builder,engine]){
  const a=p.indexOf('practice-bank-unit8-v326.js'),b=p.indexOf('practice-bank-unit8-v334-live.js');
  need(a>=0&&b>a,'Active V334 overlay must follow V326');
  need(p.includes('practice-bank-unit8-v342-live60.js'),'V342 live adapter not linked');
  need(!p.includes('practice-bank-unit8-v333-staged.js'),'Archived V333 preview is not the live loader');
 }
 need(builder.includes(u8Live.pretty),'Builder count stale');
 need(read('student-guide.html').includes("from './portal/practice-availability.js'"),'Guide must derive availability from the shared catalogue');
 need(read('portal/learning-hub.js').includes('bankCount>=60'),'Learning Hub still prevents Unit8 practice');
 need(read('shared/navigation.js').includes('unit.partialTestBuilderMcqCount>=60'),'Sidebar still hides Unit8 practice');
 need(read('portal/exam-quick-access.html').includes(u8Live.count+' original provisional MCQs'),'Exam Quick Access count stale');
 need(read('portal/unit-08-learning-desk-v320.html').includes(u8Live.count+' ungraded Unit 8 Test Builder MCQs'),'Learning desk count stale');
 need(read('portal/attempt-sync.js').includes('if(v326ContainsUnit8){updateButton();return;}'),'Never enable cloud grades for Unit8');
 const held50=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trim().split(/\r?\n/);
 const held14=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trim().split(/\r?\n/);
 assert.equal(held50.length,51);assert.equal(held14.length,15);
 need(held50.slice(1).every(x=>x.endsWith(',HOLD')),'Publisher-originals must remain held');
 need(held14.slice(1).every(x=>x.includes(',NO,NO,HOLD,')),'Unsigned alternatives must remain held');
 assert.equal(JSON.stringify(old),source36);
 assert.equal(JSON.stringify(guide),source12);
 console.log('V334 PASS: 48 active ungraded Unit8 questions = immutable 36 V326 + 12 V332; 3 intact four-question scenarios, protected 50+14 source holds, 2352 total, cloud/scored/SLO blocked, all student routes updated.');
})().catch(e=>{console.error('V334 FAIL',e.stack||e);process.exitCode=1});
