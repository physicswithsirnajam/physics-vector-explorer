#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V342 exact LIVE 60 ungraded Unit8 adapter regression and source safety. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const old=j('question-bank/grade-11/unit-08-v326-36-provisional-practice.json');
const set3=j('question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json');
const set4=j('question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json');
const manifest=j('question-bank/manifest.json').grades.find(g=>g.grade===11);
const u8=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
const catalog=j('portal/learning-catalog.json').grades.find(g=>g.grade===11).units.find(x=>x.unit===8);
assert.equal(old.questionCount,36);assert.equal(set3.questionCount,12);assert.equal(set4.questionCount,12);
assert.equal(manifest.coreReleasedBankMcqCount,2250);assert.equal(manifest.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(u8.liveMcqCount,u8Live.count);assert.equal(u8.independentlyAuthoredCount,u8Live.count);
assert.equal(u8.additionalV337Set4OriginalCount,12);assert.equal(u8.scenarioGroupCount,u8Live.groups);
assert.equal(u8.publicRuntimeLoader,u8Live.loader);
assert.ok(u8.sourceFiles.includes('grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'));
assert.equal(catalog.partialTestBuilderMcqCount,u8Live.count);assert.equal(catalog.independentOriginalScenarioGroupCount,u8Live.groups);
assert.equal(catalog.questionBankCount,0);assert.equal(catalog.assessmentStatus,'not-published');
assert.equal(catalog.examReady,false);assert.equal(catalog.cloudResultSaving,false);
assert.equal(set4.testBuilderEligible,false,'V337 is archived standalone source; V342 applies a separate guarded ungraded adapter');
assert.equal(set4.schoolScoredEligible,false);assert.equal(set4.originalNbfHeldExerciseCount,50);
assert.equal(set4.priorTeacherAlternativesHeldCount,14);
const sources={'unit-08-v326-36-provisional-practice.json':old,
 'unit-08-v332-original-guide-set3-12-ungraded.json':set3,
 'unit-08-v337-original-topic82-83-set4-12-ungraded.json':set4};
let fetches=0;
const prior={expected:Object.freeze({7:54}),names:Object.freeze({7:'Unit7'}),
 async loadBank(){throw Error('Unexpected legacy adapter call')}};
const ctx={PSNPracticeBankV55:prior,fetch:async(uri,args)=>{
 fetches++;assert.equal(args.cache,'no-store');
 const obj=sources[String(uri).split('/').pop()];
 assert.ok(obj,'Unexpected source fetch: '+uri);
 return {ok:true,json:async()=>obj};
}};
const run=(s,c)=>vm.runInNewContext(read(s),c,{timeout:10000,filename:s});
for(const f of ['shared/practice-bank-unit8-v326.js','shared/practice-bank-unit8-v334-live.js','shared/practice-bank-unit8-v342-live60.js'])run(f,ctx);
assert.equal(ctx.PSNPracticeBankV55.expected[8],60);
(async()=>{
 const live=await ctx.PSNPracticeBankV55.loadBank(8,'question-bank/grade-11/');
 assert.equal(fetches,3);assert.equal(live.questions.length,60);
 assert.equal(live.bankId,'PSN-XI-U08-V342-LIVE-60-ORIGINAL-PROVISIONAL-UNSCORED');
 for(const key of ['schoolScoredEligible','studentScoreCloudSave','secureExam','officialPerItemSloCertified','independentHumanTeacherCertified'])
  assert.equal(live[key],false,'Provisional source cannot acquire official assessment flag '+key);
 const ctx48={PSNPracticeBankV55:prior,fetch:ctx.fetch};
 run('shared/practice-bank-unit8-v326.js',ctx48);run('shared/practice-bank-unit8-v334-live.js',ctx48);
 const previous=await ctx48.PSNPracticeBankV55.loadBank(8,'question-bank/grade-11/');
 assert.equal(previous.questions.length,48);
 assert.equal(JSON.stringify(previous.questions),JSON.stringify(live.questions.slice(0,48)),'Previous 48 were mutated');
 const old48=live.questions.slice(0,48),additional=live.questions.slice(48);
 assert.equal(new Set(live.questions.map(q=>q.id)).size,60,'No repeated question ID');
 assert.equal(new Set(live.questions.map(q=>q.stem.trim().toLowerCase())).size,60,'No exact duplicate stem');
 const counts={A:0,B:0,C:0,D:0};
 for(let i=0;i<12;i++){
  const q=additional[i],s=set4.questions[i];
  assert.equal(q.id,s.id);assert.equal(q.stem,s.stem);assert.equal(q.sourceQuestionNumber,i+1);
  assert.equal(q.correctOptionId,s.correctOptionId);
  assert.equal(JSON.stringify(q.options),JSON.stringify(s.options));
  assert.equal(q.explanation,s.explanation);assert.equal(q.sourceOriginalId,s.reviewCandidateId);
  assert.ok(q.explanationHtml.includes('Step 1.')&&q.explanationHtml.includes('Step 2.'));
  assert.equal(q.schoolScoredEligible,false);assert.equal(q.studentScoreCloudSave,false);
  assert.equal(q.secureExam,false);assert.equal(q.originalTextbookExercise,false);
  assert.equal(q.originalGuidebookExercise,false);assert.equal(q.officialItemLevelCertified,false);
  assert.equal(q.cognitiveLevel,'Unspecified');assert.equal(q.sloCodes.length,0);
  assert.equal(q.stimulusSetId,s.stimulusSetId);
  counts[q.correctOptionId]++;
 }
 assert.deepEqual(counts,{A:3,B:3,C:3,D:3});
 assert.equal(old48.filter(q=>q.stimulusSetId).length,12);
 const groups=new Map();
 for(const q of live.questions.filter(q=>q.stimulusSetId)){
  if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);
  groups.get(q.stimulusSetId).push(q);
 }
 assert.equal(groups.size,4);assert.equal([...groups.values()].flat().length,16);
 for(const [id,qs] of groups){
  assert.equal(qs.length,4,'No broken group '+id);
  assert.ok(qs.every(q=>q.stimulusHtml===qs[0].stimulusHtml),'Unequal stimulus '+id);
  assert.match(qs[0].stimulusHtml,/Original practice scenario:/);
 }
 const gas=groups.get('XI-U08-V335-GASLAWS-SET01');
 assert.equal(gas.length,4);assert.match(gas[0].stimulusHtml,/independent, not consecutive/);
 const held50=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
 const held14=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
 assert.equal(held50.length,51);assert.equal(held14.length,15);
 assert.ok(held50.slice(1).every(x=>x.endsWith(',HOLD')));
 assert.ok(held14.slice(1).every(x=>x.includes(',NO,NO,HOLD,')));
 const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html'),hub=read('portal/learning-hub.js'),nav=read('shared/navigation.js');
 for(const [name,html] of [['builder',builder],['engine',engine]]){
  const a=html.indexOf('practice-bank-unit8-v326.js'),b=html.indexOf('practice-bank-unit8-v334-live.js'),c=html.indexOf('practice-bank-unit8-v342-live60.js');
  assert.ok(a>=0&&b>a&&c>b,'V342 adapter sequence missing in '+name);
  assert.ok(!html.includes('practice-bank-unit8-v341-staged60.js'),'Archived V341 preview wired '+name);
 }
 assert.ok(builder.includes(u8Live.pretty)&&builder.includes("n===8?'"+u8Live.count+" provisional MCQs"));
 assert.ok(hub.includes('bankCount>=60')&&nav.includes('unit.partialTestBuilderMcqCount>=60'));
 assert.ok(read('student-guide.html').includes('question-total">'+u8Live.subtotal));
 assert.ok(read('portal/exam-quick-access.html').includes(u8Live.count+' original provisional MCQs'));
 assert.ok(read('portal/unit-08-learning-desk-v320.html').includes(u8Live.count+' ungraded Unit 8 Test Builder MCQs'));
 assert.ok(engine.includes('cfg.units.some(u=>u===7||u===8||u===9)'),'No provisional Unit7/8/9 grade-save events');
 assert.ok(read('portal/attempt-sync.js').includes('if(v326ContainsUnit8){updateButton();return;}'),'No Unit8 cloud results');
 console.log('V342 STATIC PASS: immutable 48 + original V337 12 = 60 public ungraded Unit8 MCQs, 4 intact scenarios, Grade XI 2364, no held original exercise release, grades or Firebase writes.');
})().catch(e=>{console.error('V342 STATIC FAIL',e.stack||e);process.exitCode=1});
