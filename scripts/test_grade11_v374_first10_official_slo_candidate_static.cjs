#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V374: official FBISE SLO METADATA (checked), tentative teacher-only ITEM mapping (not approved).
 * Passing this regression NEVER certifies individual summative question eligibility. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const e=json('quality/master-progress/v374-u8-first10-fbise-slo-candidate-review.json');
const guide=read('quality/master-progress/v374-u8-first10-fbise-teacher-audit-guide.md');
const a=json('quality/master-progress/v371-u8-p0-first10-independent-correction-drafts.json');
const b=json('quality/master-progress/v372-u8-p0-final12-independent-correction-drafts.json');
const c=json('quality/master-progress/v373-u8-p1-final12-independent-correction-drafts.json');
const queue=json('quality/master-progress/v370-u8-teacher-science-priority-queue.json');
const led=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const near=(x,y,msg,tol=1e-10)=>assert.ok(Math.abs(x-y)<tol,msg+' mismatch '+x+' vs '+y);
assert.equal(e.schemaVersion,1);
assert.equal(e.batchId,'V374-U08-FIRST10-FBISE-SLO-CANDIDATE-REVIEW');
assert.equal(e.referenceFramework.userProvidedFileName,'11_Physics_HSSC_I_model_paper_50_percent(20261129-091605).pdf');
assert.deepEqual(e.referenceFramework.frameworkTablePrintedPages,[7,8]);
assert.deepEqual(e.referenceFramework.frameworkTablePdfPages,[13,14]);
assert.ok(e.referenceFramework.officialFBISECrosscheckUrl.startsWith('https://www.fbise.edu.pk/ModelPaper/'));
assert.ok(e.referenceFramework.verification.includes('page images'));
assert.ok(guide.includes('OFFICIAL FRAMEWORK METADATA CHECKED'));
assert.ok(guide.includes('ITEM MAPS ARE TENTATIVE'));
assert.ok(guide.includes('NOT'));
const metadata=e.officialFrameworkSloMetadata;
const codes=['P-11-C-08','P-11-C-14','P-11-C-15','P-11-C-16','P-11-C-22','P-11-C-23'];
assert.deepEqual(Object.keys(metadata),codes);
const expectedLevels={
 'P-11-C-08':['Knowledge','Understanding','Application'],
 'P-11-C-14':['Understanding'],
 'P-11-C-15':['Understanding'],
 'P-11-C-16':['Knowledge','Understanding'],
 'P-11-C-22':['Understanding'],
 'P-11-C-23':['Knowledge']
};
for(const id of codes){
 const x=metadata[id];
 assert.equal(x.assessment,'Summative','Verified framework outcome metadata '+id);
 assert.deepEqual(x.cognitiveLevels,expectedLevels[id]);
 assert.equal(x.frameworkPrintedPage,['P-11-C-22','P-11-C-23'].includes(id)?8:7);
 assert.equal(x.frameworkPdfPage,['P-11-C-22','P-11-C-23'].includes(id)?14:13);
 assert.ok(x.scopeSummary.length>45,'Each SLO scope summary must remain substantive');
 assert.ok(guide.includes(id));
}
assert.equal(e.frameworkEditorialReviewFlags.length,3);
assert.ok(e.frameworkEditorialReviewFlags.some(x=>x.affectedCode==='P-11-C-08'&&x.issue.includes('work done on')));
assert.ok(e.frameworkEditorialReviewFlags.some(x=>x.affectedCode==='P-11-C-23'&&x.issue.includes('Knowledge')));
assert.ok(e.frameworkEditorialReviewFlags.some(x=>x.affectedCode==='P-11-C-22'&&x.issue.includes('ΔS=Q_rev/T')));
const expectedSlo=[
 'P-11-C-08','P-11-C-08','P-11-C-14','P-11-C-14','P-11-C-15',
 'P-11-C-23','P-11-C-08','P-11-C-22','P-11-C-15','P-11-C-23'];
const expectedDemand=[
 'Understanding','Application','Understanding','Understanding','Understanding',
 'Application','Understanding','Application','Understanding','Application'];
const expectedFit=[
 'partial','direct','direct','direct','direct','direct','partial','partial','direct','direct'];
