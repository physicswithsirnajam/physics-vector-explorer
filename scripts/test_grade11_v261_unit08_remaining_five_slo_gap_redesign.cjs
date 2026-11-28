#!/usr/bin/env node
'use strict';
/* V261: five held source items; two NEW conceptual drafts, no key, no scored release. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const newPath='quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json';
const ledgerPath='quality/unit08/unit08-v261-five-remaining-holds-slo-cognitive-resolution-no-release.json';
const d=json(newPath),ledger=json(ledgerPath);
const guide=read('quality/unit08/unit08-v261-other-five-fbise-cognitive-gap-teacher-review.md');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v256=json('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v260=json('quality/unit08/unit08-v260-five-mcq-human-signoff-preparation-no-keys.json');
const v252=json('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
const v253=json('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
const v255=json('quality/unit08/unit08-v255-two-independent-numerical83-84-candidates-no-approved-solutions.json');
const catalog=json('portal/learning-catalog.json'),bank=json('question-bank/manifest.json');
const allSlo=new Map(fw.officialFramework.slos.map(x=>[x.printedCode,x]));
const heldIds=['mcq:10','mcq:11','mcq:12','numerical:8.3','numerical:8.4'];
const expectedClasses=[
'NO-VERIFIED-DIRECT-APPLICATION-SLO',
'COGNITIVE-MISMATCH-NO-VERIFIED-DIRECT-APPLICATION-SLO',
'NO-VERIFIED-DIRECT-SUMMATIVE-SLO',
'POSSIBLE-DIRECT-MATCH-NOT-ESTABLISHED',
'COGNITIVE-MISMATCH-NO-VERIFIED-DIRECT-APPLICATION-SLO'];
const expectedCodes=['P-11-C-17','P-11-C-23',null,'P-11-C-03','P-11-C-23'];
const expectedCognitive=['Understanding','Knowledge',null,'Application','Knowledge'];
const authored=[
['mcq:10','U08-V261-REFRIGERATOR-REVERSE-ENGINE-CONCEPT-01','P-11-C-17','Understanding'],
['mcq:11','U08-V261-CARNOT-EFFICIENCY-LIMIT-RECOGNITION-02','P-11-C-23','Knowledge']
];
const close=(x,y,t=1e-9)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<t,'Physics numeric mismatch: '+x+' vs '+y);
assert.equal(fw.originalTextbook.sha256,'00cb6a4ac522ee1819d1b6d2384a152d3bd5b1035e2eb8fe8976e7453070f1fe');
assert.equal(allSlo.get('P-12-C-01').codeAnomaly.includes('As printed'),true);
assert.equal(d.schema,'psn-grade11-unit08-v261-two-conceptual-redesign-candidates-no-approved-keys');
assert.equal(d.version,'V261');
assert.equal(d.upstream.originalTextbookSha256,fw.originalTextbook.sha256);
assert.equal(d.upstream.sourcePdfFreshlyInspectedInV261,false);
assert.equal(d.candidates.length,2);
assert.equal(d.count.newConceptualCandidates,2);
assert.equal(d.count.publisherOriginalsUnmodified,2);
assert.equal(d.count.priorNumericalDraftsUnmodified,2);
for(const key of ['humanScienceApprovals','humanSloApprovals','approvedTeacherKeys','studentReleases'])
 assert.equal(d.count[key],0);
assert.equal(d.nonRelease.originalSourceAsPrintedBlocked,true);
assert.equal(d.nonRelease.priorNumericAlternativesBlocked,true);
assert.equal(d.nonRelease.newCandidatesBlocked,true);
assert.equal(d.nonRelease.noStudentFacingChanges,true);
assert.equal(d.nonRelease.keepOtherFiveDirectCandidatesV260Pending,true);
assert.equal(d.nonRelease.noTeacherOrOwnerApprovalImpliedByCI,true);
for(const [i,[sourceId,newId,sloCode,cognitive]] of authored.entries()){
 const c=d.candidates[i],hold=v250.sourceHolds.find(x=>x.id===sourceId);
 const old=v256.items.find(x=>x.sourceReviewId===sourceId);
 const oldCandidate=[...v252.candidates,...v253.candidates].find(x=>x.candidateId===c.priorApplicationLevelDraftId);
 const print=allSlo.get(sloCode);
 assert.ok(hold&&old&&oldCandidate&&print);
 assert.equal(hold.asPrintedScoredEligibility,'BLOCKED');
 assert.equal(old.release.candidateScored,'BLOCKED');
 assert.equal(c.candidateId,newId);
 assert.equal(c.independentReplacementFor,sourceId);
 assert.equal(c.originalPublisherPrintedPage,151);
 assert.equal(c.priorApplicationLevelDraftId,old.candidateId);
 assert.equal(c.independentlyCreated,true);
 assert.equal(c.publishedOriginalTextCopied,false);
 assert.equal(c.publisherAnswerOptionsCopied,false);
 assert.ok(c.stem.length>95);
 assert.deepEqual(c.options.map(o=>o.label),['A','B','C','D']);
 assert.equal(new Set(c.options.map(o=>o.text)).size,4);
 for(const o of c.options){
  const minLength=c.assessment.newQuestionObservedCognitive==='Knowledge'?10:19;
  assert.ok(o.text.length>=minLength,'Nontrivial conceptual wording or a complete symbolic formula is required');
 }
 assert.equal(c.assessment.directCandidatePrintedSlo,sloCode);
 assert.equal(c.assessment.printedSloShortDescription,print.displayShortDescription);
 assert.equal(c.assessment.printedStatus,'Summative');
 assert.equal(print.assessment,'Summative');
 assert.equal(print.cognitive,cognitive);
 assert.equal(c.assessment.printedCognitive,cognitive);
 assert.equal(c.assessment.newQuestionObservedCognitive,cognitive);
 assert.equal(c.assessment.sourcePriorNumericDraftDemand,'Application');
 assert.equal(c.assessment.humanSloApproval,'PENDING');
 assert.match(c.assessment.fit,/DIRECT-PROVISIONAL-REDESIGN/);
 assert.ok(c.model.conceptualRequirements.length>=4);
 assert.ok(c.model.privateReviewerCheck.length>100);
 assert.match(c.model.uniquenessFirstPass,/INDEPENDENT HUMAN TEACHER/);
 for(const key of ['secondIndependentScienceReviewer','fourOptionUniqueChoiceApproval','physicsModelApproval','actualFBISEItemDirectness','finalAnswerKeyApproval']) assert.equal(c.teacherReview[key],'PENDING');
 assert.equal(c.release.approvedAnswerLetterIncluded,false);
 assert.equal(c.release.teacherApproved,false);
 assert.equal(c.release.studentScored,'BLOCKED');
 assert.equal(c.release.studentUnscoredPublished,false);
 assert.equal(c.release.testBuilderImported,false);
 assert.equal(c.release.ownerPermission,'HOLD');
 assert.equal(oldCandidate.release.studentRelease,'HOLD');
 if(sourceId==='mcq:10'){
  assert.match(c.stem,/reversed heat engine/);
  assert.match(c.stem,/cold cabinet/);
  assert.ok(c.model.conceptualRequirements.some(s=>s.includes('work input')));
  assert.ok(c.model.privateReviewerCheck.includes('Q_hot = Q_cold + W_in'));
  assert.ok(!c.stem.includes('COP=')&&!/\b\d+\s*K\b/.test(c.stem),'Refrigerator conceptual redesign cannot be numerical');
 }else{
  assert.match(c.stem,/limiting thermal efficiency/);
  assert.match(c.stem,/absolute temperature/);
  assert.match(c.model.privateReviewerCheck,/1 − T_C\/T_H/);
  assert.ok(!/\b\d+\s*K\b/.test(c.stem),'Carnot Knowledge recognition should not require numerical substitutions');
  assert.ok(c.options.some(o=>o.text.includes('1 − T_C/T_H')));
 }
}
assert.equal(ledger.schema,'psn-grade11-unit08-v261-remaining-five-source-holds-cognitive-redesign-matrix');
assert.equal(ledger.version,'V261');
assert.equal(ledger.provenance.originalTextbookHash,fw.originalTextbook.sha256);
assert.equal(ledger.provenance.originalTextbookPdfReinspectedInV261,false);
assert.equal(ledger.provenance.actualQualifiedIndependentHumanReviewSupplied,false);
assert.equal(ledger.provenance.officialCodeAnomalyP12C01PreservedAsPrinted,true);
assert.equal(ledger.summary.otherFiveHeldItems,5);
assert.equal(ledger.summary.newConceptualAlternatives,2);
assert.equal(ledger.summary.possibleDirectNumericalSlo8_3,1);
assert.equal(ledger.summary.unresolvedNoDirectDefinition,1);
assert.equal(ledger.summary.unverifiedNumericCarnotApplication8_4,1);
assert.equal(ledger.summary.oldNumericalCopAndRatioApplicationsStillUnscored,2);
assert.equal(ledger.summary.originalSourceItemHoldsTotal,10);
assert.equal(ledger.summary.allTenAlternativesRemainScoredBlocked,true);
for(const key of ['humanScienceApproved','humanSloApproved','approvedTeacherKeys','ownerReleased'])assert.equal(ledger.summary[key],0);
assert.deepEqual(ledger.heldItems.map(x=>x.sourceReviewId),heldIds);
assert.equal(ledger.heldItems.length,5);
for(const [index,id] of heldIds.entries()){
 const r=ledger.heldItems[index],v256=v256.items.find(x=>x.sourceReviewId===id),
       held=v250.sourceHolds.find(x=>x.id===id);
 assert.ok(v256&&held);
 assert.equal(r.sourceCategory,v256.category);
 assert.deepEqual(r.sourcePublisherPrintedPages,v256.originalPublisher.printedPages);
 assert.equal(r.sourceDefect,held.originalIssue);
 assert.equal(r.priorNumericalOrDefinitionCandidateId,v256.candidateId);
 assert.equal(r.priorCandidateFile,v256.candidateFile);
 assert.equal(r.previousAlignmentClass,expectedClasses[index]);
 assert.equal(r.candidateObservedDemand,'Application'===v256.assessment.observedCandidateDemand?'Application':v256.assessment.observedCandidateDemand);
 assert.equal(r.originalSourceAsPrinted,'PRESERVED-UNCHANGED-SCORED-BLOCKED');
 assert.equal(r.priorCandidateScored,'BLOCKED');
 assert.equal(r.issue.length>17,true);
 assert.equal(r.proposedNewIndependentConceptCandidateId,index<2?authored[index][1]:null);
 assert.equal(r.proposedNewConceptStatus,index<2?'DIRECT-PROVISIONAL-NOT-APPROVED':'NO-NEW-CANDIDATE');
 assert.ok(r.teacherDirectFitQuestion.length>95);
 assert.ok(r.independentReviewerFollowUp.length>100);
 assert.ok(r.improperMappingWarnings.length>=2);
 if(expectedCodes[index]){
  const slo=allSlo.get(expectedCodes[index]);
  assert.ok(slo);
  assert.equal(r.authenticOfficialSloEvidence.printedCode,slo.printedCode);
  assert.equal(r.authenticOfficialSloEvidence.printedAssessment,'Summative');
  assert.equal(r.authenticOfficialSloEvidence.printedCognitive,expectedCognitive[index]);
  assert.equal(r.authenticOfficialSloEvidence.description,slo.displayShortDescription);
  assert.equal(r.authenticOfficialSloEvidence.verifiedFromV224OriginalFrameworkManifest,true);
 }else assert.equal(r.authenticOfficialSloEvidence,null,'No fake thermodynamics-definition outcome');
 for(const key of ['scientificSecondHumanReview','exactFrameworkItemReview','teacherFinalMarkingScheme'])assert.equal(r[key],'PENDING');
 assert.equal(r.ownerStudentScoredRelease,'HOLD');
 assert.equal(r.noStudentBankImport,true);
 const priorCandidate=[...v252.candidates,...v253.candidates,...v255.candidates].find(c=>c.candidateId===r.priorNumericalOrDefinitionCandidateId);
 assert.ok(priorCandidate);
 assert.equal(priorCandidate.release.studentRelease,'HOLD');
}
assert.deepEqual(ledger.priorFive.ids,v260.items.map(x=>x.sourceReviewId));
assert.equal(ledger.priorFive.allTeacherReviewStillPending,true);
assert.equal(ledger.priorFive.noAutoRelease,true);
assert.equal(ledger.priorFive.v259ProposedDiagramStillUnapproved,true);
for(const key of ['noPublishedAnswerLettersOrMarkingSchemes','noStudentRoutesChanged','noTestBuilderScoreBanksChanged','noOriginalPublisherExerciseChanged','noFirebaseOrTeacherRolesChanged'])assert.equal(ledger.globalGuard[key],true);
assert.equal(ledger.globalGuard.grade11Units7And8Statuses,'planned');
assert.equal(ledger.globalGuard.grade11Units7And8Assessment,'not-published');
assert.equal(ledger.globalGuard.grade11Units7And8QuestionBankCount,0);
assert.equal(ledger.globalGuard.protectedUnit1To6McqCount,2250);
assert.equal(ledger.globalGuard.protectedCatalogResourceCount,59);
assert.equal(ledger.globalGuard.releasePermission,'HOLD');
assert.equal(v250.sourceHolds.length,10);
assert.equal(v256.items.length,10);
const nv83=v255.candidates.find(c=>c.originalReviewId==='numerical:8.3');
assert.ok(nv83);
assert.equal(nv83.framework.possibleDirectNumericalSlo,'P-11-C-03');
assert.equal(nv83.framework.directOutcomeCertainty.startsWith('PENDING'),true);
const x=nv83.given,calc=nv83.privateScientificCheck;
const delta=x.initialVolumeCubicMetres*x.temperatureIncreaseKelvin/x.initialAbsoluteTemperatureKelvin;
close(delta,calc.deltaVolumeCubicMetres,1e-10);
close(calc.finalVolumeCubicMetres,x.initialVolumeCubicMetres+delta,1e-10);
close(calc.roundedIncreaseCubicMetres,Number(delta.toFixed(2)),1e-10);
const nv84=v255.candidates.find(c=>c.originalReviewId==='numerical:8.4');
assert.ok(nv84);
assert.equal(nv84.framework.directNumericCarnotApplicationSloVerified,false);
const v=nv84.given;
const eta=1-v.coldReservoirKelvin/v.hotReservoirKelvin;
close(eta,nv84.privateScientificCheck.efficiencyFraction,1e-10);
close(v.heatAbsorbedFromHotJoules*eta,nv84.privateScientificCheck.netWorkDeliveredJoules,1e-10);
close(v.heatAbsorbedFromHotJoules*(1-eta),nv84.privateScientificCheck.heatRejectedToColdJoules,1e-10);
for(const n of [7,8]){
 const unit=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(unit.status,'planned');assert.equal(unit.assessmentStatus,'not-published');
 assert.equal(unit.questionBankCount,0);assert.deepEqual(unit.resourceIds,[]);
}
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const term of ['V261','MCQ 10','MCQ 11','MCQ 12','8.3','8.4','P-11-C-17','P-11-C-23','P-11-C-03','P-11-C-09','2,250','59','PENDING']){
 assert.ok(guide.includes(term),'Teacher note missing '+term);
}
const forbidden=['correctOption','approvedAnswerKey','approvedAnswerLetter','teacherApprovedMarkingScheme','publishedAnswerKey','publisherFigure'];
const scan=v=>{if(Array.isArray(v))return v.forEach(scan);if(v&&typeof v==='object'){for(const k of forbidden)assert.equal(Object.hasOwn(v,k),false,'Forbidden approved key/publisher payload '+k);Object.values(v).forEach(scan);}};
scan(d);scan(ledger);
console.log('V261 PASS: two independently written conceptual MCQs match verified Understanding/Knowledge level provisionally; other three holds accurately tracked; 8.3 and 8.4 checked with authentic cognitive caveats; ten original source holds, 2,250 live MCQs and 59 resources protected; no keys or scored release.');
