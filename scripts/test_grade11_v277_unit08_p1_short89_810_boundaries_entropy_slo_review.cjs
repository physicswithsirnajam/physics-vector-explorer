#!/usr/bin/env node
'use strict';
// V277 — source-original P1 Short8.9/8.10: conditional First Law, entropy
// boundary science and original official Summative item mapping remain unsigned.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const packet=j('quality/unit08/unit08-v277-two-p1-short89-810-system-entropy-slo-review-no-keys.json');
const csv=read('quality/unit08/unit08-v277-two-p1-short89-810-human-science-slo-review.csv');
const guide=read('quality/unit08/unit08-v277-two-p1-short89-810-teacher-system-entropy-guide.md');
const source=j('quality/unit08/unit08-v242-short09-13-review-no-answers.json');
const triage=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const ledger=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const official=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const previous=j('quality/unit08/unit08-v276-two-p1-short87-88-pv-curves-rate-slo-review-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function parseCSV(s){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<s.length;i++){const c=s[i];
  if(quoted){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c;}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
  else if(c!=='\r')cell+=c;
 }
 assert.equal(quoted,false);if(row.length||cell){row.push(cell);rows.push(row)}return rows;
}
const ids=['short:8.9','short:8.10'],nums=['8.9','8.10'],codes=['P-11-C-08','P-11-C-16'];
const cognitive=['Knowledge + Understanding + Application','Knowledge + Understanding'];
const outcomeByCode=new Map(official.officialFramework.slos.map(x=>[x.printedCode,x]));
assert.equal(packet.schema,'psn-grade11-unit08-v277-p1-short89-810-boundary-entropy-slo-unapproved');
assert.equal(packet.version,'V277');
assert.equal(packet.provenance.originalNbfTextbookSha256,official.originalTextbook.sha256);
assert.equal(packet.provenance.actualOriginalPdfPage152FreshlyRead,false);
assert.equal(packet.provenance.independentQualifiedOriginalTeacherScienceSloSignoff,false);
const progress=packet.progress;
assert.equal(progress.originalAllUnit8EndExercises,50);
assert.equal(progress.originalP1PriorityTotal,21);
assert.deepEqual(progress.previousP1DeskItemIds,[
 'mcq:7','mcq:8','mcq:13','mcq:17','mcq:18','short:8.5','short:8.7','short:8.8'
]);
assert.deepEqual([...previous.counts.previouslyDraftedP1Ids,...previous.counts.currentP1Ids],progress.previousP1DeskItemIds);
assert.deepEqual(progress.newP1Ids,ids);
assert.equal(progress.cumulativeP1PreliminaryReviewPackets,10);
assert.equal(progress.remainingP1WithNoDedicatedReviewPacket,11);
assert.equal(progress.preliminaryP2ScienceReviewPackets,11);
assert.equal(progress.preliminaryP3StandardReviewPackets,8);
assert.equal(progress.sourceHeldOriginalP0Count,10);
assert.equal(progress.independentAlternativeDraftsStillUnsigned,14);
assert.equal(progress.teacherApprovedOriginalKeys,0);
assert.equal(progress.originalItemDirectSloCognitiveTeacherCertifications,0);
assert.equal(progress.originalOwnerScoredStudentQuestionsReleased,0);
assert.equal(ledger.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(packet.items.map(x=>x.id),ids);
for(let i=0;i<ids.length;i++){
 const id=ids[i],number=nums[i],item=packet.items[i];
 const prior=source.items.find(x=>x.sourceNumber===number);
 const o=triage.entries.find(x=>x.id===id);
 const a=ledger.items.find(x=>x.id===id);
 const f=outcomeByCode.get(codes[i]);
 assert.ok(prior&&o&&a&&f,id);
 assert.equal(a.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(item.id,id);
 assert.equal(item.originalPrintedNumber,number);
 assert.equal(item.originalCategory,'short');
 assert.deepEqual(item.originalPrintedPages,[152]);
 assert.equal(o.topic,item.topic);
 assert.equal(item.originalSourceAudit,'quality/unit08/unit08-v242-short09-13-review-no-answers.json');
 assert.equal(item.priority,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 const integrity=item.originalSourceEvidence;
 assert.equal(integrity.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(integrity.sourceRepairRequired,false);
 assert.equal(integrity.teacherScienceQualificationRequired,true);
 assert.equal(integrity.mandatorySloOrCognitiveReview,true);
 assert.equal(integrity.priorReason,o.sourceReasonReference);
 assert.equal(integrity.originalPublisherStemNotCopied,true);
 assert.equal(integrity.originalSourceHasNotBeenReopenedForV277,true);
 assert.equal(integrity.sourceExactFullQuestionAndSubpartsHumanVerified,'PENDING');
 assert.equal(prior.candidateSummativeSlo,codes[i]);
 assert.equal(prior.observedCognitive,'Understanding');
 assert.equal(prior.compulsoryExplanationBeforeAssessedUse,true);
 assert.equal(prior.compulsoryMappingReview,true);
 assert.equal(prior.teacherScienceApproval,'PENDING');
 assert.equal(prior.teacherSloApproval,'PENDING');
 assert.equal(prior.approvedTeacherMarkingScheme,false);
 assert.equal(prior.studentRelease,'HOLD');
 assert.equal(o.approvedAnswerOrMarkingScheme,false);
 assert.equal(o.studentRelease,'HOLD');
 const printed=item.officialPrintedSloCandidate;
 assert.equal(printed.printedCode,f.printedCode);
 assert.equal(printed.printedDescription,f.displayShortDescription);
 assert.equal(printed.assessment,'Summative');
 assert.equal(printed.printedCognitive,cognitive[i]);
 assert.equal(printed.printedCognitive,f.cognitive);
 assert.equal(printed.frameworkPdfPage,13);
 assert.equal(printed.originalObservedCognitive,'Understanding');
 assert.equal(printed.originalPreviousDirectness,'PROVISIONAL-CANDIDATE');
 assert.equal(printed.originalPrintedCodeHumanVerifiedFromPriorV224,true);
 assert.equal(printed.sourceSpecificDirectSloFit,'PROVISIONAL-REQUIRES-HUMAN-ORIGINAL-ITEM-JUDGMENT');
 assert.equal(printed.teacherApprovedOriginalItemMapping,false);
 assert.equal(printed.strictScoredRelease,'HOLD');
 assert.equal(item.secondaryPriorSourceCandidate,prior.additionalCandidateSlo||null);
 const physics=item.conditionalTeacherPhysics;
 assert.ok(physics.conditionalPhysicalCore.length>130);
 assert.equal(physics.teacherChecks.length,8);
 assert.ok(physics.teacherChecks.every(t=>t.length>100));
 assert.ok(physics.modelEquations.length>=4);
 assert.equal(physics.sourceQuestionFreshlyRead,false);
 assert.equal(physics.originalFinalAnswerProvided,false);
 assert.equal(physics.approvedHumanPhysics,'PENDING');
 assert.deepEqual(item.teacherReviewChoices.map(x=>x.option),['SOURCE-UNSCORED','AUTHENTIC-SUMMATIVE-DIRECT','STRICT-HOLD']);
 assert.ok(item.teacherReviewChoices.every(x=>x.teacherDecision==='PENDING'));
 const human=item.humanReviewGates;
 for(const k of ['exactSourceOriginalAndAllSubparts','correctBoundaryThermalPhysics','originalDirectPrintedSummativeScope','originalObservedVsOfficialCognitive','independentTeacherOriginalSolutionAndRubric'])assert.equal(human[k],'PENDING');
 for(const k of ['reviewer','reviewDate','originalPdfPageEvidence','officialFrameworkPageEvidence','teacherSignedOriginalAnswer'])assert.equal(human[k],null);
 assert.equal(human.separateOwnerScoredStudentRelease,'HOLD');
 assert.deepEqual(item.sourceAndStudentRelease,{originalQuestionAltered:false,originalStudentAnswerPublished:false,newScoredBankItemsAdded:false,originalMarksApproved:false,originalSloApproved:false,ownerPermission:'HOLD'});
}
assert.equal(packet.items[0].secondaryPriorSourceCandidate,null);
assert.equal(packet.items[1].secondaryPriorSourceCandidate,'P-11-C-14');
const rev=outcomeByCode.get('P-11-C-14');
assert.equal(rev.assessment,'Summative');
assert.equal(rev.cognitive,'Understanding');
assert.ok(packet.items[0].conditionalTeacherPhysics.teacherChecks.some(x=>/nonequilibrium irreversible transient/i.test(x)));
assert.ok(packet.items[0].conditionalTeacherPhysics.teacherChecks.some(x=>/net boundary work W_by=0/i.test(x)));
assert.ok(packet.items[1].conditionalTeacherPhysics.teacherChecks.some(x=>/working-fluid ΔS remains zero/i.test(x)));
assert.ok(packet.items[1].conditionalTeacherPhysics.teacherChecks.some(x=>/ΔS_total>0/i.test(x)));
const arbitraryIdealGasU=i=>i*n=>1.5*n*8.314462618*310;
const n=2,T=310,R=8.314462618;
const Ubefore=1.5*n*R*T,Uafter=1.5*n*R*T;
assert.equal(Uafter-Ubefore,0,'synthetic zero-work adiabatic ideal gas free-expansion endpoint check');
const QH=500,TH=500,TC=300,QC=QH*TC/TH;
const hotS=-QH/TH,coldS=QC/TC;
assert.equal(hotS,-1);
assert.equal(coldS,1);
assert.equal(hotS+coldS,0,'synthetic reversible Carnot reservoir entropy balance only');
const irregularQC=350;
assert.ok(-QH/TH+irregularQC/TC>0,'synthetic irreversible composite entropy generation');
const rows=parseCSV(csv);
assert.equal(rows.length,13);
assert.deepEqual(rows[0],['original_id','source_pages','authentic_candidate_printed_slo','official_printed_cognitive','observed_original_cognitive','human_gate','teacher_evidence_and_review_requirement','review_status','qualified_reviewer','review_date','exact_nbf_source_page_evidence','independent_boundary_physics_evidence','authenticated_direct_slo_cognitive_judgement','teacher_signed_original_solution_marks','owner_scored_release_evidence']);
const gates=['original_source_complete','system_boundary_and_physics','authentic_direct_summative_slo','observed_vs_printed_cognitive','teacher_source_answer_and_rubric','owner_separate_scored_student_release'];
for(let i=0;i<ids.length;i++){
 const itemRows=rows.slice(1).filter(x=>x[0]===ids[i]);
 assert.equal(itemRows.length,6);
 assert.deepEqual(itemRows.map(x=>x[5]),gates);
 for(const row of itemRows){
  assert.equal(row.length,15);
  assert.equal(row[1],'152');
  assert.equal(row[2],codes[i]);
  assert.equal(row[3],cognitive[i]);
  assert.equal(row[4],'Understanding');
  assert.ok(row[6].length>80);
  assert.equal(row[7],row[5]==='owner_separate_scored_student_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(packet.humanReviewWorksheet,'quality/unit08/unit08-v277-two-p1-short89-810-human-science-slo-review.csv');
for(const [key,value] of Object.entries(packet.protections))if(typeof value==='boolean')assert.equal(value,true,'Academic lock '+key);
assert.equal(packet.protections.grade11Unit7and8Status,'planned');
assert.equal(packet.protections.grade11Unit7and8AssessmentStatus,'not-published');
assert.equal(packet.protections.grade11Unit7and8ApprovedScoredMcqs,0);
assert.equal(packet.protections.pinnedGrade11Unit1to6Mcqs,2250);
assert.equal(packet.protections.pinnedCatalogResourceCount,59);
assert.equal(packet.protections.ownerOriginalStudentScoredRelease,'HOLD');
const counts=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const s of ['V277','Short 8.9','Short 8.10','P-11-C-08','P-11-C-16','P-11-C-14','reversible','irreversible','reservoir','11 P1','2,250','59','V278'])assert.ok(guide.includes(s),'Guide must state '+s);
console.log('V277 PASS: original Short8.9 isolated ideal-gas free expansion endpoint versus path and Short8.10 cyclic working-fluid/hot-cold reservoir entropy boundaries with authentic provisional printed SLOs; 12 unsigned teacher gates; 10/21 P1 drafts and 2250+59 student locks.');
