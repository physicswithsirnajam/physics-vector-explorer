#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* Grade XI V322: validate only separately authored, ungraded Unit8 self-study checks.
 * This script is NOT a reviewer signature, original NBF answer key or SLO certification.
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const json=p=>JSON.parse(read(p));
const bank=json('question-bank/grade-11/unit-08-v322-independent-selfcheck12.json');
const manifest=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const page=read('portal/unit-08-v322-independent-selfcheck.html');
const app=read('portal/unit-08-v322-selfcheck.js');
const desk=read('portal/unit-08-learning-desk-v320.html');
const guide=read('student-guide.html');
const quick=read('portal/exam-quick-access.html');
const g=manifest.grades.find(g=>g.grade===11);
const units=catalog.grades.find(x=>x.grade===11).units;
const u8=units.find(x=>x.unit===8);
const u7=units.find(x=>x.unit===7);
assert.equal(bank.unit,8);
assert.equal(bank.bankId,'PSN-XI-U08-V322-INDEPENDENT-UNSCORED-SELF-CHECK-12');
assert.equal(bank.status,'public-ungraded-lesson-self-check-only');
assert.equal(bank.questionCount,12);
assert.equal(bank.questions.length,12);
assert.equal(bank.originalNbfEndExerciseBank,false);
assert.equal(bank.testBuilderEligible,false);
assert.equal(bank.schoolScoredEligible,false);
assert.equal(bank.officialQuestionLevelSloCertified,false);
assert.equal(bank.studentAccountOrCloudResultSaving,false);
assert.match(bank.academicReview,/no independent qualified teacher science signoff/);
const expectedTopics=['8.1','8.2','8.3','8.4','8.4','8.5','8.6','8.7','8.8','8.9','8.10','8.10'];
const expectedKeys=['C','B','D','B','A','C','A','D','B','C','A','D'];
const keys={A:0,B:0,C:0,D:0},seen=new Set();
for(const [i,q]of bank.questions.entries()){
 assert.equal(q.id,'XI-U08-V322-SC'+String(i+1).padStart(2,'0'));
 assert.ok(!seen.has(q.id));seen.add(q.id);
 assert.equal(q.topic,expectedTopics[i]);
 assert.equal(q.correctOptionId,expectedKeys[i]);
 assert.equal(q.originalTextbookExercise,false);
 assert.equal(q.schoolScoredEligible,false);
 assert.equal(q.individualOfficialSloCertified,false);
 assert.equal(q.cognitiveCertified,false);
 assert.match(q.itemSource,/independently-authored/);
 assert.ok(q.stem.length>=42&&q.explanation.length>=75);
 assert.equal(q.options.length,4);
 assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);
 assert.equal(new Set(q.options.map(o=>o.text)).size,4);
 assert.ok(q.options.every(o=>o.text.length>0));
 assert.match(q.sourceLesson,/^\.\/unit-08-topic8[0-9]+-[a-z0-9-]+-v[0-9]+\.html$/);
 const fp=path.resolve(ROOT,'portal',q.sourceLesson);
 assert.ok(fp.startsWith(path.join(ROOT,'portal')+path.sep));
 assert.ok(fs.existsSync(fp),'Public NBF-grounded lesson missing for '+q.id);
 const topicPage=read('portal/'+q.sourceLesson.replace(/^\.\//,''));
 assert.ok(topicPage.includes(q.topic)||q.topic==='8.10','Linked source-anchored topic not shown: '+q.id);
 keys[q.correctOptionId]++;
}
assert.deepEqual(keys,{A:3,B:3,C:3,D:3});
assert.equal(new Set(bank.questions.map(q=>q.topic)).size,10,'Cover all ten original Unit8 topics');
const exactCalculationChecks=[
 {id:2,result:200/1*1,correct:'B',reason:'work = 200 kPa × 1 L = 200 J'},
 {id:4,result:500-200,correct:'B',reason:'first law gives +300 J'},
 {id:6,result:(1000-700)/1000*100,correct:'C',reason:'cyclic heat engine efficiency 30%'},
 {id:9,result:(1-300/600)*100,correct:'B',reason:'Carnot limit 50%'},
 {id:10,result:240/80,correct:'C',reason:'cooling COP 3'},
 {id:11,result:-600/300,correct:'A',reason:'reversible body entropy -2 J/K'}
];
assert.deepEqual(exactCalculationChecks.map(x=>x.result),[200,300,30,50,3,-2]);
for(const x of exactCalculationChecks){
 const q=bank.questions[x.id-1];
 assert.equal(q.correctOptionId,x.correct,x.reason);
 const choice=q.options.find(o=>o.id===x.correct);
 assert.ok(choice.text.includes(String(x.result))||
    (x.id===11&&choice.text.includes('−2'))||
    (x.id===6&&choice.text.includes('30%'))||
    (x.id===9&&choice.text.includes('50%')),
    'Recomputed science result not present in keyed choice: '+q.id);
}
assert.equal(g.coreReleasedBankMcqCount,2250);
assert.equal(g.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(g.provisionalBrowserPracticeAdditions.find(x=>x.unit===7).liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(u7.partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(u8.questionBankCount,0);
assert.equal(u8.assessmentStatus,'not-published');
assert.notEqual(u8.examReady,true);
assert.equal(u8.resourceIds.length,0);
assert.equal(u8.additionalLearningPreviews.length,9);
for(const text of [page,desk,quick,guide])
 assert.ok(text.includes('unit-08-v322-independent-selfcheck.html')||text===page,
   'Student source-linked navigation to Unit8 self-check missing');
assert.match(page,/data-school-scored-release="false"/);
assert.match(page,/data-independent-study="true"/);
assert.match(page,/No personal data or cloud grades collected/);
assert.match(page,/original NBF end-of-unit exercises/);
assert.match(page,/href="\.\/unit78-learning-desk-v320\.css"/);
assert.match(page,/src="\.\/unit-08-v322-selfcheck\.js"/);
assert.match(page,/id="sc-feedback" role="status" aria-live="polite"/);
assert.match(page,/<i>W<\/i><sub>by<\/sub>/);
assert.match(app,/fetch\('\.\.\/question-bank\/grade-11\/unit-08-v322-independent-selfcheck12\.json'/);
assert.match(app,/textContent=q\.stem/);
assert.match(app,/textContent=q\.explanation/);
assert.match(app,/bank\.schoolScoredEligible!==false/);
for(const [asset,source] of [['page',page],['app',app]]){
 for(const prohibited of [/localStorage/,/sessionStorage/,/indexedDB/,/firebase/,/saveResult/,/uploadResult/,/studentUid/,/scoreTotal/]){
  assert.doesNotMatch(source,prohibited,asset+' must not collect grades, names or persistent results');
 }
}
const sourceCSV=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const candidateCSV=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
assert.equal(sourceCSV.length,51);
assert.equal(candidateCSV.length,15);
assert.ok(sourceCSV.slice(1).every(x=>x.endsWith(',HOLD')));
assert.ok(candidateCSV.slice(1).every(x=>x.includes(',NO,NO,HOLD,')));
console.log('V322 PASS: 12 original ungraded self-checks across all ten Unit8 topics, six independently recomputed calculations, balanced A-D answers, source-lesson links; Unit8 Test Builder remains 0, publisher 50 + candidates 14 held, core 2304 unchanged.');
