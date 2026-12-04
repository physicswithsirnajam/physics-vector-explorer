#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V335 source-first HELD drafts. This is explicitly NOT a student release. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const draft=json('quality/unit08/unit08-v335-topic82-83-twelve-original-keyless-teacher-candidates.json');
const prior=json('question-bank/grade-11/unit-08-v326-36-provisional-practice.json');
const guide=json('question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json');
const manifest=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const g=manifest.grades.find(x=>x.grade===11);
const u=g.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
const c=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===8);
assert.equal(draft.schemaVersion,1);
assert.equal(draft.bankId,'PSN-XI-U08-V335-TOPIC82-83-12-ORIGINAL-KEYLESS-HELD');
assert.deepEqual(draft.topicFocus,['8.2','8.3']);
assert.equal(draft.questionCount,12);
assert.equal(draft.questions.length,12);
assert.equal(draft.scenarioGroupCount,1);
assert.equal(draft.scenarioItemCount,4);
assert.equal(draft.guidebookSourceRechecked,false);
assert.equal(draft.answersIncluded,false);
assert.equal(draft.explanationsIncluded,false);
assert.equal(draft.status,'KEYLESS_DRAFT_NOT_PUBLISHED_OR_APPROVED');
const holdKeys=['publicStudentPractice','testBuilderEligible','schoolScoredEligible','cloudResultSaving','officialIndividualSloCertified','independentQualifiedTeacherCertified'];
for(const key of holdKeys)assert.equal(draft[key],false,'Draft flag unexpectedly enabled: '+key);
assert.equal(draft.originalNbfEndExerciseHeldCount,50);
assert.equal(draft.priorTeacherAlternativesHeldCount,14);
assert.equal(draft.liveTestBuilderUnit8Unchanged,48);
assert.equal(draft.liveTestBuilderAllUnitsUnchanged,2352);
const stems=new Set([...prior.questions,...guide.questions].map(q=>q.stem.trim().toLowerCase()));
const ids=new Set([...prior.questions,...guide.questions].map(q=>q.id));
const draftIds=new Set(),scenario=new Map(),keys=['A','B','C','D'];
let topic82=0,topic83=0;
for(let i=0;i<12;i++){
 const q=draft.questions[i],id='XI-U08-V335-NBF-C'+String(i+1).padStart(2,'0');
 assert.equal(q.id,id);
 assert.equal(q.unit,8);assert.equal(q.grade,11);
 assert.ok(/^8\.(?:2|3)(?:\.[123])?$/.test(q.topic),'Unapproved unit topic '+q.topic);
 assert.equal(q.source.book,'NBF Physics Grade XI, Unit 8: Heat and Thermodynamics');
 assert.match(q.source.basis,/visually inspected original textbook scans/);
 assert.equal(q.source.guidebookCrossCheck,'NOT_YET_RECHECKED_FOR_V335');
 assert.equal(q.source.lessonHref,i<6?'portal/unit-08-topic82-kinetic-gases-work-v226.html':'portal/unit-08-topic83-gas-laws-v227.html');
 assert.ok(fs.existsSync(path.join(root,q.source.lessonHref)),'Target topic lesson missing');
 assert.ok(q.stem.length>90,'Too short to be a self-contained original question');
 assert.ok(!stems.has(q.stem.trim().toLowerCase()),'Exact stem duplicates an already-live question');
 assert.ok(!ids.has(id)&&!draftIds.has(id),'Duplicate question identifier');
 draftIds.add(id);ids.add(id);stems.add(q.stem.trim().toLowerCase());
 assert.deepEqual(q.options.map(o=>o.id),keys);
 assert.ok(q.options.every(o=>typeof o.text==='string'&&o.text.trim().length>=3));
 assert.equal(new Set(q.options.map(o=>o.text.trim().toLowerCase())).size,4,'Duplicate answer choices');
 assert.equal(q.correctOptionId,null,'No unpublished key on public repository');
 assert.equal(q.explanation,null,'No unpublished teacher explanations');
 assert.deepEqual(q.solutionSteps,[],'No unpublished worked key');
 assert.ok(Array.isArray(q.sloCandidateOnly)&&q.sloCandidateOnly.length>0,'Need labelled provisional SLO orientation');
 for(const flag of ['officialIndividualSloCertified','independentQualifiedTeacherCertified','originalPublisherQuestion','verbatimPublisherReproduction','sourceGuideAnswerCopied','publicStudentPractice','testBuilderEligible','schoolScoredEligible','studentScoreCloudSave','secureExam'])assert.equal(q[flag],false,'Candidate gate changed: '+q.id+' '+flag);
 assert.equal(q.status,'HOLD_FOR_TEACHER_KEY_SCIENCE_SOURCE_SIGNOFF');
 if(i<6){assert.ok(q.topic.startsWith('8.2'));topic82++;assert.equal(q.stimulus,null);assert.equal(q.stimulusSetId,null)}
 else {assert.ok(q.topic.startsWith('8.3'));topic83++}
 if(q.stimulusSetId){assert.ok(i>=6&&i<=9,'Only four linked scenario questions allowed');assert.ok(q.stimulus.length>150);if(!scenario.has(q.stimulusSetId))scenario.set(q.stimulusSetId,[]);scenario.get(q.stimulusSetId).push(q)}
 else assert.equal(q.stimulus,null);
}
assert.equal(topic82,6);assert.equal(topic83,6);
assert.equal(scenario.size,1);
const [scenarioId,group]=[...scenario.entries()][0];
assert.equal(scenarioId,'XI-U08-V335-GASLAWS-SET01');
assert.equal(group.length,4);assert.ok(group.every(q=>q.stimulus===group[0].stimulus));
assert.equal(g.coreReleasedBankMcqCount,2250);
assert.equal(g.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(u.liveMcqCount,u8Live.count);
assert.equal(c.partialTestBuilderMcqCount,u8Live.count);
assert.equal(c.questionBankCount,0);
assert.equal(c.assessmentStatus,'not-published');
assert.equal(c.cloudResultSaving,false);
assert.equal(c.examReady,false);
assert.equal(prior.questionCount,36);assert.equal(guide.questionCount,12);
const originalHolds=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trim().split(/\r?\n/);
const alternatives=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trim().split(/\r?\n/);
assert.equal(originalHolds.length,51);assert.equal(alternatives.length,15);
assert.ok(originalHolds.slice(1).every(x=>x.endsWith(',HOLD')));
assert.ok(alternatives.slice(1).every(x=>x.includes(',NO,NO,HOLD,')));
const publicFiles=['build-your-physics-test.html','practice-engine/index.html','student-guide.html','shared/navigation.js','portal/learning-hub.js','portal/exam-quick-access.html','portal/unit-08-learning-desk-v320.html','question-bank/manifest.json','portal/learning-catalog.json'];
for(const p of publicFiles){const s=read(p);assert.ok(!s.includes(draft.bankId)&&!s.includes('unit08-v335-topic82-83-twelve-original-keyless-teacher-candidates.json'),'Held draft referenced by a live entrypoint: '+p)}
console.log('V335 PASS: 12 original source-oriented keyless drafts across Topics 8.2–8.3; one intact future four-question scenario; no source duplicates, keyed answers, student routes, school scores, cloud grades, certification, or change to live Unit8 48 / all 2352.');
