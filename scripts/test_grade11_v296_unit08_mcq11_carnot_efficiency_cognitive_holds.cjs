#!/usr/bin/env node
'use strict';
// V296: test source lineage and physical conditionality, never certify teacher keys or student scored release.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),json=p=>JSON.parse(read(p));
const data=json('quality/unit08/unit08-v296-mcq11-carnot-doubling-source-v253-v261-review-holds.json'),reg=json('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),audit=json('quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json'),c253=json('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json'),
c261=json('quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json'),gap=json('quality/unit08/unit08-v261-five-remaining-holds-slo-cognitive-resolution-no-release.json'),v287=json('quality/unit08/unit08-v287-two-p0-original-mcq11-12-four-independent-candidates-no-keys.json'),intake=json('quality/unit08/unit08-v291-ten-p0-original-fourteen-candidate-private-evidence-intake-template.json'),
v295=json('quality/unit08/unit08-v295-mcq10-refrigerator-cop-source-v252-v261-evidence-no-keys.json'),fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
const original=reg.items.find(x=>x.id==='mcq:11'),previousSource=audit.items.find(x=>x.sourceNumber==='11'),
num=c253.candidates.find(x=>x.candidateId==='U08-V253-CARNOT-EFFICIENCY-RATIO-01'),
sym=c261.candidates.find(x=>x.candidateId==='U08-V261-CARNOT-EFFICIENCY-LIMIT-RECOGNITION-02'),
slo=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-23'),
slo16=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-16'),
gap11=gap.heldItems.find(x=>x.sourceReviewId==='mcq:11'),
v287s=v287.originals.find(x=>x.id==='mcq:11');
assert.ok(original&&previousSource&&num&&sym&&slo&&slo16&&gap11&&v287s);
assert.equal(data.version,'V296');
assert.equal(data.schema,'psn-grade11-unit08-v296-original-mcq11-efficiency-doubling-v253-ratio-v261-knowledge-unsigned');
assert.equal(data.provenance.originalNbfSha256,fw.originalTextbook.sha256);
for(const k of ['publisherOriginalP151ActuallyReopenedV296','officialFBISEPdfActuallyReopenedV296','publisherQuestionImagesOptionsCopiedInV296','actualQualifiedTeacherOrReviewerApprovalPresented','actualSensitiveHumanSignedEvidenceCommitted'])assert.equal(data.provenance[k],false,k);
assert.deepEqual([data.summary.totalOriginalNbfUnit8Exercises,data.summary.allOriginalSourceP0Holds,data.summary.independentAuthoredDrafts],[50,10,14]);
assert.deepEqual([data.summary.originalMcq11Cases,data.summary.separateAuthoredCandidates,data.summary.sourceGateRows,data.summary.candidateGateRows,data.summary.specificScienceFBISETasks,data.summary.totalHumanReviewRows,data.summary.academicAndSciencePending,data.summary.ownerReleaseHolds],[1,2,7,14,8,29,26,3]);
for(const k of ['approvedSourceOriginalKeys','approvedCandidateKeys','signedSecondIndependentScienceReviews','itemLevelAuthenticSummativeCognitiveApprovals','ownerScoredReleases'])assert.equal(data.summary[k],0);
assert.equal(reg.items.length,50);assert.equal(v295.summary.ownerStudentScoredReleases,0);
assert.equal(original.priority,'P0-ORIGINAL-SOURCE-HOLD');assert.deepEqual(original.printedNbfPages,[151]);
assert.equal(original.sourceIntegrity.existingSourceReason,previousSource.reason);
assert.equal(data.original.recordedSourceConcern,original.sourceIntegrity.existingSourceReason);
assert.equal(data.original.priority,original.priority);
assert.equal(data.original.publisherPDFActuallyReopenedInV296,false);
assert.equal(data.original.originalPublisherTextOptionsUnmodified,true);
assert.equal(data.original.sourceCannotUniquelySpecifyEfficiencyMultiplier,true);
assert.equal(data.original.originalKeyNotScientificallyUniquelyCertifiableAsPrinted,true);
assert.equal(data.original.sourceDisposition,null);assert.equal(data.original.originalApprovedKey,null);
assert.equal(data.original.ownerScoredRelease,'HOLD');assert.equal(data.original.studentScored,false);
assert.equal(slo.assessment,'Summative');assert.equal(slo.cognitive,'Knowledge');assert.equal(slo.displayShortDescription,'Carnot efficiency limit 1 - Tc/Th');
assert.equal(slo16.assessment,'Summative');assert.equal(slo16.cognitive,'Knowledge + Understanding');
assert.equal(data.original.provisionalOfficial.printedCode,slo.printedCode);
assert.equal(data.original.provisionalOfficial.printedCognitive,slo.cognitive);
assert.equal(data.original.provisionalOfficial.originalObservedDemand,'Application');
assert.equal(data.original.provisionalOfficial.directOriginalItemQualifiedTeacherCertified,false);
assert.deepEqual(data.original.gates.map(x=>x.gateId),intake.originalCases.find(x=>x.id==='mcq:11').gateStates.map(x=>x.gateId));
assert.deepEqual(data.original.gates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
assert.deepEqual(data.authoredCandidates.map(x=>x.candidateId),original.independentAlternativeDrafts.map(x=>x.candidateId));
assert.equal(num.replacesOriginalReviewId,'mcq:11');
assert.equal(sym.independentReplacementFor,'mcq:11');
assert.equal(sym.priorApplicationLevelDraftId,num.candidateId);
assert.equal(gap11.priorNumericalOrDefinitionCandidateId,num.candidateId);
assert.equal(gap11.proposedNewIndependentConceptCandidateId,sym.candidateId);
assert.equal(gap11.authenticOfficialSloEvidence.printedCognitive,'Knowledge');
assert.equal(v287s.officialPrintedSourceCandidate.code,'P-11-C-23');
const epsilon=1e-10;
const eta=(tc,th)=>1-tc/th;
const cases=data.original.counterexamples;
assert.equal(cases.length,2);
for(const c of cases){
 assert.equal(c.initialHotK,600);assert.equal(c.doubledHotK,1200);
 assert.ok(c.fixedColdK>0&&c.fixedColdK<c.initialHotK);
 assert.ok(Math.abs(eta(c.fixedColdK,c.initialHotK)-c.etaOld)<epsilon);
 assert.ok(Math.abs(eta(c.fixedColdK,c.doubledHotK)-c.etaNew)<epsilon);
 assert.ok(Math.abs(c.etaNew/c.etaOld-c.efficiencyRatio)<epsilon);
 assert.ok(Math.abs((c.etaNew/c.etaOld-1)*100-c.relativePercentChange)<epsilon);
 assert.ok(Math.abs((c.etaNew-c.etaOld)*100-c.percentagePointChange)<epsilon);
}
assert.notEqual(cases[0].efficiencyRatio,cases[1].efficiencyRatio,'Nonuniqueness proof needs genuinely different ratios');
assert.equal(cases[0].efficiencyRatio,1.5);
assert.equal(cases[1].efficiencyRatio,7/6);
const ratio=data.authoredCandidates[0],symCase=data.authoredCandidates[1];
assert.equal(ratio.lane,'SEPARATE_AUTHORED_APPLICATION_RATIO_CANDIDATE');
assert.equal(symCase.lane,'SEPARATE_AUTHORED_KNOWLEDGE_FORMULA_CANDIDATE');
assert.equal(ratio.originalAuthoredDraftRecord,'quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
assert.equal(symCase.originalAuthoredDraftRecord,'quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json');
assert.deepEqual([ratio.model.hotInitialK,ratio.model.hotNewK,ratio.model.coldFixedK],[600,1200,300]);
assert.equal(ratio.model.etaInitial,num.physicalModel.initialEfficiency);
assert.equal(ratio.model.etaNew,num.physicalModel.newEfficiency);
assert.equal(ratio.model.newOverOldRatio,num.physicalModel.ratioNewToInitial);
assert.equal(ratio.model.relativeIncreasePercent,50);
assert.equal(ratio.model.percentagePointIncrease,25);
assert.equal(ratio.model.engineNotRefrigerator,true);
assert.equal(ratio.provisionalOfficial.nearPrintedCode,slo.printedCode);
assert.equal(ratio.provisionalOfficial.printedCognitive,slo.cognitive);
assert.equal(ratio.provisionalOfficial.observedCandidateDemand,'Application');
assert.equal(ratio.provisionalOfficial.authenticatedDirectApplicationOutcome,false);
assert.equal(num.candidateAssessment.directApplicationSloEstablished,false);
assert.equal(symCase.provisionalOfficial.printedCode,slo.printedCode);
assert.equal(symCase.provisionalOfficial.printedCognitive,slo.cognitive);
assert.equal(symCase.provisionalOfficial.observedCandidateDemand,'Knowledge');
assert.equal(symCase.provisionalOfficial.itemLevelDirectTheorySloCertification,'DIRECT_PROVISIONAL_NOT_SIGNED');
assert.equal(sym.assessment.humanSloApproval,'PENDING');
assert.equal(symCase.model.formula,'η_C = 1 − T_C/T_H');
assert.equal(symCase.model.noNumericApplicationRatioRequired,true);
assert.equal(symCase.model.notRefrigeratorCop,true);
assert.equal(symCase.model.dimensionlessEfficiencyBetweenZeroAndOne,true);
for(const c of data.authoredCandidates){
 assert.equal(c.sourceOriginalId,'mcq:11');
 assert.equal(c.approvedCandidateAnswerKey,null);
 assert.equal(c.qualifiedScienceSloTeacherSignoff,null);
 assert.equal(c.secondReviewerSignoff,null);
 assert.equal(c.ownerScoredRelease,'HOLD');
 assert.equal(c.studentScored,false);
 assert.deepEqual(c.gates.map(x=>x.gateId),intake.candidateCases.find(x=>x.candidateId===c.candidateId).gateStates.map(x=>x.gateId));
 assert.deepEqual(c.gates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
}
for(const g of [...data.original.gates,...ratio.gates,...symCase.gates]){
 assert.ok(g.caseSpecificHumanEvidenceRequest.length>70);
 assert.equal(g.fullOfficialDirectSummativeCognitiveProofRef,null);
 assert.equal(g.secondHumanReviewRef,null);
 assert.equal(g.ownerReleaseRef,null);
}
assert.equal(data.extraPhysicsCognitiveReview.length,8);
for(const g of data.extraPhysicsCognitiveReview){
 assert.equal(g.status,'PENDING-HUMAN');
 assert.ok(g.caseSpecificTask.length>70);
 assert.equal(g.teacherSignedEvidenceRef,null);
 assert.equal(g.independentReviewerEvidenceRef,null);
}
function parseCsv(s){const rows=[];let row=[],cell='',inQuote=false;for(let i=0;i<s.length;i++){const x=s[i];if(inQuote){if(x==='"'){if(s[i+1]==='"'){cell+='"';i++;}else inQuote=false;}else cell+=x;}else if(x==='"')inQuote=true;else if(x===','){row.push(cell);cell='';}else if(x==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else if(x!=='\r')cell+=x;}assert.equal(inQuote,false);if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const rows=parseCsv(read('quality/unit08/unit08-v296-mcq11-source-numeric-formula-human-approval-gates.csv'));
assert.equal(rows.length,30);assert.deepEqual(rows[0],["review_lane","item_or_candidate_id","linked_publisher_original_id","book_printed_page","gate_order","gate_id","case_specific_thermodynamics_and_fbiSE_cognitive_human_review_request","initial_status","private_original_or_authored_evidence_reference","full_authentic_fbiSE_summative_cognitive_proof_ref","qualified_teacher_signed_review_ref","independent_second_physics_review_ref","signed_exact_key_or_source_exclusion_ref","owner_item_scored_release_ref"]);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING').length,18);
assert.equal(rows.slice(1).filter(x=>x[7]==='HOLD').length,3);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING-HUMAN').length,8);
for(let i=0;i<29;i++){
 const r=rows[i+1],g=i<7?data.original.gates[i]:i<14?ratio.gates[i-7]:i<21?symCase.gates[i-14]:data.extraPhysicsCognitiveReview[i-21];
 assert.equal(r.length,14);assert.equal(r[3],'151');assert.deepEqual(r.slice(8),['','','','','','']);
 assert.equal(r[5],g.gateId);
 assert.equal(r[6],i<21?g.caseSpecificHumanEvidenceRequest:g.caseSpecificTask);
 assert.equal(r[7],i<21?g.status:'PENDING-HUMAN');
}
for(const [k,v] of Object.entries(data.protection))if(typeof v==='boolean')assert.equal(v,true,k);
assert.equal(data.protection.ownerRelease,'HOLD');
assert.equal(data.protection.grade11Units7And8Status,'planned');
assert.equal(data.protection.grade11Units7And8AssessmentStatus,'not-published');
assert.equal(data.protection.grade11Units7And8ScoredCount,0);
assert.equal(data.protection.pinnedGrade11Unit1to6Mcqs,2250);
assert.equal(data.protection.catalogResources,59);
assert.deepEqual(bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===unit);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=read('quality/unit08/unit08-v296-mcq11-carnot-efficiency-source-versus-candidates-teacher-guide.md');
for(const t of ['V296','MCQ11','1.50','7/6','+25 percentage points','+50% relative','P-11-C-23','P-11-C-16','29 case-specific','26 academic','3 distinct owner','V297','2,250','59',ratio.candidateId,symCase.candidateId])assert.ok(guide.includes(t),'V296 teacher guide missing '+t);
console.log('V296 PASS: original MCQ11 source held, two real Carnot counterexamples refute universal efficiency multiplier, separate V253 Application and V261 Knowledge paths, 29 unsigned gates, unchanged 2250 MCQs/59 resources.');
