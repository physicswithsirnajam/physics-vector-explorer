#!/usr/bin/env node
'use strict';
// V278 original Unit 8 P1 short 8.13 / comprehensive 8.2: REVIEW ONLY.
// Never certify a source key, omit one of the four thermos subparts, or import a scored original.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const pack=j('quality/unit08/unit08-v278-two-p1-short813-comp82-thermos-gaslaws-slo-no-keys.json');
const csv=read('quality/unit08/unit08-v278-two-p1-short813-comp82-human-slo-review.csv');
const guide=read('quality/unit08/unit08-v278-two-p1-short813-comp82-teacher-thermos-gaslaws-guide.md');
const v242=j('quality/unit08/unit08-v242-short09-13-review-no-answers.json');
const v243=j('quality/unit08/unit08-v243-comprehensive01-04-review-no-answers.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v277=j('quality/unit08/unit08-v277-two-p1-short89-810-system-entropy-slo-review-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function parseCsv(source){const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<source.length;i++){const c=source[i];
  if(q){if(c==='"'){if(source[i+1]==='"'){cell+='"';i++}else q=false;}else cell+=c;}
  else if(c==='"')q=true;else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
  else if(c!=='\r')cell+=c;
 }
 assert.equal(q,false);if(row.length||cell){row.push(cell);rows.push(row);}return rows;
}
const ids=['short:8.13','comprehensive:8.2'],numbers=['8.13','8.2'];
const codes=['P-11-C-08','P-11-C-09'],cognitives=['Knowledge + Understanding + Application','Understanding'];
const observed=['Application','Understanding'],secondary=['P-11-C-12','P-11-C-10'];
assert.equal(pack.schema,'psn-grade11-unit08-v278-original-p1-short813-comp82-thermos-gaslaws-no-keys');
assert.equal(pack.version,'V278');
assert.equal(pack.provenance.nbfGrade11SourceSha256,v224.originalTextbook.sha256);
assert.equal(pack.provenance.sourceOriginalPdfPrintedPagesNewlyInspected,false);
assert.equal(pack.provenance.qualifiedTeacherFinalSourceSloAndSolutionSigned,false);
assert.equal(pack.progress.unit8Original50,50);
assert.equal(pack.progress.originalP1Total,21);
assert.deepEqual(pack.progress.priorOriginalP1ItemIds,[
 'mcq:7','mcq:8','mcq:13','mcq:17','mcq:18','short:8.5',
 'short:8.7','short:8.8','short:8.9','short:8.10'
]);
assert.deepEqual([...v277.progress.previousP1DeskItemIds,...v277.progress.newP1Ids],pack.progress.priorOriginalP1ItemIds);
assert.deepEqual(pack.progress.currentOriginals,ids);
assert.equal(pack.progress.preliminaryP1OriginalSourceDossiers,12);
assert.equal(pack.progress.remainingP1NoDedicatedReview,9);
assert.equal(pack.progress.priorOriginalP2ScienceDrafts,11);
assert.equal(pack.progress.priorOriginalP3StandardDrafts,8);
assert.equal(pack.progress.originalP0SourceHeld,10);
assert.equal(pack.progress.independentAlternativeDraftsStillHeld,14);
assert.equal(pack.progress.originalQualifiedTeacherApprovedKeys,0);
assert.equal(pack.progress.originalItemOfficialSloCertifications,0);
assert.equal(pack.progress.originalOwnerScoredStudentPublishes,0);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(pack.items.map(x=>x.id),ids);
for(let i=0;i<2;i++){
 const id=ids[i],number=numbers[i],item=pack.items[i],original=v249.entries.find(x=>x.id===id),prior=(i===0?v242:v243).items.find(x=>x.sourceNumber===number);
 const priority=v264.items.find(x=>x.id===id),official=v224.officialFramework.slos.find(x=>x.printedCode===codes[i]);
 assert.ok(original&&prior&&priority&&official,'Original source and official code for '+id);
 assert.equal(original.studentRelease,'HOLD');assert.equal(original.approvedAnswerOrMarkingScheme,false);
 assert.equal(priority.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(prior.studentRelease,'HOLD');assert.equal(prior.teacherScienceApproval,'PENDING');
 assert.equal(prior.teacherSloApproval,'PENDING');assert.equal(prior.approvedTeacherMarkingScheme,false);
 assert.equal(item.originalCategory,i===0?'short':'comprehensive');
 assert.equal(item.originalNumber,number);
 assert.deepEqual(item.originalPrintedPages,[152]);
 assert.equal(item.sourceOriginalReview,original.priorReviewFile);
 assert.equal(item.originalTopic,original.topic);
 assert.equal(item.teacherPriority,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 const src=item.sourceEvidence;
 assert.equal(src.verifiedOriginalPublisherStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(src.publisherStemCompulsoryRepair,false);
 assert.equal(src.teacherSolutionQualificationMandatory,i===0);
 assert.equal(src.teacherSloCognitiveDecisionMandatory,true);
 assert.deepEqual(src.originalSourceFlags,original.priorSourceFlags);
 assert.equal(src.requiredPresentationCompleteness,original.presentationCompletenessRequirement);
 assert.equal(src.priorSourceReason,original.sourceReasonReference);
 assert.equal(src.originalStemNotTranscribed,true);
 assert.equal(src.originalSourceAnswersNotCopied,true);
 assert.equal(src.sourcePageNotReopenedInV278,true);
 assert.equal(src.originalSourceFullWordingAndSubpartsHumanReview,'PENDING');
 const slo=item.authenticOfficialCandidate;
 assert.equal(slo.printedCode,official.printedCode);
 assert.equal(slo.printedLabel,official.displayShortDescription);
 assert.equal(slo.printedAssessment,'Summative');
 assert.equal(slo.printedCognitive,cognitives[i]);
 assert.equal(slo.printedFrameworkPage,13);
 assert.equal(slo.originalObservedCognitive,observed[i]);
 assert.equal(slo.priorItemMatch,'PROVISIONAL-CANDIDATE');
 assert.equal(slo.secondaryProvisionalCode,secondary[i]);
 assert.equal(slo.itemSpecificDirectness,'PENDING-QUALIFIED-TEACHER');
 assert.equal(slo.officialAndObservedCognitiveFit,'PENDING-QUALIFIED-TEACHER');
 assert.equal(slo.originalStudentScoring,'HOLD');
 const science=item.teacherOnlyPhysics;
 assert.equal(science.teacherAnswer,'PENDING');
 assert.equal(science.sourceNumericalAnswersCopied,false);
 assert.equal(science.originalNbfPageVisuallyRechecked,false);
 assert.equal(science.physicsAssumptions.length,8);
 assert.equal(science.provisionalModelEquations.length,4);
 assert.equal(item.permittedTeacherRulings.length,3);
 assert.ok(item.permittedTeacherRulings.every(x=>x.review==='PENDING'));
 const gates=item.academicSignoff;
 for(const key of ['originalTextAndAllSubparts','independentConditionalScience','authenticPrintedDirectSummative','officialVsObservedCognitiveScope','fullOriginalAnswerAndMarkingDecision'])assert.equal(gates[key],'PENDING');
 for(const key of ['reviewer','reviewDate','originalNbfVisualEvidence','authenticOfficialPageEvidence','approvedOriginalRubric'])assert.equal(gates[key],null);
 assert.equal(gates.separateOwnerScoreRelease,'HOLD');
 assert.deepEqual(item.release,{originalTextChanged:false,originalRequiredPartsOmitted:false,sourceAnswersApproved:false,originalSloCertified:false,studentScoredImport:false,ownerScoredRelease:'HOLD'});
}
const thermos=pack.items[0],gas=pack.items[1];
assert.deepEqual(thermos.teacherOnlyPhysics.requiredOriginalSubparts,['i','ii','iii','iv']);
assert.deepEqual(v242.items.find(x=>x.sourceNumber==='8.13').subparts,['i','ii','iii','iv']);
assert.deepEqual(v249.entries.find(x=>x.id==='short:8.13').originalSubparts,['i','ii','iii','iv']);
assert.match(thermos.sourceEvidence.requiredPresentationCompleteness,/all four source subparts/);
assert.deepEqual(gas.teacherOnlyPhysics.sourceThreeNamedLaws,['Boyle','Charles','Gay-Lussac']);
assert.deepEqual(gas.teacherOnlyPhysics.originalBookSubsectionPages,[134,135]);
assert.deepEqual(v243.items.find(x=>x.sourceNumber==='8.2').sourceCoveragePages,[134,135]);
const tKelvin=293.15,V0=0.003,P0=100000;
const V1=2*V0,T1=2*tKelvin;
assert.equal(V1/T1,V0/tKelvin,'Synthetic Charles law under fixed P and n');
assert.equal(P0*V0,(P0/2)*V1,'Synthetic Boyle law at fixed T and n');
assert.equal((P0*2)/(tKelvin*2),P0/tKelvin,'Synthetic Gay-Lussac under fixed V and n');
const heatIn=0,workOn=25;
assert.equal(heatIn+workOn,25,'Synthetic thermos First Law work-on convention');
assert.equal(heatIn-(-workOn),25,'Equivalent work-by convention, NOT original publisher solution');
const records=parseCsv(csv);
assert.equal(records.length,13);
assert.deepEqual(records[0],['original_id','original_page','authentic_candidate_printed_slo','printed_cognitive','observed_original_cognitive','teacher_gate','specific_original_source_physics_framework_evidence','status','qualified_reviewer','review_date','authentic_nbf_source_stem_subparts_evidence','conditional_physics_evidence','printed_direct_slo_cognitive_judgement','signed_original_answer_rubric_marks','owner_release_evidence']);
const names=['verify_source_all_parts','independent_science_assumptions','authenticate_direct_summative_slo','observed_cognitive_scope','source_exact_answer_rubric_disposition','owner_independent_scored_release'];
for(let i=0;i<2;i++){
 const rows=records.slice(1).filter(x=>x[0]===ids[i]);
 assert.equal(rows.length,6);assert.deepEqual(rows.map(x=>x[5]),names);
 for(const row of rows){
  assert.equal(row.length,15);assert.equal(row[1],'152');
  assert.equal(row[2],codes[i]);assert.equal(row[3],cognitives[i]);
  assert.equal(row[4],observed[i]);assert.ok(row[6].length>80);
  assert.equal(row[7],row[5]==='owner_independent_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(pack.humanReviewWorksheet,'quality/unit08/unit08-v278-two-p1-short813-comp82-human-slo-review.csv');
for(const [key,value] of Object.entries(pack.releaseLocks))if(typeof value==='boolean')assert.equal(value,true,'Source lock '+key);
assert.equal(pack.releaseLocks.units7and8Status,'planned');
assert.equal(pack.releaseLocks.units7and8AssessmentStatus,'not-published');
assert.equal(pack.releaseLocks.units7and8OriginalScoredBankCount,0);
assert.equal(pack.releaseLocks.existingPinnedGrade11Unit1to6PublicMcqs,2250);
assert.equal(pack.releaseLocks.existingPortalLearningResources,59);
assert.equal(pack.releaseLocks.ownerOriginalStudentScoredRelease,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===n);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const s of ['V278','Short 8.13','Comprehensive 8.2','P-11-C-08','P-11-C-09','P-11-C-10','P-11-C-12','Boyle','Charles','Gay-Lussac','(i)','(ii)','(iii)','(iv)','12 of 21','2,250','59','V279'])assert.ok(guide.includes(s),'Guide omitted '+s);
console.log('V278 PASS: original Short 8.13 all four source subparts, original Comp 8.2 three named gas laws, authentic provisional P-11-C-08/09 cognition and release holds, 12 unsigned academic/owner gates, 2250 MCQs/59 catalog protected.');
