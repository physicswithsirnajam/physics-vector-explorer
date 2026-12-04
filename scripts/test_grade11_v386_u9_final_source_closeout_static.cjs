#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V386: source-index closeout. Neither copyrighted publisher keys nor individual
// scientific/SLO teacher approvals are conferred by automation.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),rd=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(rd(p));
const dir='quality/master-progress/';
const d=j(dir+'v386-u9-final-guidebook-source-closeout.json');
const guide=rd(dir+'v386-u9-guidebook-final-page-teacher-audit.md');
const first=j(dir+'v383-u9-guidebook-first6-visual-mcq-index.json');
const second=j(dir+'v384-u9-guidebook-pdf7-14-83-source-slots.json');
const third=j(dir+'v385-u9-guidebook-pdf15-22-59-source-positions.json');
const framework=j(dir+'v382-u9-fbise-domain-d-exercise-gates.json');
const intake=j(dir+'v381-u9-three-pdf-source-intake.json');
assert.equal(d.schemaVersion,1);
assert.equal(d.batchId,'V386-U09-FINAL-GUIDEBOOK-PDF23-31-LEFT-SOURCE-CLOSEOUT');
assert.deepEqual(d.examinedRange.guidebookPdfPages,[23,24,25,26,27,28,29,30,31]);
assert.deepEqual(d.examinedRange.printedUnit9Pages,[354,370]);
assert.equal(d.examinedRange.pdf31LeftPrintedUnit9Page,370);
assert.equal(d.examinedRange.pdf31RightChapter10PrintedPage,371);
assert.equal(d.examinedRange.lastGuidebookSourceSideIncluded,'left-only');
assert.equal(d.examinedRange.unit9PrintSidesInspectedThisBatch,17);
assert.equal(d.examinedRange.scansOrOriginalFullQuestionTextCopiedToGithub,false);
assert.equal(intake.originalGuidebookPageSpreads.length,31);
assert.deepEqual(intake.originalGuidebookPageSpreads[30].sideInScope,['left']);
assert.equal(first.originalQuestionSlotIndex.length,38);
assert.equal(second.originalSourceQuestionSlots.length,83);
assert.equal(third.newOriginalQuestionPositionIndex.length,59);
assert.equal(framework.summary.totalOfficialWavesSloRows,21);
assert.equal(framework.summary.summative,17);
assert.equal(framework.summary.formative,4);
assert.deepEqual(d.summary,{
 previousPrintedSourcePageSides:44,newPrintedSourcePageSides:17,totalUnit9PrintedSourcePageSides:61,
 previousPdfSpreads:22,newPdfSpreads:9,totalPdfSpreads:31,finalPdfSpreadRightExcluded:true,
 previousGuidebookIndependentMCQSlots:180,newUniqueGuidebookMCQSlots:22,
 cumulativeUniqueGuidebookMCQSlots:202,
 newStandaloneMCQs:14,newFourQuestionScenarios:2,newScenarioQuestions:8,
 priorCompleteGuidebookScenarios:18,cumulativeGuidebookScenarios:20,
 textbookExerciseMCQsAlreadyV382:11,textbookExerciseShortAlreadyV382:10,
 newlyAdditionalGuidebookShortQuestions:14,textbookExerciseNumericalsAlreadyV382:7,
 independentPreflightResults:25,teacherAcademicSourceIssues:14,
 officialWavesSummativeSloRows:17,officialWavesFormativeSloRows:4,
 qualifiedHumanSignoffs:0,officialIndividualItemSloCertifications:0,
 approvedPublisherKeys:0,unit9NewPublicStudentMcqs:0
});
assert.equal(d.sourceSpreads.length,9);
for(let i=0;i<9;i++){
 const x=d.sourceSpreads[i],pdf=i+23;
 assert.equal(x.pdfPage,pdf);
 assert.deepEqual(x.printedPages,[310+2*(pdf-1),311+2*(pdf-1)]);
 assert.ok(x.left.length>=45);
 assert.ok(x.right.length>=45);
 assert.ok(x.review.length>=50);
 assert.ok(guide.includes(String(x.printedPages[0])));
 assert.ok(guide.includes(x.left));
 assert.ok(guide.includes(x.right));
}
assert.ok(d.sourceSpreads[8].right.includes('EXCLUDED'));
assert.ok(guide.includes('Chapter 10')&&guide.includes('excluded'));
const blocksExpected={'DIFF-10':10,'S19-04':4,'S20-04':4,'GW-04':4};
assert.equal(d.newOriginalNonTextbookMCQBlocks.length,4);
assert.equal(d.newOriginalSourceMCQPositions.length,22);
for(const b of d.newOriginalNonTextbookMCQBlocks)assert.equal(b.n,blocksExpected[b.id]);
const earlier=new Set([
 ...first.originalQuestionSlotIndex.map(x=>x.id),
 ...second.originalSourceQuestionSlots.map(x=>x.id),
 ...third.newOriginalQuestionPositionIndex.map(x=>x.id)
]);
assert.equal(earlier.size,180);
const added=new Set();
for(const row of d.newOriginalSourceMCQPositions){
 assert.ok(blocksExpected[row.blockId],'unknown block');
 const pp=row.blockId==='S19-04'&&row.sourceLocalNumber>2?355:
  row.blockId==='S20-04'?355:row.blockId==='GW-04'?356:354;
 assert.equal(row.guidebookPrintedPage,pp);
 assert.equal(row.guidebookPdfPage,Math.floor((pp-310)/2)+1);
 assert.equal(row.side,pp%2?'right':'left');
 assert.equal(row.originalSourceId,'XI-GB-U09-P'+pp+'-'+row.blockId+
 '-Q'+String(row.sourceLocalNumber).padStart(2,'0'));
 assert.ok(row.sourceSubjectTeacherParaphrase.length>=40);
 assert.ok(guide.includes(row.originalSourceId));
 assert.ok(!earlier.has(row.originalSourceId));
 assert.ok(!added.has(row.originalSourceId));
 added.add(row.originalSourceId);
 assert.ok(framework.officialUnit9SloRows.some(x=>x.id===row.primaryFBISESloCandidate));
 for(const key of [
  'originalQuestionAndOptionsImported','publisherAnswerKeyCertified',
  'allOriginalOptionsScientificallyVerified','officialIndividualSummativeSloCertified',
  'qualifiedHumanTeacherSignedOff','sourceRightsCleared','studentPublicationApproved',
  'schoolScoredEligible','cloudResultSaving'
 ])assert.equal(row[key],false,'Unapproved publisher source '+row.originalSourceId+' '+key);
 assert.equal(row.studentItemId,null);
}
assert.equal(added.size,22);
assert.equal(added.size+earlier.size,202);
assert.equal(d.newOriginalSourceMCQPositions.filter(x=>x.blockId.startsWith('S')).length,8);
const s19q3=d.newOriginalSourceMCQPositions.find(x=>x.blockId==='S19-04'&&x.sourceLocalNumber===3);
assert.equal(s19q3.guidebookPrintedPage,355);
assert.equal(s19q3.academicDisposition,'P0-source-printed-answer-contradiction');
assert.ok(s19q3.sourceSubjectTeacherParaphrase.includes('publisher key D'));
assert.ok(s19q3.sourceSubjectTeacherParaphrase.includes('option C'));
for(const x of d.newOriginalSourceMCQPositions.filter(x=>x.blockId==='GW-04'&&x.sourceLocalNumber>1)){
 assert.ok(['P-11-D-19','P-11-D-20'].includes(x.primaryFBISESloCandidate));
 assert.equal(x.academicDisposition,'formative-only');
}
assert.equal(d.repeatedTextbookExerciseMCQsCrosswalk.length,11);
for(let i=0;i<11;i++){
 const x=d.repeatedTextbookExerciseMCQsCrosswalk[i];
 const id='XI-U09-TB-EX-MCQ-'+String(i+1).padStart(2,'0');
 assert.equal(x.originalV382TextbookId,id);
 assert.ok(framework.textbookExerciseProvisionalCrosswalk.some(y=>y.id===id));
 assert.equal(x.guidebookPrintedQuestionPage,359);
 assert.equal(x.guidebookAnswerExplanationsPage,360);
 assert.equal(x.countAsNewGuidebookAuthoredMCQ,false);
 assert.equal(x.originalPublisherAnswerAndOptionsCertified,false);
 assert.equal(x.teacherScientificAndSloApproval,false);
 assert.equal(x.studentReleasedViaV386,false);
}
assert.equal(d.repeatedTextbookShortResponses.length,10);
for(let i=0;i<10;i++){
 const x=d.repeatedTextbookShortResponses[i];
 const id='XI-U09-TB-EX-SRQ-'+String(i+1).padStart(2,'0');
 assert.equal(x.sourceId,id);
 assert.ok(framework.textbookExerciseProvisionalCrosswalk.some(y=>y.id===id));
 assert.equal(x.guidebookPrintedPage,i<4?361:i<8?362:363);
 assert.equal(x.existingV382TextbookExercise,true);
 assert.equal(x.humanScientificReviewComplete,false);
}
const short=d.newlyObservedAdditionalShortQuestions;
assert.equal(short.length,14);
for(let i=0;i<14;i++){
 const x=short[i],n=i+1,expectedPage=n<=2?363:n<=5?364:n<=9?365:n<=12?366:367;
 assert.equal(x.sourceId,'XI-GB-U09-ADDSRQ-'+String(n).padStart(2,'0'));
 assert.equal(x.localNumber,n);
 assert.equal(x.printedPage,expectedPage);
 assert.equal(x.pdfPage,Math.floor((expectedPage-310)/2)+1);
 assert.ok(x.subjectSummary.length>=30);
 assert.ok(guide.includes(x.sourceId));
 assert.equal(x.alreadyCountedInV382TextbookExercises,false);
 assert.equal(x.qualifiedTeacherAndRightsApproved,false);
 assert.equal(x.individualSummativeSloMapped,false);
 assert.equal(x.studentBankOrScoredRelease,false);
}
const num=d.repeatedTextbookNumericalSolutions;
assert.equal(num.length,7);
for(let i=0;i<7;i++){
 const n=i+1,x=num[i],id='XI-U09-TB-EX-NUM-'+String(n).padStart(2,'0');
 assert.equal(x.originalV382TextbookNumericalId,id);
 assert.equal(x.questionNumber,'9.'+n);
 assert.equal(x.printedPage,n<=3?368:n<=5?369:370);
 assert.ok(framework.textbookExerciseProvisionalCrosswalk.some(y=>y.id===id));
 assert.ok(guide.includes('9.'+n));
 assert.equal(x.originalSourcePrintedAnswerCertified,false);
 assert.equal(x.completeHumanSloSignoff,false);
 assert.equal(x.studentReleaseApproved,false);
}
const calc=d.selectedIndependentPhysicsPreflights;
assert.equal(calc.length,25);
const results=[
  1,.10/2,.015/2,4,Math.abs(203-199),2*3/3,(128/256)/2,
  4*.25*329.6,.75,.225,Math.abs(440-437)*10,
  2*1.2,1.2,2*1.2/3,45/10,1/(45/10),2*6/3,18,
  332+.61*18.6,(332+.61*18.6)/1024,3*(332+.61*18.6)/(4*1024),
  150*340/(340-35),150*340/(340+35),150,.25
];
for(let i=0;i<25;i++){
 const x=calc[i];
 assert.equal(x.id,'XI-U09-V386-CHECK-'+String(i+1).padStart(2,'0'));
 assert.ok(Math.abs(x.value-results[i])<=1e-9,'science arithmetic '+x.id);
 assert.ok(x.meaning.length>=30);
 assert.ok(guide.includes(x.id));
 assert.equal(x.qualifiedHumanScientificSignoff,false);
 assert.equal(x.publisherKeyCertified,false);
}
const held=d.teacherReviewIssueQueue;
assert.equal(held.length,14);
for(let i=0;i<14;i++){
 const x=held[i];
 assert.equal(x.id,'XI-U09-V386-QC-'+String(i+1).padStart(3,'0'));
 assert.ok(x.sourceContext.length>=45);
 assert.ok(x.originalSourceObservation.length>=70);
 assert.ok(x.independentPhysicsAndFBISEReason.length>=80);
 assert.ok(x.qualifiedTeacherReviewAction.length>=80);
 assert.ok(guide.includes(x.id));
 assert.ok(guide.includes(x.independentPhysicsAndFBISEReason));
 for(const key of ['publisherSourceAnswerKeyCertified','qualifiedTeacherAcademicApproval',
  'individualOfficialSummativeSloCertified','legalSourceRightsApproved','studentPublicationApproved'])
 assert.equal(x[key],false);
}
assert.ok(held[0].originalSourceObservation.includes('option C'));
assert.ok(held[0].originalSourceObservation.includes('picks D'));
assert.ok(held[12].qualifiedTeacherReviewAction.includes('Quarantine'));
const guard=d.safety;
for(const key of [
 'noOriginalFullMCQPublisherTextOrOptionSetsCommitted','scenario19OriginalKeyQ3Held',
 'keepGWFormativeD19D20AndInterferometerD21OutOfFinalExam',
 'noDoubleCountOf11TextbookExerciseMCQSourceIdentities',
 'noDoubleCountOf10TextbookShortOr7TextbookNumericals',
 'chapter10RightSidePdf31Excluded',
 'textbookComprehensiveElevenStillRequireDedicatedSolutionCoverageAudit',
 'itemByItemQualifiedTeacherDecisionRequired','noStudentBankChange','noUnit9BuildYourTestActivation'
])assert.equal(guard[key],true,key);
assert.equal(guard.currentGrade11ProvisionalBank,2364);
assert.equal(guard.currentUnit8ProvisionalBank,60);
assert.equal(guard.schoolScoredAccessEnabled,false);
assert.equal(guard.cloudResultSavingEnabled,false);
const grade=j('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(grade.units.some(x=>x.unit===9),false);
assert.equal(grade.provisionalBrowserPracticeAdditions.some(x=>x.unit===9),false);
const u8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
console.log('V386 PASS: all 61/61 original Unit9 guidebook page sides, 202 distinct guidebook MCQ sources, two final four-item scenarios, 14 extra SRQs, 11/10/7 reproduced textbook exercise dedup, 25 physics checks, 14 held issues; original source page31 RIGHT Chapter10 excluded and no student releases, school scores, or cloud saving.');
