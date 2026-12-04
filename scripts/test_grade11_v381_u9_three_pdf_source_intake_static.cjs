#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V381: auditable Unit9 source receipt, page alignment, Chapter10 crossover lock.
// Source scans and publisher question options MUST NOT be copied into the public repo.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const intake=j('quality/master-progress/v381-u9-three-pdf-source-intake.json');
const teacher=read('quality/master-progress/v381-u9-waves-source-intake-guide.md');
assert.equal(intake.schemaVersion,1);
assert.equal(intake.batchId,'V381-U09-THREE-PDF-SOURCE-INTAKE');
assert.equal(intake.scope,'NBF Physics HSSC-I Unit 9 Waves; original scanned guidebook Chapter 10 crossover explicitly excluded.');
assert.equal(intake.suppliedSourceFiles.length,3);
const expected={
 'unit 9 - physics 11.pdf':{pages:15,bytes:5859185,hash:'f1237d3b74748d79d2e86384fafe1a235256caa432d3d78b7264f33177f743e4',spread:2},
 'Unit 9.pdf':{pages:30,bytes:3433596,hash:'107ad38f7d6d9610888fc947ef180ccea09c92399fe053b1f642be71985ce4bd',spread:1},
 'unit 9 (Guide Book) 11 physics.pdf':{pages:31,bytes:11368181,hash:'fde0a66888294b77c061d639ed4405e75b89fae33f3f3112ff65a298ec07e7c6',spread:2}
};
const names=new Set();
for(const f of intake.suppliedSourceFiles){
 assert.ok(expected[f.uploadedName],'Undocumented or unexpected PDF');
 assert.ok(!names.has(f.uploadedName));
 names.add(f.uploadedName);
 const e=expected[f.uploadedName];
 assert.equal(f.pdfPages,e.pages);
 assert.equal(f.fileSizeBytes,e.bytes);
 assert.equal(f.sha256,e.hash);
 assert.equal(f.facePagesPerPdfPage,e.spread);
 assert.equal(f.containsExtractableMainText,false);
 assert.equal(f.reproduceOriginalPagesInPublicRepository,false);
 assert.ok(teacher.includes(f.uploadedName));
}
assert.equal(names.size,3);
assert.deepEqual(intake.sourceCovers,{
 textbookChapter:'Waves',unit:9,printedTextbookPagesStart:154,
 printedTextbookPagesEnd:183,textbookSinglePageCount:30,
 textbookSpreadCount:15,guidebookSpreadCount:31
});
assert.equal(intake.printedPageCrosswalk.length,30);
for(let i=0;i<30;i++){
 const x=intake.printedPageCrosswalk[i];
 assert.equal(x.printedPage,154+i);
 assert.equal(x.singlePagePdfPage,i+1);
 assert.equal(x.spreadPdfPage,Math.floor(i/2)+1);
 assert.equal(x.spreadSide,i%2?'right':'left');
 assert.ok(x.firstPassVisualHeadingFocus.length>=30);
 assert.equal(x.exactOriginalAnswersOrQuestionOptionsExtracted,false);
 assert.equal(x.fullIndependentScienceAndSloReview,false);
}
assert.equal(intake.originalGuidebookPageSpreads.length,31);
for(let i=0;i<31;i++){
 const x=intake.originalGuidebookPageSpreads[i];
 assert.equal(x.pdfPage,i+1);
 assert.deepEqual(x.sideInScope,i===30?['left']:['left','right']);
 assert.equal(x.rightSideExcludedForChapter10,i===30);
 assert.equal(x.exactOriginalMultipleChoiceRowsTranscribed,false);
 assert.equal(x.originalPrintedPageNumberIndividuallyVerified,false);
 assert.equal(x.lineByLineScienceCertified,false);
 assert.ok(x.coarseVisualFocus.length>=30);
}
assert.ok(/Chapter 10 Electrostatics/.test(intake.originalGuidebookPageSpreads[30].coarseVisualFocus));
assert.ok(/LEFT/.test(intake.originalGuidebookPageSpreads[30].coarseVisualFocus));
assert.ok(/RIGHT/.test(intake.originalGuidebookPageSpreads[30].coarseVisualFocus));
assert.equal(intake.topicMap.length,10);
assert.deepEqual(intake.topicMap.map(x=>x.topicId),
 ['9.1','9.2','9.3','9.4','9.5','9.6','9.7','9.8','9.9','9.10']);
