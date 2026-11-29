#!/usr/bin/env node
'use strict';
// V283: FINAL ORIGINAL P1 Numerical 8.8 preliminary teacher-only source dossier.
// This test NEVER certifies original publisher answer, direct SLO, marks, or owner-scored release.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const packet=j('quality/unit08/unit08-v283-last-p1-num88-freezing-entropy-slo-no-keys.json');
const csv=read('quality/unit08/unit08-v283-last-p1-num88-human-source-slo-review.csv');
const guide=read('quality/unit08/unit08-v283-last-p1-num88-teacher-freezing-entropy-guide.md');
const v248=j('quality/unit08/unit08-v248-numerical07-09-source-qc-no-approved-answers.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v282=j('quality/unit08/unit08-v282-two-p1-num86-87-carnot-temp-heat-slo-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function csvRows(s){const out=[];let row=[],cell='',quoted=false;
 for(let i=0;i<s.length;i++){const c=s[i];
  if(quoted){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(cell);cell=''}
  else if(c==='\n'){row.push(cell);out.push(row);row=[];cell=''}
  else if(c!=='\r')cell+=c;
 }
 assert.equal(quoted,false,'Human worksheet quoting malformed');
 if(row.length||cell){row.push(cell);out.push(row)}return out;
}
assert.equal(packet.version,'V283');
assert.equal(packet.schema,'psn-grade11-unit08-v283-final-original-p1-numerical88-freezing-entropy-source-slo-hold');
assert.equal(packet.provenance.originalNbfTextbookSha256,v224.originalTextbook.sha256);
assert.equal(packet.provenance.originalNbfPdfExercisePage153FreshlyReopened,false);
assert.equal(packet.provenance.qualifiedIndependentOriginalSourceScienceAndSloSigned,false);
const progress=packet.progress, source=v248.items.find(x=>x.sourceNumber==='8.8');
const original=v249.entries.find(x=>x.id==='numerical:8.8');
const ledger=v264.items.find(x=>x.id==='numerical:8.8');
const printed=v224.officialFramework.slos.find(x=>x.printedCode==='P-11-C-22');
assert.ok(source&&original&&ledger&&printed,'Genuine original source and authentic contextual SLO required');
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.equal(progress.originalUnit8EndExercises,50);
assert.equal(progress.originalP1PriorityTotal,21);
assert.deepEqual(progress.previousP1PreliminaryDossierIds,[
 'mcq:7','mcq:8','mcq:13','mcq:17','mcq:18',
 'short:8.5','short:8.7','short:8.8','short:8.9','short:8.10','short:8.13',
 'comprehensive:8.2','comprehensive:8.4','comprehensive:8.5','comprehensive:8.7','comprehensive:8.10',
 'numerical:8.2','numerical:8.5','numerical:8.6','numerical:8.7'
]);
assert.deepEqual([...v282.progress.priorP1PreliminaryDossierIds,...v282.progress.newP1DossierIds],progress.previousP1PreliminaryDossierIds);
assert.equal(progress.newP1PreliminaryDossierId,'numerical:8.8');
assert.equal(progress.all21P1PreliminarySourceDossiersPrepared,21);
assert.equal(progress.originalP1WithoutFirstDossier,0);
const reviewedIds=[...progress.previousP1PreliminaryDossierIds,progress.newP1PreliminaryDossierId];
assert.equal(new Set(reviewedIds).size,21,'All 21 originals are distinct');
assert.deepEqual(
 reviewedIds.slice().sort(),
 v264.items.filter(x=>x.teacherQueue==='P1-SUMMATIVE-SLO-AND-COGNITIVE').map(x=>x.id).sort(),
 'V283 completes EXACT genuine V264 P1 21 items with no invented item'
);
assert.equal(progress.previousP2ScienceReviewPacketsPreparedUnsigned,11);
assert.equal(progress.previousP3StandardReviewPacketsPreparedUnsigned,8);
assert.equal(progress.originalP0SourceHeldQuestions,10);
assert.equal(progress.independentUnapprovedAlternativeDrafts,14);
assert.equal(progress.teacherApprovedOriginalScoredAnswerKeys,0);
assert.equal(progress.individualOriginalOfficialDirectSloCognitiveTeacherCertifications,0);
assert.equal(progress.originalOwnerScoredStudentReleases,0);
assert.equal(packet.original.id,'numerical:8.8');
assert.equal(packet.original.category,'numerical');
assert.equal(packet.original.originalPrintedNumber,'8.8');
assert.deepEqual(packet.original.originalPrintedPages,[153]);
assert.equal(packet.original.topic,original.topic);
assert.equal(packet.original.sourceReviewFile,original.priorReviewFile);
assert.equal(packet.original.priority,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
assert.equal(source.printedAnswer,'-64 J K^-1');
assert.equal(source.studentRelease,'HOLD');
assert.equal(source.teacherScienceApproval,'PENDING');
assert.equal(source.teacherSloApproval,'PENDING');
assert.equal(source.approvedSolutionPublished,false);
assert.equal(source.candidateSummativeSlo,null);
assert.equal(source.candidateFrameworkCognitive,null);
assert.equal(source.contextCandidateSlo,'P-11-C-22');
assert.equal(source.contextFrameworkCognitive,'Understanding');
assert.equal(source.observedCognitive,'Application');
assert.equal(ledger.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
assert.equal(original.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
assert.equal(original.candidateOfficialPrintedSlo,null);
assert.equal(original.officialPrintedCognitive,null);
assert.equal(original.directSummativeMatch,'NOT-ESTABLISHED');
assert.equal(original.observedCognitive,'Application');
assert.equal(original.approvedAnswerOrMarkingScheme,false);
assert.equal(original.studentRelease,'HOLD');
assert.equal(original.originalPublisherAnswerForInternalComparison,'-64 J K^-1');
const src=packet.original.authenticPublisherSourceStatus;
assert.deepEqual(src.previousSourceFlags,original.priorSourceFlags);
assert.deepEqual(src.previousSourceFlags,['NUM-8.8']);
assert.equal(src.priorPublisherStemStatus,original.publisherStemStatus);
assert.equal(src.compulsoryPublisherStemRewriteOrExclusion,false);
assert.equal(src.compulsoryQualifiedScienceExplanation,true);
assert.equal(src.compulsoryOfficialSloCognitiveAdjudication,true);
assert.equal(src.priorSourceReason,original.sourceReasonReference);
assert.equal(src.originalPublisherFullStemNotReproduced,true);
assert.equal(src.originalPublisherNumericalInputsAndPrintedAnswerNotChanged,true);
assert.equal(src.originalExactPdfPageHumanProof,'PENDING');
assert.deepEqual(packet.original.sourceObservedInputsForIndependentScienceReview,{
 meltingHeatJoules:500,
 meltingReferenceMassGrams:2,
 waterToFreezeGrams:70,
 phaseChangeTemperatureCelsius:0,
 priorOriginalPrintedAnswerForInternalCrosscheck:'-64 J K^-1',
 actualSourceQuestionsFreshlyTranscribed:false,
 publishedAnswerApprovedByTeacher:false
});
const s=packet.original.conditionalPhysicalAudit;
assert.equal(s.systemOfInterest,'70 g of WATER freezing at 0 °C, not refrigerator plus room or the universe');
assert.equal(s.idealizations.length,9);
assert.ok(s.idealizations.some(x=>x.includes('actual refrigerator')));
assert.ok(s.idealizations.some(x=>x.includes('no direct printed Summative')));
const c=s.independentSyntheticChecks;
assert.equal(c.suppliedMeltingHeatJ,500);
assert.equal(c.suppliedReferenceIceMassKg,0.002);
assert.equal(c.waterFreezingMassKg,0.07);
assert.equal(c.sourceSpecificLatentEnergyJPerKg,500/0.002);
assert.equal(c.freezingTemperatureKelvin,273.15);
assert.equal(c.signedHeatLeavingWaterJ,-17500);
assert.ok(Math.abs(c.entropyChangeOfWaterJPerKelvin-(-64.06736225517116))<1e-10);
assert.equal(c.entropyChangeOfWaterJPerKelvin,c.signedHeatLeavingWaterJ/c.freezingTemperatureKelvin);
assert.equal(Math.round(c.entropyChangeOfWaterJPerKelvin),-64);
assert.equal(c.roundedEntropyChangeJPerKelvin,-64);
assert.equal(c.standardTabulatedLatentHeatNotSubstituted,true);
assert.equal(c.roomRefrigeratorUniverseBalanceNotComputed,true);
assert.equal(source.independentCheck.unitsSI.sourceHeatOfFusionJPerKg,250000);
assert.equal(source.independentCheck.heatReleasedByWaterJoules,-17500);
assert.ok(Math.abs(source.independentCheck.waterEntropyChangeJPerKelvin-c.entropyChangeOfWaterJPerKelvin)<1e-9);
assert.equal(s.originalSourcePageRevisitedInV283,false);
assert.equal(s.originalTeacherApprovedSourceAnswer,false);
assert.equal(s.humanScientificCertification,'PENDING');
const f=packet.original.authenticOfficialFramework;
assert.equal(f.directOriginalItemCode,null);
assert.equal(f.directOriginalItemAssessment,null);
assert.equal(f.directOriginalItemPrintedCognitive,null);
assert.equal(f.originalPriorDirectMatchStatus,'NOT-ESTABLISHED');
assert.equal(f.observedOriginalCognitive,'Application');
assert.equal(f.sourceOriginalDirectSummativeNumericalOutcomeAuthenticated,false);
assert.equal(f.contextOnlyPrintedCode,printed.printedCode);
assert.equal(f.contextOnlyPrintedDescription,printed.displayShortDescription);
assert.equal(f.contextOnlyPrintedAssessment,'Summative');
assert.equal(f.contextOnlyPrintedCognitive,'Understanding');
assert.equal(printed.frameworkPdfPage,14);
assert.equal(f.contextOnlyOfficialFrameworkPdfPage,14);
assert.equal(f.contextOnlyNotOriginalApplicationAuthorization,true);
assert.equal(f.humanFullOfficialOriginalItemFit,'PENDING');
assert.equal(f.originalScoredAssessment,'HOLD');
assert.deepEqual(packet.original.humanTeacherReviewChoices.map(x=>x.option),[
 'RETAIN-ORIGINAL-UNSCORED','CERTIFY-DIRECT-AUTHENTIC-SUMMATIVE','EXCLUDE-STRICT-FBISE-SCORED'
]);
assert.ok(packet.original.humanTeacherReviewChoices.every(x=>x.decision==='PENDING'));
const h=packet.original.academicHumanGates;
for(const key of ['originalExactQuestionPageAndPublisherAnswer','independentSignedHeatAndSpecificLatentEnergy','correctWaterVersusCompositeSystemEntropy','authenticateDirectOfficialSummativeNumericalSlo','observedApplicationVsPrintedCognitive','qualifiedTeacherOriginalAnswerMarksDisposition'])assert.equal(h[key],'PENDING');
for(const key of ['reviewer','date','exactNbfPageEvidence','independentScienceEvidence','fullFrameworkPrintedOutcomeEvidence','signedOriginalWorkedAnswerAndRubric'])assert.equal(h[key],null);
assert.equal(h.ownerSeparateScoredStudentRelease,'HOLD');
assert.deepEqual(packet.original.studentAndSourceHolds,{
 originalQuestionStemAndNumberChanged:false,originalPublisherAnswerChanged:false,originalSignedAnswerOrRubricApproved:false,
 originalDirectSloCognitiveMappingCertified:false,studentOriginalScoredNumericalPublished:false,originalOwnerScoredRelease:'HOLD'
});
const rows=csvRows(csv);
assert.equal(rows.length,8,'One header + six academic review gates + one owner release hold');
const headers=['original_id','source_printed_page','authenticated_direct_original_summative_code','authentic_context_only_slo','context_printed_cognitive','observed_original_cognitive','human_gate','specific_human_evidence_requirement','review_status','teacher_reviewer','review_date','original_source_evidence','independent_entropy_and_system_boundary_evidence','official_direct_slo_and_cognitive_proof','signed_original_answer_marks','independent_owner_release_proof'];
assert.deepEqual(rows[0],headers);
assert.deepEqual(rows.slice(1).map(x=>x[6]),[
 'original_exact_source_and_printed_answer','source_specific_latent_heat_and_sign','water_system_versus_composite_entropy',
 'authenticate_direct_summative_numerical_slo','original_application_versus_official_cognitive',
 'qualified_teacher_answer_rubric_disposition','owner_separate_original_scored_release'
]);
for(const row of rows.slice(1)){
 assert.equal(row.length,16);
 assert.equal(row[0],'numerical:8.8');
 assert.equal(row[1],'153');
 assert.equal(row[2],'NONE-AUTHENTICATED');
 assert.equal(row[3],'P-11-C-22');
 assert.equal(row[4],'Understanding');
 assert.equal(row[5],'Application');
 assert.ok(row[7].length>100);
 assert.equal(row[8],row[6]==='owner_separate_original_scored_release'?'HOLD':'PENDING');
 assert.deepEqual(row.slice(9),['','','','','','','']);
}
assert.equal(packet.teacherWorksheet,'quality/unit08/unit08-v283-last-p1-num88-human-source-slo-review.csv');
for(const [k,v] of Object.entries(packet.immutableControls))if(typeof v==='boolean')assert.equal(v,true,'Original source and student lock '+k);
assert.equal(packet.immutableControls.grade11Units7and8PortalStatus,'planned');
assert.equal(packet.immutableControls.grade11Units7and8AssessmentStatus,'not-published');
assert.equal(packet.immutableControls.grade11Units7and8ScoredMcqs,0);
assert.equal(packet.immutableControls.preservedGrade11Units1to6PublicMcqs,2250);
assert.equal(packet.immutableControls.preservedPortalCatalogResourceCount,59);
assert.equal(packet.immutableControls.originalOwnerStudentScoredRelease,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===unit);
 assert.equal(u.status,'planned');
 assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);
 assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V283','Numerical 8.8','500 J','2 g','70 g','250','17{,}500','273.15','64.07','P-11-C-22','Understanding','Application','21/21','P0','2,250','59','V284'])assert.ok(guide.includes(token),'Teacher guide must describe '+token);
console.log('V283 PASS: final original P1 Numerical8.8 source-specific 250kJ/kg freezing water -64 J/K, absent direct Summative Application SLO, 7 unsigned gates; verified exact 21/21 P1 dossier IDs and unchanged scored-bank 2250/59 locks.');
