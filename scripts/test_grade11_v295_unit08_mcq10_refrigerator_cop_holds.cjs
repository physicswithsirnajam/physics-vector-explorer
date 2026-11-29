#!/usr/bin/env node
'use strict';
// V295: desk-audited source and model, but no certified teacher answers, official direct item mapping or scored release.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),json=p=>JSON.parse(read(p));
const packet=json('quality/unit08/unit08-v295-mcq10-refrigerator-cop-source-v252-v261-evidence-no-keys.json'),orig=json('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),audit=json('quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json'),
c252=json('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json'),c261=json('quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json'),gap=json('quality/unit08/unit08-v261-five-remaining-holds-slo-cognitive-resolution-no-release.json'),intake=json('quality/unit08/unit08-v291-ten-p0-original-fourteen-candidate-private-evidence-intake-template.json'),
prior=json('quality/unit08/unit08-v294-mcq09-original-versus-v252-v259-axis-review-unsigned.json'),framework=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),
catalog=json('portal/learning-catalog.json'),bank=json('question-bank/manifest.json');
const o=orig.items.find(x=>x.id==='mcq:10'),audit10=audit.items.find(x=>x.sourceNumber==='10');
const draft252=c252.candidates.find(x=>x.candidateId==='U08-V252-CARNOT-REFRIGERATOR-COP-02');
const draft261=c261.candidates.find(x=>x.candidateId==='U08-V261-REFRIGERATOR-REVERSE-ENGINE-CONCEPT-01');
const gap10=gap.heldItems.find(x=>x.sourceReviewId==='mcq:10');
const official17=framework.officialFramework.slos.find(x=>x.printedCode==='P-11-C-17');
const official23=framework.officialFramework.slos.find(x=>x.printedCode==='P-11-C-23');
assert.ok(o&&audit10&&draft252&&draft261&&gap10&&official17&&official23);
assert.equal(packet.version,'V295');
assert.equal(packet.schema,'psn-grade11-unit08-v295-p0-mcq10-original-refrigerator-cop-v252-v261-independent-unsigned');
assert.equal(packet.provenance.publisherNbfSha256,framework.originalTextbook.sha256);
assert.equal(o.priority,'P0-ORIGINAL-SOURCE-HOLD');assert.deepEqual(o.printedNbfPages,[151]);
assert.equal(packet.original.recordedOriginalIssue,o.sourceIntegrity.existingSourceReason);
assert.equal(packet.original.recordedOriginalIssue,audit10.reason);
assert.equal(o.sourceIntegrity.sourceRepairOrExclusionMandatory,true);
for(const key of ['sourceNbfPdfPageNewlyVisuallyReviewed','officialFrameworkPdfNewlyVisuallyReviewed','qualifiedTeacherEvidenceProvided'])assert.equal(packet.provenance[key],false);
assert.equal(packet.provenance.sourcePublisherStemAndAllAnswerOptionsPreserved,true);
assert.equal(packet.provenance.noPrivateReviewerSignaturesOrPublisherPageImagesCommitted,true);
assert.deepEqual([packet.summary.totalOriginalsInUnit8,packet.summary.p0OriginalPublisherHolds,packet.summary.independentHistoricalCandidates],[50,10,14]);
assert.deepEqual([packet.summary.focusedOriginals,packet.summary.independentAlternatives,packet.summary.originalGateRows,packet.summary.alternativeGateRows,packet.summary.extraScienceSloTasks,packet.summary.totalReviewGateRows,packet.summary.academicAndScienceHumanPending,packet.summary.ownerHeld],[1,2,7,14,8,29,26,3]);
for(const key of ['qualifiedTeacherOriginalKeys','qualifiedTeacherCandidateKeys','independentSecondReviewersSigned','finalAuthenticDirectSloCognitiveItemCertifications','ownerStudentScoredReleases'])assert.equal(packet.summary[key],0);
assert.equal(orig.items.length,50);
assert.equal(prior.progress.totalReviewGateRows,undefined);
assert.equal(prior.progress.allHumanGateRows,27);
assert.equal(official17.assessment,'Summative');assert.equal(official17.cognitive,'Understanding');
assert.equal(official17.displayShortDescription,'Refrigerator as reverse heat engine');
assert.equal(official23.assessment,'Summative');assert.equal(official23.cognitive,'Knowledge');
assert.equal(official23.displayShortDescription,'Carnot efficiency limit 1 - Tc/Th');
const first=packet.original;
assert.equal(first.id,'mcq:10');
assert.equal(first.lane,'PUBLISHER-ORIGINAL');
assert.equal(first.sourcePage,151);
assert.equal(first.preservedSourceQuestionUnmodified,true);
assert.equal(first.sourceFullPdfPageVisuallyReopenedInV295,false);
assert.equal(first.numericRoomTemperaturePrinted,false);
assert.equal(first.reversibleCarnotModelInOriginal,false);
assert.equal(first.originalSourceDispositionSigned,null);
assert.equal(first.approvedOriginalAnswer,null);
assert.equal(first.ownerScoredRelease,'HOLD');assert.equal(first.studentScored,false);
assert.equal(first.officialProvisional.code,'P-11-C-17');
assert.equal(first.officialProvisional.printedCognitive,'Understanding');
assert.equal(first.officialProvisional.observedOriginalCognitive,'Application');
assert.equal(first.officialProvisional.directOriginalItemSloHumanCertified,false);
assert.deepEqual(first.separatelyAuthoredCandidateIds,o.independentAlternativeDrafts.map(x=>x.candidateId));
assert.deepEqual(first.gates.map(x=>x.gateId),intake.originalCases.find(x=>x.id==='mcq:10').gateStates.map(x=>x.gateId));
assert.deepEqual(first.gates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
assert.equal(packet.alternatives.length,2);
assert.deepEqual(packet.alternatives.map(x=>x.candidateId),first.separatelyAuthoredCandidateIds);
const numeric=packet.alternatives[0],concept=packet.alternatives[1];
assert.equal(numeric.linkedOriginal,'mcq:10');assert.equal(concept.linkedOriginal,'mcq:10');
assert.equal(numeric.sourceCandidateRecord,'quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
assert.equal(concept.sourceCandidateRecord,'quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json');
assert.equal(numeric.otherConceptAlternativeId,concept.candidateId);
assert.equal(concept.otherNumericalAlternativeId,numeric.candidateId);
assert.equal(numeric.authoredAlternativeNotPublisherCorrection,true);
assert.equal(concept.authoredTopicChangeNotAnEditToV252,true);
assert.equal(draft252.replacesOriginalReviewId,'mcq:10');
assert.equal(draft261.independentReplacementFor,'mcq:10');
assert.equal(draft261.priorApplicationLevelDraftId,numeric.candidateId);
assert.equal(gap10.priorNumericalOrDefinitionCandidateId,numeric.candidateId);
assert.equal(gap10.proposedNewIndependentConceptCandidateId,concept.candidateId);
assert.equal(draft252.scienceModel.variables.hotReservoirKelvin,300);
assert.equal(draft252.scienceModel.variables.coolingCop,5);
assert.equal(draft252.scienceModel.conditionalColdKelvin,250);
assert.equal(numeric.model.hotKelvin,300);
assert.equal(numeric.model.coefficientOfPerformanceCooling,5);
assert.equal(numeric.model.coldKelvin,250);
assert.equal(numeric.model.coefficientOfPerformanceCooling*numeric.model.hotKelvin/(1+numeric.model.coefficientOfPerformanceCooling),250);
assert.equal(5*288/(1+5),240);
assert.equal(numeric.model.realDeviceCounterexample.maxCarnotCoolingCop,260/(300-260));
assert.ok(numeric.model.realDeviceCounterexample.lowerRealCop<numeric.model.realDeviceCounterexample.maxCarnotCoolingCop);
assert.equal(numeric.model.heatPumpCoefficientDifferent,true);
assert.equal(numeric.provisionalOfficial.contextCode,official17.printedCode);
assert.equal(numeric.provisionalOfficial.printedCognitive,official17.cognitive);
assert.equal(numeric.provisionalOfficial.candidateObservedCognitive,'Application');
assert.equal(numeric.provisionalOfficial.directNumericApplicationSloAuthenticated,false);
assert.equal(numeric.provisionalOfficial.heatEngineP11C23CannotAuthorizeCopApplication,true);
assert.equal(draft252.candidateAssessment.directness.startsWith('NOT-ESTABLISHED'),true);
assert.equal(concept.provisionalOfficial.code,official17.printedCode);
assert.equal(concept.provisionalOfficial.printedCognitive,official17.cognitive);
assert.equal(concept.provisionalOfficial.observedDemand,'Understanding');
assert.equal(concept.provisionalOfficial.candidateItemDirectFit,'DIRECT-PROVISIONAL-NOT-HUMAN-CERTIFIED');
assert.equal(draft261.assessment.humanSloApproval,'PENDING');
assert.equal(draft261.model.conceptualRequirements.length,4);
assert.equal(concept.model.workInputPositive,true);
assert.equal(concept.model.coldToHotNeedsWork,true);
assert.equal(concept.model.rejectedHotHeatGreaterThanExtractedColdHeat,true);
assert.equal(concept.model.questionContainsNoNumericalCopInversion,true);
for(const item of [numeric,concept]){
 assert.equal(item.teacherApprovedAnswerLetter,null);
 assert.equal(item.qualifiedTeacherSloSignoff,null);
 assert.equal(item.secondReviewerSignoff,null);
 assert.equal(item.ownerScoredRelease,'HOLD');
 assert.equal(item.studentScored,false);
 assert.equal(item.gates.length,7);
 assert.deepEqual(item.gates.map(x=>x.gateId),intake.candidateCases.find(x=>x.candidateId===item.candidateId).gateStates.map(x=>x.gateId));
 assert.deepEqual(item.gates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
}
for(const gate of [...first.gates,...numeric.gates,...concept.gates]){
 assert.ok(gate.prompt.length>70,'Each 7-gate case must have a precise human review instruction');
 for(const k of ['fullOfficialDirectSloProofRef','teacherSignoffRef','independentSecondReviewerRef','ownerPermissionRef'])assert.equal(gate[k],null);
}
assert.equal(packet.extraConditionalPhysicsAndSloReview.length,8);
for(const t of packet.extraConditionalPhysicsAndSloReview){assert.equal(t.status,'PENDING-HUMAN');assert.ok(t.evidenceRequested.length>70);assert.equal(t.privateEvidenceRef,null);assert.equal(t.teacherSignedReviewRef,null);}
function parseCsv(s){let out=[],row=[],cell='',quoted=false;for(let i=0;i<s.length;i++){const x=s[i];if(quoted){if(x==='"'){if(s[i+1]==='"'){cell+='"';i++;}else quoted=false;}else cell+=x;}else if(x==='"')quoted=true;else if(x===','){row.push(cell);cell='';}else if(x==='\n'){row.push(cell);out.push(row);row=[];cell='';}else if(x!=='\r')cell+=x;}assert.equal(quoted,false);if(row.length||cell){row.push(cell);out.push(row)}return out;}
const rows=parseCsv(read('quality/unit08/unit08-v295-mcq10-original-two-alternatives-human-review-gates.csv'));
assert.equal(rows.length,30);
assert.deepEqual(rows[0],["review_lane","item_or_candidate_id","linked_publisher_original","source_nbf_printed_page","review_gate_number","gate_id","case_specific_physics_official_slo_review_request","initial_status","private_original_or_candidate_evidence_ref","full_authentic_summative_cognitive_proof_ref","qualified_physics_teacher_signed_review_ref","independent_second_teacher_review_ref","teacher_approved_exact_key_or_original_exclusion_ref","item_owner_scored_release_ref"]);
assert.equal(rows.slice(1).filter(x=>x[7]==='HOLD').length,3);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING').length,18);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING-HUMAN').length,8);
for(let i=0;i<29;i++){
 const r=rows[i+1];assert.equal(r.length,14);assert.equal(r[3],'151');assert.deepEqual(r.slice(8),['','','','','','']);
 const gate=i<7?first.gates[i]:i<14?numeric.gates[i-7]:i<21?concept.gates[i-14]:packet.extraConditionalPhysicsAndSloReview[i-21];
 assert.equal(r[5],gate.gateId);
 assert.equal(r[6],i<21?gate.prompt:gate.evidenceRequested);
 assert.equal(r[7],i<21?gate.status:'PENDING-HUMAN');
}
for(const [k,v] of Object.entries(packet.protection))if(typeof v==='boolean')assert.equal(v,true,k);
assert.equal(packet.protection.originalAndCandidatesOwnerRelease,'HOLD');
assert.equal(packet.protection.grade11Unit7And8Status,'planned');
assert.equal(packet.protection.grade11Unit7And8Assessment,'not-published');
assert.equal(packet.protection.grade11Unit7And8ScoredQuestionCount,0);
assert.equal(packet.protection.grade11PinnedUnit1to6Mcqs,2250);
assert.equal(packet.protection.existingLearningResources,59);
assert.deepEqual(bank.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=read('quality/unit08/unit08-v295-mcq10-refrigerator-cop-carnot-vs-reversed-engine-teacher-guide.md');
for(const term of ['V295','MCQ10','250 K','240 K','260 K','6.5','P-11-C-17','P-11-C-23','29 case-specific gates','26 PENDING','three','V296','2,250','59',numeric.candidateId,concept.candidateId])assert.ok(guide.includes(term),'V295 teacher guide missing '+term);
console.log('V295 PASS: original MCQ10 source P0 held, two different independent refrigerator candidates, Carnot 250K conditional vs actual upper bound, direct FBISE cognition separation, 29 human gates all unsigned, protected 2250 MCQs / 59 resources.');
