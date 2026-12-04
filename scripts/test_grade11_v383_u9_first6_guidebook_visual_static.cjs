#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V383: first six photographed Unit9 guidebook spreads, source-only indexed rows.
// Never infer teacher signoff, publisher key accuracy or student release from these tests.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const dir='quality/master-progress/';
const v=j(dir+'v383-u9-guidebook-first6-visual-mcq-index.json');
const teacher=read(dir+'v383-u9-first6-guidebook-teacher-physics-audit.md');
const intake=j(dir+'v381-u9-three-pdf-source-intake.json');
const framework=j(dir+'v382-u9-fbise-domain-d-exercise-gates.json');
assert.equal(v.schemaVersion,1);
assert.equal(v.batchId,'V383-U09-GB-FIRST6-VISUAL-38-ITEM-SCIENCE-AND-FBISE-QC');
const source=v.guidebookSource;
assert.equal(source.uploadedName,'unit 9 (Guide Book) 11 physics.pdf');
assert.equal(source.pdfTotalSpreads,31);
assert.equal(source.unit9PdfSpreads,31);
assert.equal(source.unit9LastSpreadIncludedSide,'left-only');
assert.deepEqual(source.inspectedPdfSpreads,[1,2,3,4,5,6]);
assert.equal(source.inspectedPrintedPagesStart,310);
assert.equal(source.inspectedPrintedPagesEnd,321);
assert.equal(source.allUninspectedLaterSpreadsRemainUnapproved,true);
assert.equal(source.originalSourceScansOrFullPublisherQuestionTextsCommitted,false);
assert.equal(source.sourcePageCrossoverFromUnit10StillExcluded,true);
assert.equal(intake.originalGuidebookPageSpreads.length,31);
assert.deepEqual(intake.originalGuidebookPageSpreads[30].sideInScope,['left']);
assert.equal(framework.summary.totalOfficialWavesSloRows,21);
assert.equal(framework.summary.summative,17);
assert.equal(framework.summary.formative,4);
assert.equal(v.originalSourcePageMap.length,6);
for(let i=0;i<6;i++){
 const row=v.originalSourcePageMap[i];
 assert.equal(row.pdfPage,i+1);
 assert.deepEqual(row.printedPages,[310+2*i,311+2*i]);
 assert.ok(row.left.length>35);
 assert.ok(row.right.length>35);
 assert.ok(teacher.includes(String(row.printedPages[1])));
}
const sizes={'INTRO-08':8,'INT-05':5,'S01-04':4,'S02-04':4,'DOP-09':9,'S03-04':4,'S04-04':4};
const print={'INTRO-08':311,'INT-05':313,'S01-04':313,'S02-04':314,'DOP-09':318,'S03-04':319,'S04-04':319};
const pdf={'INTRO-08':1,'INT-05':2,'S01-04':2,'S02-04':3,'DOP-09':5,'S03-04':5,'S04-04':5};
const side={'INTRO-08':'right','INT-05':'right','S01-04':'right','S02-04':'left','DOP-09':'left','S03-04':'right','S04-04':'right'};
assert.equal(v.originalQuizBlocks.length,7);
assert.equal(v.originalQuestionSlotIndex.length,38);
const seenBlocks=new Set(),seenItems=new Set(),grouped={};
for(const b of v.originalQuizBlocks){
 assert.equal(b.count,sizes[b.id]);
 assert.equal(b.printedPage,print[b.id]);
 assert.equal(b.pdfPage,pdf[b.id]);
 assert.equal(b.side,side[b.id]);
 assert.ok(b.review.length>=90);
 assert.ok(!seenBlocks.has(b.id));seenBlocks.add(b.id);
 grouped[b.id]=[];
}
assert.equal(seenBlocks.size,7);
for(const s of v.originalQuestionSlotIndex){
 assert.ok(seenBlocks.has(s.blockId));
 grouped[s.blockId].push(s);
 assert.equal(s.guidebookPrintedPage,print[s.blockId]);
 assert.equal(s.guidebookPdfPage,pdf[s.blockId]);
 assert.equal(s.guidebookSide,side[s.blockId]);
 assert.equal(s.id,'XI-GB-U09-P'+s.guidebookPrintedPage+'-'+s.blockId+
 '-Q'+String(s.localNumber).padStart(2,'0'));
 assert.ok(!seenItems.has(s.id));seenItems.add(s.id);
 assert.ok(s.sourceShortSubject.length>=24);
 assert.ok(s.preliminaryTriage.length>=20);
 for(const k of ['exactPublisherStemCopied','exactPublisherOptionsCopied',
  'publisherAnswerLetterCertified','allFourOptionScienceAudited',
  'independentSummativeItemFitCertified','qualifiedHumanAcademicSignoff',
  'studentReleaseApproved','originalPublisherOptionKeyStored',
  'originalPublisherSourceRightsCleared','schoolScoredEligible','cloudResultSaving'])
  assert.equal(s[k],false,'Unapproved source slot '+s.id+' '+k);
 assert.equal(s.humanAuthenticatedReviewEvidenceId,null);
 assert.ok(teacher.includes(s.id));
 assert.ok(framework.officialUnit9SloRows.some(x=>x.id===s.provisionalOfficialSloId)
  ||s.provisionalOfficialSloId===null);
}
assert.equal(seenItems.size,38);
for(const [id,n] of Object.entries(sizes)){
 const slots=grouped[id];assert.equal(slots.length,n);
 assert.deepEqual(slots.map(x=>x.localNumber),Array.from({length:n},(_,i)=>i+1));
}
assert.equal(grouped['DOP-09'].filter(x=>x.preliminaryTriage==='excluded-moving-listener-final-exam').length,3);
for(const num of [3,4,8]){
 const s=grouped['DOP-09'][num-1];
 assert.equal(s.preliminaryTriage,'excluded-moving-listener-final-exam');
}
assert.equal(grouped['S04-04'][2].preliminaryTriage,'P0-physics-two-way-formula-inconsistency');
assert.equal(grouped['S04-04'][3].preliminaryTriage,'P0-quantitative-cognitive-scope-hold');
const overview=v.overview;
assert.deepEqual(overview,{
 visuallyIndexedGuidebookSpreads:6,
 visuallyIndexedPrintedPageSides:12,blocks:7,
 introductoryMcqs:8,intensityMcqs:5,dopplerMcqs:9,
 fourQuestionScenarioSets:4,scenarioQuestions:16,
 totalGuidebookQuestionSlotsInThisBatch:38,
 selectedMathChecks:17,mathChecksAgreeWithSource:11,
 materialSourceOrScopeIssues:9,remainingUnit9PageSidesToIndex:49,
 inheritedOfficialUnit9SummativeRows:17,inheritedOfficialUnit9FormativeRows:4,
 individualVerifiedAcademicSloItemMaps:0,qualifiedHumanSourceKeyApprovals:0,
 studentReleasedNewItems:0
});
assert.equal(v.independentNumericalPreflight.length,17);
const math=v.independentNumericalPreflight;
const near=(observed,expected,epsilon=1e-8)=>assert.ok(Math.abs(observed-expected)<epsilon,
 'Independent physics calculation mismatch: '+observed+' vs '+expected);
