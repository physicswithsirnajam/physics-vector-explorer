#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V382 FBISE Domain D official status verification and 39 original exercise slots.
// This machine check NEVER signifies academic signoff for any individual question.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const raw=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(raw(p));
const dir='quality/master-progress/';
const x=j(dir+'v382-u9-fbise-domain-d-exercise-gates.json');
const guide=raw(dir+'v382-u9-fbise-and-exercise-review.md');
const prior=j(dir+'v381-u9-three-pdf-source-intake.json');
assert.equal(x.schemaVersion,1);
assert.equal(x.batchId,'V382-U09-USER-UPLOADED-FBISE-DOMAIN-D-21SLO-EXERCISE-QC');
assert.equal(x.sourceFramework.originalUserFileName,'11_Physics_HSSC_I_model_paper_50_percent(20261129-091605).pdf');
assert.deepEqual(x.sourceFramework.inspectedActualPdfPages,[14,15,16]);
assert.deepEqual(x.sourceFramework.originalPrintedFrameworkTablePages,[8,9,10]);
assert.equal(x.sourceFramework.individualStudentItemAuthorizations,false);
assert.equal(x.sourceFramework.originalFrameworkPdfImportedIntoPublicRepo,false);
assert.equal(x.sourceTextbook.copyrightedStemOrOptionSetImported,false);
assert.equal(x.sourceTextbook.guidebookOriginalPublisherKeysApproved,false);
assert.deepEqual(x.sourceTextbook.originalUnit9TextbookExercisePrintedPages,[180,181,182,183]);
assert.equal(prior.sourceCovers.unit,9);
assert.equal(prior.sourceCovers.textbookSinglePageCount,30);
const slos=x.officialUnit9SloRows, q=x.textbookExerciseProvisionalCrosswalk;
assert.equal(slos.length,21);
assert.equal(q.length,39);
const formative=['P-11-D-10','P-11-D-19','P-11-D-20','P-11-D-21'];
const expectedCog={
 '01':['Application'],'02':['Understanding'],'03':['Application'],
 '04':['Understanding'],'05':['Understanding'],'06':['Understanding'],
 '07':['Application'],'08':['Understanding'],'09':['Understanding'],
 '10':['Application'],'11':['Understanding'],'12':['Understanding'],
 '13':['Understanding'],'14':['Understanding'],
 '15':['Knowledge','Understanding'],
 '16':['Understanding','Application'],
 '17':['Understanding'],'18':['Understanding'],
 '19':['Knowledge'],'20':['Knowledge'],'21':['Understanding']
};
const ids=new Set();
for(let i=0;i<slos.length;i++){
 const s=slos[i],num=String(i+1).padStart(2,'0');
 assert.equal(s.id,'P-11-D-'+num);
 assert.equal(s.unit9,true);
 assert.equal(s.officialDomain,'D: Waves');
 assert.deepEqual(s.listedCognitiveLevels,expectedCog[num]);
 assert.equal(s.statusInUserSuppliedOfficialAssessmentFramework,
  formative.includes(s.id)?'Formative':'Summative');
 assert.deepEqual(s.officialFrameworkPdfPages,[i<4?14:i<14?15:16]);
 assert.deepEqual(s.officialFrameworkPrintedTables,[i<4?8:i<14?9:10]);
 assert.equal(s.metadataVerifiedFromActualFrameworkPdf,true);
 assert.equal(s.originalQuestionCertifiedForSlo,false);
 assert.equal(s.qualifiedTeacherSignedOff,false);
 assert.ok(s.faithfulSummaryOfSloScope.length>=50);
 assert.ok(guide.includes(s.id));
 assert.ok(!ids.has(s.id));ids.add(s.id);
}
assert.equal(slos.filter(s=>s.statusInUserSuppliedOfficialAssessmentFramework==='Summative').length,17);
assert.equal(slos.filter(s=>s.statusInUserSuppliedOfficialAssessmentFramework==='Formative').length,4);
assert.ok(slos.find(s=>s.id==='P-11-D-02').strictAssessmentExclusionOrInterpretation.includes('Moving listener'));
assert.ok(slos.find(s=>s.id==='P-11-D-06').strictAssessmentExclusionOrInterpretation.includes('UNPOLARIZED'));
assert.equal(slos.find(s=>s.id==='P-11-D-10').statusInUserSuppliedOfficialAssessmentFramework,'Formative');
assert.equal(slos.find(s=>s.id==='P-11-D-13').statusInUserSuppliedOfficialAssessmentFramework,'Summative');
assert.ok(slos.find(s=>s.id==='P-11-D-21').strictAssessmentExclusionOrInterpretation.includes('FORMATIVE'));
const prefixes={mcq:'MCQ',short:'SRQ',comprehensive:'CRQ',numerical:'NUM'};
const totals={mcq:11,short:10,comprehensive:11,numerical:7};
let originalIDs=new Set();
for(const [section,n] of Object.entries(totals)){
 const items=q.filter(z=>z.exerciseSection===section);
 assert.equal(items.length,n);
 for(let i=0;i<n;i++){
  const item=items[i];
  assert.equal(item.id,'XI-U09-TB-EX-'+prefixes[section]+'-'+String(i+1).padStart(2,'0'));
  assert.equal(item.textbookExerciseNumber,'9.'+(i+1));
  assert.equal(item.printedPage,section==='mcq'?(i<3?180:181)
   :section==='short'?(i<5?181:182)
   :section==='comprehensive'?182:(i===0?182:183));
  assert.equal(item.pdfSinglePage,item.printedPage-153);
  assert.ok(item.sourceSubjectShortLabel.length>=14);
  assert.ok(item.teacherScopeOrScientificNote.length>=23);
  assert.ok(item.proposedFrameworkSloId===null||ids.has(item.proposedFrameworkSloId));
  assert.ok([
   'direct-summative-candidate','scope-or-cognitive-review',
   'scientific-wording-hold','mixed-scope-hold','formative-only'
  ].includes(item.provisionalAssessmentDisposition));
  assert.equal(item.qualifiedTeacherIndividuallyValidated,false);
  assert.equal(item.originalQuestionOptionAndPublisherAnswerAudited,false);
  assert.equal(item.originalPublisherQuestionCopied,false);
  assert.equal(item.alreadyAvailableInStudentBankViaV382,false);
  assert.equal(item.schoolScoredEligible,false);
  assert.ok(guide.includes(item.id) || guide.includes(item.textbookExerciseNumber));
  assert.ok(!originalIDs.has(item.id));originalIDs.add(item.id);
 }
}
assert.equal(originalIDs.size,39);
const get=(type,n)=>q.find(z=>z.id==='XI-U09-TB-EX-'+type+'-'+String(n).padStart(2,'0'));
assert.equal(get('CRQ',11).proposedFrameworkSloId,'P-11-D-21');
assert.equal(get('CRQ',11).provisionalAssessmentDisposition,'formative-only');
assert.equal(get('CRQ',7).provisionalAssessmentDisposition,'mixed-scope-hold');
assert.equal(get('MCQ',8).provisionalAssessmentDisposition,'scientific-wording-hold');
assert.equal(get('MCQ',11).provisionalAssessmentDisposition,'scientific-wording-hold');
assert.equal(get('NUM',1).proposedFrameworkSloId,'P-11-D-01');
assert.equal(get('NUM',6).proposedFrameworkSloId,'P-11-D-03');
assert.equal(get('NUM',7).proposedFrameworkSloId,'P-11-D-06');
assert.equal(get('NUM',2).provisionalAssessmentDisposition,'scope-or-cognitive-review');
assert.equal(get('NUM',5).provisionalAssessmentDisposition,'scope-or-cognitive-review');
const near=(x,y,eps=1e-8)=>assert.ok(Math.abs(x-y)<=eps,'Expected '+y+' got '+x);
near(750-390,360);
near(150*0.03*0.05,0.225);
near((440-437)*10,30);
near(2*1.2/1,2.4);
near(2*1.2/2,1.2);
near(2*1.2/3,0.8);
near(45/10,4.5);
near((2*6/3)*(45/10),18);
near(150*340/(340-35),167.21311475409837);
near(150*340/(340+35),136);
near(Math.pow(Math.cos(Math.PI/3),2),.25);
assert.equal(x.scienceAndAssessmentScopeIssueQueue.length,7);
for(let i=0;i<7;i++){
 const o=x.scienceAndAssessmentScopeIssueQueue[i];
 assert.equal(o.id,'XI-U09-V382-QC-'+String(i+1).padStart(3,'0'));
 assert.equal(o.qualifiedTeacherVerified,false);
 assert.equal(o.publisherAnswerKeyAuthorized,false);
 assert.equal(o.studentReleaseApproved,false);
 assert.ok(o.independentPhysicsCheck.length>=95);
 assert.ok(guide.includes(o.id));
 assert.ok(guide.includes(o.suggestedAction));
}
assert.ok(x.scienceAndAssessmentScopeIssueQueue[0].independentPhysicsCheck.includes('360 Hz'));
const g=x.mandatoryUnit9AssessmentGates;
assert.deepEqual(g.prohibitDirectFormativeSloQuestions,formative);
for(const k of [
 'excludeMovingListenerDopplerExamScope',
 'allowMovingSourceStationaryObserverCalculationsOnlyWithVerifiedSigns',
 'excludeNumericalFirstFilterUnpolarizedIntensity',
 'allowMalusAlreadyPlanePolarizedAnalyzerCalculationWithExactD06',
 'preserveSummativeDiffractionDemoD13',
 'holdNumericalHarmonicsIfOnlyD12UnderstandingMapped',
 'treatQuestionCognitiveDemandAsProvisional',
 'requireUniqueCorrectAnswerAndFourDistractorAudit',
 'requireAuthenticatedQualifiedTeacherPerItemScientificReview',
 'noPublisherQuestionSetOrScansCommitted','guidebookUnit10BoundaryStillExcluded',
 'noAutoReleaseViaGreenCI','noNewGrade11StudentMcqs','noUnit9BuildYourTestActivation',
 'noSchoolScoredEligibility','noCloudResultSaving'
])assert.equal(g[k],true,'Release gate '+k);
assert.equal(g.grade11PublicProvisionalCountUnchanged,2364);
assert.equal(g.unit8PublicProvisionalCountUnchanged,60);
assert.deepEqual(x.summary,{
 totalOfficialWavesSloRows:21,summative:17,formative:4,
 textbookExerciseItems:39,textbookExerciseMcqs:11,shortResponse:10,
 comprehensiveResponse:11,numericalProblems:7,
 preliminaryIndependentSourceWarnings:7,
 officialIndividualQuestionSloCertifications:0,
 qualifiedTeacherScientificSignoffs:0,publicUnit9McqsReleased:0
});
assert.ok(guide.includes('NONE')||guide.includes('none of the 39')||guide.includes('none of the'));
const bank=j('question-bank/manifest.json');
const grade=bank.grades.find(g=>g.grade===11);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(grade.units.some(u=>u.unit===9),false);
assert.equal(grade.provisionalBrowserPracticeAdditions.some(u=>u.unit===9),false);
const u8=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
console.log('V382 PASS: actual uploaded FBISE Domain D 21 SLO statuses (17 Summative / 4 Formative), 39 exact NBF textbook exercise identities, 7 scientific/scope hold flags, arithmetic preflight and zero Unit9 student-bank releases.');
