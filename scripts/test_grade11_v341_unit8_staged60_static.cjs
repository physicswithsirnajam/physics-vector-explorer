#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V341 staged 60-item Unit8 audit — no live student release, source preserved. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const old=j('question-bank/grade-11/unit-08-v326-36-provisional-practice.json');
const set3=j('question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json');
const set4=j('question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json');
const old36=JSON.stringify(old),old12=JSON.stringify(set3),old4=JSON.stringify(set4);
const manifest=j('question-bank/manifest.json').grades.find(g=>g.grade===11);
const catalog=j('portal/learning-catalog.json').grades.find(g=>g.grade===11);
const u8=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
const c8=catalog.units.find(x=>x.unit===8);
assert.equal(manifest.coreReleasedBankMcqCount,2250);assert.equal(manifest.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(u8.liveMcqCount,u8Live.count);assert.equal(u8.publicRuntimeLoader,u8Live.loader);
assert.equal(c8.partialTestBuilderMcqCount,u8Live.count);assert.equal(c8.questionBankCount,0);
assert.equal(c8.assessmentStatus,'not-published');assert.equal(c8.examReady,false);assert.equal(c8.cloudResultSaving,false);
assert.equal(set4.testBuilderEligible,false);assert.equal(set4.schoolScoredEligible,false);
assert.equal(set4.originalNbfHeldExerciseCount,50);assert.equal(set4.priorTeacherAlternativesHeldCount,14);
assert.equal(set4.guidebookIndependentSourceCheckPerformed,false);
const live=['build-your-physics-test.html','practice-engine/index.html','question-bank/manifest.json',
 'portal/learning-catalog.json','portal/learning-hub.js','shared/navigation.js'];
for(const p of live){
 const txt=read(p);
 assert.ok(!txt.includes('practice-bank-unit8-v341-staged60.js'),'Staged preview accidentally wired into '+p);
 assert.ok(!txt.includes('PSN-XI-U08-V341-STAGED-60'),'Staged bank leaked into '+p);
}
const prior={expected:Object.freeze({7:54}),names:Object.freeze({7:'Unit7'}),
 async loadBank(){throw Error('Unexpected legacy load');}};
let fetchCount=0;
const ctx={PSNPracticeBankV55:prior,fetch:async(url,args)=>{
 fetchCount++;assert.equal(args.cache,'no-store');
 const name=String(url).split('/').pop();
 const data=name==='unit-08-v326-36-provisional-practice.json'?old:
  name==='unit-08-v332-original-guide-set3-12-ungraded.json'?set3:
  name==='unit-08-v337-original-topic82-83-set4-12-ungraded.json'?set4:null;
 assert.ok(data,'Unexpected source '+url);return {ok:true,json:async()=>data};
}};
for(const script of ['shared/practice-bank-unit8-v326.js','shared/practice-bank-unit8-v334-live.js','shared/practice-bank-unit8-v341-staged60.js'])
 vm.runInNewContext(read(script),ctx,{timeout:10000,filename:script});
assert.equal(ctx.PSNPracticeBankV55.expected[8],60);
(async()=>{
 const combined=await ctx.PSNPracticeBankV55.loadBank(8,'question-bank/grade-11/');
 assert.equal(fetchCount,3);assert.equal(combined.questions.length,60);
 assert.equal(combined.bankId,'PSN-XI-U08-V341-STAGED-60-ORIGINAL-PROVISIONAL-UNSCORED');
 assert.equal(combined.schoolScoredEligible,false);assert.equal(combined.studentScoreCloudSave,false);
 assert.equal(combined.secureExam,false);assert.equal(combined.officialPerItemSloCertified,false);
 assert.equal(combined.independentHumanTeacherCertified,false);
 const oldMapped=combined.questions.slice(0,48);
 const original48Ctx={PSNPracticeBankV55:prior,fetch:ctx.fetch};
 for(const script of ['shared/practice-bank-unit8-v326.js','shared/practice-bank-unit8-v334-live.js'])
  vm.runInNewContext(read(script),original48Ctx,{timeout:10000,filename:script});
 const live48=await original48Ctx.PSNPracticeBankV55.loadBank(8,'question-bank/grade-11/');
 assert.equal(JSON.stringify(oldMapped),JSON.stringify(live48.questions),'Existing 48 must remain byte-identical');
 const addition=combined.questions.slice(48);
 assert.equal(new Set(combined.questions.map(q=>q.id)).size,60);
 assert.equal(new Set(combined.questions.map(q=>q.stem.trim().toLowerCase())).size,60);
 for(let i=0;i<12;i++){
  const q=addition[i],src=set4.questions[i];
  assert.equal(q.id,src.id);assert.equal(q.stem,src.stem);
  assert.equal(q.correctOptionId,src.correctOptionId);
  assert.equal(JSON.stringify(q.options),JSON.stringify(src.options));
  assert.equal(q.explanation,src.explanation);
  assert.equal(q.sourceOriginalId,src.reviewCandidateId);
  assert.ok(q.explanationHtml.includes('Step 1.')&&q.explanationHtml.includes('Step 2.'));
  assert.equal(q.stimulusSetId,src.stimulusSetId);
  assert.equal(q.sloCodes.length,0);assert.equal(q.cognitiveLevel,'Unspecified');
  assert.equal(q.schoolScoredEligible,false);assert.equal(q.studentScoreCloudSave,false);
  assert.equal(q.originalTextbookExercise,false);assert.equal(q.originalGuidebookExercise,false);
 }
 const groups=new Map();
 for(const q of combined.questions.filter(q=>q.stimulusSetId)){
  if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);
  groups.get(q.stimulusSetId).push(q);
 }
 assert.equal(groups.size,4);
 for(const [id,items] of groups){
  assert.equal(items.length,4,'No partial source group '+id);
  assert.ok(items.every(q=>q.stimulusHtml===items[0].stimulusHtml));
  assert.match(items[0].stimulusHtml,/Original practice scenario:/);
 }
 const newGroup=groups.get('XI-U08-V335-GASLAWS-SET01');
 assert.equal(newGroup.length,4);
 assert.match(newGroup[0].stimulusHtml,/independent, not consecutive/);
 assert.equal(JSON.stringify(old),old36);assert.equal(JSON.stringify(set3),old12);assert.equal(JSON.stringify(set4),old4);
 const held50=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
 const held14=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
 assert.equal(held50.length,51);assert.equal(held14.length,15);
 assert.ok(held50.slice(1).every(line=>line.endsWith(',HOLD')));
 assert.ok(held14.slice(1).every(line=>line.includes(',NO,NO,HOLD,')));
 console.log('V341 STAGED PREVIEW PASS: 48 immutable central + 12 V337 new original = 60 separate provisional MCQs, four intact four-item scenarios, source and 50+14 holds preserved; LIVE remains 48 Unit8 / 2352 total with no cloud scoring.');
})().catch(e=>{console.error('V341 STAGED FAIL:',e.stack||e);process.exitCode=1});
