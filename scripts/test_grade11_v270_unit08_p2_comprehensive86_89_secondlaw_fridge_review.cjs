#!/usr/bin/env node
'use strict';
// V270 human signoff must remain blank: CI checks provisional review data and physical constraints only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const data=json('quality/unit08/unit08-v270-two-p2-comprehensive86-89-teacher-science-no-keys.json');
const csv=read('quality/unit08/unit08-v270-two-p2-comprehensive-human-review.csv');
const guide=read('quality/unit08/unit08-v270-two-p2-comprehensive-teacher-science-guide.md');
const prior244=json('quality/unit08/unit08-v244-comprehensive05-07-review-no-answers.json');
const prior245=json('quality/unit08/unit08-v245-comprehensive09-11-review-no-answers.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=json('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v269=json('quality/unit08/unit08-v269-two-p2-comprehensive81-83-teacher-science-no-keys.json');
const bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
function parseCSV(str){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<str.length;i++){
  const c=str[i];
  if(quoted){if(c==='"'){if(str[i+1]==='"'){cell+='"';i++}else quoted=false;}else cell+=c;}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
  else if(c!=='\r')cell+=c;
 }
 assert.equal(quoted,false);
 if(row.length||cell){row.push(cell);rows.push(row)}
 return rows;
}
const ids=['comprehensive:8.6','comprehensive:8.9'],codes=['P-11-C-15','P-11-C-17'];
assert.equal(data.version,'V270');
assert.equal(data.schema,'psn-grade11-unit08-v270-two-p2-comprehensive86-89-secondlaw-refrigerator-no-keys');
assert.equal(data.provenance.originalTextbookSha256,fw.originalTextbook.sha256);
assert.equal(data.provenance.originalPdfReinspectedByV270,false);
assert.equal(data.provenance.qualifiedIndependentHumanSignoffReceived,false);
assert.equal(data.progress.originalItemsThisBatch,2);
assert.deepEqual(data.progress.originalIds,ids);
assert.deepEqual(v269.items.map(x=>x.id),['comprehensive:8.1','comprehensive:8.3']);
assert.deepEqual(data.progress.previouslyDraftedP2Originals,['short:8.3','short:8.4','short:8.6','short:8.11','comprehensive:8.1','comprehensive:8.3']);
assert.equal(data.progress.cumulativeP2ReasoningDrafts,8);
assert.equal(data.progress.originalP2Pool,11);
assert.equal(data.progress.remainingOriginalP2Undrafted,3);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P2-TEACHER-SCIENCE-OR-PRESENTATION'],11);
assert.equal(data.progress.originalPublisherSourceHeld,10);
assert.equal(data.progress.independentAlternativeDraftsUnapproved,14);
assert.equal(data.progress.originalFinalTeacherMarkingSchemesApproved,0);
assert.equal(data.progress.originalScoredStudentItemsReleased,0);
assert.deepEqual(data.items.map(x=>x.id),ids);
const slos=new Map(fw.officialFramework.slos.map(x=>[x.printedCode,x]));
const refs=[prior244,prior245];
for(const [i,item] of data.items.entries()){
 const o=v249.entries.find(x=>x.id===ids[i]),a=v264.items.find(x=>x.id===ids[i]);
 const prior=refs[i].items.find(x=>x.sourceNumber===item.originalPrintedNumber);
 const s=slos.get(codes[i]);
 assert.ok(o&&a&&prior&&s,ids[i]+' missing real source evidence');
 assert.equal(item.category,'comprehensive');
 assert.equal(item.originalPrintedNumber,['8.6','8.9'][i]);
 assert.deepEqual(item.originalPages,[[152],[153]][i]);
 assert.deepEqual(item.originalPages,o.printedPages);
 assert.deepEqual(item.chapterDiscussionPages,prior.sourceCoveragePages);
 assert.equal(item.originalPriorSourceReview,o.priorReviewFile);
 assert.equal(item.v264TeacherPriority,'P2-TEACHER-SCIENCE-OR-PRESENTATION');
 assert.equal(item.v264TeacherPriority,a.teacherQueue);
 assert.equal(prior.compulsoryExplanationBeforeAssessedUse,true);
 assert.equal(prior.studentRelease,'HOLD');
 assert.equal(o.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(o.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(o.compulsorySolutionQualification,true);
 assert.equal(o.compulsorySloOrCognitiveAdjudication,false);
 assert.equal(o.approvedAnswerOrMarkingScheme,false);
 assert.equal(o.studentRelease,'HOLD');
 const si=item.originalSourceIntegrity;
 assert.equal(si.exactNbfPdfNotFreshlyReopenedV270,true);
 assert.equal(si.originalPrintedQuestionNotRewritten,true);
 assert.equal(si.originalQuestionTextNotReproduced,true);
 assert.equal(si.previousSourceStemStatus,o.publisherStemStatus);
 assert.equal(si.previousCompulsorySourceRepair,false);
 assert.equal(si.originalRequiredTeacherScienceQualification,true);
 assert.equal(si.previousCompulsorySloCognitiveReview,false);
 assert.equal(si.originalSourceReason,o.sourceReasonReference);
 assert.equal(si.originalFigureOrSubpartsHumanValidation,'PENDING');
 const c=item.authenticFrameworkProvisional;
 assert.equal(c.printedCode,s.printedCode);
 assert.equal(c.displayShortDescription,s.displayShortDescription);
 assert.equal(c.printedAssessment,'Summative');
 assert.equal(c.printedCognitive,'Understanding');
 assert.equal(c.observedOriginalDemand,'Understanding');
 assert.equal(c.frameworkPdfPage,s.frameworkPdfPage);
 assert.equal(c.humanDirectItemSloReview,'PENDING');
 const science=item.teacherOnlyReasoning;
 assert.ok(science.central.length>180);
 assert.ok(science.modelSequence.length>=7);
 assert.ok(science.modelSequence.every(x=>x.length>=65));
 assert.ok(science.conditionalEquations.length>=5);
 assert.ok(science.compulsoryCautions.length>=7);
 assert.equal(science.teacherCreatedModel.sourcesReproduced,false);
 assert.equal(science.finalOriginalTeacherRubric,null);
 const h=item.qualifiedHumanReview;
 for(const k of ['originalPublisherTextAndAnyFigureOrSubparts','independentScientificDomainAssumptions','compulsorySecondLawOrCOPQualifications','directPrintedFBISESummativeAndCognitive','approvedSourceFaithfulTeacherRubricAndMarks'])assert.equal(h[k],'PENDING');
 for(const k of ['reviewerName','reviewedDate','originalTextEvidence','approvedMarks'])assert.equal(h[k],null);
 assert.equal(h.ownerScoredRelease,'HOLD');
 const p=item.publication;
 assert.equal(p.teacherApproved,false);
 assert.equal(p.approvedAnswerReleased,false);
 assert.equal(p.scoredStudentQuestionPublished,false);
 assert.equal(p.questionBankImported,false);
 assert.equal(p.originalQuestionEdited,false);
 assert.equal(p.ownerPermission,'HOLD');
}
const law=data.items[0].teacherOnlyReasoning,fridge=data.items[1].teacherOnlyReasoning;
assert.match(law.central,/cyclic/);
assert.match(law.central,/sole result/);
assert.match(law.central,/compensating effect/);
assert.ok(law.compulsoryCautions.some(x=>/finite noncyclic/.test(x)));
assert.ok(law.compulsoryCautions.some(x=>/refrigerator/.test(x)));
assert.ok(law.conditionalEquations.some(x=>/W_out = Q_H,in − Q_C,rejected/.test(x)));
assert.ok(law.modelSequence.some(x=>/First Law/.test(x)));
assert.match(fridge.central,/Q_H=Q_C\+W_in/);
assert.match(fridge.central,/COP_C=Q_C\/W_in/);
assert.ok(fridge.conditionalEquations.some(x=>/COP_C,rev = T_C\/\(T_H−T_C\)/.test(x)));
assert.ok(fridge.compulsoryCautions.some(x=>/not infer universal heat-transfer proportionality/.test(x)));
assert.ok(fridge.compulsoryCautions.some(x=>/Kelvin/.test(x)));
assert.ok(fridge.compulsoryCautions.some(x=>/heat-pump/.test(x)));
const Tc=270,Th=300,W=20,Qc=180;
assert.equal(Tc/(Th-Tc),9,'Only ideal synthetic Carnot COP');
assert.equal(Qc/W,9,'Synthetic refrigerator COP = 9 (no source numerical)');
assert.equal(Qc+W,200,'Synthetic refrigerator work and heat conservation');
assert.ok(Tc>0&&Th>Tc);
const rows=parseCSV(csv);
assert.equal(rows.length,13,'12 unsigned gates plus header');
assert.deepEqual(rows[0],['original_item_id','category','publisher_page','authentic_printed_slo','observed_cognitive','gate','human_review_requirement','status','qualified_reviewer','review_date','original_nbf_evidence','independent_science_slo_findings','approved_original_rubric_marks','owner_scored_permission']);
const stages=['exact_publisher_question','independent_science','mandatory_model_qualification','direct_printed_slo','teacher_marking_rubric','owner_scored_release'];
for(const [i,id] of ids.entries()){
 const set=rows.slice(1).filter(r=>r[0]===id);
 assert.equal(set.length,6);
 assert.deepEqual(set.map(r=>r[5]),stages);
 for(const r of set){
  assert.equal(r.length,14);
  assert.equal(r[1],'comprehensive');
  assert.equal(r[2],i===0?'152':'153');
  assert.equal(r[3],codes[i]);
  assert.equal(r[4],'Understanding');
  assert.ok(r[6].length>60);
  assert.equal(r[7],r[5]==='owner_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(r.slice(8),['','','','','','']);
 }
}
assert.equal(data.humanReviewWorksheet,'quality/unit08/unit08-v270-two-p2-comprehensive-human-review.csv');
for(const k of ['all50OriginalNbfExercisesStillScoredHeld','noPublisherOriginalStemOptionOrAnswerMutation','noApprovedTeacherAnswerOrRubric','noStudentTestBuilderImport','noStudentUiOrNavigationChange','noFirebaseAuthOrRoleMutation','noStudentScoreModification'])assert.equal(data.protection[k],true);
assert.equal(data.protection.grade11Unit7And8Status,'planned');
assert.equal(data.protection.grade11Unit7And8AssessmentStatus,'not-published');
assert.equal(data.protection.grade11Unit7And8QuestionBankCount,0);
assert.equal(data.protection.pinnedUnit1To6Mcqs,2250);
assert.equal(data.protection.pinnedPortalLearningResources,59);
assert.equal(data.protection.ownerFinalPublicationPermission,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const c=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(c,[275,206,220,640,349,560]);
assert.equal(c.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');
 assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);
 assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V270','Comprehensive 8.6','Comprehensive 8.9','P-11-C-15','P-11-C-17','Kelvin','Clausius','COP','reversible','10 academic gates','2 owner decisions','2,250','59','V271'])assert.ok(guide.includes(token),'Guide missing '+token);
const banned=['approvedOriginalAnswer','finalApprovedRubric','teacherSigned','correctAnswerKey','studentPublishedKey'];
function checkNoKeys(o){if(Array.isArray(o))return o.forEach(checkNoKeys);if(o&&typeof o==='object'){for(const k of banned)assert.equal(Object.hasOwn(o,k),false);Object.values(o).forEach(checkNoKeys)}}
checkNoKeys(data);
console.log('V270 PASS: original Comprehensive8.6 Kelvin–Planck/Clausius cyclic/sole-result and original Comprehensive8.9 reversed refrigerator Carnot-only COP; 12 unsigned gates, 8/11 P2 drafts, pinned 2250 MCQs and 59 resources.');
