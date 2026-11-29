#!/usr/bin/env node
'use strict';
// V284: reconcile exactly 50 source ORIGINAL NBF Unit8 exercise items into one
// teacher-only unsigned register. No CI output approves a source stem, original
// answer/rubric, direct official SLO/cognitive, or owner-scored publication.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const p=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json');
const csv=read('quality/unit08/unit08-v284-fifty-original-human-review-tracker.csv');
const guide=read('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-review-guide.md');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v283=j('quality/unit08/unit08-v283-last-p1-num88-freezing-entropy-slo-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function parseCSV(s){
 const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(q){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else q=false;}else cell+=c;}
  else if(c==='"')q=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
  else if(c!=='\r')cell+=c;
 }
 assert.equal(q,false,'All CSV field quotes must terminate');
 if(row.length||cell){row.push(cell);rows.push(row)}return rows;
}
const queues=['P0-ORIGINAL-SOURCE-HOLD','P1-SUMMATIVE-SLO-AND-COGNITIVE','P2-TEACHER-SCIENCE-OR-PRESENTATION','P3-STANDARD-TEACHER-SIGNOFF'];
const categoryCount={mcq:18,short:13,comprehensive:10,numerical:9};
const priorityCount={
 'P0-ORIGINAL-SOURCE-HOLD':10,'P1-SUMMATIVE-SLO-AND-COGNITIVE':21,
 'P2-TEACHER-SCIENCE-OR-PRESENTATION':11,'P3-STANDARD-TEACHER-SIGNOFF':8
};
const printed=new Map(v224.officialFramework.slos.map(x=>[x.printedCode,x]));
assert.equal(p.schema,'psn-grade11-unit08-v284-fifty-original-source-teacher-consolidated-register-no-keys');
assert.equal(p.version,'V284');
assert.equal(p.provenance.actualOriginalNbfTextbookSha256,v224.originalTextbook.sha256);
assert.equal(p.provenance.freshNbfPdfPrintedPagesInspectedInV284,false);
assert.equal(p.provenance.noIndependentQualifiedTeacherSignature,true);
assert.equal(p.progress.uniqueOriginalEndExercises,50);
assert.deepEqual(p.progress.originalCategoryCounts,categoryCount);
assert.deepEqual(p.progress.sourcePriorityCounts,priorityCount);
assert.equal(p.progress.p0OriginalSourceHeld,10);
assert.equal(p.progress.p1InitialDedicatedDossiers,21);
assert.equal(p.progress.p2InitialScienceDossiers,11);
assert.equal(p.progress.p3InitialStandardDossiers,8);
assert.equal(p.progress.publisherSourceItemsNeedingExplicitReviewOrExclusion,10);
assert.equal(p.progress.missingDirectAuthenticatedOriginalSummativeOutcomes,7);
assert.equal(p.progress.mandatoryOriginalSolutionQualificationCount,35);
assert.equal(p.progress.mandatoryOriginalSummativeOrCognitiveAdjudicationCount,28);
assert.equal(p.progress.originalPresentationCompletenessCount,6);
assert.equal(p.progress.historicalIndependentAlternativeDrafts,14);
assert.equal(p.progress.qualifiedTeacherOriginalApprovedKeys,0);
assert.equal(p.progress.finalDirectAuthenticSourceSloCognitiveCertifications,0);
assert.equal(p.progress.ownerPublishedOriginalStudentScoredQuestions,0);
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.deepEqual(v264.summary.mutuallyExclusivePriorityCounts,priorityCount);
assert.deepEqual(v264.summary.byCategory,categoryCount);
assert.equal(v283.progress.all21P1PreliminarySourceDossiersPrepared,21);
assert.equal(v283.progress.originalP1WithoutFirstDossier,0);
const exactly21P1=[...v283.progress.previousP1PreliminaryDossierIds,v283.progress.newP1PreliminaryDossierId];
assert.equal(new Set(exactly21P1).size,21);
assert.deepEqual(exactly21P1.slice().sort(),v264.items.filter(x=>x.teacherQueue===queues[1]).map(x=>x.id).sort());
assert.equal(p.originalComprehensiveNumberingException.includes('no Comprehensive 8.8'),true);
assert.equal(p.items.length,50);
assert.deepEqual(p.items.map(x=>x.id),v264.items.map(x=>x.id),'All rows in canonical V264 ordering');
assert.equal(new Set(p.items.map(x=>x.id)).size,50);
const observedCounts={},candidates=[],blocked=[],completeness=[],alternatives=[];
const columns=[
 'row','original_id','category','original_number','source_pages','source_topic','priority_queue','previous_source_review',
 'publisher_source_hold','source_flags','risk_and_compulsory_teaching_note','requires_complete_subparts_diagrams',
 'authentic_printed_slo_candidate','official_printed_assessment','official_printed_cognitive','observed_original_cognitive',
 'prior_direct_slo_status','genuine_direct_summative_original_slo_missing','separate_alternative_candidate_ids',
 'qualified_source_visual_check','independent_physics_and_solution_check','official_direct_summative_fit_check',
 'original_cognitive_alignment_check','original_complete_answer_marks_signoff','source_disposition_decision',
 'verified_source_page_evidence','independent_science_evidence','official_full_framework_text_proof',
 'reviewer','review_date','original_approved_solution_or_rubric','separate_owner_scored_release','original_student_scored_publication'
];
const table=parseCSV(csv);
assert.equal(table.length,51,'Header plus exactly fifty original teacher rows');
assert.deepEqual(table[0],columns);
for(let i=0;i<50;i++){
 const r=p.items[i],l=v264.items[i],t=v249.entries.find(x=>x.id===r.id),row=table[i+1];
 const q=l.sourceOriginalSloReview,source=l.sourceDeskTriage,qual=l.qualifications;
 assert.ok(t,'Missing V249 source record '+r.id);
 observedCounts[r.priority]=(observedCounts[r.priority]||0)+1;
 assert.equal(r.row,i+1);
 assert.equal(r.originalCategory,l.category);
 assert.equal(r.originalCategory,t.category);
 assert.equal(r.originalNumber,l.originalPrintedNumber);
 assert.equal(r.originalNumber,t.sourceNumber);
 assert.deepEqual(r.printedNbfPages,l.originalPrintedPages);
 assert.equal(r.sourceTopic,l.topic);
 assert.equal(r.priorReviewVersion,l.originalPriorReviewVersion);
 assert.equal(r.priorReviewFile,l.originalPriorReviewFile);
 assert.equal(r.priorReviewFile,t.priorReviewFile);
 assert.equal(r.priority,l.teacherQueue);
 assert.ok(queues.includes(r.priority));
 const o=r.sourceIntegrity;
 assert.equal(o.originalUnmodified,true);
 assert.equal(o.priorPublisherStemStatus,source.originalPublisherStemStatus);
 assert.equal(o.sourceRepairOrExclusionMandatory,source.sourceLevelRepairOrExclusionRequired);
 assert.deepEqual(o.originalSourceFlags,l.originalSourceFlags);
 assert.equal(o.existingSourceReason,qual.sourceReasonReference);
 assert.equal(o.fullPublisherQuestionEvidenceHumanRecheckedV284,false);
 assert.equal(o.originalPdfPageSourceProof,null);
 if(o.sourceRepairOrExclusionMandatory)blocked.push(r.id);
 const s=r.academicRisk;
 assert.equal(s.mandatoryTeacherSolutionQualification,qual.mandatoryTeacherSolutionQualification);
 assert.equal(s.optionalTeachingNote,qual.optionalTeachingNote);
 assert.equal(s.mandatoryDirectSummativeOrCognitiveAdjudication,qual.mandatorySummativeOrCognitiveAdjudication);
 assert.equal(s.presentationAndSourcePartCompleteness,qual.presentationCompletenessRequirement);
 if(s.presentationAndSourcePartCompleteness)completeness.push(r.id);
 assert.equal(s.candidateAuthenticPrintedCode,q.authenticPrintedCode);
 assert.equal(s.previousSourceDirectSloStatus,q.directSummativeMatchAtV249);
 assert.equal(s.observedOriginalCognitive,q.originalObservedQuestionCognitive);
 assert.equal(s.originalDirectSummativeOutcomeNotYetAuthenticated,q.directSummativeMissingAtV249);
 assert.equal(s.candidateNotOriginalDirectFinalCertification,true);
 assert.equal(s.candidateAuthenticPrintedCode,t.candidateOfficialPrintedSlo);
 const actual=s.candidateAuthenticPrintedCode?printed.get(s.candidateAuthenticPrintedCode):null;
 assert.ok(actual||s.candidateAuthenticPrintedCode===null);
 assert.equal(s.candidateAuthenticPrintedAssessment,actual?.assessment??null);
 assert.equal(s.candidateAuthenticPrintedCognitive,actual?.cognitive??null);
 assert.equal(s.candidateOfficialPdfPage,actual?.frameworkPdfPage??null);
 if(!s.candidateAuthenticPrintedCode)candidates.push(r.id);
 assert.equal(r.independentAlternativeDrafts.length,l.latestAlternativeCount);
 for(let k=0;k<l.latestAlternativeCount;k++){
  const a=r.independentAlternativeDrafts[k],orig=l.independentAlternatives[k];
  assert.equal(a.candidateId,orig.candidateId);
  assert.equal(a.reviewFile,orig.file);
  assert.equal(a.humanApproved,false);assert.equal(a.studentScored,false);
  assert.equal(a.originalExerciseReplacement,false);
  alternatives.push(a.candidateId);
 }
 const h=r.teacherWorkflow,held=r.priority===queues[0];
 assert.equal(h.currentPriorQueueDossierStatus,held?'SOURCE-HELD-WITH-PRIOR-REMEDIATION-PROPOSALS':'PRELIMINARY-PRIOR-QUEUE-REVIEW-UNSIGNED');
 assert.equal(h.qualifiedSourceFullTextAndFigureReview,held?'BLOCKED-SOURCE-DEFECT':'PENDING');
 for(const key of ['independentCorrectPhysicsAndAnswerReview','authenticDirectSummativeOutcomeReview','correctOriginalCognitiveDemandReview','completeOriginalWorkedAnswerAndRubric'])assert.equal(h[key],'PENDING');
 for(const key of ['chosenHumanDisposition','sourceVisualInspectionEvidence','scienceEvidence','officialFrameworkFullTextEvidence','qualifiedReviewer','qualificationDate','signedOriginalAnswerOrMarks'])assert.equal(h[key],null);
 assert.equal(h.ownerSeparateStudentScoredRelease,'HOLD');
 assert.equal(h.originalStudentScored,false);
 assert.equal(t.approvedAnswerOrMarkingScheme,false);
 assert.equal(t.studentRelease,'HOLD');
 assert.equal(row.length,33,'CSV source row has complete columns: '+r.id);
 assert.equal(row[0],String(i+1));assert.equal(row[1],r.id);
 assert.equal(row[2],r.originalCategory);assert.equal(row[3],r.originalNumber);
 assert.equal(row[4],r.printedNbfPages.join('; '));
 assert.equal(row[5],r.sourceTopic);assert.equal(row[6],r.priority);
 assert.equal(row[7],r.priorReviewFile);
 assert.equal(row[8],held?'SOURCE-HELD':'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(row[9],o.originalSourceFlags.join('; '));
 assert.equal(row[10],o.existingSourceReason);
 assert.equal(row[11],s.presentationAndSourcePartCompleteness||'');
 assert.equal(row[12],s.candidateAuthenticPrintedCode||'NO-AUTHENTICATED-DIRECT-CODE');
 assert.equal(row[13],s.candidateAuthenticPrintedAssessment||'NOT-ESTABLISHED');
 assert.equal(row[14],s.candidateAuthenticPrintedCognitive||'NOT-ESTABLISHED');
 assert.equal(row[15],s.observedOriginalCognitive);
 assert.equal(row[16],s.previousSourceDirectSloStatus);
 assert.equal(row[17],s.originalDirectSummativeOutcomeNotYetAuthenticated?'YES':'NO');
 assert.equal(row[18],r.independentAlternativeDrafts.map(a=>a.candidateId).join('; '));
 assert.equal(row[19],h.qualifiedSourceFullTextAndFigureReview);
 for(let k=20;k<=23;k++)assert.equal(row[k],'PENDING');
 for(let k=24;k<=30;k++)assert.equal(row[k],'','No phantom teacher decision/evidence '+r.id);
 assert.equal(row[31],'HOLD');
 assert.equal(row[32],'NO');
}
assert.deepEqual(observedCounts,priorityCount);
assert.deepEqual(blocked,['mcq:2','mcq:3','mcq:9','mcq:10','mcq:11','mcq:12','mcq:14','mcq:15','numerical:8.3','numerical:8.4']);
assert.deepEqual(candidates,['mcq:12','mcq:15','mcq:17','mcq:18','short:8.8','numerical:8.5','numerical:8.8']);
assert.deepEqual(completeness,['mcq:14','mcq:17','short:8.13','comprehensive:8.4','comprehensive:8.7','numerical:8.9']);
assert.equal(alternatives.length,14);
assert.equal(new Set(alternatives).size,14);
assert.equal(p.items.some(x=>x.id==='comprehensive:8.8'),false);
const anomaly=p.items.find(x=>x.id==='mcq:13');
assert.equal(anomaly.academicRisk.candidateAuthenticPrintedCode,'P-12-C-01');
assert.equal(printed.get('P-12-C-01').assessment,'Summative');
assert.equal(anomaly.priority,queues[1]);
assert.equal(p.humanReviewWorksheet,'quality/unit08/unit08-v284-fifty-original-human-review-tracker.csv');
for(const [k,v] of Object.entries(p.protections))if(typeof v==='boolean')assert.equal(v,true,'Original scored release must remain held: '+k);
assert.equal(p.protections.grade11Unit7and8Status,'planned');
assert.equal(p.protections.grade11Unit7and8AssessmentStatus,'not-published');
assert.equal(p.protections.grade11Unit7and8ScoredQuestionCount,0);
assert.equal(p.protections.pinnedGrade11Units1to6PublicMcqs,2250);
assert.equal(p.protections.pinnedPortalResources,59);
assert.equal(p.protections.originalOwnerStudentScoredRelease,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((s,n)=>s+n,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const x=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(x.status,'planned');assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);assert.deepEqual(x.resourceIds,[]);
}
for(const word of ['V284','50','P0','P1','P2','P3','21/21','10','11/11','8/8','seven','14','P-12-C-01','MCQ 17','Short 8.13','Comprehensive 8.4','Comprehensive 8.7','Numerical 8.9','2,250','59','V285'])assert.ok(guide.includes(word),'Missing teacher-review guide explanation '+word);
console.log('V284 PASS: exactly 50 genuine original NBF Unit8 questions, P0=10 P1=21 P2=11 P3=8, 7 unsigned direct-SLO gaps, 14 separate alternatives, 6 source-completeness flags, 50 blank teacher evidence/owner HOLD rows, 2250+59 student bank locks.');
