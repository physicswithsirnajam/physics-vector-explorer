#!/usr/bin/env node
'use strict';
// V269 source-faithful teacher-only review: provisional physics is NOT a signed marking scheme.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(base,p),'utf8'),j=p=>JSON.parse(read(p));
const pack=j('quality/unit08/unit08-v269-two-p2-comprehensive81-83-teacher-science-no-keys.json');
const csv=read('quality/unit08/unit08-v269-two-p2-comprehensive-human-review.csv');
const guide=read('quality/unit08/unit08-v269-two-p2-comprehensive-teacher-science-guide.md');
const prior=j('quality/unit08/unit08-v243-comprehensive01-04-review-no-answers.json');
const prior249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const audit=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const fw=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const previous=j('quality/unit08/unit08-v268-two-p2-original-shorts-firstlaw-friction-no-approved-answers.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
const ids=['comprehensive:8.1','comprehensive:8.3'], codes=['P-11-C-02','P-11-C-08'];
function parseCSV(s){
 const out=[];let row=[],field='',quoted=false;
 for(let i=0;i<s.length;i++){
  const ch=s[i];
  if(quoted){if(ch==='"'){if(s[i+1]==='"'){field+='"';i++}else quoted=false}else field+=ch}
  else if(ch==='"')quoted=true;
  else if(ch===','){row.push(field);field=''}
  else if(ch==='\n'){row.push(field);out.push(row);row=[];field=''}
  else if(ch!=='\r')field+=ch;
 }
 assert.equal(quoted,false,'CSV must have closed quotes');
 if(row.length||field){row.push(field);out.push(row)}
 return out;
}
assert.equal(pack.schema,'psn-grade11-unit08-v269-two-p2-comprehensive81-83-teacher-explanations-no-keys');
assert.equal(pack.version,'V269');
assert.equal(pack.provenance.originalPdfSha256,fw.originalTextbook.sha256);
assert.equal(pack.provenance.originalNbfExercisePage,152);
assert.deepEqual(pack.provenance.originalTopicDiscussionPages,[129,130,135,136,139,140]);
assert.equal(pack.provenance.originalSourcePdfReopenedForV269,false);
assert.equal(pack.provenance.independentSignedTeacherEvidence,false);
assert.equal(pack.counts.originalQuestionsInBatch,2);
assert.deepEqual(pack.counts.originalIds,ids);
assert.deepEqual(pack.counts.previouslyPreparedP2OriginalIds,['short:8.3','short:8.4','short:8.6','short:8.11']);
assert.deepEqual(previous.items.map(x=>x.id),['short:8.6','short:8.11']);
assert.equal(pack.counts.cumulativeP2Drafted,6);
assert.equal(pack.counts.originalP2Pool,11);
assert.equal(pack.counts.remainingP2Undrafted,5);
assert.equal(audit.summary.mutuallyExclusivePriorityCounts['P2-TEACHER-SCIENCE-OR-PRESENTATION'],11);
assert.equal(pack.counts.originalSourceHeld,10);
assert.equal(pack.counts.priorAlternativeDraftsNotApproved,14);
assert.equal(pack.counts.originalTeacherKeysApproved,0);
assert.equal(pack.counts.originalHumanScienceCertifications,0);
assert.deepEqual(pack.items.map(x=>x.id),ids);
const official=new Map(fw.officialFramework.slos.map(x=>[x.printedCode,x]));
for(let i=0;i<ids.length;i++){
 const x=pack.items[i],o=prior249.entries.find(z=>z.id===ids[i]);
 const p=prior.items.find(z=>z.sourceNumber===x.originalQuestionNumber);
 const a=audit.items.find(z=>z.id===ids[i]);
 const slo=official.get(codes[i]);
 assert.ok(o&&p&&a&&slo,'Source record not found '+ids[i]);
 assert.equal(x.originalCategory,'comprehensive');
 assert.equal(x.originalQuestionNumber,['8.1','8.3'][i]);
 assert.deepEqual(x.originalExercisePrintedPages,[152]);
 assert.deepEqual(x.originalExercisePrintedPages,o.printedPages);
 assert.deepEqual(x.originalChapterReviewPages,p.sourceCoveragePages);
 assert.equal(x.originalTopic,o.topic);
 assert.equal(x.priorPublisherReview,'quality/unit08/unit08-v243-comprehensive01-04-review-no-answers.json');
 assert.equal(x.priorPublisherReviewVersion,'V243');
 assert.equal(x.v264Priority,'P2-TEACHER-SCIENCE-OR-PRESENTATION');
 assert.equal(a.teacherQueue,x.v264Priority);
 assert.equal(p.compulsoryExplanationBeforeAssessedUse,true);
 assert.equal(p.teacherScienceApproval,'PENDING');
 assert.equal(p.teacherSloApproval,'PENDING');
 assert.equal(o.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(o.compulsorySolutionQualification,true);
 assert.equal(o.compulsorySloOrCognitiveAdjudication,false);
 assert.equal(o.approvedAnswerOrMarkingScheme,false);
 assert.equal(o.studentRelease,'HOLD');
 const orig=x.sourceTriage;
 assert.equal(orig.publisherQuestionTextPreserved,true);
 assert.equal(orig.newlyOpenedOriginalPublisherPdf,false);
 assert.equal(orig.exactOriginalStemReplicated,false);
 assert.equal(orig.priorPublisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(orig.compulsoryPublisherSourceRepair,false);
 assert.equal(orig.compulsoryTeacherScienceQualification,true);
 assert.equal(orig.optionalTeacherNoteFlag,false);
 assert.equal(orig.compulsorySloCognitiveAdjudication,false);
 assert.equal(orig.originalScientificReason,o.sourceReasonReference);
 assert.equal(orig.actualPublisherQuestionAndSubpartsHumanRecheck,'PENDING');
 const f=x.printedSloProvisional;
 assert.equal(f.printedCode,codes[i]);
 assert.equal(f.description,slo.displayShortDescription);
 assert.equal(f.assessment,'Summative');
 assert.equal(f.cognitive,slo.cognitive);
 assert.equal(f.frameworkPdfPage,slo.frameworkPdfPage);
 assert.equal(f.observedOriginalQuestionCognitive,'Understanding');
 assert.equal(f.independentTeacherDirectSloApproval,'PENDING');
 const science=x.teacherScienceDraft;
 assert.ok(science.central.length>150);
 assert.equal(science.steps.length,i===0?6:8);
 assert.ok(science.steps.every(s=>s.length>85),'Must present source-specific defensible explanation');
 assert.ok(science.equations.length>=4);
 assert.ok(science.caution.length>=6);
 assert.equal(science.sourceOriginalNumbersInvented,false);
 assert.equal(science.approvedResponseOrMarkAllocation,null);
 assert.ok(science.optionalContextSlo.length>0);
 const h=x.independentHumanReviews;
 for(const k of ['exactOriginalPublisherPrompt','correctScienceAndModelAssumptions','compulsoryAnswerCaveats','officialFBISESummativeSloCognitive','sourceFaithfulRubricExplanationAndMarks'])assert.equal(h[k],'PENDING');
 for(const k of ['reviewer','reviewedDate','reviewEvidence','approvedMarks'])assert.equal(h[k],null);
 assert.equal(h.separateOwnerStudentPublication,'HOLD');
 assert.equal(x.publication.approvedTeacherResponse,false);
 assert.equal(x.publication.publishedTeacherKey,false);
 assert.equal(x.publication.publishedStudentScoreItem,false);
 assert.equal(x.publication.bankImported,false);
 assert.equal(x.publication.ownerPermission,'HOLD');
}
const energy=pack.items[0].teacherScienceDraft,firstlaw=pack.items[1].teacherScienceDraft;
assert.match(energy.central,/fixed amount of ideal gas U depends on T alone/);
assert.ok(energy.equations.some(x=>/monatomic classical ideal gas only/.test(x)));
assert.ok(energy.steps.some(x=>/phase/.test(x)));
assert.ok(energy.caution.some(x=>/polyatomic/.test(x)));
assert.ok(energy.caution.some(x=>/Celsius/.test(x)));
assert.equal(energy.optionalContextSlo,'P-11-C-12');
const N=2,R=8.314,T=300;
const U=1.5*N*R*T;
assert.equal(1.5*N*R*(2*T),2*U,'Synthetic fixed classical monatomic ideal gas scaling, NOT original publisher answer');
assert.match(firstlaw.central,/ΔU=Q_in−W_by/);
assert.ok(firstlaw.equations.some(x=>/W_on = −W_by/.test(x)));
assert.ok(firstlaw.steps.some(x=>/open mass-flow/.test(x)));
assert.ok(firstlaw.caution.some(x=>/rigid/.test(x)));
assert.equal(firstlaw.optionalContextSlo,'P-11-C-11');
const E=100;
assert.equal(E-0,E,'Synthetic heated closed rigid vessel');
assert.equal(0-(-E),E,'Synthetic insulated compression with work by=-E');
assert.equal((E-0)-(0-(-E)),0,'State change equal across synthetic distinct paths');
const rows=parseCSV(csv);
assert.equal(rows.length,13);
assert.deepEqual(rows[0],['original_question_id','printed_page','official_slo_code','observed_cognitive_level','review_gate','teacher_source_and_science_requirement','review_status','reviewer_full_name','review_date','printed_source_evidence','independent_science_slo_findings','signed_source_faithful_rubric_and_marks','owner_release_evidence']);
const gates=['exact_original_question','independent_science_model','compulsory_explanation_qualifications','authentic_direct_summative_slo','teacher_original_marking_scheme','owner_scored_release'];
for(let i=0;i<ids.length;i++){
 const subset=rows.slice(1).filter(z=>z[0]===ids[i]);
 assert.equal(subset.length,6);
 assert.deepEqual(subset.map(z=>z[4]),gates);
 for(const r of subset){
  assert.equal(r.length,13);
  assert.equal(r[1],'152');
  assert.equal(r[2],codes[i]);
  assert.equal(r[3],'Understanding');
  assert.ok(r[5].length>75);
  assert.equal(r[6],r[4]==='owner_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(r.slice(7),['','','','','','']);
 }
}
assert.equal(pack.reviewWorksheet,'quality/unit08/unit08-v269-two-p2-comprehensive-human-review.csv');
const guards=pack.release;
for(const k of ['allOriginalFiftyScoredHeld','originalPublisherTextUnchanged','noApprovedAnswerKeysOrMarkingScheme','noQuestionBankImport','noStudentUiOrNavigationChange','noFirebaseAuthOrRoleChanges','noStudentScoreChanges'])assert.equal(guards[k],true);
assert.equal(guards.unit7And8Status,'planned');
assert.equal(guards.unit7And8AssessmentStatus,'not-published');
assert.equal(guards.unit7And8BankCount,0);
assert.equal(guards.protectedPinnedUnit1To6Mcqs,2250);
assert.equal(guards.protectedCatalogResources,59);
assert.equal(guards.ownerRelease,'HOLD');
assert.equal(audit.summary.originalEndExerciseItemCount,50);
assert.equal(audit.summary.originalSourceHeld,10);
assert.equal(audit.summary.historicalIndependentDrafts,14);
const unitCounts=bank.grades.find(z=>z.grade===11).units.map(z=>z.liveMcqCount);
assert.deepEqual(unitCounts,[275,206,220,640,349,560]);
assert.equal(unitCounts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const u of [7,8]){
 const x=catalog.grades.find(z=>z.grade===11).units.find(z=>z.unit===u);
 assert.equal(x.status,'planned');
 assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);
 assert.deepEqual(x.resourceIds,[]);
}
for(const token of ['V269','Comprehensive 8.1','Comprehensive 8.3','P-11-C-02','P-11-C-08','monatomic','heat','work','10 academic PENDING','2 owner HOLD','2,250','59','V270'])assert.ok(guide.includes(token),'Missing source-teacher guide note: '+token);
const banned=['approvedAnswerKey','correctLetter','teacherSignedMarkingScheme','studentPublishedOriginalAnswer'];
const noKeys=x=>{if(Array.isArray(x))return x.forEach(noKeys);if(x&&typeof x==='object'){for(const k of banned)assert.equal(Object.hasOwn(x,k),false);Object.values(x).forEach(noKeys)}};
noKeys(pack);
console.log('V269 PASS: complete original Comprehensive8.1 U(T)/mono/phase cautions and Comprehensive8.3 First Law work sign; 12 unsigned gates; 6/11 P2 draft coverage, 2250 pinned MCQs and 59 resources protected.');