for(let i=0;i<17;i++){
 assert.equal(math[i].id,'XI-U09-V383-CHK-'+String(i+1).padStart(2,'0'));
 assert.ok(math[i].math.length>=9);
 assert.ok(math[i].locus.length>=20);
 assert.ok(teacher.includes(math[i].locus));
 assert.ok(teacher.includes(math[i].checkedResult));
}
near(math[0].numeric,500*.5*4*3600);
near(math[1].numeric,Math.sqrt(50));
near(math[2].numeric,10/(4*Math.PI*25));
near(math[3].numeric,Math.sqrt(50/(4*Math.PI*.02)));
near(math[4].numeric,480);
near(math[5].numeric,600*.8*5*3600);
near(math[6].numeric,(600*.8*5)/(150*.8));
near(math[7].numeric,10/(4*Math.PI*16));
near(math[8].numeric,354*332/(332+22));
near(math[9].numeric,500*340/(340-20));
near(math[10].numeric,500*340/(340+20));
near(math[11].numeric,1/(1-.1));
near(math[12].numeric,800*340/(340-30));
near(math[13].numeric,800*340/(340+30));
near(math[14].numeric,340*(800/700-1));
near(math[15].numeric,2*20*1e10/(3e8));
near(math[16].numeric,1200*3e8/(2*1e10));
assert.equal(math.filter(x=>x.sourceAgreement==='agrees-with-printed').length,11);
assert.ok(math[9].sourceAgreement.includes('contradicts-printed'));
assert.ok(math[10].sourceAgreement.includes('contradicts-printed'));
assert.ok(math[15].sourceAgreement.includes('no-correct-option'));
assert.equal(v.independentScienceAndFBISEIssueQueue.length,9);
const issues=new Set();
for(let i=0;i<9;i++){
 const q=v.independentScienceAndFBISEIssueQueue[i];
 assert.equal(q.issueId,'XI-U09-V383-GB-QC-'+String(i+1).padStart(3,'0'));
 assert.ok(!issues.has(q.issueId));issues.add(q.issueId);
 assert.ok(q.guidebookPrintedPages.every(p=>p>=310&&p<=321));
 assert.ok(q.guidebookPdfPages.every(p=>p>=1&&p<=6));
 assert.ok(q.sourceObserved.length>=90,'Meaningful source observation needed');
 assert.ok(q.independentPhysicsCheck.length>=100,'Substantive scientific check needed');
 assert.ok(q.teacherAction.length>=100,'Substantive teacher action needed');
 assert.equal(q.qualifiedTeacherSignedOff,false);
 assert.equal(q.originalPublisherKeyCertified,false);
 assert.equal(q.releaseApproved,false);
 assert.equal(q.studentBankBlocked,true);
 assert.ok(teacher.includes(q.issueId));
 assert.ok(teacher.includes(q.independentPhysicsCheck));
}
assert.ok(v.independentScienceAndFBISEIssueQueue[0].independentPhysicsCheck.includes('531.25Hz'));
assert.ok(v.independentScienceAndFBISEIssueQueue[1].independentPhysicsCheck.includes('1333.33Hz'));
assert.ok(v.independentScienceAndFBISEIssueQueue[1].independentPhysicsCheck.includes('none of Q3'));
const guard=v.releaseGuards;
for(const k of ['publisherOriginalQuestionsAndOptionsNotReproduced',
 'sourceOptionKeysNotAutomaticallyTrusted',
 'doNotConflateTeacherMathPreflightWithAcademicApproval',
 'doNotImportOutOfScopeMovingListener','radarReflectionQ3Blocked',
 'sourceDopplerAssignmentSignErrorBlocked','all38SourceSlotsTeacherReviewRequired',
 'doNotChangeStudentQuestionBank','noUnit9StudentBuilderActivation',
 'noSchoolScoredEligibility','noCloudResultSaving'])assert.equal(guard[k],true);
assert.equal(guard.grade11ProvisionalBrowserBankUnchanged,2364);
assert.equal(guard.unit8ProvisionalBrowserBankUnchanged,60);
const manifest=j('question-bank/manifest.json');
const grade=manifest.grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(grade.units.some(x=>x.unit===9),false);
assert.equal(grade.provisionalBrowserPracticeAdditions.some(x=>x.unit===9),false);
const u8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
console.log('V383 PASS: 6/31 photographed guidebook spreads (printed310–321), 38 original source MCQ slots in seven blocks, 4 intact scenario groups, 17 independent physics arithmetic checks, 9 teacher-hold issues incl swapped Doppler assignment and inconsistent two-way reflected radar, Formative/SLO guards, 0 key certification, no new student releases; bank 2364/60 unchanged.');
