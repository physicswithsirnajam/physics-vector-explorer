#!/usr/bin/env node
'use strict';
// V264: source-faithful original 50-item evidence. CI cannot authorize academic or scored publication.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const target=json('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const guide=read('quality/unit08/unit08-v264-fifty-exercise-readiness-teacher-guide.md');
const worksheet=read('quality/unit08/unit08-v264-fifty-original-exercise-teacher-triage-worksheet.csv');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v224=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v256=json('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v260=json('quality/unit08/unit08-v260-five-mcq-human-signoff-preparation-no-keys.json');
const v261=json('quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json');
const v262=json('quality/unit08/unit08-v262-numerical83-84-physics-slo-eligibility-no-approved-solutions.json');
const v263=json('quality/unit08/unit08-v263-mcq12-heat-engine-principle-direct-slo-proposal-no-keys.json');
const catalog=json('portal/learning-catalog.json'),bank=json('question-bank/manifest.json');
const sourceHeld=['mcq:2','mcq:3','mcq:9','mcq:10','mcq:11','mcq:12','mcq:14','mcq:15','numerical:8.3','numerical:8.4'];
const missingDirect=['mcq:12','mcq:15','mcq:17','mcq:18','short:8.8','numerical:8.5','numerical:8.8'];
const exceptionalFigures=['mcq:14','mcq:17','short:8.13','comprehensive:8.4','comprehensive:8.7','numerical:8.9'];
const priorityOrder=['P0-ORIGINAL-SOURCE-HOLD','P1-SUMMATIVE-SLO-AND-COGNITIVE','P2-TEACHER-SCIENCE-OR-PRESENTATION','P3-STANDARD-TEACHER-SIGNOFF'];
function csvRows(s){
 const out=[];let field='',row=[],inQuotes=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(inQuotes){if(c==='"'){if(s[i+1]==='"'){field+='"';i++}else inQuotes=false;}else field+=c;}
  else if(c==='"')inQuotes=true;
  else if(c===','){row.push(field);field='';}
  else if(c==='\n'){row.push(field);out.push(row);row=[];field='';}
  else if(c!=='\r')field+=c;
 }
 assert.equal(inQuotes,false,'Unclosed CSV quote');
 if(field.length||row.length){row.push(field);out.push(row)}
 return out;
}
assert.equal(target.schema,'psn-grade11-unit08-v264-fifty-original-exercise-readiness-and-approval-gates');
assert.equal(target.version,'V264');
assert.equal(target.evidence.originalNbfPdfSha256,v224.originalTextbook.sha256);
assert.equal(target.evidence.originalPdfFreshlyReinspectedInV264,false);
assert.equal(target.evidence.independentQualifiedHumanReviewerActuallyParticipated,false);
assert.equal(target.evidence.originalPublisherChapterPrintedPages[0],150);
assert.equal(target.evidence.originalPublisherChapterPrintedPages[1],153);
assert.equal(target.evidence.originalPublisherChapterPrintedPages.length,2);
assert.match(target.evidence.exception,/Comprehensive 8.8 is absent/);
assert.equal(target.summary.originalEndExerciseItemCount,50);
assert.deepEqual(target.summary.byCategory,{mcq:18,short:13,comprehensive:10,numerical:9});
const expectedSummary={
 originalSourceHeld:10,originalWithoutNewSourceLevelDefectFlag:40,
 requiredTeacherSolutionQualifications:35,optionalTeachingNotes:8,
 mandatorySummativeOrCognitiveAdjudications:28,missingDirectOriginalSummativeSlo:7,
 presentationCompletenessRequirements:6,originalDirectCandidatePrintedSloCount:43,
 historicalIndependentDrafts:14,originalTeacherKeyApproved:0,
 qualifiedHumanFinalScienceApproved:0,officialOriginalItemSloApproved:0,ownerScoredPublished:0
};
for(const [k,v] of Object.entries(expectedSummary))assert.equal(target.summary[k],v,'Summary count '+k);
assert.deepEqual(target.summary.mutuallyExclusivePriorityCounts,{
 'P0-ORIGINAL-SOURCE-HOLD':10,
 'P1-SUMMATIVE-SLO-AND-COGNITIVE':21,
 'P2-TEACHER-SCIENCE-OR-PRESENTATION':11,
 'P3-STANDARD-TEACHER-SIGNOFF':8
});
for(const [k,v] of Object.entries(v249.tallies)){
 if(k==='totalEntries')assert.equal(v,target.summary.originalEndExerciseItemCount);
 if(k==='sourceLevelAssessmentConcerns')assert.equal(v,target.summary.originalSourceHeld);
 if(k==='compulsorySolutionQualifications')assert.equal(v,target.summary.requiredTeacherSolutionQualifications);
 if(k==='optionalTeachingNotes')assert.equal(v,target.summary.optionalTeachingNotes);
 if(k==='compulsorySloOrCognitiveAdjudications')assert.equal(v,target.summary.mandatorySummativeOrCognitiveAdjudications);
 if(k==='missingDirectSummativeSlo')assert.equal(v,target.summary.missingDirectOriginalSummativeSlo);
 if(k==='presentationOrDiagramCompletenessChecks')assert.equal(v,target.summary.presentationCompletenessRequirements);
}
assert.deepEqual(target.categoryOrdering,['mcq','short','comprehensive','numerical']);
assert.equal(target.items.length,50);
assert.equal(v249.entries.length,50);
const official=new Map(v224.officialFramework.slos.map(s=>[s.printedCode,s]));
const heldSet=new Set(v250.sourceHolds.map(s=>s.id));
assert.deepEqual(Array.from(heldSet),sourceHeld);
assert.equal(v256.items.length,10);
assert.deepEqual(v256.items.map(x=>x.sourceReviewId),sourceHeld);
const allDrafts=[];
const categoryTally={mcq:0,short:0,comprehensive:0,numerical:0};
const queueTally=Object.fromEntries(priorityOrder.map(x=>[x,0]));
const flags={held:[],missing:[],presentation:[],solution:0,slo:0,optional:0};
for(const [index,row] of target.items.entries()){
 const original=v249.entries[index];
 assert.ok(original&&row);
 assert.equal(row.id,original.id);
 assert.equal(row.category,original.category);
 categoryTally[row.category]++;
 assert.equal(row.originalPrintedNumber,original.sourceNumber);
 assert.deepEqual(row.originalPrintedPages,original.printedPages);
 assert.equal(row.topic,original.topic);
 assert.equal(row.originalPriorReviewVersion,original.priorReviewVersion);
 assert.equal(row.originalPriorReviewFile,original.priorReviewFile);
 assert.deepEqual(row.originalSourceFlags,original.priorSourceFlags);
 assert.equal(row.ownerOriginalSourceIntegrity,'PRESERVED-UNMODIFIED');
 const science=row.sourceDeskTriage;
 assert.equal(science.sourceLevelRepairOrExclusionRequired,original.compulsorySourceRepairOrExclusionBeforeSingleKey);
 assert.equal(science.originalPublisherStemStatus,original.publisherStemStatus);
 assert.equal(science.originalPublisherStemConcern,original.publisherStemConcern);
 assert.equal(science.reviewedDeskTriageFromV249,true);
 assert.equal(science.qualifiedHumanScienceCertification,'PENDING');
 assert.equal(science.thisSourceItemApprovedForScoredPublication,false);
 assert.equal(science.status,heldSet.has(row.id)?'SOURCE-HELD-NOT-SCORED':'NO-NEW-SOURCE-LEVEL-DEFECT-IDENTIFIED-BY-V249');
 if(science.sourceLevelRepairOrExclusionRequired)flags.held.push(row.id);
 const q=row.qualifications;
 assert.equal(q.mandatoryTeacherSolutionQualification,original.compulsorySolutionQualification);
 assert.equal(q.optionalTeachingNote,original.optionalTeacherNote);
 assert.equal(q.mandatorySummativeOrCognitiveAdjudication,original.compulsorySloOrCognitiveAdjudication);
 assert.equal(q.presentationCompletenessRequirement,original.presentationCompletenessRequirement);
 assert.equal(q.sourceReasonReference,original.sourceReasonReference);
 assert.ok(q.humanInstruction.includes('Do not omit'));
 flags.solution+=+q.mandatoryTeacherSolutionQualification;
 flags.slo+=+q.mandatorySummativeOrCognitiveAdjudication;
 flags.optional+=+q.optionalTeachingNote;
 if(q.presentationCompletenessRequirement!==null)flags.presentation.push(row.id);
 const s=row.sourceOriginalSloReview;
 assert.equal(s.originalV249CandidatePrintedSlo,original.candidateOfficialPrintedSlo);
 assert.equal(s.originalObservedQuestionCognitive,original.observedCognitive);
 assert.equal(s.directSummativeMatchAtV249,original.directSummativeMatch);
 assert.equal(s.directSummativeMissingAtV249,original.directSummativeMatch==='NOT-ESTABLISHED');
 assert.equal(s.directSourceItemTeacherCertification,'PENDING');
 assert.equal(s.doNotRetrofitNewAlternativeSloToOriginal,true);
 if(s.directSummativeMissingAtV249)flags.missing.push(row.id);
 if(original.candidateOfficialPrintedSlo===null){
  for(const k of ['authenticPrintedCode','authenticPrintedAssessment','authenticPrintedCognitive'])assert.equal(s[k],null);
 }else{
  const prior=official.get(original.candidateOfficialPrintedSlo);
  assert.ok(prior,'Invalid official printed SLO '+original.candidateOfficialPrintedSlo);
  assert.equal(s.authenticPrintedCode,prior.printedCode);
  assert.equal(s.authenticPrintedAssessment,prior.assessment);
  assert.equal(s.authenticPrintedCognitive,prior.cognitive);
 }
 const priority=science.sourceLevelRepairOrExclusionRequired?priorityOrder[0]:
 (q.mandatorySummativeOrCognitiveAdjudication||s.directSummativeMissingAtV249?priorityOrder[1]:
 (q.mandatoryTeacherSolutionQualification||q.presentationCompletenessRequirement?priorityOrder[2]:priorityOrder[3]));
 assert.equal(row.teacherQueue,priority);
 queueTally[priority]++;
 assert.equal(row.latestAlternativeCount,row.independentAlternatives.length);
 const oldAlternative=v256.items.find(x=>x.sourceReviewId===row.id);
 assert.equal(Boolean(oldAlternative),heldSet.has(row.id),'Only held items may have prior first-wave alternatives');
 if(oldAlternative){
  assert.equal(row.independentAlternatives[0].candidateId,oldAlternative.candidateId);
  assert.equal(row.independentAlternatives[0].version,oldAlternative.candidateVersion);
  assert.equal(row.independentAlternatives[0].file,oldAlternative.candidateFile);
  assert.equal(row.independentAlternatives[0].firstPassAlignment,oldAlternative.assessment.alignmentClassification);
 }
 for(const alt of row.independentAlternatives){
  allDrafts.push(alt.candidateId);
  assert.equal(alt.independentHumanReviewed,false);
  assert.equal(alt.teacherScoredApproved,false);
  assert.equal(alt.studentScored,'BLOCKED');
 }
 const answer=row.originalAnswerStatus;
 assert.equal(answer.priorV249ApprovedAnswerOrMarkingScheme,false);
 assert.equal(original.approvedAnswerOrMarkingScheme,false);
 assert.equal(answer.teacherScienceDecision,'PENDING');
 assert.equal(answer.teacherFrameworkDecision,'PENDING');
 assert.equal(answer.originalStudentRelease,'HOLD');
 assert.equal(answer.approvedOriginalTeacherKey,'PENDING');
 assert.equal(answer.ownerStudentScoredRelease,'HOLD');
}
assert.deepEqual(categoryTally,target.summary.byCategory);
assert.deepEqual(queueTally,target.summary.mutuallyExclusivePriorityCounts);
assert.deepEqual(flags.held,sourceHeld);
assert.deepEqual(flags.missing,missingDirect);
assert.deepEqual(flags.presentation,exceptionalFigures);
assert.equal(flags.solution,35);assert.equal(flags.slo,28);assert.equal(flags.optional,8);
assert.equal(new Set(allDrafts).size,14);
assert.equal(allDrafts.length,14);
assert.equal(target.independentAlternativeIntegrity.totalDiverseUnapprovedDrafts,14);
assert.equal(target.independentAlternativeIntegrity.firstWaveCount,10);
assert.equal(target.independentAlternativeIntegrity.newV261Count,2);
assert.equal(target.independentAlternativeIntegrity.newV262Count,1);
assert.equal(target.independentAlternativeIntegrity.newV263Count,1);
assert.equal(target.independentAlternativeIntegrity.independentApprovedDrafts,0);
assert.equal(target.independentAlternativeIntegrity.publisherAndOldDraftsNeverOverwritten,true);
assert.equal(target.independentAlternativeIntegrity.evenAlternativePrintedSloCompatibilityDoesNotConstituteTeacherSignoff,true);
for(const id of v261.candidates.map(x=>x.candidateId))assert.ok(allDrafts.includes(id));
assert.ok(allDrafts.includes(v262.numerical83.proposedIndependentRealismImprovement.candidateId));
assert.ok(allDrafts.includes(v263.proposal.candidateId));
assert.equal(v260.counts.independentHumanReviewsSigned,0);
assert.equal(target.humanReviewPlan.signedHumanReviewsSubmittedInV264,0);
assert.equal(target.humanReviewPlan.independentReviewerNameBlank,true);
assert.equal(target.humanReviewPlan.independentReviewerDateBlank,true);
assert.equal(target.humanReviewPlan.ownerPermission,'HOLD');
assert.equal(target.humanReviewPlan.requiredTeacherReviewSequence.length,5);
const csv=csvRows(worksheet);
assert.equal(csv.length,51,'50 unsigned teacher rows plus CSV header');
assert.equal(csv[0].length,24);
assert.deepEqual(csv[0].slice(-8),['source_science_human_review','direct_summative_slo_human_review','teacher_solution_or_key_approval','owner_scored_release','reviewer_name','review_date','review_evidence_link','proposed_disposition','teacher_notes'].slice(-8));
for(const [i,row] of csv.slice(1).entries()){
 const data=target.items[i];
 assert.equal(row.length,24);
 assert.equal(row[0],data.id);
 assert.equal(row[1],data.category);
 assert.equal(row[2],data.originalPrintedNumber);
 assert.equal(row[3],data.originalPrintedPages.join('; '));
 assert.equal(row[5],data.teacherQueue);
 assert.equal(row[6],data.sourceDeskTriage.status);
 assert.equal(row[7],data.qualifications.mandatoryTeacherSolutionQualification?'YES':'NO');
 assert.equal(row[8],data.qualifications.mandatorySummativeOrCognitiveAdjudication?'YES':'NO');
 assert.equal(row[9],data.sourceOriginalSloReview.directSummativeMissingAtV249?'YES':'NO');
 assert.equal(row[10],data.qualifications.presentationCompletenessRequirement||'');
 assert.equal(row[11],data.sourceOriginalSloReview.authenticPrintedCode||'NOT-ESTABLISHED');
 assert.equal(row[14],data.independentAlternatives.map(a=>a.candidateId).join('; '));
 assert.deepEqual(row.slice(15,23),['PENDING','PENDING','PENDING','HOLD','','','','']);
 assert.equal(row[23],data.qualifications.sourceReasonReference);
}
const lock=target.publicationLock;
assert.equal(lock.sourceOriginalEndExerciseQuestionCount,50);
assert.equal(lock.heldPublisherItemsCount,10);
assert.equal(lock.allOriginalsStudentScored,'HOLD');
assert.equal(lock.allIndependentAlternativesStudentScored,'HOLD');
assert.equal(lock.allApprovedAnswerKeysInThisReview,0);
assert.equal(lock.unit7Unit8CatalogStatus,'planned');
assert.equal(lock.unit7Unit8Assessments,'not-published');
assert.equal(lock.unit7Unit8ScoredQuestionBankCount,0);
assert.equal(lock.protectedPreviousUnits1Through6MCQs,2250);
assert.equal(lock.protectedPortalResourceCount,59);
for(const k of ['noStudentFacingRouteChange','noFirebaseOrAuthRoleMutation','noStudentScoresMutation','noOriginalPublisherAnswerChange','noApprovedKeysOrReleasedQuestionImport','noPublisherPageImageCopied'])assert.equal(lock[k],true);
const protectedMCQs=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(protectedMCQs,[275,206,220,640,349,560]);
assert.equal(protectedMCQs.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const id of [7,8]){
 const x=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===id);
 assert.equal(x.status,'planned');assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);assert.deepEqual(x.resourceIds,[]);
}
for(const t of ['V264','50','18','13','10','9','35','28','7','6','P0','P1','P2','P3','MCQ 17','Short 8.13','Comprehensive 8.7','Numerical 8.9','P-11-C-13','V263','14','2,250','59','HOLD'])
 assert.ok(guide.includes(t),'Teacher guide missing '+t);
const forbidden=['approvedCorrectOptionLetter','approvedAnswerKey','teacherFinalApproved','publishedStudentScoredKey','signedReviewerIdentity'];
function scan(x){if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){for(const k of forbidden)assert.equal(Object.hasOwn(x,k),false,'Unauthorized teacher key '+k);Object.values(x).forEach(scan);}}
scan(target);
console.log('V264 PASS: 50 original questions (18/13/10/9), ten holds, 35 solution caveats, 28 SLO reviews, 7 missing direct SLOs, six completeness hazards, 14 unapproved alternative drafts, 50 unsigned teacher-review rows, 2,250 pinned MCQs and 59 resources preserved.');
