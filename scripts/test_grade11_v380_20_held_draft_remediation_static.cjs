#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V380: validate all twenty proposed corrective pathways without approving a single question.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const json=p=>JSON.parse(read(p));
const dir='quality/master-progress/';
const m=json(dir+'v380-u8-20-held-draft-remediation.json');
const guide=read(dir+'v380-u8-20-held-teacher-remediation-guide.md');
const history=json(dir+'v377-u8-34-draft-teacher-disposition.json');
const v379=json(dir+'v379-u8-14-candidate-teacher-review-packet.json');
const drafts=[
 ...json(dir+'v371-u8-p0-first10-independent-correction-drafts.json').corrections,
 ...json(dir+'v372-u8-p0-final12-independent-correction-drafts.json').corrections,
 ...json(dir+'v373-u8-p1-final12-independent-correction-drafts.json').corrections
];
const draftMap=new Map(drafts.map(x=>[x.correctionId,x]));
const held=history.records.filter(x=>x.preliminaryTriage==='hold-curriculum-or-cognitive-fit');
const candidates=history.records.filter(x=>x.preliminaryTriage==='teacher-review-candidate');
assert.equal(m.schemaVersion,1);
assert.equal(m.batchId,'V380-U08-20-HELD-DRAFTS-EVIDENCE-LED-REMEDIATION');
assert.equal(drafts.length,34);
assert.equal(draftMap.size,34);
assert.equal(held.length,20);
assert.equal(candidates.length,14);
assert.equal(v379.candidates.length,14);
assert.equal(m.actions.length,20);
assert.deepEqual(m.summary,{
 heldDrafts:20,proposedIndependentRewrites:13,requiringExactAssessmentScopeProof:3,
 retainForFormativeOrSupplementaryLearning:4,retainedOriginalV377Candidates:14,
 retainedOriginalV377Holds:20,allIndependentDraftsPreviouslyPreflighted:34,
 qualifiedHumanSignoffs:0,originalPublisherKeysApproved:0,
 officialItemSloCertifications:0,newStudentPublicQuestions:0
});
assert.deepEqual(m.guards,{
 v377HistoricalRecordNotModified:true,allTwentyRemainHeld:true,
 originalPublisherTextNotImported:true,sourcePageLabelsInheritedNotReinspected:true,
 newStudentBankIdsAssigned:false,existingGradeXIProvisionalPublicBank:2364,
 existingUnit8ProvisionalPublicBank:60,sourceSlotsPreserved:318,
 schoolScoredEligible:false,cloudSavingEnabled:false
});
const counts={'rewrite-proposed':0,'scope-proof-required':0,'formative-only':0};
const ids=new Set(),sources=new Set(),issues=new Set();
for(let i=0;i<20;i++){
 const a=m.actions[i],h=held[i],d=draftMap.get(h.independentDraftId);
 assert.ok(d,'Draft absent: '+h.independentDraftId);
 assert.equal(a.remediationId,'XI-U08-V380-HOLD-'+String(i+1).padStart(2,'0'));
 assert.equal(a.sourceV377ReviewId,h.reviewId);
 assert.equal(a.independentDraftId,h.independentDraftId);
 assert.equal(a.sourceIssueId,h.originalSourceIssueId);
 assert.equal(a.originalSourceId,h.originalSourceId);
 assert.equal(a.independentDraftId,d.correctionId);
 assert.equal(a.originalSourceId,d.sourceId);
 assert.equal(a.sourceIssueId,d.sourceIssueId);
 assert.equal(a.inheritedOriginalPrintedPage,d.sourceOriginalPrintedPage);
 assert.equal(a.sourceOriginalReinspectionInV380,false);
 assert.equal(a.independentDraftTopic,d.topic);
 assert.equal(a.preliminaryAnswerForIndependentDraft,d.provisionalScienceAnswer);
 assert.equal(a.preliminaryFBISESloId,h.proposedFBISESloId);
 assert.equal(a.originalProposedCognitiveLevel,h.proposedItemCognitiveLevel);
 assert.deepEqual(a.originalFrameworkCognitiveLevels,h.officialFrameworkListedLevels);
 assert.equal(a.originalFrameworkFit,h.frameworkContentFit);
 assert.equal(a.priorHoldReason,h.preliminaryReason);
 assert.equal(a.priorTeacherAction,h.qualifiedTeacherRequiredDecision);
 assert.equal(a.scientificPreflightVerdict,
  'provisionally-physics-consistent-only-under-stated-assumptions');
 assert.ok(a.physicsEvidenceAndCaution.length>=90,'Reasoned physics preflight required');
 assert.ok(a.recommendedNextAction.length>=90,'Precise suggested remediation required');
 assert.ok(a.proposedCurriculumFitHypothesis.length>=55,'Conditional mapping required');
 assert.ok(a.additionalTeacherChecks.length>=60,'Required teacher checks missing');
 assert.ok(Object.prototype.hasOwnProperty.call(counts,a.pathway),'Bad remedy type');
 counts[a.pathway]++;
 if(a.pathway==='formative-only'){
   assert.equal(a.proposedReplacementSloCandidate,null);
   assert.equal(a.proposedReplacementCognitiveDemand,null);
 }else{
   assert.ok(/^P-11-C-\d\d$/.test(a.proposedReplacementSloCandidate));
   assert.ok(a.proposedReplacementCognitiveDemand);
 }
 assert.equal(a.originalIndependentDraftMayRemainTeacherOnly,true);
 assert.equal(a.draftCanBeRetainedPlusSeparateOriginallyWordedAlternative,
  a.pathway==='rewrite-proposed');
 assert.equal(a.proposedAlternativeIsNotFinalStudentMCQ,true);
 assert.equal(a.teacherReviewStatus,'awaiting-qualified-review');
 for(const f of [
 'publisherOriginalKeyApproved','qualifiedHumanScienceApproved',
 'officialIndividualSummativeSloCertified','humanCopyrightOrRightsApproved',
 'changeToV377HoldStatusAuthorized','studentPublicationApproved',
 'schoolScoredEligible','cloudResultSaving'
 ])assert.equal(a[f],false,'Never auto-approve '+a.independentDraftId+' '+f);
 assert.equal(a.permanentStudentItemId,null);
 assert.equal(h.studentPublicationApproved,false);
 assert.equal(h.qualifiedHumanScienceSignoff,false);
 assert.equal(h.humanDisposition.decision,'pending');
 assert.ok(!ids.has(a.independentDraftId));ids.add(a.independentDraftId);
 assert.ok(!sources.has(a.originalSourceId));sources.add(a.originalSourceId);
 assert.ok(!issues.has(a.sourceIssueId));issues.add(a.sourceIssueId);
 assert.ok(guide.includes(a.independentDraftId));
 assert.ok(guide.includes(a.originalSourceId));
 assert.ok(guide.includes(a.recommendedNextAction));
 assert.ok(guide.includes(a.physicsEvidenceAndCaution));
}
assert.deepEqual(counts,{'rewrite-proposed':13,'scope-proof-required':3,'formative-only':4});
assert.equal(ids.size,20);
assert.equal(sources.size,20);
assert.equal(issues.size,20);
assert.equal(new Set(v379.candidates.map(x=>x.independentDraftId).filter(id=>ids.has(id))).size,0);
assert.equal(history.records.filter(x=>x.studentPublicationApproved).length,0);
assert.ok(guide.includes('No question is approved'));
assert.ok(guide.includes('All remain held'));
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const unit8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(unit8.liveMcqCount,u8Live.count);
assert.equal(unit8.schoolScoredEligible,false);
assert.equal(unit8.cloudResultSaving,false);
const source=json(dir+'guidebook-source-blocks-v344.json');
assert.equal(source.units.find(x=>x.unit===7).categoryTally.total,117);
assert.equal(source.units.find(x=>x.unit===8).categoryTally.total,201);
const q=json(dir+'v370-u8-teacher-science-priority-queue.json');
assert.equal(q.issues.length,34);
assert.ok(q.issues.every(x=>!x.studentPublicationApproved&&!x.qualifiedHumanSignoff));
console.log('V380 PASS: all 20 independent held Unit8 draft science/SLO remediation plans, 13 independent rewrite proposals, 3 exact-scope checks, 4 formative holds; original 14/20, 318 source index and 2364/60 provisional bank preserved with zero teacher approvals, certified SLOs or student releases.');
