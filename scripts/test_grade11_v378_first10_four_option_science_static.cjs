#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V378: independently authored first ten Unit 8 four-option analytical preflight.
// Automated physics/rationale shape checks are NEVER qualified-human signoff.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const dir='quality/master-progress/';
const review=json(dir+'v378-u8-first10-four-option-science-preflight.json');
const teacher=read(dir+'v378-u8-first10-teacher-option-review.md');
const drafts=json(dir+'v371-u8-p0-first10-independent-correction-drafts.json');
const metadata=json(dir+'v374-u8-first10-fbise-slo-candidate-review.json');
const previous=json(dir+'v377-u8-34-draft-teacher-disposition.json');
const second=json(dir+'v375-u8-next12-fbise-slo-option-firstpass.json');
const third=json(dir+'v376-u8-final12-candidate-review.json');
const queue=json(dir+'v370-u8-teacher-science-priority-queue.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(review.schemaVersion,1);
assert.equal(review.batchId,'V378-U08-V371-FIRST10-FOUR-OPTION-ANALYTICAL-PREFLIGHT');
assert.equal(review.items.length,10);
assert.equal(drafts.corrections.length,10);
assert.equal(metadata.reviewItems.length,10);
assert.equal(previous.records.length,34);
assert.deepEqual(review.summary,{
 independentDraftsReviewed:10,optionRationalesDocumented:40,
 oneBestAnswerPreflightPasses:10,teacherReviewCandidatesUnchanged:5,
 frameworkCognitiveOrScopeHoldsUnchanged:5,qualifiedHumanReviews:0,
 originalPublisherKeyApprovals:0,officialItemSloCertifications:0,
 studentReleases:0,currentAggregateOptionAnalyticalPreflightCoverage:34,
 currentAggregateDraftReviews:34
});
assert.deepEqual(review.cumulativeContext,{
 priorV377HistoricalPreflightCount:24,newFirst10PreflightCount:10,
 aggregatePreflightCount:34,originalGuidebookSlotsIndexed:318,
 provisionalGrade11PublicBank:2364,provisionalUnit8PublicBank:60,
 originalUnit8NBFHeldEndExercises:50,heldTeacherAlternatives:14
});
assert.deepEqual(previous.counts,{
 total:34,candidates:14,holds:20,firstPassFourOptionAudited:24,
 firstTenAwaitingDetailedOptionAudit:10,qualifiedHumanSigned:0,
 officialItemSummativeCertified:0,studentPublished:0
});
assert.equal(second.reviewItems.length,12);
assert.equal(third.items.length,12);
assert.equal(10+second.reviewItems.length+third.items.length,34);
const sources=new Set(),ids=new Set(),issues=new Set();
let candidates=0,holds=0,options=0;
for(let i=0;i<10;i++){
 const item=review.items[i],draft=drafts.corrections[i],meta=metadata.reviewItems[i],
 hist=previous.records[i];
 assert.equal(item.reviewId,'XI-U08-V378-OPTION-REVIEW-'+String(i+1).padStart(2,'0'));
 assert.equal(item.originatingIndependentDraftId,draft.correctionId);
 assert.equal(item.originatingIndependentDraftId,meta.independentDraftId);
 assert.equal(item.originatingIndependentDraftId,hist.independentDraftId);
 assert.equal(item.sourceIssueId,draft.sourceIssueId);
 assert.equal(item.sourceIssueId,meta.originalSourceIssueId);
 assert.equal(item.originalSourceId,draft.sourceId);
 assert.equal(item.originalSourceId,meta.originalSourceId);
 assert.equal(item.originalSourceId,hist.originalSourceId);
 assert.equal(item.publisherPrintedPageFromPriorIndex,draft.sourceOriginalPrintedPage);
 assert.equal(item.originalSourcePageIndependentlyReinspectedInV378,false);
 assert.equal(item.originalQuestionTextImported,false);
 assert.equal(item.independentDraftStem,draft.question.stem);
 assert.equal(item.initialV374ReviewId,meta.reviewId);
 assert.equal(item.preliminaryIndependentAnswer,draft.provisionalScienceAnswer);
 assert.equal(item.preliminaryIndependentAnswer,meta.provisionalDraftAnswer);
 assert.equal(item.suggestedFrameworkSloId,meta.proposedFrameworkSloId);
 assert.deepEqual(item.frameworkListedCognitiveLevels,meta.frameworkListedCognitiveLevels);
 assert.equal(item.preliminaryDemandLevel,meta.itemProposedCognitiveLevel);
 assert.equal(item.cognitiveLevelInOfficialListing,meta.cognitiveLevelWithinFrameworkListing);
 assert.equal(item.preliminaryTeacherTriage,meta.initialAssessmentRecommendation);
 assert.equal(item.preliminaryTeacherTriage,hist.preliminaryTriage==='teacher-review-candidate'
   ?'teacher-review-candidate':'hold-framework-fit-or-cognitive');
 if(item.preliminaryTeacherTriage==='teacher-review-candidate')candidates++;else holds++;
 assert.equal(item.oneBestAnswerPhysicsPreflight,
 'plausible-analytical-first-pass-not-qualified-human-verification');
 assert.equal(item.independentDraftOptions.length,4);
 assert.deepEqual(item.independentDraftOptions.map(o=>o.label),['A','B','C','D']);
 assert.equal(item.independentDraftOptions.filter(o=>o.preliminaryCorrect).length,1);
 assert.equal(item.independentDraftOptions.find(o=>o.preliminaryCorrect).label,item.preliminaryIndependentAnswer);
 for(let j=0;j<4;j++){
  const o=item.independentDraftOptions[j],src=draft.question.options[j];
  assert.equal(o.label,src.label);
  assert.equal(o.independentOptionText,src.text);
  assert.equal(o.preliminaryCorrect,o.label===draft.provisionalScienceAnswer);
  assert.ok(o.physicsRationale.length>=70, 'substantive option rationale required');
  assert.ok(teacher.includes(o.physicsRationale),
    'teacher guide must display scientific rationale for '+draft.correctionId+' option '+o.label);
  options++;
 }
 for(const field of ['independentPhysicsCheck','scientificAssumptions','editorialCaution','frameworkMappingCaution']){
  assert.ok(item[field].length>=60,'missing analysis '+draft.correctionId+' '+field);
 }
 assert.equal(item.originalPublisherQuestionOptionsCertified,false);
 assert.equal(item.qualifiedTeacherAnswerSignedOff,false);
 assert.equal(item.qualifiedTeacherSloSignedOff,false);
 assert.equal(item.originalSourceRightsCleared,false);
 assert.equal(item.releaseEligible,false);
 assert.equal(item.schoolScoredEligible,false);
 assert.equal(item.cloudResultSaving,false);
 assert.ok(teacher.includes(item.originatingIndependentDraftId));
 assert.ok(teacher.includes(item.originalSourceId) || teacher.includes('teacher-only'));
 assert.ok(!ids.has(item.originatingIndependentDraftId));ids.add(item.originatingIndependentDraftId);
 assert.ok(!sources.has(item.originalSourceId));sources.add(item.originalSourceId);
 assert.ok(!issues.has(item.sourceIssueId));issues.add(item.sourceIssueId);
 const q=queue.issues.find(q=>q.sourceIssueId===item.sourceIssueId || q.sourceId===item.originalSourceId);
 assert.ok(q,'Must retain held original source');
 assert.equal(q.qualifiedHumanSignoff,false);
 assert.equal(q.studentPublicationApproved,false);
 assert.equal(hist.humanDisposition.decision,'pending');
 assert.equal(hist.studentPublicationApproved,false);
}
assert.equal(candidates,5);
assert.equal(holds,5);
assert.equal(options,40);
assert.equal(ids.size,10);
assert.equal(sources.size,10);
assert.equal(issues.size,10);
const approx=(a,b,label)=>assert.ok(Math.abs(a-b)<1e-10,label+': '+a+' != '+b);
const m=review.items.map(x=>x.arithmeticPreflight);
assert.equal(m[0],null);
assert.equal(m[2],null);
assert.equal(m[3],null);
assert.equal(m[8],null);
approx(m[1].heatInto_J,m[1].deltaU_J+m[1].workBy_J,'first-law heat balance');
assert.equal(m[4].heatIn_J,m[4].netWorkOut_J);
approx(m[5].efficiency,1-m[5].cold_K/m[5].hot_K,'Carnot hot/cold calculation');
assert.equal(m[6].netDeltaU_cycle_J,0);
approx(m[7].gasEntropy_J_per_K,
 m[7].heatIntoGas_J/m[7].temperature_K,'reversible gas entropy');
approx(m[7].totalEntropy_J_per_K,
 m[7].gasEntropy_J_per_K+m[7].reservoirEntropy_J_per_K,'composite entropy');
approx(m[9].efficiency,1-m[9].cold_K/m[9].hot_K,'equal bath efficiency');
assert.equal(m[9].positiveWorkHeatEnginePossible,false);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const u8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
assert.equal(queue.issues.length,34);
assert.equal(previous.records.filter(x=>x.humanDisposition.decision!=='pending').length,0);
assert.equal(previous.records.filter(x=>x.studentPublicationApproved).length,0);
assert.ok(review.safety.qualifiedHumanTeacherReviewStillRequired);
assert.ok(review.safety.doNotMutateOriginalV377HistoricalSnapshot);
assert.ok(review.safety.doNotMarkPublisherKeysApproved);
assert.ok(review.safety.doNotSetSchoolScoredEligible);
assert.ok(review.safety.doNotModifyStudentBank);
assert.ok(review.safety.doNotEnableCloudResults);
const index=json(dir+'guidebook-source-blocks-v344.json');
assert.equal(index.units.find(x=>x.unit===7).categoryTally.total,117);
assert.equal(index.units.find(x=>x.unit===8).categoryTally.total,201);
console.log('V378 PASS: first 10 independent Unit8 drafts, all 40 choice-by-choice analyses, '+
 '5 preliminary teacher candidates, 5 holds, 34/34 cumulative analytical option coverage, '+
 'no teacher/SLO/source approval, no student release, 2364/60 bank unchanged.');
