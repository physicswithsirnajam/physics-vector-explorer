#!/usr/bin/env node
'use strict';
// V282 — original NBF Grade XI Unit 8 P1 Numerical8.6/8.7 conditional physics,
// full authentic printed SLO/cognitive and teacher/owner scoring holds.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const review=j('quality/unit08/unit08-v282-two-p1-num86-87-carnot-temp-heat-slo-no-keys.json');
const csv=read('quality/unit08/unit08-v282-two-p1-num86-87-human-carnot-slo-review.csv');
const guide=read('quality/unit08/unit08-v282-two-p1-num86-87-teacher-carnot-temperature-heat-guide.md');
const v247=j('quality/unit08/unit08-v247-numerical04-06-source-qc-no-approved-answers.json');
const v248=j('quality/unit08/unit08-v248-numerical07-09-source-qc-no-approved-answers.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v281=j('quality/unit08/unit08-v281-two-p1-num82-85-carnot-heater-slo-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function parseCsv(s){const all=[];let row=[],cell='',inside=false;for(let i=0;i<s.length;i++){
 const ch=s[i];if(inside){if(ch==='"'){if(s[i+1]==='"'){cell+='"';i++;}else inside=false;}else cell+=ch;}
 else if(ch==='"')inside=true;else if(ch===','){row.push(cell);cell='';}
 else if(ch==='\n'){row.push(cell);all.push(row);cell='';row=[];}
 else if(ch!=='\r')cell+=ch;
}assert.equal(inside,false,'No unterminated human review CSV field');if(row.length||cell){row.push(cell);all.push(row)}return all;}
const ids=['numerical:8.6','numerical:8.7'],number=['8.6','8.7'];
const official=new Map(v224.officialFramework.slos.map(s=>[s.printedCode,s]));
const main=official.get('P-11-C-23'),secondary=official.get('P-11-C-16');
assert.ok(main&&secondary);
assert.equal(main.assessment,'Summative');assert.equal(main.cognitive,'Knowledge');
assert.equal(main.frameworkPdfPage,14);
assert.equal(main.displayShortDescription,'Carnot efficiency limit 1 - Tc/Th');
assert.equal(secondary.assessment,'Summative');assert.equal(secondary.cognitive,'Knowledge + Understanding');
assert.equal(secondary.frameworkPdfPage,13);
assert.equal(review.version,'V282');
assert.equal(review.schema,'psn-grade11-unit08-v282-p1-numerical86-87-source-temperature-heat-rejection-slo-holds');
assert.equal(review.provenance.originalNbfTextbookSha256,v224.originalTextbook.sha256);
assert.equal(review.provenance.publisherOriginalPage153FreshlyReopened,false);
assert.equal(review.provenance.qualifiedOriginalSourceAndSloTeacherSignoff,false);
assert.equal(review.progress.originalUnit8EndExercises,50);
assert.equal(review.progress.originalTotalP1,21);
assert.deepEqual(review.progress.priorP1PreliminaryDossierIds,[
 'mcq:7','mcq:8','mcq:13','mcq:17','mcq:18','short:8.5','short:8.7','short:8.8','short:8.9','short:8.10','short:8.13',
 'comprehensive:8.2','comprehensive:8.4','comprehensive:8.5','comprehensive:8.7','comprehensive:8.10','numerical:8.2','numerical:8.5'
]);
assert.deepEqual([...v281.progress.earlierP1DossierIds,...v281.progress.nextP1DossierIds],review.progress.priorP1PreliminaryDossierIds);
assert.deepEqual(review.progress.newP1DossierIds,ids);
assert.equal(review.progress.cumulativeP1OriginalPreliminaryDossiers,20);
assert.equal(review.progress.remainingP1WithoutDedicatedDossier,1);
assert.equal(review.progress.remainingP1Id,'numerical:8.8');
assert.equal(review.progress.previousP2ScienceUnsignedDossiers,11);
assert.equal(review.progress.previousP3StandardUnsignedDossiers,8);
assert.equal(review.progress.originalSourceHeldP0,10);
assert.equal(review.progress.independentDraftAlternativesOnHold,14);
assert.equal(review.progress.originalTeacherApprovedAnswerKeys,0);
assert.equal(review.progress.originalItemSloCognitiveSignedCertifications,0);
assert.equal(review.progress.ownerOriginalScoredQuestionReleases,0);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(review.items.map(x=>x.id),ids);
for(let i=0;i<ids.length;i++){
 const x=review.items[i],old=(i===0?v247:v248).items.find(y=>y.sourceNumber===number[i]);
 const triage=v249.entries.find(y=>y.id===ids[i]),ledger=v264.items.find(y=>y.id===ids[i]);
 assert.ok(old&&triage&&ledger,ids[i]+' original evidence');
 assert.equal(ledger.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(old.candidateSummativeSlo,'P-11-C-23');
 assert.equal(old.secondaryCandidateSlo,'P-11-C-16');
 assert.equal(old.observedCognitive,'Application');
 assert.equal(old.studentRelease,'HOLD');
 assert.equal(old.teacherScienceApproval,'PENDING');
 assert.equal(old.teacherSloApproval,'PENDING');
 assert.equal(old.approvedSolutionPublished,false);
 assert.equal(triage.approvedAnswerOrMarkingScheme,false);
 assert.equal(triage.studentRelease,'HOLD');
 assert.equal(triage.originalPublisherAnswerForInternalComparison,old.printedAnswer);
 assert.equal(triage.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(triage.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(triage.compulsorySolutionQualification,true);
 assert.equal(triage.compulsorySloOrCognitiveAdjudication,true);
 assert.equal(x.id,ids[i]);assert.equal(x.originalPrintedNumber,number[i]);
 assert.equal(x.publisherExerciseCategory,'numerical');
 assert.deepEqual(x.originalNbfExercisePrintedPages,[153]);
 assert.equal(x.originalPublisherTopic,triage.topic);
 assert.equal(x.previouslyVerifiedOriginalSourceReview,triage.priorReviewFile);
 assert.equal(x.priority,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 const origin=x.sourceIntegrity;
 assert.equal(origin.priorPublisherStemStatus,triage.publisherStemStatus);
 assert.equal(origin.mandatoryOriginalStemRepair,false);
 assert.equal(origin.compulsoryQualifiedSolutionReview,true);
 assert.equal(origin.compulsoryPrintedSloCognitiveReview,true);
 assert.deepEqual(origin.originalSourceFlags,triage.priorSourceFlags);
 assert.equal(origin.originalSourceReason,triage.sourceReasonReference);
 assert.equal(origin.actualOriginalPageFreshlyInspectedInV282,false);
 assert.equal(origin.originalPublisherQuestionTextAndAnswerNotChanged,true);
 assert.equal(origin.originalSourceFullItemTeacherCheck,'PENDING');
 const slo=x.authenticOfficialCandidate;
 assert.equal(slo.primaryPrintedCode,main.printedCode);
 assert.equal(slo.primaryPrintedDescription,main.displayShortDescription);
 assert.equal(slo.primaryAssessment,'Summative');
 assert.equal(slo.primaryPrintedCognitive,'Knowledge');
 assert.equal(slo.primaryFrameworkPdfPage,14);
 assert.equal(slo.observedOriginalCognitive,'Application');
 assert.equal(slo.priorCandidateStatus,'PROVISIONAL-CANDIDATE');
 assert.equal(slo.secondaryPrintedCode,'P-11-C-16');
 assert.equal(slo.secondaryPrintedCognitive,'Knowledge + Understanding');
 assert.equal(slo.directSummativeSourceSpecificHumanApproval,false);
 assert.equal(slo.sourceCognitiveItemMatchHumanApproval,false);
 assert.equal(slo.originalScoredStatus,'HOLD');
 const science=x.teacherOnlyConditionalPhysics;
 assert.equal(science.sourcePrintedAnswerForIndependentCheck,old.printedAnswer);
 assert.ok(science.assumptions.length>=9);
 assert.equal(science.sourcePublisherPageFreshlyVisuallyInspected,false);
 assert.equal(science.sourceOriginalNumericalAnswerApproved,false);
 assert.equal(science.humanPhysicsSignoff,'PENDING');
 assert.deepEqual(x.qualifiedTeacherChoices.map(y=>y.option),[
  'KEEP-ORIGINAL-UNSCORED','CERTIFY-AUTHENTIC-SUMMATIVE','STRICT-SCORED-EXCLUDE'
 ]);
 assert.ok(x.qualifiedTeacherChoices.every(y=>y.status==='PENDING'));
 const human=x.humanReviewGates;
 for(const key of ['sourceActualOriginalAndPrintedAnswer','scientificConditionsAndSignConventions','authenticatedDirectSummativePrintedOutcome','originalObservedVersusOfficialCognitive','teacherSignedOriginalSolutionMarksDisposition'])assert.equal(human[key],'PENDING');
 for(const key of ['independentTeacher','teacherDate','originalNbfSourcePageEvidence','fullOfficialFrameworkSourceEvidence','approvedOriginalSolution','approvedMarkingRubric'])assert.equal(human[key],null);
 assert.equal(human.separateOwnerScoredStudentRelease,'HOLD');
 assert.deepEqual(x.release,{originalPublisherStemEdited:false,printedOriginalAnswerReplaced:false,originalTeacherKeyOrMarksApproved:false,directOfficialOriginalSloAndCognitiveCertified:false,studentScoredOriginalPublished:false,ownerPermission:'HOLD'});
}
const temp=review.items[0].teacherOnlyConditionalPhysics.syntheticConditionalChecks;
assert.equal(temp.initialEfficiency,.5);assert.equal(temp.finalEfficiency,.7);
assert.equal(temp.sinkKelvinForPublisherAnswer,298);
assert.equal(temp.initialHotKelvin,596);
assert.ok(Math.abs(temp.finalHotKelvin-298/.3)<1e-9);
assert.ok(Math.abs(temp.changeKelvin-(4/3)*298)<1e-9);
assert.equal(Math.round(temp.changeKelvin),397);
assert.equal(temp.roundedPublisherConditionalChangeKelvin,397);
assert.equal(temp.alternativeSinkKelvin,300);
assert.equal(temp.alternativeChangeKelvin,400);
assert.equal(v247.items.find(x=>x.sourceNumber==='8.6').printedAnswer,'397 K');
const heat=review.items[1].teacherOnlyConditionalPhysics.syntheticConditionalChecks;
assert.equal(heat.heatInputScaleQ,300);
assert.equal(heat.ratioColdToHot,1/3);
assert.equal(heat.rejectedPositiveMagnitudeQOver3,100);
assert.equal(heat.signedHeatIntoFluidOnColdIsotherm,-100);
assert.equal(heat.netWorkForCompletedReversibleCarnotCycle,200);
assert.equal(v248.items.find(x=>x.sourceNumber==='8.7').printedAnswer,'Q/3');
const rows=parseCsv(csv);
const columns=['original_id','printed_nbf_page','verified_primary_slo','printed_primary_cognitive','observed_original_cognitive','human_gate','original_source_physics_slo_evidence_instruction','review_status','qualified_reviewer','review_date','original_publisher_full_question_and_answer_evidence','independent_conditional_calculation_and_heat_sign_evidence','authentic_direct_summative_cognitive_evidence','teacher_approved_original_solution_and_marks','owner_scored_student_release_evidence'];
assert.equal(rows.length,13);assert.deepEqual(rows[0],columns);
const gates=['exact_source_original_and_answer','conditional_science_and_heat_sign','direct_authentic_official_slo','official_vs_observed_cognitive','qualified_original_answer_and_marks','owner_authorized_original_scored_release'];
for(const id of ids){
 const rr=rows.slice(1).filter(x=>x[0]===id);assert.equal(rr.length,6);
 assert.deepEqual(rr.map(x=>x[5]),gates);
 for(const r of rr){
  assert.equal(r.length,15);assert.equal(r[1],'153');assert.equal(r[2],'P-11-C-23');
  assert.equal(r[3],'Knowledge');assert.equal(r[4],'Application');assert.ok(r[6].length>100);
  assert.equal(r[7],r[5]==='owner_authorized_original_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(r.slice(8),['','','','','','','']);
 }
}
assert.equal(review.humanReviewWorksheet,'quality/unit08/unit08-v282-two-p1-num86-87-human-carnot-slo-review.csv');
for(const [k,v] of Object.entries(review.invariants))if(typeof v==='boolean')assert.equal(v,true,'No teacher/scored public change: '+k);
assert.equal(review.invariants.grade11Units7and8PortalStatus,'planned');
assert.equal(review.invariants.grade11Units7and8AssessmentStatus,'not-published');
assert.equal(review.invariants.grade11Units7and8ScoredMcqs,0);
assert.equal(review.invariants.unchangedGrade11Unit1to6PublicMcqCount,2250);
assert.equal(review.invariants.unchangedPortalResourceCount,59);
assert.equal(review.invariants.originalOwnerScoredStudentRelease,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V282','Numerical 8.6','Numerical 8.7','P-11-C-23','P-11-C-16','Knowledge','Application','298','300','397 K','400 K','Q/3','20/21','Numerical 8.8','2,250','59','V283'])assert.ok(guide.includes(token),'Guide missing '+token);
console.log('V282 PASS: original Carnot source 8.6 conditional 397/400 K and 8.7 +Q/3 magnitude versus −Q/3 signed fluid heat, genuine Knowledge/Application SLO mismatch and 12 unsigned human gates; 2250/59 student locks.');
