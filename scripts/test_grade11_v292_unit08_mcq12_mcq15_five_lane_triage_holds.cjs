#!/usr/bin/env node
'use strict';
// V292 only checks documentary science consistency and unsigned human approval gates; no item is teacher approved.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),j=p=>JSON.parse(read(p));
const p=j('quality/unit08/unit08-v292-mcq12-mcq15-five-lane-evidence-triage-no-approved-keys.json'),r=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),v291=j('quality/unit08/unit08-v291-ten-p0-original-fourteen-candidate-private-evidence-intake-template.json'),v290=j('quality/unit08/unit08-v290-all50-original-fourteen-candidate-evidence-gaps-no-keys.json');
const a12=j('quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json'),a15=j('quality/unit08/unit08-v239-end-mcq13-18-review-no-keys.json'),v253=j('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json'),v263=j('quality/unit08/unit08-v263-mcq12-heat-engine-principle-direct-slo-proposal-no-keys.json'),v254=j('quality/unit08/unit08-v254-two-independent-isothermal-and-state-mcq-candidates-no-keys.json'),f=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
const srcIds=["mcq:12","mcq:15"],candIds=["U08-V253-THERMODYNAMICS-SCOPE-02","U08-V263-HEAT-ENGINE-OPERATING-PRINCIPLE-01","U08-V254-FIRST-LAW-PATH-INDEPENDENT-DELTA-U-02"];
assert.equal(p.schema,'psn-grade11-unit08-v292-source-mcq12-15-three-independent-candidates-science-slo-triage-no-approved-keys');
assert.equal(p.version,'V292');
assert.equal(p.provenance.sourceOriginalNbfSha256,f.originalTextbook.sha256);
assert.equal(p.provenance.sourceBookFreshVisualInspectionV292,false);
assert.equal(p.provenance.frameworkPdfFreshVisualInspectionV292,false);
assert.equal(p.provenance.sourceOriginalPublisherImageOrStemCopied,false);
assert.equal(p.provenance.qualifiedHumanTeacherScienceEvidenceSubmitted,false);
assert.equal(p.provenance.approvedSourceOrCandidateOptionLettersSet,false);
assert.deepEqual(p.currentScope.originalIds,srcIds);assert.deepEqual(p.currentScope.candidateIds,candIds);
assert.deepEqual([p.currentScope.sourceCount,p.currentScope.independentCandidateCount,p.currentScope.decisionRows,p.currentScope.academicPending,p.currentScope.ownerHeld],[2,3,35,30,5]);
for(const k of ['uniqueOriginalSourceDirectSummativeCodesCertified','uniqueOriginalTeacherKeysCertified','candidateAnswerKeysCertified','actualSignedQualifiedHumanReviews','scoredOriginals','scoredIndependentCandidates'])assert.equal(p.currentScope[k],0);
assert.deepEqual([p.previousFullChapter.originals,p.previousFullChapter.p0OriginalSourceHeld,p.previousFullChapter.independentAuthoredDrafts],[50,10,14]);
assert.equal(v290.summary.totalOriginals,50);
assert.equal(v290.summary.uniqueIndependentCandidates,14);
assert.equal(v291.originalCases.length,10);assert.equal(v291.candidateCases.length,14);
const printed=new Map(f.officialFramework.slos.map(x=>[x.printedCode,x]));
assert.equal(printed.get('P-11-C-13').assessment,'Summative');
assert.equal(printed.get('P-11-C-13').cognitive,'Knowledge');
assert.equal(printed.get('P-11-C-08').assessment,'Summative');
assert.equal(printed.get('P-11-C-08').cognitive,'Knowledge + Understanding + Application');
assert.deepEqual(p.originalCases.map(x=>x.id),srcIds);
assert.deepEqual(p.candidateCases.map(x=>x.candidateId),candIds);
for(let i=0;i<2;i++){
const o=p.originalCases[i],prev=r.items.find(x=>x.id===o.id),intake=v291.originalCases.find(x=>x.id===o.id),audit=(i===0?a12:a15).items.find(x=>x.sourceNumber===prev.originalNumber);
assert.ok(prev&&intake&&audit,'Source proof chain '+o.id);
assert.equal(prev.priority,'P0-ORIGINAL-SOURCE-HOLD');
assert.equal(o.lane,'SOURCE-ORIGINAL');
assert.equal(o.page,151);assert.equal(o.topic,prev.sourceTopic);
assert.equal(o.originalSourceAuditPath,prev.priorReviewFile);
assert.equal(o.evidenceSourceAuditConcern,audit.reason);
assert.equal(o.sourceIntegrityReason,prev.sourceIntegrity.existingSourceReason);
assert.equal(o.originalPublisherPageNewlyReopenedV292,false);
assert.equal(o.originalPublisherStemOptionsAndAnswerPreserved,true);
assert.equal(o.originalSloDirectness,'NOT-ESTABLISHED');
assert.equal(o.provisionalDirectSourceSummativeCode,null);
assert.equal(o.actualItemCognitive,prev.academicRisk.observedOriginalCognitive);
assert.equal(o.originalSourceDefect.cognitive,o.actualItemCognitive);
assert.equal(o.originalSourceDefect.directCode,null);
assert.ok(o.originalSourceDefect.explanation.length>170);
assert.deepEqual(o.independentlyAuthoredCandidateIds,prev.independentAlternativeDrafts.map(x=>x.candidateId));
assert.equal(o.originalTeacherUniqueCorrectOption,null);
assert.equal(o.originalQualifiedTeacherDisposition,null);
assert.equal(o.ownerScoredRelease,'HOLD');assert.equal(o.studentScored,false);
assert.deepEqual(o.gateStates.map(x=>x.gateId),intake.gateStates.map(x=>x.gateId));
assert.deepEqual(o.gateStates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
for(const gate of o.gateStates){assert.equal(gate.evidenceRef,null);assert.equal(gate.qualifiedTeacherDecisionRef,null);assert.equal(gate.secondIndependentReviewerRef,null);}
const keys=Object.keys(p.originalScienceRefereePrompts[o.id]);
assert.deepEqual(keys,intake.gateStates.map(x=>x.gateId));
}
assert.equal(p.originalCases[0].originalSourceDefect.kind,'SOURCE-STEM-OPTION-SEMANTIC-MISMATCH');
assert.equal(p.originalCases[1].originalSourceDefect.kind,'MULTIPLE-SCIENTIFICALLY-DEFENSIBLE-STATE-ENERGY-ANALOGIES');
const cOriginal=[
v253.candidates.find(x=>x.candidateId===candIds[0]),
v263.proposal,
v254.candidates.find(x=>x.candidateId===candIds[2])
];
assert.ok(cOriginal.every(Boolean));
for(let i=0;i<3;i++){
const c=p.candidateCases[i],orig=cOriginal[i],intake=v291.candidateCases.find(x=>x.candidateId===c.candidateId),summary=c.scientificScenario;
assert.equal(orig.candidateId,candIds[i]);
assert.equal(c.lane,'SEPARATE-INDEPENDENT-CANDIDATE');
assert.ok(intake);
assert.equal(c.candidateId,candIds[i]);
assert.equal(c.linkedOriginalId,intake.sourceOriginalId);
assert.equal(c.sourceCandidateReviewFile,intake.reviewFile);
assert.equal(summary.originalEvidenceSourceFile,intake.reviewFile);
assert.equal(summary.uniqueAnswerTeacherSigned,false);
assert.equal(c.sourceModelUnchanged,true);
assert.equal(c.candidateStemOptionsNotRewrittenV292,true);
assert.equal(c.sourceOriginalNotRetroactivelyRepaired,true);
assert.equal(c.conditionalScienceDeskReviewOnly,true);
assert.equal(c.sourceBookAndOfficialPdfNotFreshlyVisuallyReopenedV292,true);
assert.equal(c.qualifiedCandidateTeacherKey,null);
assert.equal(c.candidateDirectSummativeTeacherSignoff,null);
assert.equal(c.independentSecondReviewerSignoff,null);
assert.equal(c.qualifiedTeacherCandidateDisposition,null);
assert.equal(c.ownerScoredRelease,'HOLD');assert.equal(c.studentScored,false);
assert.deepEqual(c.gateStates.map(x=>x.gateId),intake.gateStates.map(x=>x.gateId));
assert.deepEqual(c.gateStates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
for(const gate of c.gateStates){assert.equal(gate.evidenceRef,null);assert.equal(gate.qualifiedTeacherDecisionRef,null);assert.equal(gate.secondIndependentReviewerRef,null);}
assert.deepEqual(Object.keys(p.independentCandidateScienceRefereePrompts[c.candidateId]),intake.gateStates.map(x=>x.gateId));
}
assert.equal(p.candidateCases[0].scientificScenario.directFitStatus,'NO-DIRECT-AUTHENTICATED-SUMMATIVE');
assert.equal(p.candidateCases[0].scientificScenario.printedSloCode,null);
assert.equal(v253.candidates.find(x=>x.candidateId===candIds[0]).candidateAssessment.directSummativeSloEstablished,false);
assert.equal(p.candidateCases[1].scientificScenario.printedSloCode,'P-11-C-13');
assert.equal(p.candidateCases[1].scientificScenario.printedCognitive,'Knowledge');
assert.equal(v263.proposal.assessment.provisionalDirectPrintedSlo,'P-11-C-13');
assert.equal(v263.proposal.assessment.teacherActualOfficialFrameworkFit,'PENDING');
assert.equal(p.candidateCases[2].scientificScenario.printedSloCode,'P-11-C-08');
assert.equal(p.candidateCases[2].scientificScenario.observedDemand,'Understanding');
assert.equal(v254.candidates.find(x=>x.candidateId===candIds[2]).framework.primaryPrintedSlo,'P-11-C-08');
assert.equal(v254.candidates.find(x=>x.candidateId===candIds[2]).framework.teacherMappingApproval,'PENDING');
const eg=v254.candidates.find(x=>x.candidateId===candIds[2]).physics.independentPathExample;
assert.equal(eg.length,2);
assert.equal(eg[0].heatIntoSystemJ-eg[0].workBySystemJ,200);
assert.equal(eg[1].heatIntoSystemJ-eg[1].workBySystemJ,200);
assert.equal(eg[0].deltaInternalEnergyJ,eg[1].deltaInternalEnergyJ);
function csvParse(s){const rows=[];let r=[],cell='',q=false;for(let i=0;i<s.length;i++){let a=s[i];if(q){if(a==='"'){if(s[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=a;}else if(a==='"')q=true;else if(a===','){r.push(cell);cell='';}else if(a==='\n'){r.push(cell);rows.push(r);r=[];cell='';}else if(a!=='\r')cell+=a;}if(r.length||cell){r.push(cell);rows.push(r)}assert.equal(q,false);return rows;}
const rows=csvParse(read('quality/unit08/unit08-v292-two-original-three-candidates-human-decision-gates.csv'));
assert.equal(rows.length,36);
assert.deepEqual(rows[0],["original_source_id","review_lane","independent_candidate_id","source_book_page","evidence_gate_number","gate_id","case_specific_science_and_official_slo_evidence_prompt","status","full_source_or_candidate_private_reference","qualified_physics_teacher_proof","independent_second_reviewer_proof","actual_printed_direct_summative_slo_proof","signed_exact_key_or_source_disposition_proof","owner_item_scored_release_proof"]);
assert.equal(rows.slice(1).filter(x=>x[7]==='HOLD').length,5);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING').length,30);
for(const r of rows.slice(1)){assert.equal(r.length,14);assert.equal(r[3],'151');assert.ok(r[6].length>55);assert.equal(r[6],r[1]==='PUBLISHER-ORIGINAL'?p.originalScienceRefereePrompts[r[0]][r[5]]:p.independentCandidateScienceRefereePrompts[r[2]][r[5]],'Exact case-specific review prompt must match evidence packet');assert.deepEqual(r.slice(8),['','','','','','']);assert.equal(r[7],r[5].endsWith('SCORED_RELEASE')?'HOLD':'PENDING');}
for(const [k,v] of Object.entries(p.privacy))assert.equal(v,true,'privacy hold '+k);
for(const [k,v] of Object.entries(p.protection))if(typeof v==='boolean')assert.equal(v,true,'protection hold '+k);
assert.equal(p.protection.grade11Unit7And8Status,'planned');
assert.equal(p.protection.grade11Unit7And8Assessment,'not-published');
assert.equal(p.protection.grade11Unit7And8ScoredBankCount,0);
assert.equal(p.protection.pinnedUnit1to6Mcqs,2250);
assert.equal(p.protection.pinnedExistingResources,59);
assert.equal(p.protection.ownerRelease,'HOLD');
assert.deepEqual(bank.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=read('quality/unit08/unit08-v292-mcq12-mcq15-source-defects-and-alternative-teacher-review-guide.md');
for(const term of ['V292','MCQ 12','MCQ 15','35 case-specific','30 academic PENDING','5 item-specific owner HOLD','P-11-C-13','P-11-C-08','200 J','500','700','V293','2,250','59',...candIds])assert.ok(guide.includes(term),'Teacher case guide missing '+term);
console.log('V292 PASS: two source MCQ12/15 original defects, 3 independent candidate direct SLO distinctions, 35 unsigned human gates; unchanged 2250 MCQs and 59 resources.');
