#!/usr/bin/env node
'use strict';
// V279 ORIGINAL P1 comprehensive items 8.4 and 8.5. Conditional teacher-review
// physics and official item-SLO integrity only; NOT an approved publisher answer.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const packet=j('quality/unit08/unit08-v279-two-p1-comp84-85-process-engine-slo-no-keys.json');
const csv=read('quality/unit08/unit08-v279-two-p1-comp84-85-human-original-slo-review.csv');
const guide=read('quality/unit08/unit08-v279-two-p1-comp84-85-teacher-processes-engine-guide.md');
const v243=j('quality/unit08/unit08-v243-comprehensive01-04-review-no-answers.json');
const v244=j('quality/unit08/unit08-v244-comprehensive05-07-review-no-answers.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v278=j('quality/unit08/unit08-v278-two-p1-short813-comp82-thermos-gaslaws-slo-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function parseCSV(s){let row=[],cell='',q=false;const out=[];for(let i=0;i<s.length;i++){const c=s[i];
 if(q){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
 else if(c==='"')q=true;else if(c===','){row.push(cell);cell=''}
 else if(c==='\n'){row.push(cell);out.push(row);row=[];cell=''}
 else if(c!=='\r')cell+=c;
}assert.equal(q,false);if(row.length||cell){row.push(cell);out.push(row)}return out;}
const ids=['comprehensive:8.4','comprehensive:8.5'],nums=['8.4','8.5'];
const codes=['P-11-C-08','P-11-C-13'],cognitives=['Knowledge + Understanding + Application','Knowledge'];
const officialByCode=new Map(v224.officialFramework.slos.map(s=>[s.printedCode,s]));
assert.equal(packet.schema,'psn-grade11-unit08-v279-original-p1-comprehensive84-85-processes-engine-source-slo-holds');
assert.equal(packet.version,'V279');
assert.equal(packet.provenance.originalNbfTextbookSha256,v224.originalTextbook.sha256);
assert.equal(packet.provenance.originalNbfBookActualPagesReopenedV279,false);
assert.equal(packet.provenance.qualifiedTeacherScienceAndDirectSloHumanSignoffReceived,false);
const progress=packet.progress;
assert.equal(progress.originalNbfUnit8EndExerciseTotal,50);
assert.equal(progress.originalP1Items,21);
assert.deepEqual(progress.earlierP1DeskItemIds,[
 'mcq:7','mcq:8','mcq:13','mcq:17','mcq:18','short:8.5',
 'short:8.7','short:8.8','short:8.9','short:8.10','short:8.13','comprehensive:8.2'
]);
assert.deepEqual([...v278.progress.priorOriginalP1ItemIds,...v278.progress.currentOriginals],progress.earlierP1DeskItemIds);
assert.deepEqual(progress.newP1DeskItemIds,ids);
assert.equal(progress.cumulativeOriginalP1DeskDossiers,14);
assert.equal(progress.remainingOriginalP1NoDedicatedDeskDossier,7);
assert.equal(progress.earlierP2PreliminaryScienceDossiers,11);
assert.equal(progress.earlierP3PreliminaryStandardDossiers,8);
assert.equal(progress.allP0SourceHeldOriginals,10);
assert.equal(progress.separateIndependentDraftAlternativesUnapproved,14);
assert.equal(progress.originalTeacherApprovedKeys,0);
assert.equal(progress.originalSloCognitiveIndividualTeacherCertifications,0);
assert.equal(progress.originalScoredOwnerReleasedQuestions,0);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(packet.items.map(x=>x.id),ids);
for(let i=0;i<2;i++){
 const id=ids[i],num=nums[i],item=packet.items[i],prior=(i===0?v243:v244).items.find(x=>x.sourceNumber===num);
 const original=v249.entries.find(x=>x.id===id),queue=v264.items.find(x=>x.id===id),slo=officialByCode.get(codes[i]);
 assert.ok(prior&&original&&queue&&slo,'Missing exact original source framework record: '+id);
 assert.equal(queue.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(original.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(original.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(original.compulsorySolutionQualification,true);
 assert.equal(original.compulsorySloOrCognitiveAdjudication,true);
 assert.equal(original.approvedAnswerOrMarkingScheme,false);assert.equal(original.studentRelease,'HOLD');
 assert.equal(prior.studentRelease,'HOLD');assert.equal(prior.teacherScienceApproval,'PENDING');
 assert.equal(prior.teacherSloApproval,'PENDING');assert.equal(prior.approvedTeacherMarkingScheme,false);
 assert.equal(item.publisherOriginalExerciseNumber,num);
 assert.equal(item.publisherOriginalCategory,'comprehensive');
 assert.deepEqual(item.originalPrintedPages,[152]);
 assert.equal(item.sourceReviewFile,original.priorReviewFile);
 assert.equal(item.sourceOriginalTopic,original.topic);
 assert.equal(item.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 const src=item.sourceStatus;
 assert.equal(src.priorPublisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(src.originalPublisherStemRepairOrExclusionRequired,false);
 assert.equal(src.compulsoryTeacherQualifiedScienceReview,true);
 assert.equal(src.compulsoryDirectSummativeOrCognitiveReview,true);
 assert.equal(src.presentationCompletenessRequirement,original.presentationCompletenessRequirement);
 assert.equal(src.priorSourceReason,original.sourceReasonReference);
 assert.deepEqual(src.originalSourceFlags,original.priorSourceFlags);
 assert.equal(src.originalNbfPageVisuallyReopenedInV279,false);
 assert.equal(src.originalExerciseTextAndOriginalAnswersNotTranscribed,true);
 assert.equal(src.actualOriginalStemAndFigureTeacherProof,'PENDING');
 const code=item.officialPrintedCandidate;
 assert.equal(code.authenticCode,codes[i]);
 assert.equal(code.authenticDescription,slo.displayShortDescription);
 assert.equal(code.officialAssessment,'Summative');
 assert.equal(code.officialPrintedCognitive,cognitives[i]);
 assert.equal(code.officialPrintedCognitive,slo.cognitive);
 assert.equal(code.officialFrameworkPrintedPage,13);
 assert.equal(code.originalObservedCognitive,'Understanding');
 assert.equal(code.priorDirectSummativeFit,'PROVISIONAL-CANDIDATE');
 assert.equal(code.directOriginalQuestionFitHumanApproved,false);
 assert.equal(code.cognitiveLevelCompatibilityHumanApproved,false);
 assert.equal(code.isAuthoritativePrintedCandidateButNotApprovedOriginalItemMapping,true);
 assert.equal(code.originalScoredRelease,'HOLD');
 assert.equal(item.secondaryPrintedOutcomeForContext,prior.additionalCandidateSlo||null);
 assert.equal(item.conditionalAcademicScience.teacherOriginalAnswerApproval,'PENDING');
 assert.equal(item.conditionalAcademicScience.publisherOriginalQuestionNewlyInspected,false);
 assert.equal(item.conditionalAcademicScience.publishedSourceAnswer,false);
 assert.ok(item.conditionalAcademicScience.teacherOnlyScientificChecks.length>=8);
 assert.ok(item.conditionalAcademicScience.modelEquations.length>=4);
 assert.deepEqual(item.qualifiedTeacherChoices.map(x=>x.choice),['RETAIN-ORIGINAL-UNSCORED','CERTIFY-AUTHENTIC-DIRECT-SUMMATIVE','STRICT-SCORED-EXCLUDE']);
 assert.ok(item.qualifiedTeacherChoices.every(x=>x.humanStatus==='PENDING'));
 const h=item.humanAcademicGates;
 for(const key of ['sourceOriginalStemSubpartsDiagramConfirmed','independentScienceAssumptionsAndSigns','originalDirectAuthenticPrintedSummativeScope','originalObservedVsPrintedCognitiveLevel','qualifiedTeacherOriginalAnswerRubricDisposition'])assert.equal(h[key],'PENDING');
 for(const key of ['teacherName','teacherDate','sourceNbfPageProof','officialFullPrintedFrameworkEvidence','signedOriginalAnswerAndMarks'])assert.equal(h[key],null);
 assert.equal(h.independentOwnerScoredStudentRelease,'HOLD');
 assert.deepEqual(item.scoredStudentHolds,{originalPublisherTextEdited:false,originalRequiredSubpartOrFigureDropped:false,originalCorrectAnswerOrMarkingApproved:false,originalOfficialSloAndCognitiveTeacherCertified:false,originalSourceItemIncludedInTestBuilder:false,ownerPermission:'HOLD'});
}
const q4=packet.items[0],q5=packet.items[1];
assert.deepEqual(q4.conditionalAcademicScience.printedSubpartOrderMustRemain,['a','b','c','d']);
assert.deepEqual(q4.conditionalAcademicScience.originalRequestedParts.map(x=>x.part),['a','b','c','d']);
assert.deepEqual(q4.conditionalAcademicScience.originalRequestedParts.map(x=>x.name),
 ['Isothermal process','Isobaric process','Adiabatic process','Isochoric process']);
assert.deepEqual(v243.items.find(x=>x.sourceNumber==='8.4').subparts,['a','b','c','d']);
assert.deepEqual(v243.items.find(x=>x.sourceNumber==='8.4').partLabels,
 ['Isothermal process','Isobaric process','Adiabatic process','Isochoric process']);
assert.deepEqual(v249.entries.find(x=>x.id==='comprehensive:8.4').originalSubparts,['a','b','c','d']);
assert.equal(q4.secondaryPrintedOutcomeForContext,'P-11-C-10');
assert.equal(q5.secondaryPrintedOutcomeForContext,null);
assert.deepEqual(q5.conditionalAcademicScience.sourceCoveragePages,[140,141]);
assert.match(q5.conditionalAcademicScience.noteOnFigure,/Figure 8.14/);
assert.match(q5.conditionalAcademicScience.teacherOnlyScientificChecks.join(' '),/KNOWLEDGE/);
assert.match(q5.conditionalAcademicScience.teacherOnlyScientificChecks.join(' '),/UNDERSTANDING/);
const dV=0.004,P=125000,QH=800,QC=300;
const isobaricWork=P*dV;
assert.equal(isobaricWork,500,'Synthetic isobaric P ΔV work demonstration, not source original.');
assert.equal(QH-QC,500,'Synthetic heat-engine cycle work.');
assert.equal((QH-QC)/QH,0.625,'Synthetic cycle efficiency.');
assert.equal(QH-QC-(QH-QC),0,'Synthetic full-cycle ΔU=0.');
assert.equal(0*P,0,'Isochoric P ΔV boundary work for zero volume change.');
const rows=parseCSV(csv),head=['original_id','printed_page','authentic_candidate_printed_slo','official_cognitive_label','observed_original_cognitive','human_gate','original_source_science_framework_evidence_needed','gate_status','qualified_reviewer','review_date','verified_source_stem_subparts_figure','independent_physics_qualification','authentic_direct_slo_and_cognitive_proof','signed_original_answer_and_marks','owner_student_scored_release'];
assert.equal(rows.length,13);assert.deepEqual(rows[0],head);
const gateNames=['full_original_source','independent_boundary_physics','authenticate_official_direct_summative','observed_vs_official_cognitive','original_teacher_answer_rubric_disposition','owner_scored_student_release'];
for(let i=0;i<2;i++){
 const itemRows=rows.slice(1).filter(x=>x[0]===ids[i]);
 assert.equal(itemRows.length,6);assert.deepEqual(itemRows.map(x=>x[5]),gateNames);
 for(const row of itemRows){
  assert.equal(row.length,15);assert.equal(row[1],'152');
  assert.equal(row[2],codes[i]);assert.equal(row[3],cognitives[i]);
  assert.equal(row[4],'Understanding');
  assert.ok(row[6].length>70);
  assert.equal(row[7],row[5]==='owner_scored_student_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(packet.unsignedReviewWorksheet,'quality/unit08/unit08-v279-two-p1-comp84-85-human-original-slo-review.csv');
for(const [key,value] of Object.entries(packet.protections))if(typeof value==='boolean')assert.equal(value,true,'Strict original scored hold '+key);
assert.equal(packet.protections.unit7and8PortalStatus,'planned');
assert.equal(packet.protections.unit7and8AssessmentStatus,'not-published');
assert.equal(packet.protections.unit7and8ScoredOriginalQuestionBankCount,0);
assert.equal(packet.protections.pinnedPublicGrade11Unit1to6MCQs,2250);
assert.equal(packet.protections.originalPortalLearningResources,59);
assert.equal(packet.protections.ownerOriginalScoredStudentRelease,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((sum,n)=>sum+n,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V279','Comprehensive 8.4','Comprehensive 8.5','P-11-C-08','P-11-C-13','Knowledge','Understanding','Figure 8.14','isothermal','isobaric','adiabatic','isochoric','14/21','7 P1','2,250','59','V280'])assert.ok(guide.toLowerCase().includes(token.toLowerCase()),'Teacher source guide missing '+token);
console.log('V279 PASS: original Comprehensive8.4 source four parts (a-d), Comprehensive8.5 heat-engine full-cycle and printed P-11-C-13 Knowledge vs observed Understanding strict holds, 12 unsigned review gates and pinned student safeguards.');
