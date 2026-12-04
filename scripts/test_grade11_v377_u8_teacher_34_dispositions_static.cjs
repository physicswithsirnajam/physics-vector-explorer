#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V377: guard a teacher-only status register. Automated assertions do not certify physics.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const base='quality/master-progress/';
const r=json(base+'v377-u8-34-draft-teacher-disposition.json');
const guide=read(base+'v377-u8-34-draft-teacher-checklist.md');
const source=[
 json(base+'v374-u8-first10-fbise-slo-candidate-review.json'),
 json(base+'v375-u8-next12-fbise-slo-option-firstpass.json'),
 json(base+'v376-u8-final12-candidate-review.json')
];
const rows=source.flatMap((x,i)=>(x.reviewItems||x.items).map(y=>({original:y,batch:'V'+(374+i),index:i})));
assert.equal(r.schemaVersion,1);
assert.equal(r.registerId,'V377-U08-34-TEACHER-DECISION-QUEUE');
assert.equal(r.dispositionStatus,'pending-qualified-teacher-decisions');
assert.equal(rows.length,34);
assert.equal(r.records.length,34);
assert.deepEqual(r.counts,{
 total:34,candidates:14,holds:20,firstPassFourOptionAudited:24,
 firstTenAwaitingDetailedOptionAudit:10,qualifiedHumanSigned:0,
 officialItemSummativeCertified:0,studentPublished:0
});
const ids=new Set(),sources=new Set(),issues=new Set(),candidate=[];
let checked=0;
const reviewQueue=json(base+'v370-u8-teacher-science-priority-queue.json');
for(let i=0;i<34;i++){
 const a=r.records[i],{original:o,batch,index}=rows[i];
 assert.equal(a.reviewId,'XI-U08-V377-DISPOSITION-'+String(i+1).padStart(2,'0'));
 assert.equal(a.originatingBatch,batch);
 assert.equal(a.independentDraftId,o.independentDraftId);
 assert.equal(a.originalSourceId,o.originalSourceId);
 assert.equal(a.originalSourceIssueId,o.originalSourceIssueId);
 assert.equal(a.sourceReviewId,o.reviewId);
 assert.equal(a.proposedFBISESloId,o.proposedFrameworkSloId??null);
 assert.equal(a.proposedItemCognitiveLevel,o.itemProposedCognitiveLevel);
 assert.deepEqual(a.officialFrameworkListedLevels,
   o.frameworkListedCognitiveLevels||o.listedCognitiveLevels||[]);
 assert.equal(a.frameworkContentFit,o.contentFit);
 assert.equal(a.preliminaryTriage,
   o.initialAssessmentRecommendation==='teacher-review-candidate'
    ?'teacher-review-candidate':'hold-curriculum-or-cognitive-fit');
 assert.equal(a.provisionalIndependentKey,o.provisionalDraftAnswer||o.provisionalIndependentAnswer);
 assert.ok(['A','B','C','D'].includes(a.provisionalIndependentKey));
 assert.ok(a.preliminaryReason.length>25&&a.qualifiedTeacherRequiredDecision.length>25);
 assert.ok(!ids.has(a.independentDraftId));ids.add(a.independentDraftId);
 assert.ok(!sources.has(a.originalSourceId));sources.add(a.originalSourceId);
 assert.ok(!issues.has(a.originalSourceIssueId));issues.add(a.originalSourceIssueId);
 if(a.preliminaryTriage==='teacher-review-candidate')candidate.push(a.independentDraftId);
 const opts=index===1?o.optionLevelPreliminaryAudit:index===2?o.optionReview:null;
 if(index===0){
   assert.equal(a.independentFourOptionAuditStatus,'not-documented-in-v374');
 } else {
   assert.equal(a.independentFourOptionAuditStatus,'independent-automated-four-option-first-pass');
   assert.equal(opts.length,4);
   assert.deepEqual(opts.map(x=>x.label),['A','B','C','D']);
   assert.equal(opts.filter(x=>x.isProvisionalCorrect===true||x.provisionalCorrect===true).length,1);
   checked++;
 }
 for(const k of ['originalPublisherKeyCertified','qualifiedHumanScienceSignoff',
  'qualifiedHumanItemSloSignoff','copyrightOrSourceRightsCleared',
  'officialItemSummativeCertified','schoolScoredEligible',
  'studentPublicationApproved','cloudResultSaving'])
   assert.equal(a[k],false,'No unauthorized signoff '+a.independentDraftId+':'+k);
 assert.equal(a.studentBankPermanentId,null);
 const h=a.humanDisposition;
 assert.equal(h.decision,'pending');
 for(const k of ['qualifiedReviewerReference','reviewedAt','evidenceReference','rationale'])
   assert.equal(h[k],null);
 for(const k of ['sourcePageVerified','textbookScienceVerified',
   'allFourIndependentOptionsChecked','answerAndReasoningApproved',
   'summativeSloAndCognitiveScopeVerified','sourceIndependenceRightsVerified'])
   assert.equal(h[k],false);
 assert.ok(guide.includes(a.independentDraftId));
 assert.ok(guide.includes(a.originalSourceId));
 const q=reviewQueue.issues.find(x=>x.sourceIssueId===a.originalSourceIssueId||
   x.sourceId===a.originalSourceId);
 assert.ok(q,'Missing original held source issue');
 assert.equal(q.status,'awaiting-qualified-teacher-review');
 assert.equal(q.qualifiedHumanSignoff,false);
 assert.equal(q.studentPublicationApproved,false);
}
assert.equal(ids.size,34);
assert.equal(sources.size,34);
assert.equal(issues.size,34);
assert.equal(checked,24);
assert.equal(candidate.length,14);
assert.equal(r.records.filter(x=>x.preliminaryTriage!=='teacher-review-candidate').length,20);
assert.deepEqual(r.safety,{
 allowUnsignedAutomatedApproval:false,originalPublisherSourceItemsRemainHeld:true,
 studentBankChanged:false,studentSchoolScoringChanged:false,cloudResultsChanged:false,
 existingGradeXIProvisionalPublicBankCount:2364,existingUnit8ProvisionalBankCount:60,
 originalGuidebookIndexedSlots:318,originalHeldNBFUnit8EndExercises:50,
 heldTeacherAlternatives:14
});
assert.ok(guide.includes('34-draft'));
assert.ok(guide.includes('0/34 human approvals'));
assert.ok(guide.includes('No public release'));
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const unit8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(unit8.liveMcqCount,u8Live.count);
assert.equal(unit8.schoolScoredEligible,false);
assert.equal(unit8.cloudResultSaving,false);
const index=json(base+'guidebook-source-blocks-v344.json');
assert.equal(index.units.find(x=>x.unit===7).categoryTally.total+
 index.units.find(x=>x.unit===8).categoryTally.total,318);
console.log('V377 PASS: 34/34 linked teacher-only drafts; 14 review candidates, 20 holds; '+
  '24 independently audited four-option sets, first 10 pending detailed option checks; '+
  '0 human academic signoffs, 0 item-SLO certifications, 0 releases; '+
  'Grade XI bank 2364, Unit 8 bank 60 and 318 source positions unchanged.');
