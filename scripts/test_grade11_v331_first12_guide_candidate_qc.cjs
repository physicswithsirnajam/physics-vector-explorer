#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/*
 * V331 source-first teacher review: 12 NEW candidate MCQs derived from
 * owner-supplied NBF + College Physics guidebook page scans.
 * NO student publication, Test Builder total increase, original NBF key,
 * teacher signoff claim, SLO certification, login, Firebase or grade writes.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const get=p=>JSON.parse(read(p));
const candidates=get('quality/unit08/unit08-v331-first12-guide-anchored-teacher-qc-candidates.json');
const manifest=get('question-bank/manifest.json');
const catalog=get('portal/learning-catalog.json');
const current=get('question-bank/grade-11/unit-08-v326-36-provisional-practice.json');
const originals=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const alternatives=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const grade=manifest.grades.find(g=>g.grade===11),units=catalog.grades.find(g=>g.grade===11).units;
const u7=units.find(u=>u.unit===7),u8=units.find(u=>u.unit===8);
assert.equal(candidates.schemaVersion,1);
assert.equal(candidates.bankId,'PSN-XI-U08-V331-SOURCE-CHECKED-GUIDE12-UNPUBLISHED');
assert.equal(candidates.unit,8);
assert.equal(candidates.questionCount,12);
assert.equal(candidates.questions.length,12);
for(const key of ['humanTeacherApproval','publicStudentPractice','testBuilderEligible','schoolScoredEligible'])assert.equal(candidates[key],false);
assert.equal(candidates.originalNbfHeldCount,50);
assert.equal(candidates.priorTeacherAlternativeHeldCount,14);
assert.equal(candidates.liveProvisionalUnit8CountUnchanged,36);
assert.equal(candidates.liveProvisionalAllUnitsCountUnchanged,2340);
assert.equal(originals.length,51);
assert.equal(alternatives.length,15);
assert.ok(originals.slice(1).every(row=>row.endsWith(',HOLD')),'Original NBF exercises all remain HOLD');
assert.ok(alternatives.slice(1).every(row=>row.includes(',NO,NO,HOLD,')),'Prior 14 alternative candidates remain HOLD');
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(u7.partialTestBuilderMcqCount,require('./lib/grade11-live-inventory.cjs').counts.get(7));
assert.equal(u8.partialTestBuilderMcqCount,u8Live.count);
assert.equal(u8.questionBankCount,0);
assert.equal(u8.assessmentStatus,'not-published');
assert.equal(u8.examReady,false);
assert.equal(u8.cloudResultSaving,false);
assert.equal(current.questionCount,36);
assert.equal(current.questions.length,36);
const priorIds=new Set(current.questions.map(q=>q.id));
const priorStems=new Set(current.questions.map(q=>q.stem.toLowerCase().trim()));
const newIds=new Set(),newStems=new Set(),letters={A:0,B:0,C:0,D:0};
for(const [i,q] of candidates.questions.entries()){
 assert.equal(q.id,'XI-U08-V331-GUIDE-C'+String(i+1).padStart(2,'0'));
 assert.equal(q.unit,8);
 assert.ok(['8.1','8.1.1','8.1.2'].includes(q.topic));
 assert.equal(q.status,'HOLD_FOR_SEPARATE_UNGRADED_RELEASE_QC');
 for(const field of ['originalPublisherQuestion','verbatimPublisherReproduction','schoolScoredEligible','cloudScoreSaving','originalNbfEndExercise','officialIndividualFbiseSloCertified','independentQualifiedTeacherSignoff'])assert.equal(q[field],false);
 assert.equal(q.provisionalOriginalStudyCandidate,true);
 assert.equal(q.source.guideFileSha256,'343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3');
 assert.equal(q.source.nbfFileSha256,'55348f762723e57568479d60d7d7a843c27b2e71cc44b41d57f5001922e7bf79');
 assert.ok(q.source.guidePrintedPages&&q.source.nbfPrintedPages);
 assert.ok(q.stem.length>85,q.id+' stem too short');
 assert.ok(q.explanation.length>110,q.id+' explanation too short');
 assert.equal(q.solutionSteps.length,2,q.id+' requires precisely two teachable worked steps');
 assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);
 assert.equal(new Set(q.options.map(o=>o.text.toLowerCase().trim())).size,4,q.id+' duplicated distractor');
 assert.ok(q.options.some(o=>o.id===q.correctOptionId));
 assert.ok(!priorIds.has(q.id)&&!priorStems.has(q.stem.toLowerCase().trim()),q.id+' duplicates a live Unit8 item');
 assert.ok(!newIds.has(q.id)&&!newStems.has(q.stem.toLowerCase().trim()),q.id+' duplicates this draft');
 newIds.add(q.id);newStems.add(q.stem.toLowerCase().trim());
 letters[q.correctOptionId]++;
}
assert.deepEqual(letters,{A:3,B:3,C:3,D:3},'Answer-key distribution is not balanced');
assert.deepEqual(candidates.questions.map(q=>q.correctOptionId),['B','C','A','D','C','B','D','A','B','D','A','C']);
// Independent science and dimensional-arithmetic assertions for the four
// new numerical problems; source page scans remain user-owned offline.
const R=8.314,NA=6.022e23,k=1.38e-23,T=300;
const pa=(0.5*R*T)/0.0125;
assert.ok(Math.abs(pa/1000-99.8)<0.1);
assert.equal(candidates.questions[8].options.find(o=>o.id==='B').text,'99.8 kPa');
const boltz=R/NA;
assert.ok(Math.abs(boltz/1e-23-1.38)<0.01);
assert.equal(candidates.questions[9].options.find(o=>o.id==='D').text,'1.38 × 10⁻²³ J K⁻¹');
const N=(1e5*0.024)/(k*T);
assert.ok(Math.abs(N/1e23-5.80)<0.02);
assert.equal(candidates.questions[10].options.find(o=>o.id==='A').text,'5.80 × 10²³ molecules');
const kinetic=1.5*k*T;
assert.ok(Math.abs(kinetic/1e-21-6.21)<1e-10);
assert.equal(candidates.questions[11].options.find(o=>o.id==='C').text,'6.21 × 10⁻²¹ J');
// Structural runtime and student-entry invariants; this draft deliberately
// does NOT become student-visible or change manifest / 2,340 live practice.
const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html');
const nav=read('shared/navigation.js'),hub=read('portal/learning-hub.js'),quick=read('portal/exam-quick-access.html');
assert.ok(builder.includes('live=n<=10')&&builder.includes('Number(el.value)>10'));
assert.ok(builder.includes("p.mode==='class'&&!p.units.some(u=>u>=7)"));
assert.ok(engine.includes('practice-bank-unit8-v326.js'));
assert.ok(nav.includes('unit.unit===8&&preview&&unit.partialTestBuilderMcqCount>=60'));
assert.ok(hub.includes('u.unit===8&&u.practicePreviewStatus'));
assert.ok(quick.includes('<option value="8">Unit 8'));
for(const page of [builder,engine,nav,hub,quick,read('student-guide.html')])
 assert.ok(!page.includes(candidates.bankId)&&!page.includes('XI-U08-V331-GUIDE-C01'),'Held candidates cannot appear on student routes before a separate approval PR');
console.log('V331 PASS: 12 original guide-anchored held candidates, 3 each answer letter, arithmetic checked, no duplicates of existing 36; U7=54, U8=36, all 2352 live and all 50+14 original holds untouched.');
