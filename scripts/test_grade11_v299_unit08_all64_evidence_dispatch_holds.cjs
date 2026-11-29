#!/usr/bin/env node
'use strict';
/* V299: strict original-and-authored lineage, shared evidence routing and no false student approvals. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),json=p=>JSON.parse(read(p));
const dispatch=json('quality/unit08/unit08-v299-all64-original-candidate-human-evidence-dispatch-no-keys.json'),reg=json('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),gaps=json('quality/unit08/unit08-v290-all50-original-fourteen-candidate-evidence-gaps-no-keys.json'),
intake=json('quality/unit08/unit08-v291-ten-p0-original-fourteen-candidate-private-evidence-intake-template.json'),prev=json('quality/unit08/unit08-v298-num83-84-source-v255-v262-five-lane-review-holds.json'),
official=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
assert.equal(dispatch.schema,'psn-grade11-unit08-v299-all-50-original-14-independent-candidate-human-dispatch-no-keys');
assert.equal(dispatch.version,'V299');
assert.equal(dispatch.provenance.originalNbfSha256,official.originalTextbook.sha256);
for(const k of ['originalPdfNewlyReopenedInV299','actualOfficialPdfNewlyReopenedInV299','teacherSignaturesSubmitted','secondHumanReviewerEvidenceSubmitted','publisherSourceScansCommitted','privateOriginalSourcePdfAndOfficialFullSloEvidenceStoredHere'])assert.equal(dispatch.provenance[k],false,k);
const sum=dispatch.summary;
assert.deepEqual([sum.originalExercises,sum.distinctAuthoredCandidates,sum.totalReviewIdentities,sum.originalP0SourceHeld,sum.nonP0Originals],[50,14,64,10,40]);
assert.deepEqual(sum.publisherOriginalByCategory,gaps.summary.byCategory);
assert.deepEqual(sum.originalPriorities,gaps.summary.byPriority);
assert.deepEqual([sum.P0OriginalSourceAndAuthoredSeparateIntakeRows,sum.P0AndCandidatePendingScientificAcademicGates,sum.P0AndCandidateOwnerReleaseHeld],[168,144,24]);
for(const k of ['originalFinalTeacherKeys','approvedCandidateKeys','authenticItemLevelDirectSloCognitiveSignoffs','independentSecondHumanScienceSignoffs','ownerScoredReleases'])assert.equal(sum[k],0,k);
assert.equal(sum.originalItemsWithNoAuthenticatedDirectOriginalSummativeCode,7);
assert.equal(sum.pendingSourcePresentationOrFigureChecks,6);
assert.equal(reg.items.length,50);assert.equal(gaps.originals.length,50);assert.equal(gaps.independentCandidates.length,14);
assert.equal(prev.progress.ownerScoredReleases,0);
const items=dispatch.dispatchOrder;
assert.equal(items.length,64);
assert.deepEqual(items.map(x=>x.dispatchPosition),Array.from({length:64},(_,i)=>i+1));
assert.equal(new Set(items.map(x=>x.id)).size,64);
const originals=items.filter(x=>x.lane==='PUBLISHER-ORIGINAL'),candidates=items.filter(x=>x.lane==='INDEPENDENT-AUTHORED-CANDIDATE');
assert.equal(originals.length,50);assert.equal(candidates.length,14);
assert.deepEqual(items.slice(0,10).map(x=>x.reviewTier),Array(10).fill('A1'));
assert.deepEqual(items.slice(10,24).map(x=>x.reviewTier),Array(14).fill('B'));
assert.deepEqual(items.slice(24,45).map(x=>x.reviewTier),Array(21).fill('C'));
assert.deepEqual(items.slice(45,56).map(x=>x.reviewTier),Array(11).fill('D'));
assert.deepEqual(items.slice(56).map(x=>x.reviewTier),Array(8).fill('E'));
const p0=originals.filter(x=>x.sourceHeldScored);
assert.equal(p0.length,10);
assert.deepEqual(p0.map(x=>x.id).sort(),gaps.summary.sourceHeldOriginalIds.slice().sort());
for(const x of originals){
const regItem=reg.items.find(o=>o.id===x.id),gap=gaps.originals.find(o=>o.id===x.id);
assert.ok(regItem&&gap,'Missing source original '+x.id);
assert.deepEqual(x.printedNbfPages,regItem.printedNbfPages);
assert.equal(x.originalPriority,gap.priority);
assert.equal(x.sourceReviewFile,gap.earlierReviewFile);
assert.equal(x.provisionalPrintedOfficialCode,gap.earlierProvisionalOriginalSlo?.code??null);
assert.equal(x.provisionalPrintedCognitive,gap.earlierProvisionalOriginalSlo?.printedCognitive??null);
assert.equal(x.originalObservedDemand,gap.earlierProvisionalOriginalSlo?.observedOriginalCognitive??null);
assert.deepEqual(x.candidateIds,gap.independentAuthoredCandidateIds);
assert.equal(x.directOriginalTheorySloCertified,false);
assert.equal(x.qualifiedTeacherSourceScienceApproved,false);
assert.equal(x.qualifiedTeacherSignedSourceKeyOrExclusion,false);
assert.equal(x.independentSecondReviewerSigned,false);
assert.equal(x.originalSourceStemAndOptionsNewlyVisuallyReviewed,false);
assert.equal(x.originalPublisherSourcePreserved,true);
assert.equal(x.teacherAnswerOrApprovedSourceDisposition,null);
assert.equal(x.ownerScoredRelease,'HOLD');
assert.equal(x.studentScored,false);
assert.equal(x.caseGateStates.length,x.sourceHeldScored?7:0);
if(x.sourceHeldScored){
 assert.ok(x.caseSpecificP0Risk.length>30);
 const intakeO=intake.originalCases.find(o=>o.id===x.id);
 assert.ok(intakeO);
 assert.deepEqual(x.caseGateStates,intakeO.gateStates.map(g=>({gateId:g.gateId,status:g.status})));
 assert.equal(x.caseGateStates.filter(g=>g.status==='HOLD').length,1);
}
else assert.equal(x.caseSpecificP0Risk,null);
}
for(const x of candidates){
const src=originals.find(o=>o.id===x.linkedOriginalId),gap=gaps.independentCandidates.find(c=>c.candidateId===x.id),
intakeC=intake.candidateCases.find(c=>c.candidateId===x.id);
assert.ok(src&&gap&&intakeC,'Missing candidate source/intake '+x.id);
assert.ok(src.candidateIds.includes(x.id));
assert.equal(src.sourceHeldScored,true);
assert.deepEqual(x.linkedPublisherPrintedPages,src.printedNbfPages);
assert.equal(x.independentlyAuthoredCandidateFile,gap.sourceReviewFile);
assert.equal(x.originalPriority,src.originalPriority);
assert.equal(x.candidateOfficialDirectSummativeSloCode,null);
assert.equal(x.candidateObservedCognitive,'REQUIRES-ITEM-SPECIFIC-HUMAN-AUTHENTICATION');
for(const k of ['missingAuthenticOfficialSloProof','missingSecondIndependentTeacherApproval'])assert.equal(x[k],true,k);
for(const k of ['publisherOriginalRewritten','otherCandidateRewritten','teacherReviewedExactStemAllOptionsOrParts','qualifiedTeacherScientificModelApproved','qualifiedTeacherAnswerAndRubricSigned','actualIndependentHumanPeerReviewSigned','privateReviewerEvidenceProvided'])assert.equal(x[k],false,k);
assert.equal(x.teacherApprovedAnswerOrRubric,null);
assert.equal(x.ownerScoredRelease,'HOLD');assert.equal(x.studentScored,false);
assert.deepEqual(x.caseGateStates,intakeC.gateStates.map(g=>({gateId:g.gateId,status:g.status})));
assert.equal(x.caseGateStates.length,7);
assert.equal(x.caseGateStates.filter(g=>g.status==='HOLD').length,1);
}
assert.equal(sum.originalWithNoProvisionalPrintedCode.length,originals.filter(x=>x.provisionalPrintedOfficialCode===null).length);
const pageBundles=dispatch.evidenceBundles.find(x=>x.id==='EB-NBF-SOURCE-BY-PRINTED-PAGE');
assert.ok(pageBundles);
const groupMap=Object.fromEntries(pageBundles.sharedPublisherSourceGroups.map(p=>[p.printedPage,p.originalItemIds]));
for(const x of originals)for(const p of x.printedNbfPages)assert.ok(groupMap[p].includes(x.id),'Book page group missing source '+x.id);
assert.deepEqual(sum.coveredBookOriginalPages,pageBundles.printedSourcePages);
assert.deepEqual(sum.p0BookOriginalPages,pageBundles.p0SourcePages);
const fw=dispatch.evidenceBundles.find(x=>x.id==='EB-FBISE-FULL-WORDING-NOT-SHORT-LABEL');
assert.ok(fw);
assert.equal(fw.asPrintedCodeAnomaly.code,'P-12-C-01');
assert.ok(official.officialFramework.slos.some(x=>x.printedCode===fw.asPrintedCodeAnomaly.code));
assert.equal(fw.evidenceSuppliedInV299,false);
assert.equal(fw.approvedFullOfficialSloProofReference,null);
assert.equal(pageBundles.evidenceSuppliedInV299,false);
assert.equal(pageBundles.approvedPageProofReference,null);
assert.equal(dispatch.evidenceBundles.length,4);
assert.equal(dispatch.evidenceBundles.at(-1).anyItemAuthorized,false);
function parseCsv(text){const rows=[];let row=[],s='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){s+='"';i++;}else q=false;}else s+=c;}else if(c==='"')q=true;else if(c===','){row.push(s);s='';}else if(c==='\n'){row.push(s);rows.push(row);row=[];s='';}else if(c!=='\r')s+=c;}assert.equal(q,false);if(row.length||s){row.push(s);rows.push(row)}return rows;}
const csv=parseCsv(read('quality/unit08/unit08-v299-all64-original-candidate-human-readiness-dispatch.csv'));
assert.equal(csv.length,65);
assert.deepEqual(csv[0],["dispatch_order","review_tier","lane","item_id","linked_source_id","source_pages","source_priority","topic_or_risk","provisional_official_code_NOT_APPROVED","provisional_official_cognitive_NOT_APPROVED","independent_source_or_candidate_audit_reference","next_qualified_human_action","current_authentic_item_level_slo_signoff","current_second_human_review","owner_scored_release","private_source_page_proof_ref","private_full_official_fbiSE_slo_evidence_ref","private_qualified_physics_teacher_signoff_ref","private_independent_second_reviewer_ref","private_exact_approved_key_or_source_exclusion_ref","private_owner_item_release_ref"]);
assert.equal(csv[0].length,21);
for(let i=0;i<64;i++){const row=csv[i+1],model=items[i];assert.equal(row.length,21);assert.equal(row[0],String(i+1));assert.equal(row[3],model.id);
assert.equal(row[1],model.reviewTier);assert.equal(row[2],model.lane);assert.equal(row[4],model.linkedOriginalId??model.id);
assert.equal(row[14],'HOLD');assert.equal(row[12],'PENDING');assert.equal(row[13],'PENDING');assert.deepEqual(row.slice(15),['','','','','','']);}
for(const [k,v] of Object.entries(dispatch.protections))if(typeof v==='boolean')assert.equal(v,true,k);
assert.equal(dispatch.protections.ownerRelease,'HOLD');
assert.equal(dispatch.protections.grade11Unit7and8Status,'planned');
assert.equal(dispatch.protections.grade11Unit7and8Assessment,'not-published');
assert.equal(dispatch.protections.grade11Unit7and8ScoredQuestions,0);
assert.equal(dispatch.protections.pinnedUnit1to6Mcqs,2250);
assert.equal(dispatch.protections.pinnedLearningResources,59);
assert.deepEqual(bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=read('quality/unit08/unit08-v299-teacher-evidence-priority-and-private-review-playbook.md');
for(const term of ['V299','50 original','14 independent','168 human gates','144 academic','24 owner HOLD','64 distinct','P-12-C-01','V300','2,250','59','EB-NBF-SOURCE-BY-PRINTED-PAGE'])assert.ok(guide.includes(term),'Teacher playbook missing '+term);
console.log('V299 PASS: 50+14 unique source/candidate identities, 10 P0 source holds, 64-item human dispatch, 168 existing unsigned gate prerequisites, shared page proof, official code anomaly, no keys or scoring, 2250 MCQs/59 resources unaffected.');