assert.ok(intake.topicMap.every(x=>x.printedPages[0]>=155&&x.printedPages[1]<=180));
for(let i=0;i<intake.topicMap.length;i++)assert.ok(teacher.includes(intake.topicMap[i].heading));
const e=intake.knownTextbookInventory;
assert.equal(e.officialChapterSLOPage,154);
assert.deepEqual(e.workedExamples.map(x=>x.id),['9.1','9.2','9.3','9.4','9.5']);
assert.deepEqual(e.assignments.map(x=>x.id),['9.1','9.2','9.3','9.4']);
assert.deepEqual(e.assignments.map(x=>x.printedPage),[156,159,175,178]);
assert.deepEqual(e.textbookExercisePrintedPages,[180,181,182,183]);
assert.equal(e.textbookExerciseMcqCount,11);
assert.equal(e.textbookExerciseShortResponseCount,10);
assert.equal(e.textbookExerciseComprehensiveResponseCount,11);
assert.equal(e.textbookExerciseNumericalProblemCount,7);
assert.equal(e.sourceItemsTransferredToStudentBank,0);
assert.equal(intake.firstPassSourceScienceFlags.length,2);
const [pipe,malus]=intake.firstPassSourceScienceFlags;
assert.equal(pipe.issueId,'XI-U09-INTAKE-QC-001');
assert.equal(pipe.printedPage,173);
assert.equal(pipe.section,'9.7.2');
assert.ok(pipe.preliminaryPhysicsAnalysis.includes('3f1'));
assert.ok(pipe.preliminaryPhysicsAnalysis.includes('5f1'));
assert.equal(malus.issueId,'XI-U09-INTAKE-QC-002');
assert.equal(malus.printedPage,176);
assert.equal(malus.relatedWorkedExamplePrintedPage,177);
assert.ok(malus.preliminaryPhysicsAnalysis.includes('I_unpolarized/2'));
for(const x of [pipe,malus]){
 assert.equal(x.qualifiedTeacherVerified,false);
 assert.equal(x.originalPublisherKeyApproved,false);
 assert.equal(x.studentReleaseApproved,false);
 assert.ok(teacher.includes(x.issueId));
 assert.ok(teacher.includes(x.proposedTeacherAction));
}
const guard=intake.frameworkAndRelease;
const expectedFalse=[
 'officialUnit9SummativeSloItemMappingsVerified',
 'formativeAndPbaGatesAppliedToNewUnit9Items',
 'publicUnit9BankEnabled','unit9MixedBuilderSelectionEnabled',
 'exactOfficialAssessmentModeReady'
];
for(const k of expectedFalse)assert.equal(guard[k],false,'Do not certify '+k);
const mustTrue=[
 'neverTreatGuidebookPublisherKeysAsAutomaticTruth',
 'originalScansAndPublisherQuestionsNotCommitted',
 'unit10GuidebookRightSideQuarantined',
 'sourceIntakeNotAcademicApproval',
 'schoolScoredAccessNotEnabled','cloudResultSavingNotEnabled'
];
for(const k of mustTrue)assert.equal(guard[k],true,'Source quarantine guard '+k);
assert.equal(guard.qualifiedTeacherOriginalGuidebookKeySignoffs,0);
assert.equal(guard.guidebookQuestionOptionSetsScientificallyAudited,0);
assert.equal(guard.proposedNewPublicUnit9Mcqs,0);
assert.equal(guard.existingGrade11ProvisionalBrowserPracticeMcqs,2364);
assert.equal(guard.existingUnit8ProvisionalBrowserPracticeMcqs,60);
assert.equal(intake.nextStages.length,6);
assert.ok(teacher.includes('page 31 right side opens Chapter 10 Electrostatics'));
assert.ok(teacher.includes('not yet independently verified'));
const bank=j('question-bank/manifest.json');
const grade=bank.grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.ok(!grade.units.some(x=>x.unit===9));
assert.ok(!grade.provisionalBrowserPracticeAdditions.some(x=>x.unit===9));
const u8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
const prev=j('quality/master-progress/v380-u8-20-held-draft-remediation.json');
assert.equal(prev.summary.heldDrafts,20);
assert.equal(prev.summary.newStudentPublicQuestions,0);
console.log('V381 PASS: 3 verified source PDF identities, 30 textbook printed-page crosswalks, 31 guidebook spreads with last right Chapter10 quarantined, 10 topic maps, 5 examples, 4 assignments, 11 MCQ/10 short/11 comprehensive/7 numeric exercises; 2 science cautions held; no Unit9 student release or scoring and Grade XI provisional 2364 preserved.');
