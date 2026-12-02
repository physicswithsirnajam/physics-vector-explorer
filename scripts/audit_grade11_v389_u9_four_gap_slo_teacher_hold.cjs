#!/usr/bin/env node
'use strict';
/* V389 — Original Unit9 gap-SLO candidate QC, NOT a publisher-key approval.
 * The draft is strictly held; no student bank, runtime loader or count changes.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const draftPath='quality/master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json';
const draft=read(draftPath);
const old=read('question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json');
const framework=read('quality/master-progress/v382-u9-fbise-domain-d-exercise-gates.json');
const manifest=read('question-bank/manifest.json').grades.find(g=>g.grade===11);
const catalog=read('portal/learning-catalog.json').grades.find(g=>g.grade===11);
const u9=catalog.units.find(u=>u.unit===9);
const required=['P-11-D-04','P-11-D-15','P-11-D-16','P-11-D-17'];
const forbids=new Set(['P-11-D-10','P-11-D-19','P-11-D-20','P-11-D-21']);
const slos=new Map(framework.officialUnit9SloRows.map(r=>[r.id,r]));
assert.equal(draft.bankId,'PSN-XI-U09-V389-16-ORIGINAL-TEACHER-HOLD');
assert.equal(draft.status,'teacher-review-hold-not-student-bank');
assert.equal(draft.questionCount,16);assert.equal(draft.questions.length,16);
assert.equal(draft.standaloneQuestionCount,16);
assert.equal(draft.scenarioGroupCount,0);assert.equal(draft.scenarioQuestionCount,0);
assert.equal(draft.priorLiveUnit9Count,24);
assert.equal(draft.publicLiveCountChange,0);
assert.equal(draft.originalGuidebookSourceSlotsHeld,202);
assert.equal(draft.originalTextbookExerciseMcqsHeld,11);
assert.equal(old.questions.length,24);
// Historical V389 candidate review must remain valid after future separately
// approved public bank growth. Enforce a lower bound, not a permanent 24 cap.
assert.ok(manifest.currentLiveBrowserPracticeMcqCount>=2388);
assert.ok(manifest.currentLiveUnitCount>=9);
const unit9Live=manifest.liveEarlyAccessOverlays.find(u=>u.unit===9);
assert.ok(unit9Live?.liveMcqCount>=24);
assert.ok(u9.partialTestBuilderMcqCount>=24);
assert.equal(u9.cloudResultSaving,false);
assert.equal(u9.examReady,false);
assert.equal(draft.studentBankImportAllowed,false);
assert.equal(draft.teacherReviewRequiredBeforeRelease,true);
for(const k of ['officialPerItemSummativeSloCertified','qualifiedIndependentHumanTeacherSignedOff',
 'schoolScoredEligible','studentScoreCloudSave','secureExam'])assert.equal(draft[k],false);
const oldStems=new Set(old.questions.map(q=>q.stem.trim().toLowerCase()));
const allIds=new Set(old.questions.map(q=>q.id)),draftStems=new Set();
const keys={A:0,B:0,C:0,D:0},sloCount={};
let optionRationales=0;
for(const [i,q] of draft.questions.entries()){
 assert.equal(q.id,'XI-U09-V389-'+String(25+i).padStart(2,'0'));
 assert.equal(q.sourceQuestionNumber,25+i);
 assert.equal(q.grade,11);assert.equal(q.unit,9);
 assert.equal(q.type,'single_choice');assert.equal(q.active,false);
 assert.equal(q.studentReleaseStatus,'HELD-for-qualified-teacher-review');
 assert.ok(!allIds.has(q.id));allIds.add(q.id);
 const norm=q.stem.trim().toLowerCase();
 assert.ok(norm.length>55&&!draftStems.has(norm)&&!oldStems.has(norm),'Duplicate or underspecified item');
 draftStems.add(norm);
 assert.equal(q.options.length,4);
 assert.equal(q.options.map(x=>x.id).join(''),'ABCD');
 assert.equal(new Set(q.options.map(x=>x.text.toLowerCase())).size,4,'Distinct independent options');
 assert.ok(q.options.every(o=>o.text.length>=10));
 assert.ok(['A','B','C','D'].includes(q.correctOptionId));
 keys[q.correctOptionId]++;
 assert.equal(q.fourOptionScientificRationales.length,4);
 q.fourOptionScientificRationales.forEach((r,j)=>{
  assert.equal(r.optionId,'ABCD'[j]);
  assert.ok(typeof r.rationale==='string'&&r.rationale.length>=40);
  assert.equal(r.provisionalCorrect,r.optionId===q.correctOptionId);
  optionRationales++;
 });
 assert.equal(q.explanation,q.fourOptionScientificRationales['ABCD'.indexOf(q.correctOptionId)].rationale);
 assert.equal(q.assessmentClassification,'summative-topic-provisional');
 assert.deepEqual(q.sloCodes,[],'No certified individual summative SLO claims');
 assert.equal(q.topicSloCodes.length,1);
 const lead=q.topicSloCodes[0];
 assert.ok(required.includes(lead));
 assert.ok(!forbids.has(lead));
 assert.equal(slos.get(lead)?.statusInUserSuppliedOfficialAssessmentFramework,'Summative');
 sloCount[lead]=(sloCount[lead]||0)+1;
 assert.equal(q.cognitiveLevel,'Unspecified');
 assert.equal(q.difficulty,'Unspecified');
 assert.equal(q.stimulusSetId,null);assert.equal(q.stimulusHtml,null);
 assert.equal(q.stimulusText,null);
 for(const k of ['originalNbfExercise','originalGuidebookExercise','officialItemLevelCertified',
  'independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam',
  'publicSelfPractice'])assert.equal(q[k],false,'Held release/scope guard '+q.id+' '+k);
 assert.match(q.rightsStatus,/not-publisher-transcription/);
}
// Four newly covered official *summative topic leads*, not per-item SLO certification.
assert.deepEqual(required.map(k=>sloCount[k]),[4,4,4,4]);
assert.deepEqual(keys,{A:4,B:4,C:4,D:4});
assert.equal(optionRationales,64);
assert.deepEqual(draft.provisionalTopicCoverageCounts,Object.fromEntries(required.map(k=>[k,4])));
// Representative science guardrails: there is no moving-listener Doppler,
 // first-filter unpolarized Malus calculation, unsupported beat number demand,
 // or gravitational-interferometer formative examination item.
const get=n=>draft.questions[n-25];
assert.equal(get(25).correctOptionId,'A'); // return radar frequency change
assert.equal(get(26).correctOptionId,'B'); // recession -> redshift
assert.equal(get(27).correctOptionId,'C'); // blood velocity along beam
assert.equal(get(28).correctOptionId,'D'); // sonar moving target return
assert.equal(get(29).correctOptionId,'A'); // changing relative phase creates beats
assert.equal(get(31).correctOptionId,'C'); // no drifting phase -> no beats
assert.equal(get(32).correctOptionId,'D'); // smaller frequency difference, longer period
assert.equal(get(35).correctOptionId,'C'); // beat magnitude alone has no sign
assert.equal(get(36).correctOptionId,'D'); // pitch crosses reference
assert.equal(get(37).correctOptionId,'A'); // polarization of scattered sky
assert.equal(get(38).correctOptionId,'B'); // photoelastic birefringence
assert.equal(get(40).correctOptionId,'D'); // mapping stress patterns
const d4=draft.questions.slice(0,4),d15=draft.questions.slice(4,8),
 d16=draft.questions.slice(8,12),d17=draft.questions.slice(12);
assert.ok(d4.every(q=>q.topicSloCodes[0]==='P-11-D-04'));
assert.ok(d15.every(q=>q.topicSloCodes[0]==='P-11-D-15'));
assert.ok(d16.every(q=>q.topicSloCodes[0]==='P-11-D-16'));
assert.ok(d17.every(q=>q.topicSloCodes[0]==='P-11-D-17'));
// Source-independent review candidate file must not be accidentally imported by
// the production runtime or test builder while still active:false.
for(const file of ['build-your-physics-test.html','practice-engine/index.html',
 'shared/practice-bank-unit9-v387-starter24.js','portal/learning-catalog.json']){
 assert.ok(!fs.readFileSync(path.join(root,file),'utf8').includes('v389-u9-16-independent-gap-slo-mcq-teacher-hold'),
   'Teacher-only candidate bank appeared in a public runtime entrypoint: '+file);
}
console.log('V389 TEACHER-HOLD PASS: 16 distinct original draft items, 64 four-option explanations, four uncovered Summative topic leads, balanced provisional keys, no release; Unit9 still 24 and live total 2388.');
