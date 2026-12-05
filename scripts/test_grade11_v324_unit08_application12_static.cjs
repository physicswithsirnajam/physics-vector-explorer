#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V324: independent, ungraded application practice. Not NBF original answers or a scored release. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const json=p=>JSON.parse(read(p));
const bank=json('question-bank/grade-11/unit-08-v324-independent-application12.json');
const first=json('question-bank/grade-11/unit-08-v322-independent-selfcheck12.json');
const manifest=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const units=catalog.grades.find(g=>g.grade===11).units;
const u8=units.find(u=>u.unit===8),u7=units.find(u=>u.unit===7);
const page=read('portal/unit-08-v324-application-selfcheck.html');
const app=read('portal/unit-08-v324-application-selfcheck.js');
const desk=read('portal/unit-08-learning-desk-v320.html');
const guide=read('student-guide.html');
const quick=read('portal/exam-quick-access.html');
const nav=read('shared/navigation.js');
assert.equal(bank.bankId,'PSN-XI-U08-V324-INDEPENDENT-UNSCORED-APPLICATION-12');
assert.equal(bank.schemaVersion,1);
assert.equal(bank.unit,8);
assert.equal(bank.status,'public-ungraded-lesson-self-check-only');
assert.equal(bank.questionCount,12);
assert.equal(bank.questions.length,12);
assert.equal(bank.originalNbfEndExerciseBank,false);
assert.equal(bank.testBuilderEligible,false);
assert.equal(bank.schoolScoredEligible,false);
assert.equal(bank.officialQuestionLevelSloCertified,false);
assert.equal(bank.studentAccountOrCloudResultSaving,false);
assert.match(bank.academicReview,/no independent qualified teacher science signoff/);
assert.deepEqual(bank.questions.map(q=>q.topic),['8.1','8.2','8.3','8.3','8.4','8.4','8.5','8.6','8.7','8.8','8.9','8.10']);
assert.deepEqual(bank.questions.map(q=>q.correctOptionId),['B','C','A','D','B','C','A','D','C','B','D','A']);
const sourceIds=new Set(first.questions.map(x=>x.id));
const sourceStems=new Set(first.questions.map(x=>x.stem));
const counts={A:0,B:0,C:0,D:0};
for(const [i,q] of bank.questions.entries()){
 assert.equal(q.id,'XI-U08-V324-SC'+String(i+13).padStart(2,'0'));
 assert.ok(!sourceIds.has(q.id),'new question ID');
 assert.ok(!sourceStems.has(q.stem),'new question stem');
 assert.ok(q.stem.length>50 && q.explanation.length>90);
 assert.equal(q.options.length,4);
 assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);
 assert.equal(new Set(q.options.map(o=>o.text)).size,4);
 assert.ok(q.options.every(o=>o.text.length>0));
 assert.equal(q.originalTextbookExercise,false);
 assert.equal(q.schoolScoredEligible,false);
 assert.equal(q.individualOfficialSloCertified,false);
 assert.equal(q.cognitiveCertified,false);
 assert.match(q.itemSource,/independently-authored/);
 const file=path.resolve(ROOT,'portal',q.sourceLesson);
 assert.ok(file.startsWith(path.join(ROOT,'portal')+path.sep),'source lesson must stay under portal');
 assert.ok(fs.existsSync(file),'missing actual source lesson '+q.id);
 assert.ok(read('portal/'+q.sourceLesson.replace(/^\.\//,'')).includes(q.topic),'topic mismatch');
 counts[q.correctOptionId]++;
}
assert.deepEqual(counts,{A:3,B:3,C:3,D:3});
assert.equal(new Set(bank.questions.map(q=>q.topic)).size,10);
const math=[-200,2*450/300,100*450/300,0-(-150),0+250,1200-360,(1-400/500)*100,180+60,-600/400+600/300];
assert.deepEqual(math.map(n=>Number(n.toFixed(6))),[-200,3,150,150,250,840,20,240,0.5]);
for(const [id,display] of [['SC14','−200'],['SC15','3.0'],['SC16','150'],['SC17','150'],['SC18','250'],['SC19','840'],['SC22','20'],['SC23','240'],['SC24','0.5']]){
 const q=bank.questions.find(q=>q.id.endsWith(id));
 assert.ok(q.options.find(o=>o.id===q.correctOptionId).text.includes(display),'keyed math result '+id);
}
assert.equal(u8.questionBankCount,0);
assert.equal(u8.assessmentStatus,'not-published');
assert.notEqual(u8.examReady,true,'Unit8 remains not exam-ready even when catalogue flag is omitted');
assert.equal(u8.resourceIds.length,0);
assert.equal(u7.partialTestBuilderMcqCount,require('./lib/grade11-live-inventory.cjs').counts.get(7));
assert.equal(manifest.grades.find(g=>g.grade===11).totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(first.questionCount,12);
assert.equal(first.testBuilderEligible,false);
for(const [name,source] of [['Unit 8 Learning Desk',desk],['Student Guide',guide],['Exam Quick Access',quick],['Global Units & Resources menu',nav]])
 assert.ok(source.includes('unit-08-v324-application-selfcheck.html'),'Set 2 student route absent in '+name);
// The self-check page is the destination: it links back to Set 1 rather than itself.
assert.match(page,/href="\.\/unit-08-v322-independent-selfcheck\.html"/);
assert.match(page,/data-school-scored-release="false"/);
assert.match(page,/data-independent-study="true"/);
assert.match(page,/unit-08-v322-independent-selfcheck\.html/);
assert.match(page,/Original textbook questions remain separate/);
assert.match(page,/No personal data or cloud grades collected/);
assert.match(page,/href="\.\/unit78-learning-desk-v320\.css"/);
assert.match(page,/src="\.\/unit-08-v324-application-selfcheck\.js"/);
assert.match(app,/unit-08-v324-independent-application12\.json/);
assert.match(app,/bank\.bankId!=='PSN-XI-U08-V324-INDEPENDENT-UNSCORED-APPLICATION-12'/);
assert.match(app,/elements\.feedback\.focus/);
assert.match(desk,/24 independently authored/);
assert.match(nav,/id:'v324-u08-twelve-application-ungraded-checks',category:'PRACTISE'/);
assert.match(nav,/href:'\.\/unit-08-v324-application-selfcheck\.html',access:'public-link'/);
for(const source of [page,app])for(const bad of [/localStorage/,/sessionStorage/,/indexedDB/,/firebase/i,/firestore/i,/saveResult/,/uploadResult/,/studentUid/,/scoreTotal/])
 assert.doesNotMatch(source,bad,'no grade saving');
const originalHolds=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const candidateHolds=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
assert.equal(originalHolds.length,51);
assert.equal(candidateHolds.length,15);
assert.ok(originalHolds.slice(1).every(x=>x.endsWith(',HOLD')));
assert.ok(candidateHolds.slice(1).every(x=>x.includes(',NO,NO,HOLD,')));
console.log('V324 PASS: 12 additional original Unit8 ungraded checks; 10 topics, 9 independent arithmetic results, balanced A-D, both study links, intact original holds, 0 Unit8 scored items and 2304 unchanged.');