const candidateIndices=new Set([1,2,3,4,8]); // zero-based original draft sequence
assert.equal(a.corrections.length,10);
assert.equal(e.reviewItems.length,10);
for(let i=0;i<10;i++){
 const x=e.reviewItems[i],draft=a.corrections[i];
 assert.equal(x.reviewId,'XI-U08-V374-REVIEW-'+String(i+1).padStart(2,'0'));
 assert.equal(x.independentDraftId,draft.correctionId);
 assert.equal(x.originalSourceIssueId,draft.sourceIssueId);
 assert.equal(x.originalSourceId,draft.sourceId);
 assert.equal(x.provisionalDraftAnswer,draft.provisionalScienceAnswer);
 assert.equal(x.proposedFrameworkSloId,expectedSlo[i]);
 assert.equal(x.frameworkSloSummative,true);
 assert.deepEqual(x.frameworkListedCognitiveLevels,metadata[x.proposedFrameworkSloId].cognitiveLevels);
 assert.equal(x.itemProposedCognitiveLevel,expectedDemand[i]);
 assert.equal(x.cognitiveLevelWithinFrameworkListing,x.frameworkListedCognitiveLevels.includes(x.itemProposedCognitiveLevel));
 assert.equal(x.contentFit,expectedFit[i]);
 assert.equal(x.initialAssessmentRecommendation,candidateIndices.has(i)?'teacher-review-candidate':'hold-framework-fit-or-cognitive');
 assert.equal(x.oneBestAnswerAutomatedPreflight,'provisional-physics-plausible-no-independent-human-signoff');
 assert.equal(x.originalQuestionOptionAudit,'not-performed-original-guidebook-answer-key-remains-pending');
 assert.ok(x.teacherReviewReason.length>85);
 assert.ok(x.requiredTeacherAction.length>70);
 assert.ok(guide.includes(x.independentDraftId));
 for(const k of ['originalPublisherKeyCertified','formalIndividualFBISESloCertified',
  'qualifiedTeacherScientificSignoff','teacherCopyrightClearance','studentReleaseApproved',
  'schoolScoredEligible','cloudResultSaving'])
   assert.equal(x[k],false,'No premature item or teacher approval: '+x.independentDraftId);
 assert.equal(x.studentItemPermanentId,null);
}
const counts={
 total:e.reviewItems.length,
 tentativeDirectContentFit:e.reviewItems.filter(x=>x.contentFit==='direct').length,
 tentativePartialContentFit:e.reviewItems.filter(x=>x.contentFit==='partial').length,
 candidateForQualifiedTeacherReview:e.reviewItems.filter(x=>x.initialAssessmentRecommendation==='teacher-review-candidate').length,
 frameworkFitOrCognitiveHolds:e.reviewItems.filter(x=>x.initialAssessmentRecommendation==='hold-framework-fit-or-cognitive').length,
 cognitiveLevelBeyondListed:e.reviewItems.filter(x=>!x.cognitiveLevelWithinFrameworkListing).length,
 formalItemSloCertified:0,qualifiedHumanTeacherSigned:0,studentPublished:0
};
assert.deepEqual(e.summary,counts);
assert.deepEqual(counts,{total:10,tentativeDirectContentFit:7,tentativePartialContentFit:3,
 candidateForQualifiedTeacherReview:5,frameworkFitOrCognitiveHolds:5,
 cognitiveLevelBeyondListed:3,formalItemSloCertified:0,
 qualifiedHumanTeacherSigned:0,studentPublished:0});
