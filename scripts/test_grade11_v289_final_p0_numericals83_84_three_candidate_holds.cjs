#!/usr/bin/env node
'use strict';
// V289: preliminary human SOURCE review only; CI is NOT qualified original/alternative scoring approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),j=p=>JSON.parse(read(p));
const p=j('quality/unit08/unit08-v289-final-p0-numericals83-84-three-independent-review-holds.json'),orig=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),a3=j('quality/unit08/unit08-v246-numerical01-03-source-qc-no-approved-answers.json'),a4=j('quality/unit08/unit08-v247-numerical04-06-source-qc-no-approved-answers.json');
const triage=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json'),holds=j('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json'),v255=j('quality/unit08/unit08-v255-two-independent-numerical83-84-candidates-no-approved-solutions.json');
const v256=j('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json'),v262=j('quality/unit08/unit08-v262-numerical83-84-physics-slo-eligibility-no-approved-solutions.json'),f=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),prev=j('quality/unit08/unit08-v288-original-mcq14-15-v254-source-alternative-review-holds.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
const ids=["numerical:8.3","numerical:8.4"],cids=["U08-V255-CONSTANT-P-IDEAL-GAS-VOLUME-01","U08-V262-INDUSTRIAL-CONSTANT-P-IDEAL-GAS-01","U08-V255-CARNOT-HOT-HEAT-CYCLE-02"];
const rules=new Map(f.officialFramework.slos.map(x=>[x.printedCode,x]));
assert.equal(p.schema,'psn-grade11-unit08-v289-final-two-p0-original-numericals-three-independent-v255-v262-candidates-unsigned-human-holds');
assert.equal(p.version,'V289');
assert.equal(p.provenance.originalNbfSha256,f.originalTextbook.sha256);
assert.equal(p.provenance.originalPage153NewlyVisuallyReopened,false);
assert.equal(p.provenance.publisherOriginalStemOrPrintedAnswerRevised,false);
assert.equal(p.provenance.qualifiedTeacherOrSecondReviewerSigned,false);
assert.equal(p.progress.originalNbfEndExercises,50);
assert.equal(p.progress.originalP0HeldTotal,10);
assert.deepEqual(p.progress.priorP0FirstDossierIds,[...prev.progress.previousReviewedP0,...prev.progress.currentReviewedP0]);
assert.deepEqual(p.progress.newlyPreparedP0FirstDossierIds,ids);
assert.equal(p.progress.allP0FirstDossierCoverage,10);
assert.equal(p.progress.remainingP0WithoutFirstDossier,0);
assert.equal(p.progress.distinctCurrentCandidateLanes,3);
assert.equal(p.progress.existingIndependentCandidatesTotalUnsigned,14);
assert.deepEqual([p.progress.p1FirstDossierCountUnsigned,p.progress.p2FirstDossierCountUnsigned,p.progress.p3FirstDossierCountUnsigned],[21,11,8]);
for(const x of ['teacherCertifiedOriginalKeys','originalDirectSummativeAndCognitiveTeacherCertifications','certifiedIndependentCandidates','ownerScoredReleaseCount'])assert.equal(p.progress[x],0);
assert.deepEqual(p.originals.map(x=>x.id),ids);
assert.deepEqual(p.candidates.map(x=>x.candidateId),cids);
for(let i=0;i<2;i++){
 const o=p.originals[i],r=orig.items.find(x=>x.id===ids[i]),a=(i===0?a3:a4).items.find(x=>x.sourceNumber===o.number);
 const t=triage.entries.find(x=>x.id===ids[i]),h=holds.sourceHolds.find(x=>x.id===ids[i]);
 assert.ok(o&&r&&a&&t&&h,'Authentic publisher source review lineage missing');
 assert.equal(r.priority,'P0-ORIGINAL-SOURCE-HOLD');
 assert.equal(r.sourceIntegrity.sourceRepairOrExclusionMandatory,true);
 assert.equal(r.sourceIntegrity.originalUnmodified,true);
 assert.equal(r.teacherWorkflow.qualifiedSourceFullTextAndFigureReview,'BLOCKED-SOURCE-DEFECT');
 assert.equal(t.studentRelease,'HOLD');
 assert.equal(t.approvedAnswerOrMarkingScheme,false);
 assert.equal(h.asPrintedScoredEligibility,'BLOCKED');
 assert.equal(h.originalStemDisposition,'RETAIN-UNCHANGED-AS-PRIMARY-SOURCE');
 assert.equal(h.candidateQuestionBankImport,false);
 assert.equal(a.studentRelease,'HOLD');
 assert.equal(o.publisherPrintedAnswerForInternalUnscoredComparison,a.printedAnswer);
 assert.equal(o.sourceAuditScienceReason,a.reviewReason);
 assert.equal(o.originalSourceDefect.length>130,true);
 assert.equal(o.noOriginalNbfStemOrAnswersCopied,true);
 assert.equal(o.originalPublisherSourceUnchanged,true);
 assert.equal(o.originalPdfPageNotFreshlyReopenedInV289,true);
 assert.equal(o.originalScoredEligibility,'SOURCE-BLOCKED');
 assert.equal(o.sourceSingleUnqualifiedKey,false);
 assert.equal(o.teacherOriginalFinalKeySigned,false);
 assert.equal(o.teacherSourceDisposition,null);
 assert.equal(o.ownerScoredRelease,'HOLD');
 assert.equal(o.studentScored,false);
 assert.deepEqual(o.independentCandidateIds,r.independentAlternativeDrafts.map(x=>x.candidateId));
 assert.deepEqual(Object.values(o.humanGates),['PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
 assert.ok(Object.values(o.humanEvidence).every(x=>x===null));
 const auth=rules.get(r.academicRisk.candidateAuthenticPrintedCode);
 assert.equal(o.provisionalOfficial.printedCode,auth.printedCode);
 assert.equal(o.provisionalOfficial.assessment,'Summative');
 assert.equal(o.provisionalOfficial.officialCognitive,auth.cognitive);
 assert.equal(o.provisionalOfficial.frameworkPdfPage,auth.frameworkPdfPage);
 assert.equal(o.provisionalOfficial.observedOriginalCognitive,'Application');
 assert.equal(o.provisionalOfficial.teacherItemLevelDirectSummativeCertified,false);
}
for(let i=0;i<3;i++){
 const c=p.candidates[i],id=cids[i],auth=rules.get(c.provisionalPrintedCode);
 assert.equal(c.candidateId,id);
 assert.equal(c.authoredIndependently,true);
 assert.equal(c.publisherOriginalStemAndAnswerNotCopied,true);
 assert.equal(c.candidateUnmodifiedFromExistingV255OrV262,true);
 assert.equal(c.notPublisherOriginalRepair,true);
 assert.equal(c.candidateOfficial.printedCode,auth.printedCode);
 assert.equal(c.candidateOfficial.assessment,auth.assessment);
 assert.equal(c.candidateOfficial.printedCognitive,auth.cognitive);
 assert.equal(c.candidateOfficial.frameworkPdfPage,auth.frameworkPdfPage);
 assert.equal(c.candidateOfficial.observedDemand,'Application');
 assert.equal(c.candidateOfficial.directAndCognitiveTeacherCertified,false);
 assert.deepEqual(Object.values(c.humanGates),['PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
 assert.ok(Object.values(c.humanEvidence).every(x=>x===null));
 assert.equal(c.teacherApprovedWorkedAnswer,false);
 assert.equal(c.independentSecondReviewerApproved,false);
 assert.equal(c.ownerScoredRelease,'HOLD');
 assert.equal(c.studentScored,false);
 if(i!==1){
  const v=v255.candidates.find(x=>x.candidateId===id);
  assert.ok(v&&v.release.approvedMarkingScheme===false);
  assert.equal(v.originalReviewId,c.linkedOriginalId);
  assert.equal(v.release.studentRelease,'HOLD');
  assert.equal(v.release.testBuilderImport,false);
  const m=v256.items.find(x=>x.candidateId===id);
  assert.ok(m&&m.release.candidateScored==='BLOCKED');
  assert.equal(m.assessment.directItemLevelSummativeCertification,false);
 }else{
  const v=v262.numerical83.proposedIndependentRealismImprovement;
  assert.equal(v.candidateId,id);assert.equal(v.sourceIndependent,true);
  assert.equal(v.relationToV255.includes('ADDITIONAL-SEPARATE-CANDIDATE'),true);
  assert.equal(v.release.studentScored,'BLOCKED');
  assert.equal(v.release.bankImport,false);
  assert.equal(v.model.impliedAmountKmoles>4&&v.model.impliedAmountKmoles<5,true);
 }
 if(i<2){
  assert.equal(c.linkedOriginalId,'numerical:8.3');
  assert.equal(c.candidateOfficial.printedCode,'P-11-C-03');
  assert.equal(auth.cognitive,'Application');
  assert.ok(Math.abs(c.deltaVolumeM3-100/273.15)<1e-12);
  assert.equal(Number(c.deltaVolumeM3.toFixed(2)),0.37);
 }else{
  assert.equal(c.linkedOriginalId,'numerical:8.4');
  assert.equal(c.candidateOfficial.printedCode,'P-11-C-23');
  assert.equal(auth.cognitive,'Knowledge');
  assert.equal(c.directFitStatus,'COGNITIVE-MISMATCH-NO-VERIFIED-DIRECT-APPLICATION-SLO');
  assert.ok(Math.abs(c.idealEfficiency-(1-400/600))<1e-12);
  assert.ok(Math.abs(c.heatFromHotJ*c.idealEfficiency-c.workByJ)<1e-12);
  assert.equal(c.workByJ+c.heatRejectedColdJ,c.heatFromHotJ);
  assert.equal(c.alternativeColdAbsorptionRequiresRefrigeratorWorkInputJ,300);
  assert.equal(c.alternativeForwardEngineRejects600JAtColdWorkJ,300);
 }
}
assert.equal(p.originals[0].provisionalOfficial.printedCode,'P-11-C-09');
assert.equal(rules.get('P-11-C-09').cognitive,'Understanding');
assert.equal(rules.get('P-11-C-16').cognitive,'Knowledge + Understanding');
function parseCsv(s){const rows=[];let row=[],cell='',q=false;for(let i=0;i<s.length;i++){let c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else q=false;}else cell+=c;}else if(c==='"')q=true;else if(c===','){row.push(cell);cell='';}else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else if(c!=='\r')cell+=c;}assert.equal(q,false);if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const rows=parseCsv(read('quality/unit08/unit08-v289-numericals83-84-three-candidates-human-approval-gates.csv'));
assert.equal(rows.length,31);
assert.deepEqual(rows[0],["original_id","review_lane","independent_candidate_id","publisher_page","scored_release_status","authentic_printed_slo_candidate","printed_cognitive_level","actual_item_demand","human_gate","teacher_review_required","decision","qualified_original_or_candidate_teacher","independent_science_reviewer","publisher_pdf_source_proof","conditional_science_model_proof","actual_official_full_outcome_proof","signed_complete_worked_answer_marks","owner_separate_scored_release_proof"]);
assert.equal(rows.slice(1).filter(x=>x[10]==='PENDING').length,25);
assert.equal(rows.slice(1).filter(x=>x[10]==='HOLD').length,5);
for(const o of p.originals){
 const a=rows.slice(1).filter(x=>x[0]===o.id&&x[1]==='ORIGINAL-PUBLISHER');
 assert.equal(a.length,6);assert.deepEqual(a.map(x=>x[8]),Object.keys(o.humanGates));
}
for(const c of p.candidates){
 const a=rows.slice(1).filter(x=>x[2]===c.candidateId);
 assert.equal(a.length,6);assert.deepEqual(a.map(x=>x[8]),Object.keys(c.humanGates));
}
for(const row of rows.slice(1)){
 assert.equal(row.length,18);assert.equal(row[3],'153');assert.ok(row[9].length>95);
 assert.deepEqual(row.slice(11),['','','','','','','']);
 assert.equal(row[10],row[8].endsWith('OwnerScoredRelease')?'HOLD':'PENDING');
 assert.ok(['SOURCE-BLOCKED','CANDIDATE-BLOCKED'].includes(row[4]));
}
for(const [key,value] of Object.entries(p.safety))if(typeof value==='boolean')assert.equal(value,true,'Safety invariant missing '+key);
assert.equal(p.safety.originalAndCandidateOwnerRelease,'HOLD');
assert.equal(p.safety.grade11Unit7And8Status,'planned');
assert.equal(p.safety.grade11Unit7And8Assessment,'not-published');
assert.equal(p.safety.grade11Unit7And8ScoredBankCount,0);
assert.equal(p.safety.grade11PinnedUnit1To6Mcqs,2250);
assert.equal(p.safety.resourceCatalogCount,59);
assert.deepEqual(bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=read('quality/unit08/unit08-v289-last-two-p0-numericals-science-slo-teacher-guide.md');
for(const phrase of ['V289','0.37 m³','200 J','300 J','~22.71 Pa','4.403 kmol','P-11-C-03','P-11-C-09','P-11-C-23','P-11-C-16','10/10','25 academic PENDING','2,250','59','V290',...cids])assert.ok(guide.includes(phrase),'Teacher guide missing '+phrase);
console.log('V289 PASS: all 10 source P0 first dossiers prepared but NONE signed; 2 original source holds and 3 independent alternatives remain unscored; 30 pending/HOLD decision gates; 2250 MCQs/59 resources unchanged.');
