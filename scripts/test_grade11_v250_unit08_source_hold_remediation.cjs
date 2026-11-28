#!/usr/bin/env node
'use strict';
/* V250: source-backed corrective DESIGN briefs for ten held original Unit8 exercises.
 * No finalized replacement options, keys, teacher certification, or student scored release.
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const guide=read('quality/unit08/unit08-v250-source-holds-teacher-resolution-guide.md');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v235=json('quality/unit08/unit08-v235-original-exercises-inventory-no-keys.json');
const v224=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const catalog=json('portal/learning-catalog.json');
const banks=json('question-bank/manifest.json');
const valid=(v)=>Number.isFinite(v)&&v>0;
const near=(a,b,tol=1e-8)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,'expected '+b+', got '+a);

assert.equal(v250.schema,'psn-nbf-grade11-unit08-source-remediation-proposals-v250');
assert.equal(v250.version,'V250');
assert.equal(v250.originalPdf.sha256,v224.originalTextbook.sha256);
assert.equal(v250.originalPdf.sha256,v235.source.sha256);
assert.equal(v250.originalPdf.sha256,v249.originalSource.sha256);
assert.deepEqual(v250.originalPdf.directlyReinspectedPrintedPages,[150,151,152,153]);
assert.match(v250.originalPdf.sourceReadMethod,/visually rendered/);
assert.equal(v250.parentLedger,'quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
assert.deepEqual(v250.previousReviewVersions,v249.accounting.priorReviewVersions);
assert.equal(v249.entries.length,50);
assert.equal(v235.observedTotal,50);

const originalTen=v249.entries.filter(x=>x.compulsorySourceRepairOrExclusionBeforeSingleKey);
const originalSeven=v249.entries.filter(x=>!x.candidateOfficialPrintedSlo);
assert.equal(originalTen.length,10);
assert.equal(originalSeven.length,7);
const expectedTen=['mcq:2','mcq:3','mcq:9','mcq:10','mcq:11',
 'mcq:12','mcq:14','mcq:15','numerical:8.3','numerical:8.4'];
const expectedSeven=['mcq:12','mcq:15','mcq:17','mcq:18','short:8.8',
 'numerical:8.5','numerical:8.8'];
assert.deepEqual(originalTen.map(x=>x.id),expectedTen);
assert.deepEqual(originalSeven.map(x=>x.id),expectedSeven);
assert.deepEqual(v250.sourceHolds.map(x=>x.id),expectedTen);
assert.deepEqual(v250.unmappedSummativeGaps.map(x=>x.id),expectedSeven);
assert.equal(new Set(v250.sourceHolds.map(x=>x.id)).size,10);
assert.equal(new Set(v250.unmappedSummativeGaps.map(x=>x.id)).size,7);
assert.deepEqual(v250.counts,{sourceHolds:10,unmappedDirectSummativeItems:7,
 overlapBetweenCategories:2,teacherApprovedResolutions:0,studentReleasedItems:0});

for(const hold of v250.sourceHolds){
 const old=originalTen.find(x=>x.id===hold.id);
 assert.ok(old,'No original V249 source hold: '+hold.id);
 const originalSource=v235.sourceSections.find(x=>x.kind===old.category).items.find(x=>x.sourceNumber===old.sourceNumber);
 assert.ok(originalSource);
 assert.equal(hold.category,old.category);
 assert.equal(hold.sourceNumber,old.sourceNumber);
 assert.deepEqual(hold.originalPrintedPages,old.printedPages);
 assert.deepEqual(hold.originalPrintedPages,originalSource.printedPages);
 assert.equal(hold.originatingAuditFile,old.priorReviewFile);
 assert.equal(hold.originatingV249File,v250.parentLedger);
 assert.equal(hold.originalTopic,old.topic);
 assert.equal(hold.verifiedOriginalExerciseSourceSha256,v224.originalTextbook.sha256);
 assert.equal(hold.originalStemDisposition,'RETAIN-UNCHANGED-AS-PRIMARY-SOURCE');
 assert.equal(hold.asPrintedScoredEligibility,'BLOCKED');
 assert.equal(hold.studentRelease,undefined);
 assert.ok(['independent-replacement-candidate','exclude-original-as-scored-and-design-new-context'].includes(hold.recommendedResolution));
 assert.ok(hold.originalIssue.length>80);
 assert.ok(hold.independentReplacementBrief.length>115);
 assert.equal(hold.acceptanceCriteria.length,4);
 for(const criterion of hold.acceptanceCriteria)assert.ok(criterion.length>=20,'Keep each acceptance criterion substantive');
 assert.equal(hold.replacementAuthored,false);
 assert.equal(hold.replacementOptionsOrFullSolutionPublished,false);
 assert.equal(hold.independentCorrectnessCheck,'PENDING-SECOND-REVIEWER');
 for(const field of ['teacherPhysicsApproval','teacherFrameworkSloApproval','teacherAnswerKeyApproval','ownerReleaseApproval'])
  assert.equal(hold[field],'PENDING');
 assert.equal(hold.candidateQuestionBankImport,false);
 const expectedPage=hold.category==='numerical'?153:hold.sourceNumber==='2'||hold.sourceNumber==='3'?150:151;
 assert.deepEqual(hold.originalPrintedPages,[expectedPage]);
}
const ids=new Set(v250.sourceHolds.map(x=>x.id));
for(const g of v250.unmappedSummativeGaps){
 const old=originalSeven.find(x=>x.id===g.id);
 assert.ok(old);
 assert.deepEqual(g.printedPages,old.printedPages);
 assert.equal(g.topic,old.topic);
 assert.equal(g.originalAuditFile,old.priorReviewFile);
 assert.equal(g.verifiedSlo,'NO-DIRECT-SUMMATIVE-MAP-ESTABLISHED');
 assert.ok(g.reason.length>=65&&g.proposedTeacherDecision.length>=90);
 assert.equal(g.frameworkApproval,'PENDING');
 assert.equal(g.gradedRelease,'BLOCKED');
 assert.equal(g.sourcePreserved,true);
 assert.equal(old.candidateOfficialPrintedSlo,null);
}
assert.deepEqual([...ids].filter(x=>expectedSeven.includes(x)).sort(),['mcq:12','mcq:15']);
const map=v224.officialFramework.slos;
for(const x of originalTen){
 if(x.candidateOfficialPrintedSlo){
  const official=map.find(y=>y.printedCode===x.candidateOfficialPrintedSlo);
  assert.ok(official&&official.assessment==='Summative');
 }
}
assert.equal(v250.additionalAcademicNotice.printedFrameworkCodeAnomaly.includes('P-12-C-01'),true);
assert.equal(v249.entries.find(x=>x.id==='mcq:13').candidateOfficialPrintedSlo,'P-12-C-01');

// Independently verify illustrative conditional values. These check *proposed*
 // future replacements, NOT the as-printed original textbook exercises.
near(300*5/(1+5),250); // MCQ10 Carnot cooling COP = T_C / (T_H - T_C)
near(1-300/600,0.5); // MCQ11 original Carnot efficiency
near(1-300/1200,0.75); // MCQ11 changed Carnot efficiency
near((1-300/1200)/(1-300/600),1.5);
near(100*1/273.15,0.36609921288669234,1e-12); // new Numerical 8.3 full conditions
near(600*(1-400/600),200); // new Numerical 8.4 absorbing from hot source
assert.ok(v250.sourceHolds.find(x=>x.id==='mcq:10').independentReplacementBrief.includes('250 K'));
assert.ok(v250.sourceHolds.find(x=>x.id==='mcq:11').independentReplacementBrief.includes('1.5'));
assert.ok(v250.sourceHolds.find(x=>x.id==='mcq:12').acceptanceCriteria.some(x=>x.includes('summative')));
assert.ok(v250.sourceHolds.find(x=>x.id==='mcq:14').acceptanceCriteria.some(x=>x.includes('gas')));
assert.match(v250.sourceHolds.find(x=>x.id==='numerical:8.3').originalIssue,/initial T/);
assert.match(v250.sourceHolds.find(x=>x.id==='numerical:8.4').originalIssue,/cold 400 K/);

for(const id of expectedTen)assert.ok(guide.includes('**'+id.replace('mcq:','MCQ ').replace('numerical:','').replace(/^8\./,'8.')+'**')||
 guide.includes('**'+id.replace('mcq:','MCQ ').replace('numerical:','')+'**'),
 'Teacher guide must identify held item '+id);
for(const phrase of ['MCQ 12','MCQ 15','MCQ 17','MCQ 18',
 'Short 8.8','Numerical 8.5','Numerical 8.8','2,250','COMPULSORY','P–V chart','0.37 m³','200 J']){
 assert.ok(guide.toLowerCase().includes(phrase.toLowerCase()),'Teacher guide missing '+phrase);
}
assert.match(guide,/Seven genuine direct-SLO gaps/);
assert.match(guide,/not an approved/i);
assert.match(guide,/source original/i);

const gate=v250.releaseGate;
assert.equal(gate.humanScienceSignoff,'PENDING');
assert.equal(gate.humanSummativeFrameworkSignoff,'PENDING');
assert.equal(gate.humanTeacherAnswerSignoff,'PENDING');
assert.equal(gate.ownerStudentRelease,'HOLD');
assert.equal(gate.approvedStudentItems,0);
assert.equal(gate.sourcePublisherStemsReproduced,false);
assert.equal(gate.sourcePageImagesCopied,false);
assert.equal(gate.grades7and8ScoredBankPublished,false);
assert.equal(gate.pinnedUnits1to6McqCountMustStay,2250);
assert.equal(gate.catalogResourcesMustStay,59);
const forbidden=['correctOption','correctAnswer','originalFullStem','sourceQuestionStem',
 'publisherFigureImage','approvedMarkingKey','publishedStudentQuestion'];
const inspect=o=>{
 if(Array.isArray(o))return o.forEach(inspect);
 if(o&&typeof o==='object'){
  for(const k of forbidden)assert.ok(!Object.hasOwn(o,k),'Forbidden published/source field '+k);
  Object.values(o).forEach(inspect);
 }
};inspect(v250);

const units=catalog.grades.find(g=>g.grade===11).units;
for(const n of [7,8]){
 const u=units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');assert.equal(u.questionBankCount,0);
 assert.equal(u.assessmentStatus,'not-published');assert.deepEqual(u.resourceIds,[]);
}
assert.equal(catalog.resources.length,59);
assert.equal(units.find(x=>x.unit===7).additionalLearningPreviews.length,2);
assert.equal(units.find(x=>x.unit===8).additionalLearningPreviews.length,9);
assert.equal(units.find(x=>x.unit===7).simulationCount,2);
assert.equal(units.find(x=>x.unit===8).simulationCount,4);
const pinned=banks.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(pinned,[275,206,220,640,349,560]);
assert.equal(pinned.reduce((a,b)=>a+b,0),2250);
assert.equal(v224.releaseGate.studentScoredUnit8Mcqs,0);
console.log('V250 PASS: exact original NBF source SHA/pages, ten source-hold designs and seven direct-SLO gates with no approvals or student bank release, conditional mathematics checked, 2250 original MCQs intact.');
