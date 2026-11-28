#!/usr/bin/env node
'use strict';
// V275: two original P1 source/SLO quality dossiers, never a scored key or a source-verified answer.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const j=p=>JSON.parse(read(p));
const pack=j('quality/unit08/unit08-v275-two-p1-mcq18-short85-thermal-gas-slo-review-no-keys.json');
const csv=read('quality/unit08/unit08-v275-two-p1-mcq18-short85-human-slo-review.csv');
const guide=read('quality/unit08/unit08-v275-two-p1-mcq18-short85-teacher-evidence-guide.md');
const v239=j('quality/unit08/unit08-v239-end-mcq13-18-review-no-keys.json');
const v241=j('quality/unit08/unit08-v241-short05-08-review-no-answers.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v274=j('quality/unit08/unit08-v274-two-p1-mcq13-17-printed-slo-crosspage-review-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function csvRows(s){
 const out=[];let row=[],cell='',quote=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quote){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else quote=false;}else cell+=c;}
  else if(c==='"')quote=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'){row.push(cell);out.push(row);row=[];cell='';}
  else if(c!=='\r')cell+=c;
 }
 assert.equal(quote,false,'Unclosed CSV cell');
 if(row.length||cell){row.push(cell);out.push(row)}
 return out;
}
const ids=['mcq:18','short:8.5'];
assert.equal(pack.schema,'psn-grade11-unit08-v275-two-p1-mcq18-short85-material-gas-slo-holds');
assert.equal(pack.version,'V275');
assert.equal(pack.provenance.sourceNbfGrade11PdfSha256,v224.originalTextbook.sha256);
assert.equal(pack.provenance.actualOriginalBookPdfReinspected,false);
assert.equal(pack.provenance.genuineIndependentTeacherScienceAndSloSignoffReceived,false);
assert.equal(pack.counts.totalOriginalUnit8Exercises,50);
assert.equal(pack.counts.originalP1Queue,21);
assert.deepEqual(pack.counts.previousP1PacketIds,['mcq:7','mcq:8','mcq:13','mcq:17']);
assert.deepEqual([...v274.counts.earlierP1DeskPackets,...v274.counts.newP1Packets],pack.counts.previousP1PacketIds);
assert.deepEqual(pack.counts.newP1PacketIds,ids);
assert.equal(pack.counts.cumulativeOriginalP1DeskPackets,6);
assert.equal(pack.counts.remainingOriginalP1WithoutDedicatedPackets,15);
assert.equal(pack.counts.previousOriginalP2ScienceDrafts,11);
assert.equal(pack.counts.previousOriginalP3StandardDrafts,8);
assert.equal(pack.counts.originalP0SourceHeld,10);
assert.equal(pack.counts.historicalIndependentAlternativesUnapproved,14);
assert.equal(pack.counts.originalTeacherApprovedScoredKeys,0);
assert.equal(pack.counts.originalHumanCertifiedSloCognitiveOutcomes,0);
assert.equal(pack.counts.originalOwnerScoredReleaseCount,0);
assert.deepEqual(pack.items.map(x=>x.id),ids);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
const printed=v224.officialFramework.slos.find(x=>x.printedCode==='P-11-C-09');
assert.ok(printed,'Authentic original SLO inventory required');
assert.equal(printed.assessment,'Summative');
assert.equal(printed.cognitive,'Understanding');
assert.equal(printed.frameworkPdfPage,13);
assert.ok(!v224.officialFramework.slos.some(x=>/thermal expansion/i.test(x.displayShortDescription)));
for(const [index,id] of ids.entries()){
 const x=pack.items[index],number=index?'8.5':'18';
 const o=v249.entries.find(x=>x.id===id);
 const v=index?v241:v239,source=v.items.find(x=>x.sourceNumber===number),a=v264.items.find(x=>x.id===id);
 assert.ok(o&&source&&a,'Missing source review '+id);
 assert.equal(x.originalPrintedNumber,number);
 assert.equal(x.originalCategory,index?'short':'mcq');
 assert.deepEqual(x.originalPrintedPages,[152]);
 assert.deepEqual(x.originalPrintedPages,o.printedPages);
 assert.equal(x.originalTopic,o.topic);
 assert.equal(x.originalSourceAuditFile,o.priorReviewFile);
 assert.equal(x.priorityLedgerClassification,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(x.priorityLedgerClassification,a.teacherQueue);
 const s=x.originalSourceIntegrity;
 assert.equal(s.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(s.originalStemRepairRequired,false);
 assert.equal(s.qualifiedTeachingExplanationRequired,index===1);
 assert.equal(s.mandatoryDirectSloCognitiveDecision,true);
 assert.equal(s.presentationCompleteness,null);
 assert.equal(s.originalSourceReason,o.sourceReasonReference);
 assert.deepEqual(s.originalSourceFlags,o.priorSourceFlags);
 assert.equal(s.originalPublisherPdfReopenedThisVersion,false);
 assert.equal(s.originalStemAndExactChoicesNotReproduced,true);
 assert.equal(s.originalPublisherAnswerNotReproduced,true);
 assert.equal(s.qualifiedHumanSourceRecheck,'PENDING');
 assert.equal(o.approvedAnswerOrMarkingScheme,false);
 assert.equal(o.studentRelease,'HOLD');
 assert.equal(source.studentRelease,'HOLD');
 assert.equal(source.teacherScienceApproval,'PENDING');
 assert.equal(source.teacherSloApproval,'PENDING');
 const printedSlo=x.directOfficialSloCandidate;
 assert.equal(printedSlo.code,index?'P-11-C-09':null);
 assert.equal(printedSlo.description,index?printed.displayShortDescription:null);
 assert.equal(printedSlo.printedAssessment,index?'Summative':null);
 assert.equal(printedSlo.printedCognitive,index?'Understanding':null);
 assert.equal(printedSlo.printedFrameworkPage,index?13:null);
 assert.equal(printedSlo.observedOriginalDemand,index?'Application':'Knowledge');
 assert.equal(printedSlo.conceptualMatch,index?'PROVISIONAL-CANDIDATE':'NOT-ESTABLISHED');
 assert.equal(printedSlo.risk,index?'PUBLISHED-SUMMATIVE-UNDERSTANDING-VS-ORIGINAL-APPLICATION':'NO-AUTHENTICATED-DIRECT-UNIT08-DOMAIN-C-THERMAL-EXPANSION-SUMMATIVE-SLO');
 assert.equal(printedSlo.noUnverifiedReplacementSlo,true);
 assert.equal(printedSlo.humanDirectSummativeFitCertificated,false);
 assert.equal(printedSlo.studentStrictTheoryScoring,'HOLD');
 const science=x.teacherOnlyScienceAndDecision;
 assert.ok(science.evidenceFromPriorReview.length>140);
 assert.equal(science.conditionalTeacherReasoning.length,8);
 assert.ok(science.conditionalTeacherReasoning.every(y=>y.length>90));
 assert.ok(science.conditionalModelEquations.length>=3);
 assert.equal(science.teacherPhysicsApproval,'PENDING');
 assert.deepEqual(x.teacherDispositionOptions.map(y=>y.code),['UNSCORED-RETAIN','AUTHENTIC-DIRECT-FIT-RECHECK','STRICT-SUMMATIVE-EXCLUDE']);
 assert.ok(x.teacherDispositionOptions.every(y=>y.humanDecision==='PENDING'));
 const h=x.humanReviewGates;
 for(const key of ['completeOriginalSourceItemAndOptions','independentlyCheckPhysicsAndAssumptions','authenticateDirectPrintedSummativeSlo','determineObservedVsOfficialCognitive','originalCompleteTeacherDispositionAnswerAndRubric'])assert.equal(h[key],'PENDING');
 for(const key of ['reviewer','reviewDate','originalNbfPageProof','officialFrameworkProof','originalAnswerOrMarksApproved'])assert.equal(h[key],null);
 assert.equal(h.separateOwnerStudentRelease,'HOLD');
 assert.deepEqual(x.originalStudentScoring,{published:false,approvedOriginalKey:false,approvedSloMapping:false,originalPublisherSourceEdited:false,scoredBankImport:false,ownerRelease:'HOLD'});
}
assert.equal(v239.items.find(x=>x.sourceNumber==='18').candidateSummativeSlo,null);
assert.equal(v239.items.find(x=>x.sourceNumber==='18').observedCognitive,'Knowledge');
assert.equal(v239.items.find(x=>x.sourceNumber==='18').candidateOptionPublished,false);
assert.equal(v241.items.find(x=>x.sourceNumber==='8.5').candidateSummativeSlo,'P-11-C-09');
assert.equal(v241.items.find(x=>x.sourceNumber==='8.5').observedCognitive,'Application');
assert.equal(v241.items.find(x=>x.sourceNumber==='8.5').approvedTeacherMarkingScheme,false);
const gas=pack.items[1].teacherOnlyScienceAndDecision;
assert.equal(gas.originalNumericalTemperatureFromBookNotReproduced,true);
assert.equal(gas.originalNumericalAnswerNotPublished,true);
assert.ok(gas.conditionalModelEquations.some(t=>t.includes('273.15')));
const t1C=22,t1K=t1C+273.15,t2K=2*t1K,t2C=t2K-273.15;
assert.equal(t2K/t1K,2,'SYNTHETIC 22 Celsius example (not source NBF numerical)');
assert.ok(Math.abs(t2C-(2*t1C+273.15))<1e-10,'Celsius doubling would be wrong');
const L=0.2,DT=25,alphaA=12e-6,alphaB=18e-6;
assert.ok(Math.abs(alphaA*L*DT-alphaB*L*DT)>1e-6,'SYNTHETIC material expansion coefficients not original MCQ options');
const density0=500/100,densityHot=500/105;
assert.ok(densityHot<density0,'Fixed mass expanding volume lowers density');
const review=csvRows(csv);
assert.equal(review.length,13);
assert.deepEqual(review[0],['original_item_id','printed_page','verified_printed_slo','printed_slo_cognitive','observed_original_cognitive','human_gate','independent_teacher_instruction','status','teacher_reviewer','review_date','original_nbf_stem_and_options_evidence','independent_physics_and_kelvin_workings','authentic_official_direct_slo_evidence','approved_original_answer_or_marks','separate_owner_release_evidence']);
const gateNames=['exact_original_publisher_source','independent_science_model','direct_authentic_summative_slo','cognitive_compatibility','qualified_teacher_full_source_ruling','separate_owner_scored_release'];
for(const [i,id] of ids.entries()){
 const rows=review.slice(1).filter(x=>x[0]===id);
 assert.equal(rows.length,6);
 assert.deepEqual(rows.map(x=>x[5]),gateNames);
 for(const row of rows){
  assert.equal(row.length,15);assert.equal(row[1],'152');
  assert.equal(row[2],i?'P-11-C-09':'NO-DIRECT-SUMMATIVE-UNIT08-SLO');
  assert.equal(row[3],i?'Understanding':'NOT-ESTABLISHED');
  assert.equal(row[4],i?'Application':'Knowledge');
  assert.ok(row[6].length>95);
  assert.equal(row[7],row[5]==='separate_owner_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(pack.humanReviewWorksheet,'quality/unit08/unit08-v275-two-p1-mcq18-short85-human-slo-review.csv');
for(const [field,value] of Object.entries(pack.protection)){
 if(typeof value==='boolean')assert.equal(value,true,'Release guard '+field);
}
assert.equal(pack.protection.grade11Units7and8Status,'planned');
assert.equal(pack.protection.grade11Units7and8Assessment,'not-published');
assert.equal(pack.protection.grade11Units7and8ApprovedScoredQuestionCount,0);
assert.equal(pack.protection.previousUnits1to6PublicMcqs,2250);
assert.equal(pack.protection.originalPortalLearningResourceCount,59);
assert.equal(pack.protection.ownerScoredPublication,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){
 const x=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===unit);
 assert.equal(x.status,'planned');assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);assert.deepEqual(x.resourceIds,[]);
}
for(const token of ['V275','MCQ 18','Short 8.5','P-11-C-09','Knowledge','Understanding','Application','273.15','15 P1','2,250','59','V276'])assert.ok(guide.includes(token),'Guide missing '+token);
console.log('V275 PASS: original MCQ18 no direct printed Unit8 thermal expansion SLO; Short8.5 source Kelvin condition and official P-11-C-09 Understanding vs observed Application; 12 unsigned gates; 6/21 P1 draft packets, strict 2250+59 student guards.');
