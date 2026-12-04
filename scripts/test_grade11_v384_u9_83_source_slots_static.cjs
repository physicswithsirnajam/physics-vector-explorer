#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V384 checks the original guidebook PDF7–14 source index, NOT publisher-key or teacher signoff.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const dir='quality/master-progress/';
const d=j(dir+'v384-u9-guidebook-pdf7-14-83-source-slots.json');
const guide=read(dir+'v384-u9-guidebook-322-337-teacher-science-review.md');
const v383=j(dir+'v383-u9-guidebook-first6-visual-mcq-index.json');
const v382=j(dir+'v382-u9-fbise-domain-d-exercise-gates.json');
const v381=j(dir+'v381-u9-three-pdf-source-intake.json');
assert.equal(d.schemaVersion,1);
assert.equal(d.batchId,'V384-U09-GUIDEBOOK-PDF7-14-83-SOURCE-SLOT-AUDIT');
assert.equal(d.currentScope.pdfPageStart,7);
assert.equal(d.currentScope.pdfPageEnd,14);
assert.equal(d.currentScope.printedPageStart,322);
assert.equal(d.currentScope.printedPageEnd,337);
assert.equal(d.currentScope.visuallyInspectedSpreads,8);
assert.equal(d.currentScope.visuallyInspectedPrintedPageSides,16);
assert.equal(d.currentScope.allUninspectedPublisherItemsRemainUnapproved,true);
assert.equal(d.currentScope.guidebookPdf31RightUnit10StillExcluded,true);
assert.equal(d.currentScope.sourceImagesOrExactPublisherMCQTextCommitted,false);
assert.deepEqual(d.progress,{
 previousV383Spreads:6,currentSpreads:8,cumulativeSpreadsInspected:14,
 cumulativeUnit9PrintedPageSidesInspected:28,remainingUnit9PrintedPageSidesToInspect:33,
 previousSourceQuestionSlots:38,currentNewOriginalQuestionSlots:83,cumulativeSourceQuestionSlotsIndexed:121,
 newStandaloneMCQs:59,newFourQuestionScenarioGroups:6,newScenarioItems:24,
 newOriginalQuestionBlocks:12,selectedNumericalChecks:16,teacherScienceOrScopeIssueRecords:10,
 verifiedOfficialWavesSummativeSloCount:17,verifiedOfficialWavesFormativeSloCount:4,
 itemLevelOfficialSloCertifications:0,qualifiedHumanKeyApprovals:0,studentBankAdditions:0
});
assert.equal(v383.overview.totalGuidebookQuestionSlotsInThisBatch,38);
assert.equal(v383.originalQuestionSlotIndex.length,38);
assert.equal(v382.summary.summative,17);
assert.equal(v382.summary.formative,4);
assert.deepEqual(v381.originalGuidebookPageSpreads[30].sideInScope,['left']);
assert.equal(d.printedSourceSpreadMap.length,8);
for(let i=0;i<8;i++){
 const x=d.printedSourceSpreadMap[i],pp=i+7;
 assert.equal(x.pdfPage,pp);
 assert.deepEqual(x.printedPages,[308+2*pp,309+2*pp]);
 assert.ok(x.left.length>=35);
 assert.ok(x.right.length>=35);
 assert.ok(guide.includes(String(x.printedPages[1])));
}
const expected={
 'DAPP-10':{n:10,lo:322,hi:323,type:'standalone-mcq',slo:'P-11-D-04'},
 'S05-04':{n:4,lo:323,hi:323,type:'scenario-four',slo:'P-11-D-04'},
 'SUP-07':{n:7,lo:325,hi:325,type:'standalone-mcq',slo:'P-11-D-07'},
 'S06-04':{n:4,lo:325,hi:325,type:'scenario-four',slo:'P-11-D-07'},
 'INTF-12':{n:12,lo:327,hi:328,type:'standalone-mcq',slo:'P-11-D-08'},
 'S07-04':{n:4,lo:328,hi:328,type:'scenario-four',slo:'P-11-D-08'},
 'S08-04':{n:4,lo:329,hi:329,type:'scenario-four',slo:'P-11-D-09'},
 'BEAT-09':{n:9,lo:331,hi:331,type:'standalone-mcq',slo:'P-11-D-15'},
 'S09-04':{n:4,lo:332,hi:332,type:'scenario-four',slo:'P-11-D-16'},
 'S10-04':{n:4,lo:332,hi:332,type:'scenario-four',slo:'P-11-D-15'},
 'STAND-09':{n:9,lo:334,hi:334,type:'standalone-mcq',slo:'P-11-D-11'},
 'STRING-12':{n:12,lo:337,hi:337,type:'standalone-mcq',slo:'P-11-D-12'}
};
assert.equal(d.originalQuestionBlocks.length,12);
assert.equal(d.originalSourceQuestionSlots.length,83);
const counts={};let scenarioGroups=0;
for(const block of d.originalQuestionBlocks){
 const e=expected[block.id];assert.ok(e);
 assert.equal(block.questionSlots,e.n);
 assert.equal(block.sourceType,e.type);
 assert.deepEqual(block.printedPageRange,[e.lo,e.hi]);
 assert.equal(block.proposedPrimarySloId,e.slo);
 assert.equal(block.allOriginalPublisherOptionsAudited,false);
 assert.equal(block.teacherSignedOff,false);
 assert.equal(block.studentReleasePermitted,false);
 assert.ok(guide.includes(block.id));
 counts[block.id]=0;
 if(block.sourceType==='scenario-four')scenarioGroups++;
}
assert.equal(scenarioGroups,6);
const oldIDs=new Set(v383.originalQuestionSlotIndex.map(x=>x.id)),newIDs=new Set();
for(const row of d.originalSourceQuestionSlots){
 const def=expected[row.blockId];
 assert.ok(def,'Unknown block '+row.blockId);
 counts[row.blockId]++;
 assert.ok(row.blockLocalIndex>=1&&row.blockLocalIndex<=def.n);
 const expectedPrinted=row.blockId==='DAPP-10'?(row.blockLocalIndex<=4?322:323)
  :row.blockId==='INTF-12'?(row.blockLocalIndex<=3?327:328):def.lo;
 assert.equal(row.guidebookPrintedPage,expectedPrinted);
 assert.equal(row.guidebookPdfPage,Math.floor((expectedPrinted-310)/2)+1);
 assert.equal(row.printedPageSide,expectedPrinted%2?'right':'left');
 assert.equal(row.id,'XI-GB-U09-P'+expectedPrinted+'-'+row.blockId+
  '-Q'+String(row.blockLocalIndex).padStart(2,'0'));
 assert.equal(row.proposedPrimarySloId,def.slo);
 assert.ok(row.preliminaryItemScopeOrCognition.length>=20);
 assert.ok(guide.includes(row.id));
 assert.ok(!oldIDs.has(row.id),'Source collision with V383');
 assert.ok(!newIDs.has(row.id),'Duplicate V384 source ID');
 newIDs.add(row.id);
 for(const key of ['originalPublisherStemImported','publisherOptionTextsImported',
  'originalPublisherAnswerCertified','allPublisherFourOptionsScientificallyChecked',
  'individualSummativeSloAndCognitionCertified','qualifiedHumanReviewSignedOff',
  'publisherRightsCleared','studentQuestionReleased','schoolScoredEligible',
  'cloudResultSaving'])assert.equal(row[key],false,'Source hold '+row.id+' '+key);
 assert.equal(row.permanentStudentItemId,null);
}
assert.equal(newIDs.size,83);
assert.equal(newIDs.size+oldIDs.size,121);
for(const [id,e] of Object.entries(expected))assert.equal(counts[id],e.n);
const selected=d.selectedIndependentPhysicsPreflights;
assert.equal(selected.length,16);
const nnear=(a,b,msg)=>assert.ok(Math.abs(a-b)<1e-9,msg+': '+a+' vs '+b);
const expectedMath=[
  2000*1540/(2*5e6),.3+.4,.5-.5,1,.5,.5+.5,
  Math.abs(750-390),Math.abs(55-50),256-4,256+4,
  500-3,500+5,Math.sqrt(4),460*2/5,2/2,120/4
];
for(let i=0;i<selected.length;i++){
 const q=selected[i];
 assert.equal(q.id,'XI-U09-V384-NUM-'+String(i+1).padStart(2,'0'));
 assert.ok(q.context.length>=35);
 assert.ok(q.formula.length>=3);
 assert.ok(q.note.length>=40);
 nnear(q.value,expectedMath[i],q.id);
 assert.ok(guide.includes(q.context));
 assert.ok(guide.includes(q.formula));
}
assert.equal(selected[6].value,360);
assert.ok(selected[6].status.includes('printed-source-says-380'));
assert.equal(selected[0].value,.308);
assert.equal(selected[13].value,184);
const holds=d.originalScienceAndAssessmentHolds;
assert.equal(holds.length,10);
for(let i=0;i<10;i++){
 const z=holds[i];
 assert.equal(z.id,'XI-U09-V384-QC-'+String(i+1).padStart(3,'0'));
 assert.ok(z.pageRefs.every(x=>x>=322&&x<=337));
 assert.ok(z.observed.length>=70,'source observation');
 assert.ok(z.physics.length>=90,'physics reason');
 assert.ok(z.action.length>=85,'review action');
 assert.equal(z.qualifiedHumanTeacherDecision,null);
 assert.equal(z.originalPublisherKeyCertified,false);
 assert.equal(z.individualSummativeSloCertified,false);
 assert.equal(z.studentPublicationApproved,false);
 assert.ok(guide.includes(z.id));
 assert.ok(guide.includes(z.physics));
 assert.ok(guide.includes(z.action));
}
assert.ok(holds[0].physics.includes('360Hz'));
assert.ok(holds[3].physics.includes('counterpropagating'));
assert.ok(holds[7].action.includes('Formative'));
const flags=d.safeguards;
for(const key of ['noPublisherMCQStemsOrOptionsReproduced',
 'originalSourceAnswerTablesNotAutoApproved','noTeacherSignoffsFabricated',
 'noOfficialPerItemSloCertificationFromSourceIndex',
 'noAutomaticStudentBankRelease','noUnit9MenuOrBuilderActivation',
 'chapter10CrossOverExcluded','formativeStandingDemoD10NotExamEligible',
 'numericalStringApplicationHeldUnderD12Understanding',
 'reflectedBiomedicalDopplerNumericNotAutoD04Understanding',
 'previousUnit9AndUnit8ScienceHoldsPreserved'])assert.equal(flags[key],true);
assert.equal(flags.existingGrade11ProvisionalBrowserMcqs,2364);
assert.equal(flags.existingUnit8ProvisionalBrowserMcqs,60);
assert.equal(flags.schoolScoredAccessEnabled,false);
assert.equal(flags.cloudScoreSavingEnabled,false);
assert.ok(guide.includes('28 of 61'));
assert.ok(guide.includes('33 remain'));
const manifest=j('question-bank/manifest.json');
const grade=manifest.grades.find(x=>x.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(grade.units.some(x=>x.unit===9),false);
assert.equal(grade.provisionalBrowserPracticeAdditions.some(x=>x.unit===9),false);
const u8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
console.log('V384 PASS: source-only original guidebook PDF7–14 printed pp322–337, 83 new unique MCQ slots (59 standalone +6 four-item scenarios), 121 cumulative slots /28 audited sides, 16 verified numeric checks, ten academic holds; no publisher keys certified, no SLO/teacher releases, unchanged 2364/60 provisional bank.');
