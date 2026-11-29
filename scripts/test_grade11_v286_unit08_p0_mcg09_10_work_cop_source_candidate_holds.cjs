#!/usr/bin/env node
'use strict';
// V286: original source P0 MCQ9/MCQ10 are NEVER original scored single-key.
// Three independent V252/V261 candidates are distinct, unsigned and unscored.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const packet=j('quality/unit08/unit08-v286-two-p0-original-mcq09-10-three-candidate-source-holds.json');
const csv=read('quality/unit08/unit08-v286-two-p0-mcq09-10-three-candidates-human-review-gates.csv');
const guide=read('quality/unit08/unit08-v286-two-p0-work-cop-source-vs-candidates-teacher-guide.md');
const prev=j('quality/unit08/unit08-v285-two-p0-original-mcq02-03-human-source-candidate-no-keys.json');
const v284=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json');
const v238=j('quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v250=j('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v252=j('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
const v261=j('quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json');
const v256=j('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const svg=read('quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function readCsv(s){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<s.length;i++){
 const c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else quoted=false;}else cell+=c;}
 else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell='';}
 else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else if(c!=='\r')cell+=c;
}assert.equal(quoted,false,'CSV quote must terminate');if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const ids=['mcq:9','mcq:10'];
const candidates=[
 'U08-V252-PV-MAX-WORK-01',
 'U08-V252-CARNOT-REFRIGERATOR-COP-02',
 'U08-V261-REFRIGERATOR-REVERSE-ENGINE-CONCEPT-01'
];
const originalCodes=['P-11-C-06','P-11-C-17'];
const official=new Map(v224.officialFramework.slos.map(s=>[s.printedCode,s]));
assert.equal(packet.version,'V286');
assert.equal(packet.schema,'psn-grade11-unit08-v286-original-p0-mcq09-10-work-cop-separate-candidate-holds');
assert.equal(packet.provenance.originalNbfSha256,v224.originalTextbook.sha256);
assert.equal(packet.provenance.originalNbfP151ReinspectedInV286,false);
assert.equal(packet.provenance.noIndependentTeacherSignaturesCollected,true);
assert.equal(packet.provenance.previousTwoP0Packet,'quality/unit08/unit08-v285-two-p0-original-mcq02-03-human-source-candidate-no-keys.json');
assert.equal(packet.progress.originalUnit8EndExerciseCount,50);
assert.equal(packet.progress.p0SourceHeldTotal,10);
assert.deepEqual(packet.progress.originalP0AlreadyPreparedEvidencePackets,prev.progress.p0PreparedEvidencePairIds);
assert.deepEqual(packet.progress.newP0EvidenceIds,ids);
assert.equal(packet.progress.p0OriginalSourceDecisionPacketsPrepared,4);
assert.equal(packet.progress.p0OriginalsRemainForSuchPackets,6);
assert.equal(packet.progress.sourceP0ScoredApprovalCount,0);
assert.equal(packet.progress.independentCandidateAlternativesInCurrentPacket,3);
assert.equal(packet.progress.allIndependentAlternativeCandidatesStillHeld,14);
assert.equal(packet.progress.p1FirstDossiersPrepared,21);
assert.equal(packet.progress.p2FirstDossiersPrepared,11);
assert.equal(packet.progress.p3FirstDossiersPrepared,8);
assert.equal(packet.progress.originalTeacherApprovedKeys,0);
assert.equal(packet.progress.originalCertifiedDirectSummativeCognitiveItems,0);
assert.equal(packet.progress.originalOwnerScoredReleases,0);
assert.equal(packet.progress.independentAlternativeScoredReleases,0);
assert.deepEqual(packet.originals.map(x=>x.id),ids);
assert.deepEqual(packet.candidates.map(x=>x.candidateId),candidates);
assert.equal(v284.progress.uniqueOriginalEndExercises,50);
assert.equal(v284.progress.p0OriginalSourceHeld,10);
assert.equal(v284.progress.historicalIndependentAlternativeDrafts,14);
assert.equal(v256.counts.sourceHeldOriginals,10);
for(let i=0;i<ids.length;i++){
 const id=ids[i],x=packet.originals[i],r=v284.items.find(t=>t.id===id);
 const src=v238.items.find(t=>t.sourceNumber===x.originalPrintedNumber);
 const tri=v249.entries.find(t=>t.id===id),h=v250.sourceHolds.find(t=>t.id===id);
 const so=official.get(originalCodes[i]);
 assert.ok(r&&src&&tri&&h&&so,'Missing independent original source evidence '+id);
 assert.equal(r.priority,'P0-ORIGINAL-SOURCE-HOLD');
 assert.equal(r.sourceIntegrity.sourceRepairOrExclusionMandatory,true);
 assert.equal(r.teacherWorkflow.ownerSeparateStudentScoredRelease,'HOLD');
 assert.equal(tri.compulsorySourceRepairOrExclusionBeforeSingleKey,true);
 assert.equal(tri.publisherStemStatus,'SOURCE-LEVEL-ASSESSMENT-CONCERN');
 assert.equal(tri.studentRelease,'HOLD');
 assert.equal(tri.approvedAnswerOrMarkingScheme,false);
 assert.equal(h.originalStemDisposition,'RETAIN-UNCHANGED-AS-PRIMARY-SOURCE');
 assert.equal(h.asPrintedScoredEligibility,'BLOCKED');
 assert.equal(h.teacherPhysicsApproval,'PENDING');
 assert.equal(h.teacherFrameworkSloApproval,'PENDING');
 assert.equal(h.teacherAnswerKeyApproval,'PENDING');
 assert.equal(h.candidateQuestionBankImport,false);
 assert.equal(src.studentRelease,'HOLD');
 assert.equal(src.teacherReview,'PENDING');
 assert.equal(x.id,id);
 assert.equal(x.originalPrintedNumber,String(i+9));
 assert.deepEqual(x.originalPrintedPages,[151]);
 assert.equal(x.topic,r.sourceTopic);
 assert.equal(x.priorReviewFile,r.priorReviewFile);
 assert.equal(x.sourceOriginal.originalNbfStemAndChoicesNotTranscribedOrChanged,true);
 assert.equal(x.sourceOriginal.sourceFreshlyReopenedInV286,false);
 assert.equal(x.sourceOriginal.originalPublisherAsPrintedStatus,'SOURCE-HELD-BLOCKED');
 assert.deepEqual(x.sourceOriginal.sourceFlags,r.sourceIntegrity.originalSourceFlags);
 assert.equal(x.sourceOriginal.reason,r.sourceIntegrity.existingSourceReason);
 assert.equal(x.sourceOriginal.v250RemediationEvidence,h.originalIssue);
 assert.equal(x.sourceOriginal.sourceNoUniqueScoredAnswerWithoutMissingConstraints,true);
 assert.equal(x.sourceOriginal.priorV238DirectOutcomeFit,src.mappingStatus);
 assert.equal(x.sourceOriginal.actualPublisherQuestionHumanSourceEvidence,'PENDING');
 assert.equal(x.sourceOriginal.qualifiedHumanScienceAndSourceReview,'PENDING');
 assert.equal(x.sourceOriginal.qualifiedOriginalDisposition,null);
 assert.equal(x.sourceOriginal.originalSignedAnswerOrMarks,null);
 assert.equal(x.sourceOriginal.originalOwnerScoredRelease,'HOLD');
 assert.equal(so.assessment,'Summative');
 assert.equal(x.authenticSourceSloCandidate.code,so.printedCode);
 assert.equal(x.authenticSourceSloCandidate.assessment,so.assessment);
 assert.equal(x.authenticSourceSloCandidate.cognitive,so.cognitive);
 assert.equal(x.authenticSourceSloCandidate.printedOfficialFrameworkPage,so.frameworkPdfPage);
 assert.equal(x.authenticSourceSloCandidate.originalObservedDemand,tri.observedCognitive);
 assert.equal(x.authenticSourceSloCandidate.directQuestionSpecificCertification,false);
 assert.equal(x.authenticSourceSloCandidate.originalCognitiveTeacherCertification,false);
 assert.equal(x.humanSourceScience.humanOriginalChecks.length,4);
 assert.ok(x.humanSourceScience.originalProblem.length>115);
 assert.deepEqual(x.separatelyAuthoredCandidateRefs,r.independentAlternativeDrafts.map(y=>y.candidateId));
 assert.equal(x.originalOwnerReleaseHold,'HOLD');
 assert.equal(x.originalStudentScored,false);
}
assert.equal(packet.originals[0].authenticSourceSloCandidate.cognitive,'Application');
assert.equal(packet.originals[0].authenticSourceSloCandidate.originalObservedDemand,'Understanding');
assert.equal(packet.originals[1].authenticSourceSloCandidate.cognitive,'Understanding');
assert.equal(packet.originals[1].authenticSourceSloCandidate.originalObservedDemand,'Application');
for(let i=0;i<candidates.length;i++){
 const x=packet.candidates[i],v=i===2?v261.candidates.find(c=>c.candidateId===x.candidateId):v252.candidates.find(c=>c.candidateId===x.candidateId);
 assert.ok(v,'Missing actual independent authored candidate '+x.candidateId);
 assert.equal(x.originalPublisherQuestionReplacement,false);
 assert.equal(x.originalCandidateStemAndFourOptionsNotTranscribedInV286,true);
 assert.equal(x.candidateTeacherApproved,false);
 assert.equal(x.candidateScoredPublished,false);
 assert.equal(x.separateTeacherPhysicsChecklist.length,5);
 assert.equal(x.humanGates.separatelyAuthoredFourChoicesAndSourceIndependence,'PENDING');
 assert.equal(x.humanGates.independentScienceAndBoundaryModel,'PENDING');
 assert.equal(x.humanGates.fourOptionUniquenessAndDistractors,'PENDING');
 assert.equal(x.humanGates.authenticDirectPrintedSummativeCognitive,'PENDING');
 assert.equal(x.humanGates.qualifiedTeacherApprovedCorrectAnswerAndMarks,'PENDING');
 assert.equal(x.humanGates.ownerPublicationPermission,'HOLD');
 assert.equal(x.humanGates.independentSecondReviewer,null);
 assert.equal(x.humanGates.signedCandidateCorrectAnswer,null);
 assert.equal(x.humanGates.signedCandidateSourceIndependence,null);
 assert.equal(x.humanGates.officialFullPrintedOutcomeProof,null);
 assert.equal(v.options.length,4);
 assert.deepEqual(v.options.map(o=>o.label),['A','B','C','D']);
 assert.equal(new Set(v.options.map(o=>o.text)).size,4);
 const outcome=official.get(x.officialPrintedCandidateSlo.printedCode);
 assert.ok(outcome,'Unknown actual original printed outcome');
 assert.equal(outcome.assessment,'Summative');
 assert.equal(x.officialPrintedCandidateSlo.assessment,outcome.assessment);
 assert.equal(x.officialPrintedCandidateSlo.cognitive,outcome.cognitive);
 assert.equal(x.officialPrintedCandidateSlo.frameworkPdfPage,outcome.frameworkPdfPage);
 assert.equal(x.officialPrintedCandidateSlo.finalOriginalAlternativeDirectSloCertified,false);
 assert.equal(x.officialPrintedCandidateSlo.officialPrintedCognitiveNotAltered,true);
 if(i<2){
   const matrix=v256.items.find(c=>c.candidateId===x.candidateId);
   assert.ok(matrix);
   assert.equal(v.replacesOriginalReviewId,x.linksToOriginalHoldId);
   assert.equal(v.originalSource.stemAndOptionsCopied,false);
   assert.equal(v.release.studentRelease,'HOLD');
   assert.equal(v.release.testBuilderImport,false);
   assert.equal(matrix.release.sourceAsPrintedScored,'BLOCKED');
   assert.equal(matrix.release.candidateScored,'BLOCKED');
   assert.equal(matrix.assessment.directItemLevelSummativeCertification,false);
   assert.equal(x.officialPrintedCandidateSlo.observedCandidateCognitive,'Application');
 }else{
   assert.equal(v.independentReplacementFor,'mcq:10');
   assert.equal(v.publishedOriginalTextCopied,false);
   assert.equal(v.publisherAnswerOptionsCopied,false);
   assert.equal(v.release.studentScored,'BLOCKED');
   assert.equal(v.release.testBuilderImported,false);
   assert.equal(v.release.ownerPermission,'HOLD');
   assert.equal(x.officialPrintedCandidateSlo.observedCandidateCognitive,'Understanding');
 }
}
const work=packet.candidates[0];
assert.equal(work.linksToOriginalHoldId,'mcq:9');
assert.equal(work.figureFile,'quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg');
assert.equal(work.humanGates.figureAccessibilityAndScientificAccuracy,'PENDING');
assert.equal(work.diagramOriginalityAndAccessibilityReviewStatus,'PENDING');
assert.equal(work.authoredIndependentModel.volumeStartM3,1);
assert.equal(work.authoredIndependentModel.volumeEndM3,3);
assert.equal(work.authoredIndependentModel.deltaVolumeM3,2);
assert.deepEqual(work.authoredIndependentModel.pressurePa,{I:100000,II:200000,III:300000});
assert.deepEqual(work.authoredIndependentModel.boundaryWorkByJ,{I:200000,II:400000,III:600000});
for(const [k,P] of Object.entries(work.authoredIndependentModel.pressurePa))assert.equal(P*2,work.authoredIndependentModel.boundaryWorkByJ[k]);
assert.equal(work.authoredIndependentModel.diagramNotNewlyRenderedInV286,true);
assert.equal(work.authoredIndependentModel.approvedCandidateFigure,false);
for(const s of ['<svg','<title','<desc','P (Pa)','V (m³)','100,000','200,000','300,000','1.0 m³ to 3.0 m³','Not approved for scored use'])assert.ok(svg.includes(s),'Independent previously authored SVG accessible source marker '+s);
const cop=packet.candidates[1];
assert.equal(cop.linksToOriginalHoldId,'mcq:10');
assert.equal(cop.figureFile,null);
assert.equal(cop.humanGates.figureAccessibilityAndScientificAccuracy,'NOT-APPLICABLE');
assert.equal(cop.authoredIndependentModel.hotReservoirK,300);
assert.equal(cop.authoredIndependentModel.coolingCOP,5);
assert.equal(cop.authoredIndependentModel.conditionalCabinetK,250);
assert.equal(5*300/(1+5),250);
assert.equal(cop.officialPrintedCandidateSlo.cognitive,'Understanding');
assert.equal(cop.officialPrintedCandidateSlo.observedCandidateCognitive,'Application');
assert.equal(cop.officialPrintedCandidateSlo.directnessBeforeTeacherReview,'NO-VERIFIED-DIRECT-APPLICATION-SLO');
const conceptual=packet.candidates[2];
assert.equal(conceptual.linksToOriginalHoldId,'mcq:10');
assert.equal(conceptual.figureFile,null);
assert.equal(conceptual.humanGates.figureAccessibilityAndScientificAccuracy,'NOT-APPLICABLE');
assert.equal(conceptual.officialPrintedCandidateSlo.cognitive,'Understanding');
assert.equal(conceptual.officialPrintedCandidateSlo.observedCandidateCognitive,'Understanding');
assert.equal(conceptual.officialPrintedCandidateSlo.directnessBeforeTeacherReview,'DIRECT-PROVISIONAL-REDESIGN');
assert.equal(conceptual.authoredIndependentModel.candidateIsNewNotEditToV252,true);
assert.equal(conceptual.authoredIndependentModel.spontaneousColdToHotWithoutWork,false);
const Qin=1200,Win=300;assert.equal(Qin+Win,1500,'Cyclic refrigerator heat rejected with work input; not original source answer');
const rows=readCsv(csv);
const columns=['original_id','review_lane','independent_candidate_id','source_printed_page','source_or_candidate_hold','official_printed_candidate_code','official_printed_cognitive','observed_item_cognitive','human_gate','required_independent_human_evidence','decision','qualified_teacher','independent_second_reviewer','source_original_page_proof','science_and_diagram_proof','official_full_slo_and_cognitive_proof','teacher_approved_answer_and_marking_proof','owner_separate_release_proof'];
assert.equal(rows.length,31,'Header plus exactly 30 unsigned independent human review gates');
assert.deepEqual(rows[0],columns);
const keyOriginal=['originalExactNbfStemAndAllOptions','originalSourceMissingConditionsAndScience','originalDirectOfficialSloAndCognitive','originalUnscoredOrStrictExcludedDisposition','originalSourceAnswerAndMarkingHumanSignoff','originalOwnerScoredRelease'];
const keyCandidate=['candidateIndependentAuthorshipAndAllFourChoices','candidatePhysicalScienceAndIfPresentSvg','candidateSingleBestDistractorsSecondReview','candidateAuthenticDirectSummativeAndCognitive','candidateTeacherApprovedCorrectAnswerRubric','candidateOwnerScoredRelease'];
const originals=rows.slice(1).filter(x=>x[1]==='PUBLISHER-ORIGINAL'),alts=rows.slice(1).filter(x=>x[1]==='INDEPENDENT-CANDIDATE');
assert.equal(originals.length,12);assert.equal(alts.length,18);
for(const id of ids){
 const grouped=originals.filter(x=>x[0]===id);
 assert.deepEqual(grouped.map(x=>x[8]),keyOriginal);
 for(const row of grouped){
  assert.equal(row[2],'');assert.equal(row[4],'SOURCE-BLOCKED');
  assert.equal(row[5],id==='mcq:9'?'P-11-C-06':'P-11-C-17');
  assert.equal(row[7],id==='mcq:9'?'Understanding':'Application');
 }
}
for(const c of packet.candidates){
 const grouped=alts.filter(x=>x[2]===c.candidateId);
 assert.equal(grouped.length,6);
 assert.deepEqual(grouped.map(x=>x[8]),keyCandidate);
 assert.ok(grouped.every(x=>x[0]===c.linksToOriginalHoldId));
 for(const row of grouped){
  assert.equal(row[4],'CANDIDATE-BLOCKED');
  assert.equal(row[5],c.officialPrintedCandidateSlo.printedCode);
  assert.equal(row[6],c.officialPrintedCandidateSlo.cognitive);
  assert.equal(row[7],c.officialPrintedCandidateSlo.observedCandidateCognitive);
 }
}
assert.equal(rows.slice(1).filter(x=>x[10]==='PENDING').length,25);
assert.equal(rows.slice(1).filter(x=>x[10]==='HOLD').length,5);
for(const row of rows.slice(1)){
 assert.equal(row.length,18);
 assert.equal(row[3],'151');
 assert.ok(row[9].length>100);
 assert.equal(row[10],row[8].endsWith('OwnerScoredRelease')?'HOLD':'PENDING');
 assert.deepEqual(row.slice(11),['','','','','','','']);
}
assert.equal(packet.humanReviewWorksheet,'quality/unit08/unit08-v286-two-p0-mcq09-10-three-candidates-human-review-gates.csv');
for(const [name,val] of Object.entries(packet.safety))if(typeof val==='boolean')assert.equal(val,true,'Student original/candidate release must remain blocked: '+name);
assert.equal(packet.safety.grade11Unit7and8Status,'planned');
assert.equal(packet.safety.grade11Unit7and8AssessmentStatus,'not-published');
assert.equal(packet.safety.grade11Unit7and8ScoredQuestionCount,0);
assert.equal(packet.safety.pinnedUnit1to6PublicMcqs,2250);
assert.equal(packet.safety.pinnedLearningResources,59);
assert.equal(packet.safety.originalAndCandidateOwnerApproval,'HOLD');
const counts=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const unit=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===n);
 assert.equal(unit.status,'planned');assert.equal(unit.assessmentStatus,'not-published');
 assert.equal(unit.questionBankCount,0);assert.deepEqual(unit.resourceIds,[]);
}
for(const term of ['V286','MCQ 9','MCQ 10','P-11-C-06','P-11-C-17','U08-V252-PV-MAX-WORK-01','U08-V252-CARNOT-REFRIGERATOR-COP-02','U08-V261-REFRIGERATOR-REVERSE-ENGINE-CONCEPT-01','600 kJ','250','25 academic','5 independent owner','4/10 P0','14 independently','2,250','59','V287'])assert.ok(guide.includes(term),'Guide missing source-critical distinction '+term);
console.log('V286 PASS: original P0 MCQ9,MCQ10 source HELD; three separate V252/V261 drafted PV/COP/conceptual candidate models and official cognitive distinctions; all 30 unsigned gates, 10 P0 source holds, 14 alternative holds, 2250 MCQs and 59 portal resources preserved.');
