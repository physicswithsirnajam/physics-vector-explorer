#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V379 validates teacher-facing evidence packets; no automated academic signoff.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const rd=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(rd(p));
const base='quality/master-progress/';
const p=j(base+'v379-u8-14-candidate-teacher-review-packet.json');
const guide=rd(base+'v379-u8-14-candidate-teacher-review-dossier.md');
const register=j(base+'v377-u8-34-draft-teacher-disposition.json');
const drafts=[
 ...j(base+'v371-u8-p0-first10-independent-correction-drafts.json').corrections,
 ...j(base+'v372-u8-p0-final12-independent-correction-drafts.json').corrections,
 ...j(base+'v373-u8-p1-final12-independent-correction-drafts.json').corrections
];
const optionReviews=[
 ...j(base+'v378-u8-first10-four-option-science-preflight.json').items,
 ...j(base+'v375-u8-next12-fbise-slo-option-firstpass.json').reviewItems,
 ...j(base+'v376-u8-final12-candidate-review.json').items
];
const dBy=new Map(drafts.map(x=>[x.correctionId,x]));
const oBy=new Map(optionReviews.map(x=>[x.originatingIndependentDraftId||x.independentDraftId,x]));
const candidates=register.records.filter(x=>x.preliminaryTriage==='teacher-review-candidate');
assert.equal(p.schemaVersion,1);
assert.equal(p.batchId,'V379-U08-14-QUALIFIED-TEACHER-CANDIDATE-PACKET');
assert.equal(p.candidates.length,14);
assert.equal(candidates.length,14);
assert.equal(register.records.length,34);
assert.equal(drafts.length,34);
assert.equal(optionReviews.length,34);
assert.equal(dBy.size,34);
assert.equal(oBy.size,34);
assert.deepEqual(p.summary,{
 preliminaryTeacherCandidates:14,fourChoiceExplanations:56,
 applicationTrack:6,conceptualTrack:8,
 originalFrameworkOrCognitiveHoldsRemaining:20,
 totalIndependentDraftsOptionPreflight:34,
 qualifiedHumanSignoffs:0,itemLevelFBISESloCertifications:0,
 publisherKeyCertifications:0,newStudentReleases:0
});
assert.deepEqual(p.sourceInventory,{
 indexedGuidebookSlots:318,existingGradeXIProvisionalBrowserBank:2364,
 existingUnit8ProvisionalBrowserBank:60,originalUnit8EndExerciseHolds:50,
 independentTeacherAlternativesHeld:14
});
assert.deepEqual(p.releaseGuards,{
 oldV377SnapshotNeverMutated:true,studentBankUnchanged:true,
 schoolScoredEligible:false,cloudResultSaving:false,
 noAutomaticHumanApproval:true
});
let optionCount=0,apps=0,concepts=0;
const seen=new Set(),sources=new Set();
for(let i=0;i<p.candidates.length;i++){
 const t=p.candidates[i],r=candidates[i],d=dBy.get(r.independentDraftId),o=oBy.get(r.independentDraftId);
 assert.ok(d&&o,'Missing paired source for candidate '+i);
 assert.equal(t.teacherPacketId,'XI-U08-V379-TEACHER-CANDIDATE-'+String(i+1).padStart(2,'0'));
 assert.equal(t.independentDraftId,r.independentDraftId);
 assert.equal(t.independentDraftId,d.correctionId);
 assert.equal(t.sourceIssueId,r.originalSourceIssueId);
 assert.equal(t.sourceIssueId,d.sourceIssueId);
 assert.equal(t.sourceId,r.originalSourceId);
 assert.equal(t.sourceId,d.sourceId);
 assert.equal(t.originReviewId,r.sourceReviewId);
 assert.equal(t.printedPageInherited,d.sourceOriginalPrintedPage);
 assert.equal(t.originalSourceReinspectedForV379,false);
 assert.equal(t.stem,d.question.stem);
 assert.equal(t.topic,d.topic);
 assert.equal(t.provisionalIndependentKey,d.provisionalScienceAnswer);
 assert.equal(t.provisionalIndependentKey,r.provisionalIndependentKey);
 assert.equal(t.firstPassExplanation,d.workedTeacherExplanation);
 assert.equal(t.firstPassSloCandidate,r.proposedFBISESloId);
 assert.deepEqual(t.firstPassFrameworkListing,r.officialFrameworkListedLevels);
 assert.equal(t.itemCognitiveDemand,r.proposedItemCognitiveLevel);
 assert.equal(t.firstPassContentFit,'direct');
 assert.equal(t.teacherSpecificRequiredDecision,r.qualifiedTeacherRequiredDecision);
 assert.equal(t.teacherReviewTrack,r.proposedItemCognitiveLevel==='Application'
  ?'numeric-or-model-application':'conceptual-interpretation');
 if(t.teacherReviewTrack==='numeric-or-model-application')apps++;else concepts++;
 assert.equal(t.options.length,4);
 assert.deepEqual(t.options.map(x=>x.label),['A','B','C','D']);
 assert.equal(t.options.filter(x=>x.preliminaryCorrect).length,1);
 assert.equal(t.options.find(x=>x.preliminaryCorrect).label,d.provisionalScienceAnswer);
 for(let n=0;n<4;n++){
  const x=t.options[n],q=d.question.options[n],
   raw=o.independentDraftOptions?.[n]||o.optionLevelPreliminaryAudit?.[n]||o.optionReview?.[n];
  assert.equal(x.label,q.label);
  assert.equal(x.text,q.text);
  assert.equal(raw.label,q.label);
  const why=raw.physicsRationale||raw.rationale||raw.scientificReason;
  assert.equal(x.independentScientificRationale,why);
  assert.ok(why.length>=25,'Missing rationale for candidate '+i+' choice '+n);
  assert.equal(x.preliminaryCorrect,x.label===d.provisionalScienceAnswer);
  assert.ok(guide.includes(why),'Teacher dossier must contain every independent option rationale');
  optionCount++;
 }
 assert.ok(t.scientificEditorialCaution.length>24);
 assert.ok(guide.includes(t.sourceId));
 assert.ok(guide.includes(t.stem));
 assert.ok(guide.includes(t.teacherSpecificRequiredDecision));
 assert.ok(t.requiredEvidence.length>=6);
 assert.ok(!seen.has(t.independentDraftId));seen.add(t.independentDraftId);
 assert.ok(!sources.has(t.sourceId));sources.add(t.sourceId);
 assert.equal(t.decisionTemplate.decision,'pending');
 assert.equal(t.decisionTemplate.qualifiedReviewerEvidenceId,null);
 assert.equal(t.decisionTemplate.reviewedAt,null);
 assert.equal(t.decisionTemplate.evidenceLocation,null);
 assert.equal(t.decisionTemplate.reviewerRemarks,null);
 for(const k of ['sourcePageIndependentlyChecked','physicsVerified',
  'fourOptionsAndKeyVerified','frameworkSloExactScopeAndCognitionVerified',
  'independenceAndRightsVerified'])
  assert.equal(t.decisionTemplate[k],false);
 for(const k of ['qualifiedHumanAcademicApproved','officialItemFBISESummativeCertified',
  'sourcePublisherKeyApproved','rightsClearanceApproved','studentReleaseApproved',
  'schoolScoredEligible','cloudResultSaving'])assert.equal(t[k],false);
 assert.equal(t.studentBankPermanentId,null);
 assert.equal(r.humanDisposition.decision,'pending');
 assert.equal(r.studentPublicationApproved,false);
}
assert.equal(optionCount,56);
assert.equal(seen.size,14);
assert.equal(sources.size,14);
assert.equal(apps,6);
assert.equal(concepts,8);
assert.equal(register.records.filter(x=>x.preliminaryTriage==='hold-curriculum-or-cognitive-fit').length,20);
assert.equal(register.records.filter(x=>x.qualifiedHumanScienceSignoff||x.studentPublicationApproved).length,0);
assert.ok(guide.includes('not a certification'));
assert.ok(guide.includes('20 remaining'));
const grade=j('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const u8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
const guidebook=j(base+'guidebook-source-blocks-v344.json');
assert.equal(guidebook.units.find(x=>x.unit===7).categoryTally.total,117);
assert.equal(guidebook.units.find(x=>x.unit===8).categoryTally.total,201);
console.log('V379 PASS: 14 preliminary teacher candidates, 56 independently reasoned options, '+
'6 application/8 conceptual, 20 academic holds untouched, 0 teacher approvals/certifications/releases, '+
'318 source identities and 2364 Grade XI / 60 Unit8 provisional items unchanged.');
