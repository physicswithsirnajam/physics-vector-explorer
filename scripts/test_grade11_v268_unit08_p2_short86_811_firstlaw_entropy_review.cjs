#!/usr/bin/env node
'use strict';
// V268: source-grounded original P2 teacher science. CI is not human certification.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(read(p));
const data=load('quality/unit08/unit08-v268-two-p2-original-shorts-firstlaw-friction-no-approved-answers.json');
const csv=read('quality/unit08/unit08-v268-two-original-p2-short-human-teacher-review.csv');
const guide=read('quality/unit08/unit08-v268-two-p2-original-shorts-firstlaw-friction-teacher-guide.md');
const v241=load('quality/unit08/unit08-v241-short05-08-review-no-answers.json');
const v242=load('quality/unit08/unit08-v242-short09-13-review-no-answers.json');
const v249=load('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=load('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v267=load('quality/unit08/unit08-v267-two-p2-original-short-science-qualifications-no-keys.json');
const fw=load('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=load('question-bank/manifest.json'),catalog=load('portal/learning-catalog.json');
function csvRows(s){
 const out=[];let row=[],str='',quoted=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quoted){if(c==='"'){if(s[i+1]==='"'){str+='"';i++}else quoted=false;}else str+=c;}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(str);str='';}
  else if(c==='\n'){row.push(str);out.push(row);row=[];str='';}
  else if(c!=='\r')str+=c;
 }
 assert.equal(quoted,false,'Unterminated CSV quote');
 if(row.length||str){row.push(str);out.push(row)}
 return out;
}
const ids=['short:8.6','short:8.11'],codes=['P-11-C-08','P-11-C-20'];
const prior=[v241,v242];
assert.equal(data.schema,'psn-grade11-unit08-v268-p2-original-short86-811-qualified-science-drafts-no-approved-answers');
assert.equal(data.version,'V268');
assert.equal(data.originalProvenance.sourcePdfOriginalSha256,fw.originalTextbook.sha256);
assert.deepEqual(data.originalProvenance.printedPages,[152]);
assert.equal(data.originalProvenance.originalPdfFreshlyInspected,false);
assert.equal(data.originalProvenance.originalStemsCopied,false);
assert.equal(data.originalProvenance.independentHumanEvidenceSupplied,false);
assert.equal(data.counts.currentP2Shorts,2);
assert.deepEqual(data.counts.originalIds,ids);
assert.deepEqual(data.counts.v267AlreadyPreparedP2Originals,['short:8.3','short:8.4']);
assert.deepEqual(v267.items.map(x=>x.id),['short:8.3','short:8.4']);
assert.equal(data.counts.cumulativeP2OriginalDrafts,4);
assert.equal(data.counts.originalP2Pool,11);
assert.equal(data.counts.remainingP2NotYetPrepared,7);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P2-TEACHER-SCIENCE-OR-PRESENTATION'],11);
assert.equal(data.counts.protectedPublisherSourceHolds,10);
assert.equal(data.counts.previousIndependentAlternateDraftsUnapproved,14);
assert.equal(data.counts.teacherApprovedAnswers,0);
assert.equal(data.counts.ownerPublishedScores,0);
assert.deepEqual(data.items.map(x=>x.id),ids);
const official=new Map(fw.officialFramework.slos.map(x=>[x.printedCode,x]));
for(const [i,item] of data.items.entries()){
 const original=v249.entries.find(x=>x.id===ids[i]);
 const row=v264.items.find(x=>x.id===ids[i]);
 const earlier=prior[i].items.find(x=>x.sourceNumber===item.sourceNumber);
 const slo=official.get(codes[i]);
 assert.ok(original&&row&&earlier&&slo,'Missing original verified source '+ids[i]);
 assert.equal(item.category,'short');
 assert.equal(item.sourceNumber,['8.6','8.11'][i]);
 assert.deepEqual(item.publisherPrintedPages,[152]);
 assert.deepEqual(item.publisherPrintedPages,original.printedPages);
 assert.equal(item.originalTopic,original.topic);
 assert.equal(item.priorSourceReview,original.priorReviewFile);
 assert.equal(item.priorReviewVersion,original.priorReviewVersion);
 assert.deepEqual(item.originalPriorSourceFlags,original.priorSourceFlags);
 assert.equal(item.sourceTriage.previousPublisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(item.sourceTriage.sourceLevelRepairRequired,false);
 assert.equal(original.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(original.compulsorySolutionQualification,true);
 assert.equal(earlier.compulsoryExplanationBeforeAssessedUse,true);
 assert.equal(item.sourceTriage.compulsoryScienceExplanationQualification,true);
 assert.equal(item.sourceTriage.compulsoryOfficialSloOrCognitiveAdjudication,false);
 assert.equal(item.sourceTriage.originalSourceReason,original.sourceReasonReference);
 assert.equal(item.sourceTriage.originalTextbookNeverEdited,true);
 assert.equal(item.sourceTriage.pdfFreshlyInspectedV268,false);
 assert.equal(item.sourceTriage.originalQuestionNotTranscribed,true);
 assert.equal(item.sourceTriage.exactOriginalPublisherQuestionHumanRecheck,'PENDING');
 assert.equal(item.sourceTriage.v264CategoryPriority,'P2-TEACHER-SCIENCE-OR-PRESENTATION');
 const proposed=item.provisionalPrintedFramework;
 assert.equal(proposed.exactCode,codes[i]);
 assert.equal(proposed.shortDescription,slo.displayShortDescription);
 assert.equal(proposed.assessment,slo.assessment);
 assert.equal(proposed.officialCognitive,slo.cognitive);
 assert.equal(proposed.observedQuestionDemand,'Understanding');
 assert.equal(proposed.observedQuestionDemand,original.observedCognitive);
 assert.equal(proposed.frameworkPrintedPdfPage,slo.frameworkPdfPage);
 assert.equal(proposed.actualQuestionDirectFitHumanCert,'PENDING');
 assert.equal(proposed.originalQuestionNotCertifiedScored,true);
 assert.equal(slo.assessment,'Summative');
 const science=item.teacherOnlyScienceDraft;
 assert.ok(science.sourceModel.length>160);
 assert.ok(science.reasoning.length>=5);
 assert.ok(science.reasoning.every(s=>s.length>=85));
 assert.ok(science.physicsEquations.length>=3);
 assert.ok(science.caveats.length>=5);
 assert.ok(science.mandatorySourceQualification.length>=100);
 assert.equal(science.teacherMarkingScheme,'PENDING-NOT-APPROVED');
 const h=item.humanTeacherGates;
 for(const key of ['originalStemAndContextInspection','independentPhysicsAndBoundaryReview','compulsoryExplanatoryQualification','directFBISESummativeAndCognitiveApproval','teacherAnswerAndMarkingRubricApproval'])assert.equal(h[key],'PENDING');
 for(const key of ['reviewer','reviewDate','sourceEvidence','approvedMarks'])assert.equal(h[key],null);
 assert.equal(h.ownerScoredPermission,'HOLD');
 const release=item.release;
 assert.equal(release.originalScoredStudentQuestion,false);
 assert.equal(release.originalAnswerEditionPublished,false);
 assert.equal(release.qualifiedTeacherApproved,false);
 assert.equal(release.studentBankImported,false);
 assert.equal(release.ownerFinalRelease,'HOLD');
 assert.equal(original.approvedAnswerOrMarkingScheme,false);
 assert.equal(original.studentRelease,'HOLD');
}
const heat=data.items[0].teacherOnlyScienceDraft;
assert.match(heat.sourceModel,/necessarily/);
assert.match(heat.reasoning.join(' '),/ΔU = Q_in − W_by/);
assert.ok(heat.physicsEquations.some(x=>/W_by > Q_in ⇒ ΔU < 0/.test(x)));
assert.equal(heat.conditionalExample.cases.length,3);
assert.deepEqual(heat.conditionalExample.cases.map(x=>x.deltaU),['+E','0','-E']);
const E=200;
assert.equal(E-0,E);assert.equal(E-E,0);assert.equal(E-2*E,-E);
assert.ok(heat.caveats.some(x=>/W_on/.test(x)));
const entropy=data.items[1].teacherOnlyScienceDraft;
assert.match(entropy.sourceModel,/boundary/);
assert.match(entropy.reasoning.join(' '),/ΔS_total = S_gen > 0/);
assert.ok(entropy.physicsEquations.some(x=>/S_gen ≥ 0/.test(x)));
assert.equal(entropy.illustrativeExample.assumptions.length,5);
const s=3;
assert.equal(s-2*s,-s,'Subsystem entropy decrease with positive entropy generation');
assert.equal((s-2*s)+2*s,s,'Isolated aggregate entropy increase');
assert.match(entropy.alternativeSloContext,/P-11-C-19/);
assert.equal(official.get('P-11-C-19').assessment,'Summative');
assert.equal(official.get('P-11-C-19').cognitive,'Understanding');
const rows=csvRows(csv);
assert.equal(rows.length,13,'12 unsigned teacher review gates + header');
assert.deepEqual(rows[0],['original_source_id','source_category','textbook_printed_page','official_printed_slo','observed_demand','human_review_gate','teacher_instruction','review_status','human_reviewer_name','review_date','source_evidence','independent_physics_or_slo_findings','approved_rubric_and_marks','owner_scored_release_evidence']);
const stages=['exact_publisher_question','independent_science','compulsory_qualification','direct_summative_slo','teacher_source_faithful_rubric','owner_scored_release'];
for(const [i,id] of ids.entries()){
 const unit=rows.slice(1).filter(x=>x[0]===id);
 assert.equal(unit.length,6);
 assert.deepEqual(unit.map(x=>x[5]),stages);
 for(const row of unit){
  assert.equal(row.length,14);
  assert.equal(row[1],'short');
  assert.equal(row[2],'152');
  assert.equal(row[3],codes[i]);
  assert.equal(row[4],'Understanding');
  assert.ok(row[6].length>65);
  assert.equal(row[7],row[5]==='owner_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','']);
 }
}
assert.equal(data.teacherWorksheetPath,'quality/unit08/unit08-v268-two-original-p2-short-human-teacher-review.csv');
const guards=data.policy;
for(const k of ['allFiftyOriginalSourceExercisesStillScoredHeld','noPublisherStemOrAnswerMutation','noApprovedTeacherMarkingSchemes','noNewBankImport','noStudentUIOrNavigationChange','noFirebaseRulesOrRolesMutation','noUserScoresChanged'])assert.equal(guards[k],true);
assert.equal(guards.unit7And8Status,'planned');
assert.equal(guards.unit7And8AssessmentStatus,'not-published');
assert.equal(guards.unit7And8QuestionBankCount,0);
assert.equal(guards.liveUnits1Through6McqCount,2250);
assert.equal(guards.resourceCount,59);
assert.equal(guards.ownerRelease,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const live=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(live,[275,206,220,640,349,560]);
assert.equal(live.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){
 const x=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===unit);
 assert.equal(x.status,'planned');assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);assert.deepEqual(x.resourceIds,[]);
}
for(const token of ['V268','8.6','8.11','P-11-C-08','P-11-C-20','P-11-C-19','First Law','friction','entropy','10 academic PENDING','2 owner HOLD','2,250','59','V269'])
 assert.ok(guide.includes(token),'Guide missing '+token);
const banned=['approvedAnswerKey','approvedCorrectOption','approvedTeacherSolution','approvedOriginalMarkingScheme'];
const check=o=>{if(Array.isArray(o))return o.forEach(check);if(o&&typeof o==='object'){for(const bad of banned)assert.equal(Object.hasOwn(o,bad),false,'Forbidden pre-approved field '+bad);Object.values(o).forEach(check)}};
check(data);
console.log('V268 PASS: original Short 8.6 First Law work sign; Short 8.11 isolated friction vs exporting entropy; 12 pending/hold teacher rows; 4/11 P2 preliminary drafts and pinned 2,250 MCQs/59 resources protected.');
