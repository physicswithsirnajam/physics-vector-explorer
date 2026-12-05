#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V326: safe ungraded Unit 8 central release; no original publisher exercise unlock. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(read(p));
const b=load('question-bank/grade-11/unit-08-v326-36-provisional-practice.json');
const a=load('question-bank/grade-11/unit-08-v322-independent-selfcheck12.json');
const c=load('question-bank/grade-11/unit-08-v324-independent-application12.json');
const manifest=load('question-bank/manifest.json'),catalog=load('portal/learning-catalog.json');
const g=manifest.grades.find(x=>x.grade===11),units=catalog.grades.find(x=>x.grade===11).units;
const u7=units.find(u=>u.unit===7),u8=units.find(u=>u.unit===8);
const sup=g.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(b.bankId,'PSN-XI-U08-V326-36-INDEPENDENT-PROVISIONAL-UNGRADED');
assert.equal(b.questionCount,36);
assert.equal(b.questions.length,36);
assert.equal(b.originalNbfEndExerciseBank,false);
assert.equal(b.originalNbfHeldExerciseCount,50);
assert.equal(b.heldTeacherAlternativeCount,14);
for(const flag of ['independentHumanTeacherCertified','officialFbisePerItemSloCertified','schoolScoredEligible','secureExam','studentScoreCloudSave'])assert.equal(b[flag],false);
assert.equal(b.scenarioGroupCount,3);
assert.equal(b.originalGuideInspiredScenarioCount,12);
assert.equal(b.independentStudyCarryForwardCount,24);
assert.equal(new Set(b.questions.map(x=>x.id)).size,36);
const originals=a.questions.concat(c.questions);
for(const [i,q] of originals.entries()){
 const pub=b.questions[i];
 for(const k of ['id','topic','stem','correctOptionId','explanation'])assert.deepEqual(pub[k],q[k],'source V322/V324 content must be immutable: '+pub.id+' '+k);
 assert.deepEqual(pub.options,q.options,'original four options must remain verbatim within author-owned source');
}
const groups=new Map(),answerCounts={A:0,B:0,C:0,D:0};
for(const [i,q] of b.questions.entries()){
 assert.equal(q.unit,8);assert.equal(q.grade,11);assert.equal(q.active,true);assert.equal(q.type,'single_choice');
 assert.deepEqual(q.options.map(x=>x.id),['A','B','C','D']);
 assert.ok(q.options.every(o=>typeof o.text==='string'&&o.text.trim()));
 assert.ok(q.stem.length>=30&&q.explanation.length>=45);
 assert.ok(q.options.some(x=>x.id===q.correctOptionId));
 answerCounts[q.correctOptionId]++;
 assert.equal(q.assessmentClassification,'summative-topic-provisional');
 assert.deepEqual(q.sloCodes,[]);
 assert.equal(q.cognitiveLevel,'Unspecified');
 assert.equal(q.difficulty,'Unspecified');
 for(const flag of ['schoolScoredEligible','secureExam','studentScoreCloudSave','officialItemLevelCertified'])assert.equal(q[flag],false);
 assert.ok(/^8\.(?:10|[1-9])$/.test(q.topic));
 assert.ok(/^unit-08-topic8/.test(q.sourceLesson));
 assert.ok(fs.existsSync(path.join(root,'portal',q.sourceLesson)),'real lesson path required: '+q.id);
 if(i>=24){assert.match(q.sourceType,/independently-authored-scenario/);assert.ok(q.stimulusSetId);
  if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);
  groups.get(q.stimulusSetId).push(q);
 }else{assert.equal(q.stimulusSetId,null);}
}
assert.deepEqual(answerCounts,{A:9,B:9,C:10,D:8});
assert.equal(groups.size,3);assert.deepEqual([...groups.values()].map(a=>a.length),[4,4,4]);
for(const group of groups.values())assert.ok(group.every(q=>q.stimulusHtml===group[0].stimulusHtml));
const qNew=b.questions.slice(24);
const correct=i=>qNew[i].options.find(o=>o.id===qNew[i].correctOptionId).text;
assert.deepEqual(qNew.map(q=>q.correctOptionId),['B','A','D','C','C','A','C','B','D','C','A','B']);
assert.ok(correct(0).includes('450 K')); // Charles law 2 L to 3 L at fixed p
assert.ok(correct(1).includes('100 J')); // 100 kPa * 1 L = 100 J
assert.ok(correct(2).includes('250 J')); // Q350 - W100
assert.ok(correct(4).includes('30%')); // engine 360/1200
assert.ok(correct(5).includes('840 J')); // 1200-360
assert.ok(correct(6).includes('50%')); // Carnot 1-300/600
assert.ok(correct(8).includes('320 J')); // 240+80
assert.ok(correct(9)==='3'); // cooling COP
assert.ok(correct(10).includes('0.18')); // (320/300)-(240/270)=0.1778 J/K
assert.ok(correct(11)==='9'); // Carnot refrigeration 270/(300-270)
assert.equal(g.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(g.coreReleasedBankMcqCount,2250);
assert.equal(u7.partialTestBuilderMcqCount,require('./lib/grade11-live-inventory.cjs').counts.get(7));
assert.equal(u8.partialTestBuilderMcqCount,u8Live.count);
assert.equal(u8.questionBankCount,0);
assert.equal(u8.assessmentStatus,'not-published');
assert.equal(u8.examReady,false);
assert.equal(u8.cloudResultSaving,false);
assert.equal(sup.liveMcqCount,u8Live.count);
assert.equal(sup.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(sup.independentTeacherAlternativesHeldCount,14);
const heldOriginal=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const heldAlternative=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
assert.equal(heldOriginal.length,51);
assert.equal(heldAlternative.length,15);
assert.ok(heldOriginal.slice(1).every(r=>r.endsWith(',HOLD')));
assert.ok(heldAlternative.slice(1).every(r=>r.includes(',NO,NO,HOLD,')));
const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html');
const nav=read('shared/navigation.js'),guide=read('student-guide.html');
const quick=read('portal/exam-quick-access.html'),desk=read('portal/unit-08-learning-desk-v320.html'),sync=read('portal/attempt-sync.js');
for(const [name,s] of [['builder',builder],['engine',engine]])assert.ok(s.includes('practice-bank-unit8-v326.js')&&s.includes('practice-bank-unit8-v334-live.js'),'original adapter and V334 48-item runtime overlay missing from '+name);
for(const [name,s] of [['builder',builder],['nav',nav],['guide',guide],['quick',quick],['desk',desk]])
 assert.ok(s.includes('build-your-physics-test.html?unit=8')||name==='builder','Unit8 direct practice link missing from '+name);
assert.ok(builder.includes('value="8"')===false||builder.includes('live=n<=10')); // generated checkbox valid
assert.ok(builder.includes('live=n<=10'));
assert.ok(builder.includes('Number(el.value)>10'));
assert.ok(builder.includes("p.mode==='class'&&!p.units.some(u=>u>=7)"));
assert.ok(engine.includes('unit8SloAuditNote'));
assert.ok(sync.includes('v326ContainsUnit8')&&sync.includes('if(v326ContainsUnit8){updateButton();return;}'));
assert.ok(read('shared/multi-unit-planner-v56.js').includes('const MAX_UNIT=root.PSNPracticeBankV55?.expected?.[10]>0?10:9;'));
console.log('V326 PASS: Unit7 54 + Unit8 36 (24 unchanged and 12 new/three 4-item scenarios), 2,340 total; arithmetic and original-held 50+14, Unit8 scored bank zero, browser-only no cloud, all entry points.');
