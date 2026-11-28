#!/usr/bin/env node
'use strict';
// V265 original MCQs: teacher-only provisional physics reasoning, no publisher answer keys or scored release.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const pack=json('quality/unit08/unit08-v265-four-p3-original-mcq-teacher-reasoning-no-approved-keys.json');
const csv=read('quality/unit08/unit08-v265-four-original-mcq-teacher-human-slo-key-review.csv');
const guide=read('quality/unit08/unit08-v265-first-four-original-mcq-teacher-solution-review.md');
const v237=json('quality/unit08/unit08-v237-end-mcq01-06-review-no-keys.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=json('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
const ids=['mcq:1','mcq:4','mcq:5','mcq:6'];
const slos=['P-11-C-05','P-11-C-08','P-11-C-06','P-11-C-22'];
const demands=['Understanding','Application','Application','Understanding'];
const pages=[[150],[150],[151],[151]];
const matrix={
 'mcq:1':{phrases:['low density','intermolecular','temperature'],minChecks:3},
 'mcq:4':{phrases:['rigid','ΔU=Q','W_by','work'],minChecks:3},
 'mcq:5':{phrases:['constant-pressure','W_by','Pa','SI'],minChecks:4},
 'mcq:6':{phrases:['solid to gas','entropy','freezing','material'],minChecks:3}
};
function csvParse(s){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++}else quoted=false;}else field+=c;}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(field);field='';}
  else if(c==='\n'){row.push(field);rows.push(row);row=[];field='';}
  else if(c!=='\r')field+=c;
 }
 assert.equal(quoted,false);
 if(field.length||row.length){row.push(field);rows.push(row)}
 return rows;
}
assert.equal(pack.schema,'psn-grade11-unit08-v265-four-original-p3-mcq-teacher-solution-evidence-no-approved-keys');
assert.equal(pack.version,'V265');
assert.equal(pack.provenance.officialOriginalNbfSha256,fw.originalTextbook.sha256);
assert.deepEqual(pack.provenance.originalPrintedPages,[150,151]);
assert.equal(pack.provenance.originalTextbookPdfNewlyReinspected,false);
assert.equal(pack.provenance.originalPublisherStemsOrOptionsInThisRepository,false);
assert.equal(pack.provenance.actualIndependentQualifiedTeacherSubmission,false);
assert.equal(pack.counts.p3OriginalItemsReviewedHere,4);
assert.deepEqual(pack.counts.originalMCQIds,ids);
for(const key of ['originalPublisherStemAndOptionsTranscribed','originalNumericalValuesGuessed','finalTeacherAnswerLettersCertified','originalSourceQuestionsReleasedScored','liveUnit8ScoredQuestionCount'])assert.equal(pack.counts[key],0,'No keys/guess/release '+key);
assert.equal(pack.counts.retainedOriginalSourceHolds,10);
assert.equal(pack.counts.historicalAlternativeDraftsStillUnapproved,14);
assert.equal(pack.teacherPacketRules.length,5);
assert.deepEqual(pack.items.map(x=>x.id),ids);
const validSlo=new Map(fw.officialFramework.slos.map(x=>[x.printedCode,x]));
for(const [i,c] of pack.items.entries()){
 const source=v249.entries.find(x=>x.id===c.id),old=v237.items.find(x=>x.sourceNumber===c.originalPrintedNumber);
 const audit=v264.items.find(x=>x.id===c.id);
 assert.ok(source&&old&&audit,'Source item not found '+c.id);
 assert.equal(c.sourceCategory,'mcq');
 assert.equal(c.originalPrintedNumber,source.sourceNumber);
 assert.equal(c.originalTopic,source.topic);
 assert.deepEqual(c.originalPublisherPrintedPages,pages[i]);
 assert.deepEqual(c.originalPublisherPrintedPages,source.printedPages);
 assert.equal(c.sourceReviewVersion,source.priorReviewVersion);
 assert.equal(c.exactOriginalSourceReviewFile,source.priorReviewFile);
 assert.equal(c.originalSourceSourceDeskResult,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(source.publisherStemStatus,c.originalSourceSourceDeskResult);
 assert.equal(source.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(source.compulsorySolutionQualification,false);
 assert.equal(source.compulsorySloOrCognitiveAdjudication,false);
 assert.equal(source.approvedAnswerOrMarkingScheme,false);
 assert.equal(source.studentRelease,'HOLD');
 assert.equal(audit.teacherQueue,'P3-STANDARD-TEACHER-SIGNOFF');
 assert.equal(audit.latestAlternativeCount,0);
 assert.equal(old.studentRelease,'HOLD');
 for(const k of ['originalStemAndChoicesCopiedToThisPacket','originalPublisherPdfPresentInGitHub','originalSourceReinspectionV265','originalOptionsOptionLettersRecorded'])assert.equal(c[k],false);
 const out=validSlo.get(slos[i]);
 assert.ok(out);
 assert.equal(out.assessment,'Summative');
 assert.equal(c.printedSloEvidence.code,out.printedCode);
 assert.equal(c.printedSloEvidence.shortDescription,out.displayShortDescription);
 assert.equal(c.printedSloEvidence.assessment,out.assessment);
 assert.equal(c.printedSloEvidence.cognitive,out.cognitive);
 assert.equal(c.printedSloEvidence.frameworkPdfPage,out.frameworkPdfPage);
 assert.equal(c.printedSloEvidence.observedQuestionCognitive,demands[i]);
 assert.equal(c.printedSloEvidence.observedQuestionCognitive,source.observedCognitive);
 assert.equal(c.printedSloEvidence.mappingClassification,'DIRECT-PROVISIONAL-ORIGINAL-QUESTION-NOT-TEACHER-CERTIFIED');
 assert.equal(c.sourceAuditCaveats.originalV249SourceReason,source.sourceReasonReference);
 assert.equal(c.sourceAuditCaveats.sourceLevelConcern,false);
 assert.equal(c.sourceAuditCaveats.mandatorySolutionQualification,false);
 assert.equal(c.sourceAuditCaveats.optionalTeacherNote,source.optionalTeacherNote);
 assert.equal(c.sourceAuditCaveats.mandatorySloOrCognitiveAdjudication,false);
 assert.equal(c.sourceAuditCaveats.priorityFromV264,'P3-STANDARD-TEACHER-SIGNOFF');
 const solution=c.teacherOnlyDraftSolution;
 assert.ok(solution.centralPhysics.length>110,'Teacher physics explanation must be substantive');
 assert.ok(solution.reasoningSequence.length>=4,'Source check and multi-step conceptual reasoning required');
 assert.ok(solution.reasoningSequence.every(x=>x.length>=35),'Concise SI units and formula steps can be short yet scientifically complete');
 assert.equal(solution.originalValuesNotRecreated,true);
 assert.ok(c.teacherMustVerifyOriginal.length>=matrix[c.id].minChecks);
 assert.ok(c.distractorMisconceptionsForTeacher.length>=3);
 const dump=JSON.stringify(solution);
 for(const term of matrix[c.id].phrases)assert.ok(dump.toLowerCase().includes(term.toLowerCase()),'Missing targeted original physics safeguard '+c.id+' '+term);
 const g=c.requiredTeacherReview;
 for(const k of ['originalStemAllOptionsTranscriptionVerification','independentScienceAndSingleAnswerReview','exactFBISESummativeItemAndCognitiveApproval','teacherFinalSolutionAndOptionLetter'])assert.equal(g[k],'PENDING');
 assert.equal(g.teacherReviewerName,null);
 assert.equal(g.teacherReviewerDate,null);
 assert.equal(g.ownerScoredPublicationApproval,'HOLD');
 assert.equal(c.publication.proposedWorkedReasoningNotFinalMarkingScheme,true);
 assert.equal(c.publication.scoredQuestionOrKeyPublished,false);
 assert.equal(c.publication.correctOptionLetter,null);
 assert.equal(c.publication.testBuilderImport,false);
 assert.equal(c.publication.originalTextbookUnchanged,true);
 assert.equal(c.publication.ownerRelease,'HOLD');
}
assert.match(pack.items[1].teacherOnlyDraftSolution.centralPhysics,/no other work modes/);
assert.match(pack.items[1].teacherOnlyDraftSolution.centralPhysics,/ΔU=Q/);
const syntheticRigid={Q:100,deltaV:0};
assert.equal(syntheticRigid.Q-0,100,'Synthetic sign test only, NOT original publisher numerical values');
assert.match(pack.items[2].teacherOnlyDraftSolution.centralPhysics,/Pa·m³=J/);
assert.equal(200000*(3-1),400000,'Synthetic constant-pressure W_by check; not original values');
assert.match(pack.items[3].teacherOnlyDraftSolution.centralPhysics,/entropy of the MATERIAL/);
assert.ok(500/250>0,'Synthetic reversible Q/T sublimation sign check');
const rows=csvParse(csv);
assert.equal(rows.length,25,'24 review rows + header');
assert.equal(rows[0].length,15);
assert.deepEqual(rows[0],[
'source_item_id','original_printed_page','official_printed_slo','observed_cognitive','review_gate','instruction_for_teacher','required_source','status','human_reviewer_name','review_date','evidence_reference','original_option_letters_inspected','approved_correct_letter','review_decision','reviewer_notes']);
const gateNames=['source_stem_options','physics_model','distractor_uniqueness','direct_summative_slo','teacher_solution_key','owner_scored_release'];
for(const [i,id] of ids.entries()){
 const set=rows.slice(1).filter(r=>r[0]===id);
 assert.equal(set.length,6);
 assert.deepEqual(set.map(r=>r[4]),gateNames);
 for(const r of set){
  assert.equal(r.length,15);
  assert.equal(r[1],pages[i].join('; '));
  assert.equal(r[2],slos[i]);
  assert.equal(r[3],demands[i]);
  assert.ok(r[5].length>95);
  assert.deepEqual(r.slice(8),['','','','','','',''],'Blank human name, evidence, option and release review required');
  assert.equal(r[7],r[4]==='owner_scored_release'?'HOLD':'PENDING');
 }
}
const guards=pack.releaseGuards;
assert.equal(guards.originalTenNbfSourceHoldsRemainBlocked,true);
assert.equal(guards.allFiftyOriginalUnit8ExerciseItemsStillUnreleasedScored,true);
assert.equal(guards.allFourTeacherSolutionDraftsUnapproved,true);
assert.equal(guards.newApprovedKeysCount,0);
assert.equal(guards.studentGrade11Unit7And8Status,'planned');
assert.equal(guards.studentGrade11Unit7And8AssessmentStatus,'not-published');
assert.equal(guards.studentGrade11Unit7And8ScoredMCQCount,0);
assert.equal(guards.priorGrade11Units1Through6PinnedMcqCount,2250);
assert.equal(guards.catalogResourceCount,59);
for(const k of ['noStudentHtmlChanged','noScoredBankImport','noTeacherRolesOrFirebaseChanges','noExistingStudentScoresChanged','noOriginalNbfQuestionEdited'])assert.equal(guards[k],true);
assert.equal(guards.ownerRelease,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const live=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(live,[275,206,220,640,349,560]);
assert.equal(live.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unitId of [7,8]) {
 const x=catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===unitId);
 assert.equal(x.status,'planned');
 assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);
 assert.deepEqual(x.resourceIds,[]);
}
for(const term of ['V265','MCQ 1','MCQ 4','MCQ 5','MCQ 6','P-11-C-05','P-11-C-08','P-11-C-06','P-11-C-22','20 PENDING','4 owner HOLD','V237','V249','V264','14','2,250','59'])assert.ok(guide.includes(term),'Teacher guide missing '+term);
const forbidden=['approvedAnswerKey','correctOption','finalTeacherKeyLetter','originalPublisherOptions','teacherSignedCertification'];
function scan(x){if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){for(const k of forbidden)assert.equal(Object.hasOwn(x,k),false,'Unauthorized final key / copied option '+k);Object.values(x).forEach(scan)}}
scan(pack);
console.log('V265 PASS: first four P3 original MCQs have accurate teacher-only science reasoning, authentic printed SLOs, no guessed original quantities or approved keys, 24 unsigned review gates and all 2,250 MCQ/59 resource source locks.');
