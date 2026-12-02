#!/usr/bin/env node
'use strict';
/* V390: independently reproducible structural + scope audit for proposed
 * corrections. A passing test DOES NOT represent qualified human signoff. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const j=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const proposals=j('quality/master-progress/v390-u9-v389-candidate-science-review-proposals.json');
const original=j('quality/master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json');
const live=j('question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json');
const manifest=j('question-bank/manifest.json').grades.find(g=>g.grade===11);
const framework=j('quality/master-progress/v382-u9-fbise-domain-d-exercise-gates.json');
const catalogue=j('portal/learning-catalog.json').grades.find(g=>g.grade===11);
const decisions=j('quality/master-progress/v390-u9-v389-16-question-science-review-decision-matrix.json');
assert.equal(decisions.questionReviews.length,16);
assert.equal(decisions.humanQualifiedReviewComplete,false);
assert.equal(decisions.officialPerItemSloCertification,false);
assert.equal(decisions.automaticStudentReleaseAllowed,false);
assert.equal(new Set(decisions.questionReviews.map(q=>q.questionId)).size,16);
const decisionCounts={compulsory:0,optional:0,retain:0};
for(const q of decisions.questionReviews){
 const source=original.questions.find(x=>x.id===q.questionId);
 assert.ok(source);
 assert.equal(q.sourceQuestionNumber,source.sourceQuestionNumber);
 assert.equal(q.originalKey,source.correctOptionId);
 assert.equal(q.provisionalTopicLead,source.topicSloCodes[0]);
 assert.equal(q.teacherReviewDecision,'PENDING');
 assert.equal(q.teacherSigner,null);
 assert.equal(q.teacherSignedAt,null);
 assert.equal(q.officialItemCertification,false);
 assert.equal(q.studentPublishApproved,false);
 assert.ok(q.officialListedCognitiveLevels.includes(q.suggestedDemandLabelForTeacherReviewOnly));
 assert.ok(['retain','optional','compulsory'].includes(q.qcClassification));
 decisionCounts[q.qcClassification]++;
}
assert.deepEqual(decisionCounts,{compulsory:2,optional:9,retain:5});

const official=new Map(framework.officialUnit9SloRows.map(x=>[x.id,x]));
const required=['P-11-D-04','P-11-D-15','P-11-D-16','P-11-D-17'];
assert.equal(original.questions.length,16);
assert.equal(live.questions.length,24);
assert.equal(proposals.sourceCandidateFile,'quality/master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json');
assert.equal(proposals.priorCandidateCount,16);
assert.equal(proposals.proposedRevisionCount,11);
assert.equal(proposals.qualifiedTeacherHumanSignoff,false);
assert.equal(proposals.studentPublishingAllowed,false);
assert.equal(proposals.teacherApprovalStatus,'ALL-PENDING');
assert.equal(proposals.originalV389CandidatesMutated,false);
assert.equal(proposals.publicV38724Mutated,false);
assert.equal(proposals.sourcePublisherMCQsImported,false);
assert.deepEqual(proposals.compulsoryRevisionQuestionNumbers,[32,39]);
assert.deepEqual(proposals.optionalRevisionQuestionNumbers,[25,27,28,29,30,31,36,37,38]);
assert.deepEqual(proposals.originalsRetainedWithoutProposedChange,[26,33,34,35,40]);
const live9=manifest.liveEarlyAccessOverlays.find(x=>x.unit===9);
assert.ok(live9&&live9.liveMcqCount>=24);
assert.ok(manifest.currentLiveBrowserPracticeMcqCount>=2388);
assert.equal(live9.cloudResultSaving,false);
assert.equal(live9.schoolScoredEligible,false);
assert.ok(catalogue.units.find(x=>x.unit===9).partialTestBuilderMcqCount>=24);
const byNum=new Map(original.questions.map(x=>[x.sourceQuestionNumber,x]));
const priorIds=new Set(live.questions.map(x=>x.id));
const proposedNumbers=new Set(),proposedStems=new Set();
for(const q of original.questions){
 assert.ok(!priorIds.has(q.id),'Prior original V387 and V389 IDs must not collide');
 assert.equal(q.studentReleaseStatus,'HELD-for-qualified-teacher-review');
 assert.equal(q.active,false);
 assert.equal(q.publicSelfPractice,false);
 assert.equal(q.independentHumanTeacherCertified,false);
 assert.equal(q.schoolScoredEligible,false);
 assert.equal(q.studentScoreCloudSave,false);
 assert.equal(q.secureExam,false);
}
for(const p of proposals.proposedRevisions){
 const o=byNum.get(p.sourceQuestionNumber);
 assert.ok(o,'Unknown V389 source '+p.sourceQuestionNumber);
 assert.ok(!proposedNumbers.has(p.sourceQuestionNumber),'Duplicate revision');
 proposedNumbers.add(p.sourceQuestionNumber);
 assert.equal(p.questionId,o.id);
 assert.equal(p.originalCorrectOptionId,o.correctOptionId);
 assert.equal(p.proposedKey,o.correctOptionId,'Change of original V389 provisional answer requires separately documented audit');
 assert.equal(p.topicLead,o.topicSloCodes[0]);
 assert.ok(required.includes(p.topicLead),'Only summative gap topics are in this batch');
 assert.equal(official.get(p.topicLead).statusInUserSuppliedOfficialAssessmentFramework,'Summative');
 assert.ok(['compulsory','optional'].includes(p.priority));
 assert.equal(p.originalMayRemainAndRevisedVersionBeAddedInstead,p.priority==='optional');
 assert.equal(p.teacherApprovalStatus,'PENDING');
 assert.equal(p.studentPublishApproved,false);
 assert.equal(p.independentScienceReview,'AI-analytical-preflight-not-qualified-human-signoff');
 assert.ok(p.reason.length>=65);
 assert.ok(p.proposedStem.length>70);
 assert.ok(!proposedStems.has(p.proposedStem.toLowerCase()));
 proposedStems.add(p.proposedStem.toLowerCase());
 assert.equal(p.proposedOptions.length,4);
 assert.equal(p.proposedOptions.map(x=>x.id).join(''),'ABCD');
 assert.equal(new Set(p.proposedOptions.map(x=>x.text.toLowerCase())).size,4);
 assert.ok(p.proposedOptions.every(x=>x.text.length>=12));
 assert.ok(p.proposedOptions.every(x=>x.rationale.length>=40));
 assert.equal(p.proposedOptions.filter(x=>x.provisionalCorrect).length,1);
 for(const x of p.proposedOptions)assert.equal(x.provisionalCorrect,x.id===o.correctOptionId);
}
assert.equal(proposedNumbers.size,11);
const q32=proposals.proposedRevisions.find(q=>q.sourceQuestionNumber===32);
assert.equal(q32.priority,'compulsory');
assert.match(q32.proposedStem,/remains nonzero/);
assert.match(q32.proposedStem,/interval between successive beat loudness maxima/);
assert.equal(q32.proposedKey,'D');
const q39=proposals.proposedRevisions.find(q=>q.sourceQuestionNumber===39);
assert.equal(q39.priority,'compulsory');
assert.match(q39.proposedStem,/Rayleigh scattering/);
assert.match(q39.proposedStem,/90° away from the Sun/);
assert.equal(q39.proposedKey,'C');
assert.ok(!q39.proposedStem.includes('Which action is physically meaningful'),'Must resolve near-duplicate wording');
// Preserve all original questions, including unpublished questions not edited by V390.
const combined=original.questions.map(o=>{
 const p=proposals.proposedRevisions.find(q=>q.questionId===o.id);
 return p?{...o,stem:p.proposedStem,
  options:p.proposedOptions.map(x=>({id:x.id,text:x.text})),
  fourOptionScientificRationales:p.proposedOptions.map(x=>({
   optionId:x.id,rationale:x.rationale,provisionalCorrect:x.provisionalCorrect
  })),explanation:p.proposedOptions.find(x=>x.id===o.correctOptionId).rationale}:o;
});
assert.equal(combined.length,16);
assert.equal(new Set([...live.questions,...combined].map(x=>x.id)).size,40);
assert.equal(combined.filter(x=>x.correctOptionId==='A').length,4);
assert.equal(combined.filter(x=>x.correctOptionId==='B').length,4);
assert.equal(combined.filter(x=>x.correctOptionId==='C').length,4);
assert.equal(combined.filter(x=>x.correctOptionId==='D').length,4);
for(const q of combined){
 assert.equal(q.options.map(x=>x.id).join(''),'ABCD');
 assert.equal(q.fourOptionScientificRationales.length,4);
 assert.equal(q.explanation,q.fourOptionScientificRationales['ABCD'.indexOf(q.correctOptionId)].rationale);
 assert.equal(q.active,false);
 assert.equal(q.schoolScoredEligible,false);
 assert.equal(q.studentScoreCloudSave,false);
 assert.equal(q.independentHumanTeacherCertified,false);
 assert.equal(q.publicSelfPractice,false);
 assert.equal(q.officialItemLevelCertified,false);
 assert.deepEqual(q.sloCodes,[]);
}
// A future release PR must explicitly opt in; never depend on the draft overlay
// being imported into a public script or a public unit9 bank.
for(const f of ['build-your-physics-test.html','practice-engine/index.html','shared/practice-bank-unit9-v387-starter24.js']){
 assert.ok(!fs.readFileSync(path.join(root,f),'utf8').includes('v390-u9-v389-candidate-science-review-proposals'),
   'A held academic review proposal was accidentally added to the public runtime');
}
console.log('V390 QC PASS: 16 independent draft MCQs inspected, 2 compulsory fixes, 9 optional distractor/wording upgrades, 5 retain, original V389 source and 24 live Unit9 items untouched, 40 unique IDs in simulated combination, human approval still pending.');
