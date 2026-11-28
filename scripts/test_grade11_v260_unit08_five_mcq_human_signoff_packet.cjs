#!/usr/bin/env node
'use strict';
// V260: empty human sign-off evidence gates only; no teacher keys or scoring unlock.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const d=json('quality/unit08/unit08-v260-five-mcq-human-signoff-preparation-no-keys.json');
const guide=read('quality/unit08/unit08-v260-five-mcq-teacher-signoff-guide.md');
const csv=read('quality/unit08/unit08-v260-five-mcq-human-signoff-worksheet.csv');
const v257=json('quality/unit08/unit08-v257-five-direct-provisional-mcq-second-review-evidence-no-keys.json');
const v256=json('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v259=json('quality/unit08/unit08-v259-mcq09-proposed-axis-zero-correction-review.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const ids=['mcq:2','mcq:3','mcq:9','mcq:14','mcq:15'];
const unresolved=['mcq:10','mcq:11','mcq:12','numerical:8.3','numerical:8.4'];
const gateNames=['source_original_vs_candidate','independent_physics','four_options','diagram_visual_access','printed_slo_cognitive','independent_human_science_review','teacher_final_key','owner_scored_release'];
function csvRows(str){
 let rows=[],row=[],cur='',quoted=false;
 for(let i=0;i<str.length;i++){
  const c=str[i];
  if(quoted){if(c==='"'){if(str[i+1]==='"'){cur+='"';i++;}else quoted=false;}else cur+=c;}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(cur);cur='';}
  else if(c==='\n'){row.push(cur);rows.push(row);row=[];cur='';}
  else if(c!=='\r')cur+=c;
 }
 assert.equal(quoted,false,'Unclosed CSV quote');
 if(cur.length||row.length){row.push(cur);rows.push(row);}
 return rows;
}
assert.equal(d.schema,'psn-grade11-unit08-v260-human-teacher-signoff-preparation-five-mcqs');
assert.equal(d.version,'V260');
assert.equal(d.evidenceBasis.originalTextbookSha256,fw.originalTextbook.sha256);
assert.equal(d.evidenceBasis.originalPdfFreshlyReopenedInV260,false);
assert.equal(d.evidenceBasis.independentQualifiedHumanReviewerPerformedV260,false);
assert.equal(d.evidenceBasis.mcq9NewFigureV259,v259.basis.newCorrectedVariant);
assert.equal(d.counts.items,5);
assert.equal(d.counts.withHumanDiagramGate,2);
assert.equal(d.counts.withoutDiagramGate,3);
assert.equal(d.counts.sourceOriginalsStillHeld,10);
assert.deepEqual(d.counts.unresolvedOtherFive,unresolved);
for(const k of ['independentHumanReviewsSigned','teacherScienceApprovals','teacherSloApprovals','teacherKeysApproved','ownerReleases'])assert.equal(d.counts[k],0);
assert.deepEqual(d.items.map(i=>i.sourceReviewId),ids);
assert.equal(new Set(d.items.map(i=>i.independentlyAuthoredCandidateId)).size,5);
assert.equal(d.reviewerProtocol.humanEvidenceNeeded,true);
assert.equal(d.reviewerProtocol.noImplicitApprovalFromMergingOrPassingCI,true);
assert.equal(d.reviewerProtocol.doNotBackfillNamesDatesOrApprovals,true);
assert.equal(d.reviewerProtocol.blankWorksheetFile,'quality/unit08/unit08-v260-five-mcq-human-signoff-worksheet.csv');
assert.deepEqual(d.reviewerProtocol.allowedDispositionChoices,['RETAIN_FOR_FURTHER_REVIEW','AMEND','REWRITE','UNSCORED_ENRICHMENT','EXCLUDE']);
const rows=csvRows(csv);
assert.equal(rows.length,41,'Must be exactly 40 uncompleted review gates plus header');
assert.deepEqual(rows[0],['source_review_id','candidate_id','review_gate','requirement','evidence_reference','status','reviewer_name','reviewed_on','evidence_link_or_notes','proposed_disposition']);
const statuses={PENDING:0,NOT_APPLICABLE:0,HOLD:0};
for(const item of d.items){
 const p=v257.items.find(x=>x.originalReviewId===item.sourceReviewId);
 const prior=v256.items.find(x=>x.sourceReviewId===item.sourceReviewId);
 const original=v250.sourceHolds.find(x=>x.id===item.sourceReviewId);
 assert.ok(p&&prior&&original);
 assert.equal(item.independentlyAuthoredCandidateId,p.candidateId);
 assert.equal(item.independentlyAuthoredCandidateId,prior.candidateId);
 assert.equal(item.candidateFile,p.candidateFile);
 assert.equal(item.originalPublisherPrintedPage,prior.originalPublisher.printedPages[0]);
 assert.equal(item.originalSourceHold,original.originalIssue);
 assert.equal(item.frozenCandidateStem,p.questionReview.stemSnapshot);
 assert.deepEqual(item.optionLabels,['A','B','C','D']);
 assert.equal(item.optionalAmendment.necessity,'OPTIONAL');
 assert.equal(item.optionalAmendment.originalMayRemain,true);
 assert.equal(item.framework.printedCode,p.assessment.authenticPrimaryPrintedSlo);
 assert.equal(item.framework.printedAssessment,'Summative');
 assert.equal(item.framework.printedCognitive,p.assessment.printedCognitive);
 assert.equal(item.framework.observedDemand,p.assessment.observedCandidateDemand);
 assert.equal(item.framework.firstPassAlignment,'DIRECT-PROVISIONAL');
 assert.equal(item.framework.humanDirectSummativeApproval,'PENDING');
 assert.ok(item.framework.evidenceQuestion.length>70);
 const slo=fw.officialFramework.slos.find(s=>s.printedCode===item.framework.printedCode);
 assert.ok(slo,'Authentic printed SLO required');
 assert.equal(slo.assessment,'Summative');
 assert.equal(slo.cognitive,item.framework.printedCognitive);
 assert.equal(prior.assessment.directItemLevelSummativeCertification,false);
 const c=json(item.candidateFile).candidates.find(x=>x.candidateId===item.independentlyAuthoredCandidateId);
 assert.ok(c);
 assert.equal(c.replacesOriginalReviewId,item.sourceReviewId);
 assert.equal(c.stem,item.frozenCandidateStem);
 assert.deepEqual(c.options.map(z=>z.label),item.optionLabels);
 assert.equal(c.release.studentRelease,'HOLD');
 assert.equal(item.release.publisherSourceAsPrintedScored,'BLOCKED');
 assert.equal(item.release.independentCandidateScored,'BLOCKED');
 assert.equal(item.release.studentPreviewPublished,false);
 assert.equal(item.release.studentTestBuilderImport,false);
 assert.equal(item.release.approvedAnswerLetterStored,false);
 assert.equal(item.release.ownerScoredReleasePermission,'HOLD');
 const t=item.teacherReview;
 assert.ok(t.independentScienceQuestion.length>100);
 assert.ok(t.adversarialDefectChallenge.length>100);
 for(const k of ['uniquenessOfOneDefensibleOption','scientificModelAndUnits','officialFBISEDirectSloAndCognitive','seniorPhysicsTeacherVerification','teacherFinalAnswerKeyOrMarkingScheme'])assert.equal(t[k],'PENDING');
 assert.equal(t.evidenceLinkOrReviewerNotes,null);
 assert.equal(t.reviewerIdentity,null);
 assert.equal(t.reviewerSignedDate,null);
 if(item.sourceReviewId==='mcq:9'){
  assert.equal(t.diagramHumanStatus,'PENDING-HUMAN');
  assert.equal(t.diagramAndAccessAcceptance,'PENDING-HUMAN');
  assert.equal(t.diagramEvidence.existingUnchangedV252,v259.basis.sourceDiagram);
  assert.equal(t.diagramEvidence.proposedNewV259,v259.basis.newCorrectedVariant);
  assert.equal(t.diagramEvidence.figureToUseInScoredBank,'NONE');
  assert.equal(v259.issue.correctedDiscrepancyPixels,0);
  assert.equal(v259.decisions.ownerScoredRelease,'HOLD');
 }else if(item.sourceReviewId==='mcq:14'){
  assert.equal(t.diagramHumanStatus,'PENDING-HUMAN');
  assert.equal(t.diagramAndAccessAcceptance,'PENDING-HUMAN');
  assert.equal(t.diagramEvidence.existingUnchangedV254,'quality/unit08/figures/unit08-v254-independent-ideal-gas-isothermal-pv-review.svg');
  assert.equal(t.diagramEvidence.figureToUseInScoredBank,'NONE');
 }else{
  assert.equal(t.diagramEvidence,null);
  assert.equal(t.diagramHumanStatus,'NOT-APPLICABLE');
  assert.equal(t.diagramAndAccessAcceptance,'NOT-APPLICABLE');
 }
 const these=rows.slice(1).filter(row=>row[0]===item.sourceReviewId);
 assert.equal(these.length,8);
 assert.deepEqual(these.map(r=>r[1]),Array(8).fill(item.independentlyAuthoredCandidateId));
 assert.deepEqual(these.map(r=>r[2]),gateNames);
 for(const row of these){
  assert.equal(row.length,10);
  assert.ok(row[3].length>50);
  assert.ok(row[4].length>6);
  assert.deepEqual(row.slice(6),['','','',''],'No fake human name/date/evidence or disposition');
  const status=row[5];
  assert.ok(Object.hasOwn(statuses,status),'Unapproved verdict only');
  const expected=row[2]==='owner_scored_release'?'HOLD':
      row[2]==='diagram_visual_access'&&t.diagramEvidence===null?'NOT_APPLICABLE':'PENDING';
  assert.equal(status,expected);
  statuses[status]++;
 }
 assert.ok(guide.includes('MCQ '+item.sourceReviewId.slice(4)));
}
assert.deepEqual(statuses,{PENDING:32,NOT_APPLICABLE:3,HOLD:5});
assert.equal(d.gate.priorTenPublisherAndAlternativeScoredHoldsRemain,true);
assert.equal(d.gate.correctedV259FigureNotInStudentTest,true);
assert.equal(d.gate.allFiveCandidatesRemainUnapproved,true);
assert.equal(d.gate.noApprovedKeysOrAnswerLetterPublished,true);
assert.equal(d.gate.noStudentSideChanges,true);
assert.equal(d.gate.grade11Unit7And8Status,'planned');
assert.equal(d.gate.grade11Unit7And8QuestionBankCount,0);
assert.equal(d.gate.grade11Unit7And8AssessmentStatus,'not-published');
assert.equal(d.gate.protectedUnit1To6Mcqs,2250);
assert.equal(d.gate.protectedCatalogResources,59);
assert.equal(d.gate.noFirebaseOrAuthMutation,true);
assert.equal(d.gate.noRecordedScoresMutation,true);
assert.equal(d.gate.releasePermission,'HOLD');
for(const n of [7,8]){
 const unit=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(unit.status,'planned');
 assert.equal(unit.questionBankCount,0);
 assert.equal(unit.assessmentStatus,'not-published');
 assert.deepEqual(unit.resourceIds,[]);
}
const pinned=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(pinned,[275,206,220,640,349,560]);
assert.equal(pinned.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
assert.equal(v250.sourceHolds.length,10);
assert.equal(v256.items.length,10);
for(const word of ['V260','V259','P-11-C-06','P-11-C-08','P-11-C-10','2,250','59','40','PENDING','HOLD','NOT_APPLICABLE']){
 assert.ok(guide.includes(word),'Teacher guide missing '+word);
}
const forbidden=['correctOption','answerLetter','approvedAnswerKey','publishedAnswerKey','teacherFinalKey','publisherFigure'];
const scan=x=>{if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){
 for(const k of forbidden)assert.equal(Object.hasOwn(x,k),false,'No answer-key/publisher payload permitted: '+k);
 Object.values(x).forEach(scan);
}};scan(d);
console.log('V260 PASS: five source-independent candidates, 40 unsigned teacher review gates (32 PENDING, 3 N/A, 5 HOLD), 2 human-figure checks, authentic printed SLO provenance, all 10 original source holds, 2250 pinned MCQs and 59 resources preserved.');