assert.deepEqual(
 e.reviewItems.filter(x=>!x.cognitiveLevelWithinFrameworkListing).map(x=>x.independentDraftId),
 ['XI-U08-V371-DRAFT-06','XI-U08-V371-DRAFT-08','XI-U08-V371-DRAFT-10']
);
assert.deepEqual(
 e.reviewItems.filter(x=>x.contentFit==='partial').map(x=>x.independentDraftId),
 ['XI-U08-V371-DRAFT-01','XI-U08-V371-DRAFT-07','XI-U08-V371-DRAFT-08']
);
assert.ok(guide.includes('C08 row displays'));
assert.ok(guide.includes('Knowledge'));
assert.ok(guide.includes('numerical assessment target'));
assert.equal(a.corrections[1].deterministicPhysicsPreflight.heatInJ,0);
assert.equal(a.corrections[1].deterministicPhysicsPreflight.deltaUJ,-240);
assert.equal(a.corrections[1].deterministicPhysicsPreflight.workByJ,240);
near(a.corrections[5].deterministicPhysicsPreflight.efficiency,1-260/650,'Carnot at 650/260');
assert.equal(a.corrections[7].deterministicPhysicsPreflight.deltaSystemEntropyJPerK,2);
assert.equal(a.corrections[7].deterministicPhysicsPreflight.combinedEntropyChangeJPerK,0);
assert.equal(a.corrections[9].deterministicPhysicsPreflight.efficiency,0);
assert.equal(b.corrections.length,12);assert.equal(c.corrections.length,12);
assert.equal(queue.queueCount,34);
assert.equal(queue.secondRoundCorrectionPhase.teacherDraftsPrepared,34);
assert.equal(queue.secondRoundCorrectionPhase.qualifiedTeacherApprovals,0);
assert.equal(queue.secondRoundCorrectionPhase.publicationsApproved,0);
assert.ok(queue.issues.every(x=>x.independentCorrectionDraftId));
assert.ok(queue.issues.every(x=>x.status==='awaiting-qualified-teacher-review'));
assert.ok(queue.issues.every(x=>x.qualifiedHumanSignoff===false));
assert.ok(queue.issues.every(x=>x.sourceAnswerScientificallyApproved===false));
assert.ok(queue.issues.every(x=>x.officialFbiseSummativeSloCertified===false));
assert.ok(queue.issues.every(x=>x.studentPublicationApproved===false));
const u7=led.units.find(x=>x.unit===7),u8=led.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);assert.equal(u8.categoryTally.total,201);
assert.equal(u8.blocks.length,18);assert.equal(u8.scenarioSets.length,13);
for(const x of u8.scenarioSets){
 assert.equal(x.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(x.portalScenarioMatchStatus,'not-published');
 assert.equal(x.scienceKeyQcStatus,'pending');
 assert.equal(x.teacherApprovalStatus,'pending');
}
function csv(line){
 const a=[];let v='',quote=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){if(quote&&line[i+1]==='"'){v+='"';i++}else quote=!quote;}
  else if(ch===','&&!quote){a.push(v);v='';}else v+=ch;
 }
 a.push(v);assert.equal(quote,false);return a;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=csv(lines.shift()),ix=Object.fromEntries(headers.map((x,i)=>[x,i]));
assert.equal(headers.length,15);
const unique=new Set(),t={u7:0,u8:0,concept:0,exact:0,linked:0,keys:0,signoffs:0};
for(const line of lines){
 const r=csv(line),id=r[ix.source_id];
 assert.equal(r.length,15);assert.ok(!unique.has(id));unique.add(id);
 assert.equal(r[ix.transcription_status],'visual-indexed');
 t.concept+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 t.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 t.linked+=Number(Boolean(r[ix.portal_question_id]));
 t.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 t.signoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7')t.u7++;
 else{assert.equal(r[ix.unit],'8');t.u8++;}
}
assert.equal(unique.size,318);
assert.deepEqual(t,{u7:117,u8:201,concept:236,exact:0,linked:0,keys:0,signoffs:0});
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const published=new Set();
for(const f of publicFiles)for(const item of json(f).questions){
 assert.ok(!published.has(item.id));published.add(item.id);
}
assert.equal(published.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p8.verifiedSharedStimulusCount,0);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const x of [p7,p8]){
 assert.equal(x.schoolScoredEligible,false);
 assert.equal(x.cloudResultSaving,false);
 assert.equal(x.individualSloVerifiedCount,0);
 assert.equal(x.officialSummativeCountCertified,0);
}
assert.deepEqual(e.releaseGuards,{
 originalSourceItemsCertified:0,officialIndividualSloApprovals:0,
 signedTeacherApprovals:0,studentPublishedQuestionCount:0,
 publicGrade11ProvisionalQuestionCount:2364,publicUnit8QuestionCount:60,
 originalNbfUnit8HeldExercises:50,heldIndependentUnit8Alternatives:14,
 schoolScoredEligibility:false,cloudResultSaving:false
});
const dash=read('quality/master-progress/dashboard.html');
assert.ok(dash.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dash));
console.log('V374 FBISE AUDIT PASS: official Grade XI C08/C14/C15/C16/C22/C23 summative metadata checked from framework; first 10 independent teacher items mapped only tentatively: five candidates, five curriculum/cognitive holds, three cognitive mismatches (06/08/10). Human SLO certifications, source publisher key approvals and student additions ZERO; source 318/318, grade11 public practice 2364 unchanged.');
