#!/usr/bin/env node
'use strict';
// V273 first P1: honest official printed Knowledge-vs-Application mismatch,
// conditional Carnot model checks and all unsigned teacher/owner source release holds.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const packet=json('quality/unit08/unit08-v273-two-p1-original-mcq07-08-carnot-slo-cognitive-review-no-keys.json');
const csv=read('quality/unit08/unit08-v273-two-p1-original-mcq-carnot-slo-human-review.csv');
const guide=read('quality/unit08/unit08-v273-two-p1-original-mcq-carnot-slo-teacher-guide.md');
const v238=json('quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=json('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v272=json('quality/unit08/unit08-v272-last-p2-original-numerical89-work-pv-teacher-review-no-key.json');
const bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
function csvLines(s){
 const rows=[];let row=[],cell='',quote=false;
 for(let i=0;i<s.length;i++){
  const ch=s[i];
  if(quote){if(ch==='"'){if(s[i+1]==='"'){cell+='"';i++}else quote=false}else cell+=ch;}
  else if(ch==='"')quote=true;
  else if(ch===','){row.push(cell);cell='';}
  else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
  else if(ch!=='\r')cell+=ch;
 }
 assert.equal(quote,false,'Invalid unclosed CSV quote');
 if(row.length||cell){row.push(cell);rows.push(row)}
 return rows;
}
const ids=['mcq:7','mcq:8'];
assert.equal(packet.schema,'psn-grade11-unit08-v273-p1-mcq07-08-carnot-cognitive-slo-audit-unapproved');
assert.equal(packet.version,'V273');
assert.equal(packet.provenance.originalNbfSourceSha256,v224.originalTextbook.sha256);
assert.equal(packet.provenance.printedNbfExercisePage,151);
assert.equal(packet.provenance.originalPublisherPdfReopened,false);
assert.equal(packet.provenance.actualAllFourPublisherOptionsVisuallyVerified,false);
assert.equal(packet.provenance.independentQualifiedHumanApprovalReceived,false);
assert.equal(packet.counts.originalUnit8Total,50);
assert.equal(packet.counts.originalP1Total,21);
assert.equal(packet.counts.newOriginalP1McqReviewCount,2);
assert.equal(packet.counts.p1InitialDeskReviewPrepared,2);
assert.equal(packet.counts.p1StillNeedingAdditionalDeskReview,19);
assert.deepEqual(packet.counts.originalIds,ids);
assert.equal(packet.counts.p2PreliminaryDraftsPrepared,11);
assert.equal(packet.counts.p3PreliminaryDraftsPrepared,8);
assert.equal(v272.counts.cumulativeP2PreliminaryDrafts,11);
assert.equal(packet.counts.p0OriginalSourceHeld,10);
assert.equal(packet.counts.historicalIndependentAlternativesUnapproved,14);
assert.equal(packet.counts.originalTeacherKeysApproved,0);
assert.equal(packet.counts.originalDirectItemSloCognitiveFinalCertifications,0);
assert.equal(packet.counts.originalOwnerScoredPublications,0);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(packet.items.map(x=>x.id),ids);
const official=v224.officialFramework.slos.find(x=>x.printedCode==='P-11-C-23');
assert.ok(official);
assert.equal(official.displayShortDescription,'Carnot efficiency limit 1 - Tc/Th');
assert.equal(official.assessment,'Summative');
assert.equal(official.cognitive,'Knowledge');
assert.equal(official.frameworkPdfPage,14);
for(const [i,id] of ids.entries()){
 const item=packet.items[i],num=['7','8'][i];
 const source=v238.items.find(x=>x.sourceNumber===num);
 const original=v249.entries.find(x=>x.id===id);
 const audit=v264.items.find(x=>x.id===id);
 assert.ok(source&&original&&audit,'Missing real original NBF source mapping '+id);
 assert.equal(item.originalCategory,'mcq');
 assert.equal(item.originalPrintedNumber,num);
 assert.deepEqual(item.sourcePrintedPages,[151]);
 assert.deepEqual(item.sourcePrintedPages,original.printedPages);
 assert.equal(item.originalTopic,original.topic);
 assert.equal(item.sourceOriginalReviewVersion,'V238');
 assert.equal(item.sourceOriginalReviewFile,'quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json');
 assert.equal(audit.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(original.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(original.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(original.compulsorySolutionQualification,false);
 assert.equal(original.compulsorySloOrCognitiveAdjudication,true);
 assert.equal(original.approvedAnswerOrMarkingScheme,false);
 assert.equal(original.studentRelease,'HOLD');
 assert.equal(original.candidateOfficialPrintedSlo,official.printedCode);
 assert.equal(original.officialPrintedCognitive,'Knowledge');
 assert.equal(original.observedCognitive,'Application');
 assert.equal(source.candidateSummativeSlo,official.printedCode);
 assert.equal(source.officialOutcomeCognitive,'Knowledge');
 assert.equal(source.observedCognitive,'Application');
 assert.equal(source.teacherReview,'PENDING');
 assert.equal(source.studentRelease,'HOLD');
 assert.equal(source.candidateOptionPublished,false);
 const t=item.originalSourceTriage;
 assert.equal(t.originalExactStemNotReproduced,true);
 assert.equal(t.originalOptionsNotReproduced,true);
 assert.equal(t.originalPublisherPdfFreshlyReinspected,false);
 assert.equal(t.previousPublisherStemStatus,original.publisherStemStatus);
 assert.equal(t.previousCompulsoryPublisherRepair,false);
 assert.equal(t.previousCompulsoryTeacherSolutionQualification,false);
 assert.equal(t.previousCompulsorySloCognitiveAdjudication,true);
 assert.equal(t.previousDirectSummativeMatch,'PROVISIONAL-CANDIDATE');
 assert.equal(t.priorReviewMappingStatus,source.mappingStatus);
 assert.equal(t.sourceReason,original.sourceReasonReference);
 assert.equal(t.humanExactStemOptionsAnswerAndSourcePageCheck,'PENDING');
 const slo=item.officialPrintedOutcomeCandidate;
 assert.equal(slo.printedCode,official.printedCode);
 assert.equal(slo.printedDescription,official.displayShortDescription);
 assert.equal(slo.assessment,'Summative');
 assert.equal(slo.printedCognitive,'Knowledge');
 assert.equal(slo.printedFrameworkPage,14);
 assert.equal(slo.observedOriginalCognitive,'Application');
 assert.equal(slo.mismatch,'PRINTED-KNOWLEDGE-VS-OBSERVED-APPLICATION');
 assert.equal(slo.directOutcomeConceptualLink,'PROVISIONAL');
 assert.equal(slo.cognitiveCompliance,'UNRESOLVED-REQUIRES-INDEPENDENT-TEACHER-RULING');
 assert.equal(slo.teacherApprovedDirectSummativeAssignment,false);
 assert.equal(slo.strictFbiseScoredItemEligibility,'HOLD');
 assert.equal(slo.otherOfficialPrintedOutcomeAutoSubstituted,false);
 const science=item.teacherOnlyScienceCrosscheck;
 assert.ok(science.sourceBoundedScope.length>=160);
 assert.ok(science.conditionalMethod.length>=6);
 assert.ok(science.conditionalMethod.every(s=>s.length>=100));
 assert.ok(science.equations.length>=5);
 assert.equal(science.sourceNumbersReconstructed,false);
 assert.equal(science.exactPublisherOptionsReproduced,false);
 assert.equal(science.knownNumericalResultFromPublisher,null);
 assert.equal(science.approvedLetter,null);
 assert.equal(science.humanSignoff,'PENDING');
 assert.deepEqual(item.teacherAdjudicationDecisionOptions.map(x=>x.code),['A','B','C']);
 assert.ok(item.teacherAdjudicationDecisionOptions.every(x=>x.teacherDecision==='PENDING'));
 assert.ok(item.teacherAdjudicationDecisionOptions.every(x=>x.label.length>85));
 const human=item.humanReview;
 for(const field of ['exactPublisherStemAndFourOptions','independentPhysicsAndKelvinCalculation','directPrintedFBISESummativeConceptMatch','officialKnowledgeVsApplicationCognitiveDecision','finalHumanTeacherDispositionAndApproval'])assert.equal(human[field],'PENDING');
 for(const field of ['reviewer','reviewDate','sourceEvidence','approvedSloEvidence','approvedCorrectOptionAndRubric'])assert.equal(human[field],null);
 assert.equal(human.separateOwnerStudentScoredRelease,'HOLD');
 assert.deepEqual(item.release,{originalQuestionChanged:false,correctOptionApproved:false,teacherKeyPublished:false,scoredBankImported:false,ownerPermission:'HOLD'});
}
const method7=packet.items[0].teacherOnlyScienceCrosscheck,method8=packet.items[1].teacherOnlyScienceCrosscheck;
assert.ok(method7.equations.some(x=>x.includes('Q_H=W_out/(1−T_C/T_H)')));
assert.ok(method7.conditionalMethod.some(x=>x.includes('Q_H must be greater than W_out')));
assert.ok(method8.conditionalMethod.some(x=>x.includes('negative Celsius')));
assert.ok(method8.conditionalMethod.some(x=>x.includes('Form the exact ratio')));
assert.ok(method8.equations.some(x=>x.includes('ONLY IF original source')));
const eta=1-300/600,Wout=100,Qin=Wout/eta;
assert.equal(eta,0.5,'Synthetic ideal Carnot eta only; NOT NBF original answer');
assert.equal(Qin,200,'Synthetic heat input check');
assert.equal(Qin-Wout,100,'Synthetic rejected heat positive');
const tCelsius=-50,tKelvin=tCelsius+273.15;
assert.ok(tKelvin>0&&tKelvin<273.15,'Negative Celsius is positive kelvin');
const eta1=1-tKelvin/373.15,eta2=1-300/500;
assert.ok(eta1>0&&eta1<1&&eta2>0&&eta2<1);
assert.ok(eta1/eta2>0);
const lines=csvLines(csv);
assert.equal(lines.length,13);
assert.deepEqual(lines[0],['original_source_id','printed_source_page','authentic_printed_slo','framework_cognitive','observed_original_cognitive','review_gate','human_teacher_instruction','review_status','reviewer_name','review_date','actual_nbf_question_and_options_evidence','independent_physics_workings','official_slo_cognitive_ruling_evidence','approved_original_answer_letter_and_rubric','owner_scored_release_evidence']);
const gates=['original_publisher_question_options','independent_carnot_kelvin_physics','authentic_direct_summative_slo','knowledge_vs_application_adjudication','source_faithful_teacher_ruling_answer','owner_student_release'];
for(const id of ids){
 const rows=lines.slice(1).filter(x=>x[0]===id);
 assert.equal(rows.length,6);
 assert.deepEqual(rows.map(x=>x[5]),gates);
 for(const row of rows){
  assert.equal(row.length,15);
  assert.equal(row[1],'151');
  assert.equal(row[2],'P-11-C-23');
  assert.equal(row[3],'Knowledge');
  assert.equal(row[4],'Application');
  assert.ok(row[6].length>85);
  assert.equal(row[7],row[5]==='owner_student_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(packet.teacherWorksheet,'quality/unit08/unit08-v273-two-p1-original-mcq-carnot-slo-human-review.csv');
const guard=packet.guards;
for(const key of ['noOriginalTextOrOptionsAlteration','noDefinitiveCorrectOptionNumbersOrLetters','noAutomaticPrintedSloCognitiveUpgrade','noOriginalItemApprovedForStrictFbiseSummativeScoring','allFiftyOriginalSourceExercisesScoredHeld','tenSourceDefectOriginalsUnchangedAndHeld','fourteenIndependentAlternativesStillUnapproved','noPortalUiOrNavEdit','noStudentTestBuilderQuestionBankImport','noFirebaseAuthRolesOrStudentScoresEdit'])assert.equal(guard[key],true);
assert.equal(guard.unit7And8LearningStatus,'planned');
assert.equal(guard.unit7And8AssessmentStatus,'not-published');
assert.equal(guard.unit7And8ScoredBankCount,0);
assert.equal(guard.pinnedUnit1To6PublicMcqs,2250);
assert.equal(guard.protectedPortalLearningResources,59);
assert.equal(guard.ownerRelease,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const grade=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(grade,[275,206,220,640,349,560]);
assert.equal(grade.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const u of [7,8]){
 const x=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===u);
 assert.equal(x.status,'planned');
 assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);
 assert.deepEqual(x.resourceIds,[]);
}
for(const token of ['V273','MCQ 7','MCQ 8','P-11-C-23','Knowledge','Application','negative Celsius','273.15','19 P1','10 P0','2,250','59','V274'])assert.ok(guide.includes(token),'Teacher guide must retain '+token);
const prohibited=['approvedOriginalCorrectOption','teacherSignedOriginalKey','finalScoredAnswerLetter','studentPublishedCarnotMCQ'];
function noKeys(x){if(Array.isArray(x))return x.forEach(noKeys);if(x&&typeof x==='object'){for(const k of prohibited)assert.equal(Object.hasOwn(x,k),false);Object.values(x).forEach(noKeys)}}
noKeys(packet);
console.log('V273 PASS: original MCQ7/8 source/official P-11-C-23 Knowledge and observed Application preserved, no option letters, 12 unsigned human gates, 21 P1 queue, 2250 pinned MCQs, 59 resources protected.');
