#!/usr/bin/env node
'use strict';
// V266: inherited NBF source audits and unapproved teacher reasoning, not a student answer key.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=p=>JSON.parse(read(p));
const data=load('quality/unit08/unit08-v266-four-p3-originals-teacher-reasoning-no-approved-answers.json');
const guide=read('quality/unit08/unit08-v266-last-four-p3-originals-teacher-science-guide.md');
const worksheet=read('quality/unit08/unit08-v266-four-p3-originals-teacher-signoff-worksheet.csv');
const v239=load('quality/unit08/unit08-v239-end-mcq13-18-review-no-keys.json');
const v240=load('quality/unit08/unit08-v240-short01-04-review-no-answers.json');
const v242=load('quality/unit08/unit08-v242-short09-13-review-no-answers.json');
const v249=load('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=load('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v265=load('quality/unit08/unit08-v265-four-p3-original-mcq-teacher-reasoning-no-approved-keys.json');
const fw=load('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=load('question-bank/manifest.json'),catalog=load('portal/learning-catalog.json');
const ids=['mcq:16','short:8.1','short:8.2','short:8.12'];
const firstIds=['mcq:1','mcq:4','mcq:5','mcq:6'];
const codes=['P-11-C-04','P-11-C-09','P-11-C-12','P-11-C-17'];
const pages=[[151],[152],[152],[152]];
const prior=[v239,v240,v240,v242];
function rowsCSV(str){
 const out=[];let field='',row=[],quoted=false;
 for(let i=0;i<str.length;i++){
  const ch=str[i];
  if(quoted){if(ch==='"'){if(str[i+1]==='"'){field+='"';i++}else quoted=false;}else field+=ch;}
  else if(ch==='"')quoted=true;
  else if(ch===','){row.push(field);field='';}
  else if(ch==='\n'){row.push(field);out.push(row);row=[];field='';}
  else if(ch!=='\r')field+=ch;
 }
 assert.equal(quoted,false,'CSV quote must close');
 if(row.length||field){row.push(field);out.push(row)}
 return out;
}
assert.equal(data.version,'V266');
assert.equal(data.schema,'psn-grade11-unit08-v266-remaining-four-p3-teacher-physics-review-no-answers');
assert.equal(data.provenance.originalSourceSha256,fw.originalTextbook.sha256);
assert.equal(data.provenance.sourceOriginalStemOptionsUnchanged,true);
assert.equal(data.provenance.sourcePdfFreshlyOpenedInThisChange,false);
assert.equal(data.provenance.actualQualifiedIndependentHumanReviewDone,false);
assert.deepEqual(data.batch.originalItems,ids);
assert.deepEqual(data.batch.firstP3BatchOriginalItems,firstIds);
assert.equal(data.batch.count,4);
assert.equal(data.batch.combinedP3Coverage,8);
assert.equal(data.batch.totalP3InV264,8);
assert.equal(data.batch.noOriginalAnswerKeysApproved,0);
assert.equal(data.batch.previousOriginalSourceHoldsRemain,10);
assert.equal(data.batch.priorHistoricalIndependentAlternativesRemainUnapproved,14);
assert.deepEqual(v265.items.map(x=>x.id),firstIds);
assert.equal(v264.items.filter(x=>x.teacherQueue==='P3-STANDARD-TEACHER-SIGNOFF').length,8);
assert.deepEqual(v264.items.filter(x=>x.teacherQueue==='P3-STANDARD-TEACHER-SIGNOFF').map(x=>x.id).sort(),[...ids,...firstIds].sort());
assert.deepEqual(data.items.map(x=>x.reviewId),ids);
const official=new Map(fw.officialFramework.slos.map(x=>[x.printedCode,x]));
const categories=['mcq','short','short','short'];
for(const [i,item] of data.items.entries()){
 const original=v249.entries.find(x=>x.id===item.reviewId);
 const audit=v264.items.find(x=>x.id===item.reviewId);
 const prev=prior[i].items.find(x=>x.sourceNumber===item.originalNumber);
 const slo=official.get(codes[i]);
 assert.ok(original&&audit&&prev&&slo);
 assert.equal(item.category,categories[i]);
 assert.equal(item.originalNumber,original.sourceNumber);
 assert.deepEqual(item.originalPages,pages[i]);
 assert.deepEqual(item.originalPages,original.printedPages);
 assert.equal(item.originalTopic,original.topic);
 assert.equal(item.originalReviewFile,original.priorReviewFile);
 assert.equal(item.v264Priority,'P3-STANDARD-TEACHER-SIGNOFF');
 assert.equal(item.v264Priority,audit.teacherQueue);
 assert.equal(item.priorDeskReviewVersion,original.priorReviewVersion);
 const state=item.sourceState;
 for(const k of ['originalPublisherStemAndOptionsNotRecreated','originalPublisherTextbookNotModified','previousNoNewStemDefectFlag','previousNoCompulsorySolutionFlag','previousNoCompulsorySloAdjudicationFlag','optionalTeacherNoteRequiredForClarity'])assert.equal(state[k],true,item.reviewId+' '+k);
 assert.equal(state.originalPdfReinspectedForV266,false);
 assert.equal(state.previousReviewerSourceReason,original.sourceReasonReference);
 assert.equal(state.qualifiedOriginalSourceRecheck,'PENDING');
 assert.equal(original.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(original.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(original.compulsorySolutionQualification,false);
 assert.equal(original.compulsorySloOrCognitiveAdjudication,false);
 assert.equal(original.optionalTeacherNote,true);
 assert.equal(original.approvedAnswerOrMarkingScheme,false);
 assert.equal(original.studentRelease,'HOLD');
 assert.equal(prev.studentRelease,'HOLD');
 assert.equal(item.originalPrintedSloProvisional.printedCode,slo.printedCode);
 assert.equal(item.originalPrintedSloProvisional.shortDescription,slo.displayShortDescription);
 assert.equal(item.originalPrintedSloProvisional.printedAssessment,slo.assessment);
 assert.equal(item.originalPrintedSloProvisional.printedCognitive,slo.cognitive);
 assert.equal(item.originalPrintedSloProvisional.frameworkPdfPage,slo.frameworkPdfPage);
 assert.equal(item.originalPrintedSloProvisional.observedItemDemand,original.observedCognitive);
 assert.equal(item.originalPrintedSloProvisional.originalDirectFitTeacherSignoff,'PENDING');
 assert.equal(item.originalPrintedSloProvisional.certification,'PROVISIONAL-NOT-HUMAN-APPROVED');
 assert.equal(slo.assessment,'Summative');
 assert.equal(slo.cognitive,i===0?'Knowledge':'Understanding');
 const note=item.teacherReasoningCandidate;
 assert.ok(note.scientificReasoning.length>160,'Unqualified explanation '+item.reviewId);
 assert.ok(note.sourceExactness.length>120,'Publisher provenance missing '+item.reviewId);
 assert.ok(note.modelChecks.length>=4);
 assert.ok(note.modelChecks.every(x=>x.length>=65));
 assert.ok(note.provisionalEquations.length>=1);
 assert.equal(note.markAllocation,'NOT-SET');
 for(const k of ['exactPublisherWordingAndAllSubpartsOrOptions','scientificallyIndependentSecondReview','printedFBISESummativeOutcomeAndCognitive','clarityAndExceptionsOrNotation','separateTeacherRubricOrCorrectOptionKey'])assert.equal(item.teacherHumanReview[k],'PENDING');
 assert.equal(item.teacherHumanReview.originalSourceQuestionScoredRelease,'HOLD');
 for(const k of ['reviewerName','reviewDate','evidenceUrl'])assert.equal(item.teacherHumanReview[k],null);
 assert.equal(item.release.teacherFinalApproved,false);
 assert.equal(item.release.approvedAnswerLetter,null);
 assert.equal(item.release.approvedMarkAllocation,null);
 assert.equal(item.release.studentScored,false);
 assert.equal(item.release.studentUnscoredAnswerPublished,false);
 assert.equal(item.release.questionBankImport,false);
 assert.equal(item.release.ownerPermission,'HOLD');
}
const special=data.items[0].teacherReasoningCandidate;
assert.match(special.scientificReasoning,/k_B = R\/N_A/);
assert.match(special.sourceExactness,/N_A/);
assert.match(special.sourceExactness,/N_o or N_0/);
assert.match(special.sourceAmbiguity,/N_A-VERSUS-N_0-OR-N_o/);
assert.match(special.additionalHumanQuestion,/N_0, N_o/);
assert.notEqual('N_A','N_0');assert.notEqual('N_A','N_o');assert.notEqual('N_0','N_o');
assert.ok(special.modelChecks.some(x=>/hold/i.test(x)),'No scored key when original glyph ambiguous');
const thermo=data.items[1].teacherReasoningCandidate;
assert.match(thermo.scientificReasoning,/approximately fixed/);
assert.ok(thermo.provisionalEquations.some(x=>/P_abs\/T_K/.test(x)));
assert.ok(thermo.modelChecks.some(x=>/gauge pressure/.test(x)));
const syntheticGasState={T1:290,T2:310,Pabs1:101000};
assert.ok(syntheticGasState.Pabs1*syntheticGasState.T2/syntheticGasState.T1>syntheticGasState.Pabs1,'Synthetic P/T test; NOT original source answer');
const phase=data.items[2].teacherReasoningCandidate;
assert.match(phase.scientificReasoning,/intermolecular potential/);
assert.match(phase.scientificReasoning,/ideal gas/);
assert.ok(phase.provisionalEquations.some(x=>/W_by/.test(x)) && guide.includes('expansion work'),'Latent heat still requires First Law boundary work check');
const air=data.items[3].teacherReasoningCandidate;
assert.match(air.scientificReasoning,/vapor-compression/);
assert.ok(air.modelChecks.some(x=>/dehumidification/.test(x)),'Optional room dehumidification distinction preserved');
assert.ok(air.provisionalEquations.some(x=>/Q_hot_rejected = Q_cold_absorbed \+ W_input/.test(x)));
assert.ok(air.modelChecks.some(x=>/fundamentally different/.test(x)));
const syntheticFridge={Qc:500,W:150,Qh:650};
assert.equal(syntheticFridge.Qc+syntheticFridge.W,syntheticFridge.Qh,'Synthetic reversed engine conservation');
assert.equal(data.humanWorksheet,'quality/unit08/unit08-v266-four-p3-originals-teacher-signoff-worksheet.csv');
const rows=rowsCSV(worksheet);
assert.equal(rows.length,25);
const csvHead=['source_item_id','source_category','printed_page','printed_slo','observed_level','review_gate','review_instruction','source_to_inspect','gate_status','human_reviewer_name','reviewed_at','source_evidence','reviewer_findings','teacher_approved_option_or_rubric','owner_release_evidence'];
assert.deepEqual(rows[0],csvHead);
const gates=['original_source','independent_science','source_specific_clarity','direct_official_slo','human_teacher_solution','owner_release'];
for(const [i,id] of ids.entries()){
 const arr=rows.slice(1).filter(row=>row[0]===id);
 assert.equal(arr.length,6);
 assert.deepEqual(arr.map(row=>row[5]),gates);
 for(const row of arr){
  assert.equal(row.length,15);
  assert.equal(row[1],categories[i]);
  assert.equal(row[2],pages[i].join('; '));
  assert.equal(row[3],codes[i]);
  assert.equal(row[4],i===0?'Knowledge':'Understanding');
  assert.ok(row[6].length>65);
  assert.deepEqual(row.slice(9),['','','','','',''],'No human identity or key should be invented');
  assert.equal(row[8],row[5]==='owner_release'?'HOLD':'PENDING');
 }
}
const guard=data.globalGates;
for(const k of ['everyOneOfFiftyOriginalsStillHeldForScoredPublication','originalSourceAndQuestionNumbersProtected','noOriginalPublisherQuestionOrAnswerChanged','noStudentPagesOrNavigationModified','noFirebaseRolesOrAuthChanges','noTeacherApprovedKeysOrReleasedAssessments','noExistingStudentScoresModified'])assert.equal(guard[k],true);
assert.equal(guard.grade11Unit7And8Status,'planned');
assert.equal(guard.grade11Unit7And8Assessment,'not-published');
assert.equal(guard.grade11Unit7And8BankCount,0);
assert.equal(guard.pinnedPreviousGrade11Units1Through6MCQs,2250);
assert.equal(guard.catalogResources,59);
assert.equal(guard.ownerScoredRelease,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const count=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(count,[275,206,220,640,349,560]);
assert.equal(count.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const i of [7,8]){
 const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===i);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const tok of ['V266','MCQ 16','Short Response 8.1','Short Response 8.2','Short Response 8.12','P-11-C-04','P-11-C-09','P-11-C-12','P-11-C-17','N_A','N_0','N_o','20','4','2,250','59','V267'])assert.ok(guide.includes(tok),'Human guide missing '+tok);
const banned=['correctOption','approvedTeacherKey','sourceOriginalAnswerLetter','approvedCorrectLetter','finalMarkingScheme'];
function noKeys(x){if(Array.isArray(x))return x.forEach(noKeys);if(x&&typeof x==='object'){for(const bad of banned)assert.equal(Object.hasOwn(x,bad),false,'Unauthorized key object '+bad);Object.values(x).forEach(noKeys)}}
noKeys(data);
console.log('V266 PASS: four remaining P3 originals, N_A/N_0/N_o glyph guard, tyre absolute P/T, phase-transition U, reverse-engine refrigerator, 24 unsigned human signoffs, 8/8 P3 draft coverage and 2250/59 portal protections.');
