#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V385: originally photographed Unit9 guidebook pp338–353. Source position index
// and independent scientific calculations are not original publisher-key certification.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const rd=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=p=>JSON.parse(rd(p));
const dir='quality/master-progress/';
const d=load(dir+'v385-u9-guidebook-pdf15-22-59-source-positions.json');
const teacher=rd(dir+'v385-u9-guidebook-338-353-teacher-science-audit.md');
const prev=load(dir+'v384-u9-guidebook-pdf7-14-83-source-slots.json');
const first=load(dir+'v383-u9-guidebook-first6-visual-mcq-index.json');
const framework=load(dir+'v382-u9-fbise-domain-d-exercise-gates.json');
const intake=load(dir+'v381-u9-three-pdf-source-intake.json');
assert.equal(d.schemaVersion,1);
assert.equal(d.batchId,'V385-U09-GUIDEBOOK-PDF15-22-59-ORIGINAL-SOURCE-ITEMS');
assert.equal(d.scope.pdfPageStart,15);
assert.equal(d.scope.pdfPageEnd,22);
assert.equal(d.scope.printedPageStart,338);
assert.equal(d.scope.printedPageEnd,353);
assert.equal(d.scope.originalPublisherScansCopiedToGithub,false);
assert.equal(d.scope.allPublisherQuestionStemsAndOptionsReproduced,false);
assert.equal(d.scope.guidebookPdf31RightOutsideUnit9,true);
assert.equal(prev.progress.cumulativeSourceQuestionSlotsIndexed,121);
assert.equal(first.overview.totalGuidebookQuestionSlotsInThisBatch,38);
assert.equal(prev.originalSourceQuestionSlots.length,83);
assert.equal(framework.summary.summative,17);
assert.equal(framework.summary.formative,4);
assert.equal(intake.originalGuidebookPageSpreads.length,31);
assert.deepEqual(intake.originalGuidebookPageSpreads[30].sideInScope,['left']);
assert.deepEqual(d.summary,{
 previousIndexedSpreads:14,newVisuallyReviewedSpreads:8,
 cumulativeIndexedSpreads:22,totalSourceSpreads:31,
 previouslyIndexedPageSides:28,newPageSides:16,
 cumulativePageSides:44,totalUnit9PageSides:61,remainingPageSides:17,
 previouslyIndexedPublisherQuestionSlots:121,newPublisherQuestionSlots:59,
 cumulativePublisherQuestionSlots:180,
 previousFourQuestionScenarioGroups:10,newFourQuestionScenarioGroups:8,
 cumulativeFourQuestionScenarioGroups:18,
 newStandaloneOrContinuationItems:27,newScenarioItems:32,newBlocks:11,
 independentArithmeticPreflights:28,sourceScienceAndAssessmentFlags:14,
 officialSummativeWavesSloRows:17,officialFormativeWavesSloRows:4,
 sourceAnswerKeysCertified:0,itemLevelOfficialSloCertifications:0,
 qualifiedHumanTeacherApproved:0,newStudentBankMcqs:0
});
assert.equal(d.inspectedSourcePageSpreads.length,8);
for(let i=0;i<8;i++){
 const p=d.inspectedSourcePageSpreads[i];
 assert.equal(p.pdf,15+i);
 assert.deepEqual(p.printed,[338+2*i,339+2*i]);
 assert.ok(p.left.length>=45);
 assert.ok(p.right.length>=45);
 assert.ok(p.caution.length>=40);
 assert.ok(teacher.includes(String(p.printed[0])));
 assert.ok(teacher.includes(String(p.printed[1])));
}
const blocksExpected={
 'STRING-TAIL-02':{count:2,first:13,type:'standalone-continuation',pages:[338],parent:'STRING-12'},
 'S11-04':{count:4,first:1,type:'scenario-four',pages:[338]},
 'S12-04':{count:4,first:1,type:'scenario-four',pages:[339]},
 'PIPE-10':{count:10,first:1,type:'standalone-mcq',pages:[344]},
 'S13-04':{count:4,first:1,type:'scenario-four',pages:[345]},
 'S14-04':{count:4,first:1,type:'scenario-four',pages:[345]},
 'S15-04':{count:4,first:1,type:'scenario-four',pages:[346]},
 'S16-04':{count:4,first:1,type:'scenario-four',pages:[346]},
 'POL-15':{count:15,first:1,type:'standalone-mcq',pages:[350,351]},
 'S17-04':{count:4,first:1,type:'scenario-four',pages:[351]},
 'S18-04':{count:4,first:1,type:'scenario-four',pages:[352]}
};
assert.equal(d.sourceQuestionBlockDefinitions.length,11);
assert.equal(d.newOriginalQuestionPositionIndex.length,59);
const seenB=new Set(),byBlock={},ids=new Set([
 ...first.originalQuestionSlotIndex.map(x=>x.id),
 ...prev.originalSourceQuestionSlots.map(x=>x.id)
]);
for(const b of d.sourceQuestionBlockDefinitions){
 const expected=blocksExpected[b.id];assert.ok(expected);
 assert.equal(b.count,expected.count);
 assert.equal(b.kind,expected.type);
 assert.deepEqual(b.printedPages,expected.pages);
 assert.equal(b.numberingStartsAt,expected.first);
 assert.equal(b.referenceToPriorBlock,expected.parent||null);
 assert.ok(!seenB.has(b.id));seenB.add(b.id);byBlock[b.id]=[];
 assert.equal(b.fullPublisherOptionsAudited,false);
 assert.equal(b.sourceKeyApproved,false);
 assert.equal(b.eligibleForStudentBank,false);
 assert.ok(teacher.includes(b.id));
}
assert.equal(seenB.size,11);
for(const r of d.newOriginalQuestionPositionIndex){
 const block=blocksExpected[r.sourceBlock];assert.ok(block);
 byBlock[r.sourceBlock].push(r.sourceLocalNumber);
 const n=r.sourceLocalNumber;
 const pp=r.sourceBlock==='POL-15'?(n<=12?350:351):block.pages[0];
 assert.equal(r.originalSourcePrintedPage,pp);
 assert.equal(r.sourceGuidebookPdfSpread,Math.floor((pp-310)/2)+1);
 assert.equal(r.sourcePageSide,pp%2?'right':'left');
 assert.equal(r.id,'XI-GB-U09-P'+pp+'-'+r.sourceBlock+'-Q'+String(n).padStart(2,'0'));
 assert.ok(!ids.has(r.id),'Duplicate source identity '+r.id);
 ids.add(r.id);
 assert.ok(r.sourceQuestionTopicCaution.length>=25);
 assert.ok(teacher.includes(r.id));
 assert.ok(framework.officialUnit9SloRows.some(x=>x.id===r.proposedSloReviewLead));
 for(const k of ['presumedSourceKeyAllowed','originalSourceQuestionCopied','originalOptionSetCopied',
  'allOriginalDistractorsApproved','uniqueCorrectAnswerCertified',
  'officialSloScopeAndDemandCertified','sourceRightsCleared',
  'studentBankEligible','schoolScoredEligible','cloudResultSaving'])
 assert.equal(r[k],false,'Never approve publisher material: '+r.id+' '+k);
 assert.equal(r.qualifiedTeacherEvidenceId,null);
 assert.equal(r.studentBankId,null);
}
for(const [id,b] of Object.entries(blocksExpected))assert.deepEqual(byBlock[id],Array.from({length:b.count},(_,i)=>b.first+i));
assert.equal(ids.size,180);
const scenarios=d.sourceQuestionBlockDefinitions.filter(x=>x.kind==='scenario-four');
assert.deepEqual(scenarios.map(x=>x.id),['S11-04','S12-04','S13-04','S14-04','S15-04','S16-04','S17-04','S18-04']);
assert.equal(scenarios.reduce((n,x)=>n+x.count,0),32);
assert.equal(d.newOriginalQuestionPositionIndex.length-32,27);
const q=d.independentlyRecomputedSelectedPhysics;
assert.equal(q.length,28);
const expectedMath=[
  1,240/(2*.6),3*240/(2*.6),240/(2*.4),430/(2*.65),
  430/(2*.325),400/(2*.8),2*400/(2*.8),3*400/(2*.8),
  600/(2*587),2*512,340/(2*.6),340/(2*.4),
  340/(4*.4),340/(4*.6),340/(4*.25),3*340/(4*.25),
  4*.165,512*4*.165,3*.165,16/2,8*.75,
  Math.acos(Math.sqrt(.1))*180/Math.PI,100,40/2,20*.25,1/8,100*.75
];
const near=(actual,exp,id)=>assert.ok(Math.abs(actual-exp)<=1e-9,id+': '+actual+' !== '+exp);
for(let i=0;i<q.length;i++){
 const x=q[i];
 assert.equal(x.id,'XI-U09-V385-MATH-'+String(i+1).padStart(2,'0'));
 near(x.independentValue,expectedMath[i],x.id);
 assert.equal(x.publisherAnswerCertification,false);
 assert.equal(x.qualifiedTeacherSignedOff,false);
 assert.ok(x.sourceSummary.length>=20);
 assert.ok(x.printedPage>=338&&x.printedPage<=353);
 assert.ok(teacher.includes(x.id));
 assert.ok(teacher.includes(x.sourceSummary));
}
near(q[13].independentValue,212.5,'after shortening, closed pipe');
near(q[14].independentValue,340/(4*.6),'reset to original pipe');
near(q[20].independentValue,8,'unpolarized first filter');
near(q[21].independentValue,6,'second analyzer');
near(q[26].independentValue,.125,'3-filter fractional transmission');
const flags=d.teacherSourceIssues;
assert.equal(flags.length,14);
const seenIssues=new Set();
for(let i=0;i<flags.length;i++){
 const x=flags[i];
 assert.equal(x.id,'XI-U09-V385-GB-QC-'+String(i+1).padStart(3,'0'));
 assert.ok(!seenIssues.has(x.id));seenIssues.add(x.id);
 assert.ok(x.location.length>=30);
 assert.ok(x.observedPublisherSource.length>=70);
 assert.ok(x.independentScientificOrFrameworkCheck.length>=100);
 assert.ok(x.teacherReviewRecommendation.length>=90);
 assert.ok(teacher.includes(x.id));
 assert.ok(teacher.includes(x.independentScientificOrFrameworkCheck));
 assert.ok(teacher.includes(x.teacherReviewRecommendation));
 for(const k of ['originalPublisherKeyVerified','individualOfficialSloCertified',
 'qualifiedTeacherApproved','sourceRightsVerified','studentReleaseApproved'])
 assert.equal(x[k],false,'No academic claim for '+x.id);
}
assert.ok(flags[0].independentScientificOrFrameworkCheck.includes('xylophone'));
assert.ok(flags[4].independentScientificOrFrameworkCheck.includes('212.5Hz'));
assert.ok(flags[5].independentScientificOrFrameworkCheck.includes('141.7Hz'));
assert.ok(flags[6].independentScientificOrFrameworkCheck.includes('D10'));
assert.ok(flags[10].independentScientificOrFrameworkCheck.includes('D06'));
assert.ok(flags[12].independentScientificOrFrameworkCheck.includes('D13'));
const s=d.safety;
for(const k of ['sourceIDsNotApprovedQuestions','noOriginalPublisherStemOrOptionReproduction',
 'noPublisherAnswerKeyAutoApproval','noQualifiedTeacherSignatureFabrication',
 'holdClosedFluteQ4UntilCorrected','holdAmbiguousMultianswerInstrumentQ13',
 'keepStandingWaveExperimentsFormativeD10','retainQualitativeDiffractionSummativeD13',
 'doNotIncludeInitialUnpolarizedPolarizerCalculationInSummativeD06',
 'noNewStudentQuestionBankEntries','unit9MenuAndBuilderNotEnabled'])
 assert.equal(s[k],true,'Release guard '+k);
assert.equal(s.existingGrade11ProvisionalBrowserMcqs,2364);
assert.equal(s.existingUnit8ProvisionalBrowserMcqs,60);
assert.equal(s.schoolScoredAccessEnabled,false);
assert.equal(s.cloudResultSavingEnabled,false);
const bank=load('question-bank/manifest.json');
const grade=bank.grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(grade.units.some(x=>x.unit===9),false);
assert.equal(grade.provisionalBrowserPracticeAdditions.some(x=>x.unit===9),false);
const u8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
console.log('V385 PASS: user guidebook PDF15–22, 59 new unique original source slots in 11 blocks, 8 complete 4-question scenarios, total 180 source slots over 44/61 page sides; 28 independent arithmetic checks and 14 science/summative holds, zero qualified approvals or new student releases; GradeXI 2364 / Unit8 60 bank unchanged.');
