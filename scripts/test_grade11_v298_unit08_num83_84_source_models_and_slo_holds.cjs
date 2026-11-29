#!/usr/bin/env node
'use strict';
/* V298 source original vs distinct independently authored gas-law / Carnot variants; no teacher approval. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const load=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),json=p=>JSON.parse(load(p));
const q=json('quality/unit08/unit08-v298-num83-84-source-v255-v262-five-lane-review-holds.json'),reg=json('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),v246=json('quality/unit08/unit08-v246-numerical01-03-source-qc-no-approved-answers.json'),v247=json('quality/unit08/unit08-v247-numerical04-06-source-qc-no-approved-answers.json'),
c255=json('quality/unit08/unit08-v255-two-independent-numerical83-84-candidates-no-approved-solutions.json'),v262=json('quality/unit08/unit08-v262-numerical83-84-physics-slo-eligibility-no-approved-solutions.json'),v291=json('quality/unit08/unit08-v291-ten-p0-original-fourteen-candidate-private-evidence-intake-template.json'),
fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),prev=json('quality/unit08/unit08-v297-mcq02-03-source-boundary-v251-first-law-review-holds.json'),catalog=json('portal/learning-catalog.json'),
bank=json('question-bank/manifest.json');
const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
assert.equal(q.schema,'psn-grade11-unit08-v298-numerical83-84-source-v255-v262-five-lane-unsigned-science-slo');
assert.equal(q.version,'V298');
assert.equal(q.provenance.originalNbfSha256,fw.originalTextbook.sha256);
for(const k of ['NbfPrintedNumericalPage153NewlyVisuallyReopened','officialFBISEPDFNewlyReopened','teacherHumanAcademicEvidenceSubmitted','copyrightedOriginalQuestionAnswersOrScansCopiedIntoNewFiles','anyIdentifyingHumanReviewerSignaturesCommitted'])assert.equal(q.provenance[k],false,k);
assert.deepEqual([q.progress.totalUnit8OriginalExercises,q.progress.allOriginalP0ItemsStillHeld,q.progress.previousDistinctIndependentlyAuthoredDrafts],[50,10,14]);
assert.deepEqual([q.progress.focusedPublisherOriginalNumericals,q.progress.focusedSeparateIndependentlyAuthoredCandidates,q.progress.originalSourceHumanGates,q.progress.threeAuthoredCandidateHumanGates,q.progress.extraScienceSloHumanChecks,q.progress.totalHumanReviewRows,q.progress.academicScienceSloPending,q.progress.distinctOwnerReleaseHolds],[2,3,14,21,10,45,40,5]);
for(const k of ['qualifiedOriginalOrCandidateApprovedWorkedSolutions','authenticatedDirectHumanItemSloCognitiveApprovals','independentSecondHumanScienceSignoffs','ownerScoredReleases'])assert.equal(q.progress[k],0);
assert.equal(reg.items.length,50);assert.equal(prev.summary.ownerScoredPermissions,0);
const ids=["numerical:8.3","numerical:8.4"],cids=["U08-V255-CONSTANT-P-IDEAL-GAS-VOLUME-01","U08-V262-INDUSTRIAL-CONSTANT-P-IDEAL-GAS-01","U08-V255-CARNOT-HOT-HEAT-CYCLE-02"];
assert.deepEqual(q.publisherOriginalNumericals.map(x=>x.id),ids);
assert.deepEqual(q.independentAuthoredAlternatives.map(x=>x.candidateId),cids);
const originalAudits=[v246.items.find(x=>x.sourceNumber==='8.3'),v247.items.find(x=>x.sourceNumber==='8.4')];
const official=(name)=>fw.officialFramework.slos.find(x=>x.printedCode===name);
assert.equal(official('P-11-C-03').assessment,'Summative');
assert.equal(official('P-11-C-03').cognitive,'Application');
assert.equal(official('P-11-C-09').cognitive,'Understanding');
assert.equal(official('P-11-C-23').assessment,'Summative');
assert.equal(official('P-11-C-23').cognitive,'Knowledge');
assert.equal(official('P-11-C-16').cognitive,'Knowledge + Understanding');
for(let i=0;i<2;i++){
 const o=q.publisherOriginalNumericals[i],r=reg.items.find(x=>x.id===o.id),audit=originalAudits[i],old=v291.originalCases.find(x=>x.id===o.id);
 assert.ok(r&&audit&&old);
 assert.equal(r.priority,'P0-ORIGINAL-SOURCE-HOLD');
 assert.deepEqual(r.printedNbfPages,[153]);
 assert.equal(o.sourceIssue,r.sourceIntegrity.existingSourceReason);
 assert.equal(o.previousPublisherPrintedAnswer,audit.printedAnswer);
 assert.equal(o.originalPublisherQuestionAndPrintedAnswerUnmodified,true);
 assert.equal(o.fullSourceNbfPdfNewlyVisuallyReopened,false);
 assert.equal(o.sourceAsPrintedScientificStatus,'P0-SOURCE-HELD-UNSCORABLE');
 assert.equal(o.originalTeacherSignedDisposition,null);
 assert.equal(o.originalTeacherApprovedWorkedAnswer,null);
 assert.equal(o.ownerScoredRelease,'HOLD');assert.equal(o.studentScored,false);
 assert.equal(o.officialProvisional.code,old.preliminaryPrintedCode);
 assert.equal(o.officialProvisional.assessment,'Summative');
 assert.equal(o.officialProvisional.observedSourceDemand,'Application');
 assert.equal(o.officialProvisional.directOriginalOfficialTheoryItemHumanApproved,false);
 assert.deepEqual(o.humanGates.map(x=>x.gateId),old.gateStates.map(x=>x.gateId));
 assert.deepEqual(o.humanGates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
}
const s83=q.publisherOriginalNumericals[0].conditionalModels,s84=q.publisherOriginalNumericals[1].conditionalModels;
assert.equal(s83.sourceMissingNumericInitialT,true);
assert.equal(s83.sourceMissingFixedPressure,true);
assert.ok(near(s83.at273_15KDeltaVolumeM3,0.36609921288669234));
assert.ok(near(s83.at300KDeltaVolumeM3,1/3));
assert.notEqual(s83.at273_15KDeltaVolumeM3,s83.at300KDeltaVolumeM3);
assert.equal(s84.asPrintedHeatAbsorbedAtColdJ,600);
assert.deepEqual([s84.alternativeForwardEngineHotHeatInput600JWorkOutJ,s84.alternativeForwardEngineColdHeatRejected600JWorkOutJ,s84.alternativeReversedFridgeColdHeatAbsorbed600JWorkInputJ],[200,300,300]);
assert.equal(s84.sourceColdHeatAbsorptionNotSameAsHotHeatInput,true);
assert.equal(originalAudits[0].printedAnswer,'0.37 m³');
assert.equal(originalAudits[1].printedAnswer,'200 J');
const raw255=c255.candidates;
const raw262=v262.numerical83.proposedIndependentRealismImprovement;
for(let i=0;i<3;i++){
 const c=q.independentAuthoredAlternatives[i],old=v291.candidateCases.find(x=>x.candidateId===c.candidateId);
 assert.ok(old);assert.equal(c.sourceOriginalId,i===2?ids[1]:ids[0]);
 assert.equal(c.stemAndAllNumericalPartsPreserved,true);
 assert.equal(c.differentFromPublisherOriginal,true);
 assert.equal(c.notRewritingOtherCandidate,true);
 assert.equal(c.separateTeacherSignedWorkedScheme,null);
 assert.equal(c.qualifiedTeacherScienceHumanApproval,false);
 assert.equal(c.independentSecondReviewerSigned,false);
 assert.equal(c.ownerScoredRelease,'HOLD');
 assert.equal(c.studentScored,false);
 assert.equal(c.closestOfficial.assessment,'Summative');
 assert.equal(c.closestOfficial.observedCandidateDemand,'Application');
 assert.equal(c.closestOfficial.itemLevelFullOfficialSloCertification,'PENDING-HUMAN');
 assert.deepEqual(c.humanGates.map(x=>x.gateId),old.gateStates.map(x=>x.gateId));
 assert.deepEqual(c.humanGates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
}
const gas255=q.independentAuthoredAlternatives[0].authoredNumericalModel;
const gas262=q.independentAuthoredAlternatives[1].authoredNumericalModel;
const carnot=q.independentAuthoredAlternatives[2].authoredNumericalModel;
const R=v262.numerical83.scientificDeskCheck.gasConstantJoulePerMolKelvin;
assert.ok(near(gas255.impliedPressurePa,gas255.fixedMoles*R*gas255.initialKelvin/gas255.initialVolumeM3));
assert.ok(near(gas255.impliedPressurePa,22.71095464148557));
assert.ok(near(gas255.deltaVolumeM3,gas255.initialVolumeM3*gas255.temperatureRiseKelvin/gas255.initialKelvin));
assert.equal(gas255.roundedDeltaVolumeM3,0.37);
assert.equal(raw255[0].candidateId,cids[0]);
assert.equal(raw255[0].originalReviewId,ids[0]);
assert.equal(raw255[0].privateScientificCheck.roundedIncreaseCubicMetres,0.37);
assert.equal(raw262.candidateId,cids[1]);
assert.equal(raw262.model.initialPressurePa,100000);
assert.ok(near(gas262.impliedMol,gas262.initialPressurePa*gas262.initialVolumeM3/(R*gas262.initialKelvin)));
assert.ok(near(gas262.impliedMol,4403.161451317081));
assert.ok(near(gas262.impliedKmol,4.403161451317081));
assert.ok(near(gas262.deltaVolumeM3,gas255.deltaVolumeM3));
assert.equal(gas262.roundedDeltaVolumeM3,0.37);
assert.equal(gas262.officialCodeProvisional,'P-11-C-03');
assert.equal(q.independentAuthoredAlternatives[1].closestOfficial.printedCognitive,'Application');
assert.equal(raw255[1].candidateId,cids[2]);
assert.equal(raw255[1].originalReviewId,ids[1]);
assert.ok(near(carnot.efficiencyFraction,1-carnot.coldKelvin/carnot.hotKelvin));
assert.ok(near(carnot.workDeliveredJ,carnot.heatInputFromHotJ*carnot.efficiencyFraction));
assert.ok(near(carnot.workDeliveredJ,200));
assert.ok(near(carnot.workDeliveredJ+carnot.heatRejectedColdJ,carnot.heatInputFromHotJ));
assert.equal(carnot.alternativeForwardReject600JWorkOutJ,300);
assert.equal(carnot.alternativeFridgeAbsorb600JWorkInputJ,300);
assert.equal(carnot.officialCodeProvisional,'P-11-C-23');
assert.equal(q.independentAuthoredAlternatives[2].closestOfficial.printedCognitive,'Knowledge');
assert.equal(q.independentAuthoredAlternatives[2].closestOfficial.numericCarnotApplicationProved,false);
for(const l of [...q.publisherOriginalNumericals,...q.independentAuthoredAlternatives]){
 for(const g of l.humanGates){
  assert.ok(g.prompt.length>70);
  assert.equal(g.independentSecondReviewerEvidenceRef,null);
  assert.equal(g.fullActualSummativeCognitiveEvidenceRef,null);
  assert.equal(g.ownerReleaseEvidenceRef,null);
 }
}
assert.equal(q.additionalConditionalPhysicsAndSloChecks.length,10);
for(const x of q.additionalConditionalPhysicsAndSloChecks){assert.equal(x.status,'PENDING-HUMAN');assert.ok(x.reviewTask.length>75);assert.equal(x.privateTeacherEvidenceRef,null);assert.equal(x.independentScienceReviewerEvidenceRef,null);}
function csvParse(text){const out=[];let r=[],s='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){s+='"';i++;}else quoted=false;}else s+=c;}else if(c==='"')quoted=true;else if(c===','){r.push(s);s='';}else if(c==='\n'){r.push(s);out.push(r);r=[];s='';}else if(c!=='\r')s+=c;}assert.equal(quoted,false);if(r.length||s){r.push(s);out.push(r)}return out;}
const rows=csvParse(load('quality/unit08/unit08-v298-num83-84-five-lane-human-physics-slo-review-gates.csv'));
assert.equal(rows.length,46);assert.deepEqual(rows[0],["review_lane","item_or_candidate_id","linked_nbf_source_id","printed_nbf_page","gate_number","gate_id","specific_original_vs_authored_physics_and_official_slo_review_request","initial_status","original_full_source_or_candidate_private_evidence_ref","qualified_teacher_private_science_or_source_decision_ref","independent_physics_reviewer_ref","full_official_fbiSE_theory_summative_cognitive_ref","teacher_signed_solution_or_original_exclusion_ref","owner_scored_release_private_ref"]);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING').length,30);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING-HUMAN').length,10);
assert.equal(rows.slice(1).filter(x=>x[7]==='HOLD').length,5);
let k=1;
for(const l of [...q.publisherOriginalNumericals,...q.independentAuthoredAlternatives])for(const g of l.humanGates){
 const row=rows[k++];assert.equal(row.length,14);
 assert.equal(row[1],l.id||l.candidateId);
 assert.equal(row[2],l.id||l.sourceOriginalId);
 assert.equal(row[3],'153');assert.equal(row[5],g.gateId);assert.equal(row[6],g.prompt);assert.equal(row[7],g.status);assert.deepEqual(row.slice(8),['','','','','','']);
}
for(const x of q.additionalConditionalPhysicsAndSloChecks){const row=rows[k++];assert.equal(row[5],x.gateId);assert.equal(row[6],x.reviewTask);assert.equal(row[7],x.status);assert.deepEqual(row.slice(8),['','','','','','']);}
assert.equal(k,46);
for(const [name,value] of Object.entries(q.protections))if(typeof value==='boolean')assert.equal(value,true,name);
assert.equal(q.protections.ownerScoredRelease,'HOLD');
assert.equal(q.protections.unit7and8Status,'planned');
assert.equal(q.protections.unit7and8AssessmentStatus,'not-published');
assert.equal(q.protections.unit7and8ScoredQuestionCount,0);
assert.equal(q.protections.pinnedExistingGrade11Units1to6MCQs,2250);
assert.equal(q.protections.pinnedExistingLearningResources,59);
assert.deepEqual(bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=load('quality/unit08/unit08-v298-numericals83-84-conditional-physics-and-fbise-teacher-guide.md');
for(const s of ['V298','8.3','8.4','0.37 m³','22.711 Pa','4.403 kmol','200J','300J','400J','P-11-C-03','P-11-C-09','P-11-C-23','45 blank human review rows','40 scientific','5 separate','V299','2,250','59'])assert.ok(guide.includes(s),'Guide missing '+s);
console.log('V298 PASS: original numerical8.3 missing independent T and fixed-P constraints; numerical8.4 cold absorption contradicted; three authored gas/Carnot variants checked; 45 unsigned human gates, protected 2250 MCQs/59 resources.');
