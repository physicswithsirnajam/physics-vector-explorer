#!/usr/bin/env node
'use strict';
// V276 first-pass ORIGINAL P1 Short8.7/8.8 science and Summative item-fit QA only.
// Human source inspection, original teacher answers, and owner release remain PENDING/HOLD.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const packet=j('quality/unit08/unit08-v276-two-p1-short87-88-pv-curves-rate-slo-review-no-keys.json');
const csv=read('quality/unit08/unit08-v276-two-p1-short87-88-human-slo-review.csv');
const guide=read('quality/unit08/unit08-v276-two-p1-short87-88-teacher-physics-slo-guide.md');
const prior=j('quality/unit08/unit08-v241-short05-08-review-no-answers.json');
const triage=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const ledger=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const official=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const previous=j('quality/unit08/unit08-v275-two-p1-mcq18-short85-thermal-gas-slo-review-no-keys.json');
const bank=j('question-bank/manifest.json');
const catalog=j('portal/learning-catalog.json');
function parseCSV(s){const rows=[];let row=[],cell='',q=false;for(let i=0;i<s.length;i++){
 const c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c;}
 else if(c==='"')q=true;else if(c===','){row.push(cell);cell='';}
 else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
 else if(c!=='\r')cell+=c;
}assert.equal(q,false);if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const ids=['short:8.7','short:8.8'],nums=['8.7','8.8'];
const slo=official.officialFramework.slos.find(x=>x.printedCode==='P-11-C-10');
assert.ok(slo);
assert.equal(slo.displayShortDescription,'Constant-temperature pressure-volume graph');
assert.equal(slo.assessment,'Summative');
assert.equal(slo.cognitive,'Application');
assert.equal(slo.frameworkPdfPage,13);
assert.equal(packet.schema,'psn-grade11-unit08-v276-p1-short87-88-adiabatic-isothermal-rate-holds-no-keys');
assert.equal(packet.version,'V276');
assert.equal(packet.provenance.grade11TextbookSha256,official.originalTextbook.sha256);
assert.equal(packet.provenance.originalNbfPdfReopenedForV276,false);
assert.equal(packet.provenance.independentHumanTeacherSourceAndSloEvidenceProvided,false);
assert.equal(packet.counts.originalUnit8Exercises,50);
assert.equal(packet.counts.originalP1Queue,21);
assert.deepEqual(packet.counts.previouslyDraftedP1Ids,['mcq:7','mcq:8','mcq:13','mcq:17','mcq:18','short:8.5']);
assert.deepEqual([...previous.counts.previousP1PacketIds,...previous.counts.newP1PacketIds],packet.counts.previouslyDraftedP1Ids);
assert.deepEqual(packet.counts.currentP1Ids,ids);
assert.equal(packet.counts.cumulativeP1DeskReviewDossiers,8);
assert.equal(packet.counts.remainingP1WithoutDedicatedDossier,13);
assert.equal(packet.counts.priorP2TeacherSciencePreliminaryDrafts,11);
assert.equal(packet.counts.priorP3TeacherStandardPreliminaryDrafts,8);
assert.equal(packet.counts.originalSourceHeldP0,10);
assert.equal(packet.counts.independentAlternativesStillUnsigned,14);
assert.equal(packet.counts.originalTeacherApprovedAnswerKeys,0);
assert.equal(packet.counts.itemLevelOfficialSloCertified,0);
assert.equal(packet.counts.originalOwnerScoredStudentQuestions,0);
assert.equal(ledger.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(packet.items.map(x=>x.id),ids);
for(const [i,id] of ids.entries()){
 const item=packet.items[i],n=nums[i],original=triage.entries.find(x=>x.id===id);
 const p=prior.items.find(x=>x.sourceNumber===n);
 const a=ledger.items.find(x=>x.id===id);
 assert.ok(original&&p&&a,'Missing original audit '+id);
 assert.equal(a.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(original.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(original.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(original.compulsorySolutionQualification,true);
 assert.equal(original.compulsorySloOrCognitiveAdjudication,true);
 assert.equal(original.studentRelease,'HOLD');
 assert.equal(original.approvedAnswerOrMarkingScheme,false);
 assert.equal(p.teacherScienceApproval,'PENDING');
 assert.equal(p.teacherSloApproval,'PENDING');
 assert.equal(p.studentRelease,'HOLD');
 assert.equal(p.approvedTeacherMarkingScheme,false);
 assert.equal(item.originalPrintedNumber,n);
 assert.equal(item.sourceType,'original NBF Grade XI Unit8 end-exercise short-response item');
 assert.deepEqual(item.originalPrintedPages,[152]);
 assert.equal(item.originalTopic,original.topic);
 assert.equal(item.previousAuditFile,'quality/unit08/unit08-v241-short05-08-review-no-answers.json');
 assert.equal(item.actualTextbookSourceNewlyReopened,false);
 assert.equal(item.originalQuestionTextReproduced,false);
 const si=item.sourcePreservation;
 assert.equal(si.publisherStemStatus,original.publisherStemStatus);
 assert.equal(si.noCompulsoryOriginalStemRepair,true);
 assert.equal(si.qualifiedTeacherExplanationRequired,true);
 assert.equal(si.compulsorySloAndCognitiveAdjudication,true);
 assert.equal(si.previousSourceReason,original.sourceReasonReference);
 assert.deepEqual(si.previousSourceFlags,original.priorSourceFlags);
 assert.equal(si.actualFullSourceQuestionTeacherVerified,'PENDING');
 const f=item.officialPrintedCandidate;
 assert.equal(f.code,i===0?'P-11-C-10':null);
 assert.equal(f.assessment,i===0?'Summative':null);
 assert.equal(f.printedCognitive,i===0?'Application':null);
 assert.equal(f.frameworkPage,i===0?13:null);
 assert.equal(f.observedOriginalCognitive,'Understanding');
 assert.equal(f.previousDirectMapping,i===0?'PROVISIONAL-CANDIDATE':'NOT-ESTABLISHED');
 assert.equal(f.mismatch,i===0?'PRINTED-APPLICATION-OUTCOME-ISOTHERM-ONLY-VERSUS-ORIGINAL-UNDERSTANDING-COMPARATIVE-ADIABAT':'NO-CONFIRMED-DIRECT-SUMMATIVE-RATE-OF-PROCESS-SLO');
 assert.equal(f.directnessCertified,false);
 assert.equal(f.cognitiveFitCertified,false);
 assert.equal(f.strictScoredRelease,'HOLD');
 const sci=item.scienceTeacherOnly;
 assert.ok(sci.proposition.length>100);
 assert.ok(sci.modelAssumptions.length>=6);
 assert.ok(sci.conditionalEquations.length>=3);
 assert.equal(sci.sourceAnswerApproval,'PENDING');
 assert.equal(sci.sourceFigureReplicated,false);
 assert.equal(sci.originalNumericalAnswerProvided,false);
 assert.ok(sci.officialSloRisk.length>100);
 assert.deepEqual(item.decisionCandidates.map(x=>x.status),['PENDING','PENDING','PENDING']);
 assert.equal(item.humanReviews.actualSourceQuestionAndConditions,'PENDING');
 assert.equal(item.humanReviews.modelAssumptionsAndIndependentPhysics,'PENDING');
 assert.equal(item.humanReviews.directAuthenticPrintedSummativeSlo,'PENDING');
 assert.equal(item.humanReviews.observedVsPrintedCognitive,'PENDING');
 assert.equal(item.humanReviews.sourceFaithfulOriginalTeacherAnswerAndDisposition,'PENDING');
 for(const k of ['reviewer','date','sourcePageEvidence','frameworkPageEvidence','approvedRubric'])assert.equal(item.humanReviews[k],null);
 assert.equal(item.humanReviews.separateOwnerStudentScoredRelease,'HOLD');
 assert.deepEqual(item.release,{originalTextEdited:false,sourceOptionOrSubpartRemoved:false,teacherOriginalAnswerApproved:false,originalDirectSloApproved:false,studentQuestionImported:false,ownerScoredPermission:'HOLD'});
}
const seven=packet.items[0],eight=packet.items[1];
assert.equal(seven.officialPrintedCandidate.description,slo.displayShortDescription);
assert.equal(prior.items.find(x=>x.sourceNumber==='8.7').additionalCandidateSlo,'P-11-C-08');
assert.equal(eight.officialPrintedCandidate.code,null);
assert.deepEqual(eight.sourcePreservation.previousSourceFlags,['SHORT-8.8']);
assert.ok(eight.scienceTeacherOnly.modelAssumptions.some(x=>/slow.+adiabatic/i.test(x)));
assert.ok(eight.scienceTeacherOnly.modelAssumptions.some(x=>/NOT speed by itself|rate does not force heat flow/i.test(x)));
assert.ok(eight.scienceTeacherOnly.modelAssumptions.some(x=>/thermal.+boundary/i.test(x)));
assert.ok(seven.scienceTeacherOnly.modelAssumptions.some(x=>/SAME positive pressure and volume/i.test(x)));
assert.ok(seven.scienceTeacherOnly.conditionalEquations.some(x=>x.includes('γ=Cp/Cv>1')));
const P=200000,V=0.008,gamma=1.4;
const slopeIso=-P/V,slopeAd=-gamma*P/V;
assert.equal(slopeIso,-25000000);
assert.equal(slopeAd,-35000000);
assert.ok(Math.abs(slopeAd)>Math.abs(slopeIso)&&slopeAd<slopeIso);
assert.ok(slopeAd<0&&slopeIso<0);
const rows=parseCSV(csv);
assert.equal(rows.length,13);
assert.deepEqual(rows[0],['original_item_id','printed_page','verified_candidate_printed_slo','printed_cognitive','observed_original_cognitive','human_gate','original_teacher_evidence_instruction','review_status','independent_reviewer','review_date','exact_nbf_source_question_evidence','independent_physics_model_evidence','genuine_official_slo_cognitive_decision','teacher_approved_original_solution_marks','owner_scored_release_evidence']);
const gates=['original_publisher_stem_and_context','independent_scientific_conditions','authentic_direct_summative_outcome','cognitive_item_and_printed_framework','qualified_source_answer_and_teacher_disposition','separate_owner_student_scored_publication'];
for(const [i,id] of ids.entries()){
 const r=rows.slice(1).filter(x=>x[0]===id);assert.equal(r.length,6);
 assert.deepEqual(r.map(x=>x[5]),gates);
 for(const row of r){
  assert.equal(row.length,15);
  assert.equal(row[1],'152');
  assert.equal(row[2],i===0?'P-11-C-10':'NO-VERIFIED-DIRECT-SUMMATIVE-SLO');
  assert.equal(row[3],i===0?'Application':'NOT-ESTABLISHED');
  assert.equal(row[4],'Understanding');
  assert.ok(row[6].length>90);
  assert.equal(row[7],row[5]==='separate_owner_student_scored_publication'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(packet.humanReviewWorksheet,'quality/unit08/unit08-v276-two-p1-short87-88-human-slo-review.csv');
const prot=packet.protections;
for(const [key,value] of Object.entries(prot))if(typeof value==='boolean')assert.equal(value,true,'Original scored source lock '+key);
assert.equal(prot.units7and8Status,'planned');
assert.equal(prot.units7and8AssessmentStatus,'not-published');
assert.equal(prot.units7and8ScoredQuestionCount,0);
assert.equal(prot.pinnedUnit1to6PublicMcqs,2250);
assert.equal(prot.portalLearningResources,59);
assert.equal(prot.ownerStudentOriginalRelease,'HOLD');
const counts=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){
 const x=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===unit);
 assert.equal(x.status,'planned');assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);assert.deepEqual(x.resourceIds,[]);
}
for(const token of ['V276','Short 8.7','Short 8.8','P-11-C-10','Application','Understanding','adiabat','isotherm','same','slow','fast','13 P1','2,250','59','V277'])assert.ok(guide.toLowerCase().includes(token.toLowerCase()),'Teacher guide missing '+token);
console.log('V276 PASS: source original short8.7 same-state reversible ideal gas slopes and exact P-11-C-10 Application vs Understanding risk; short8.8 no verified direct rate SLO, 12 unsigned human gates, preserved 2250 MCQs/59 portal resources.');
