#!/usr/bin/env node
'use strict';
/* V253: two new, teacher-only MCQ candidates; no approved keys or scored release. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));

const draft=json('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
const guide=read('quality/unit08/unit08-v253-two-carnot-definition-candidates-teacher-review.md');
const v252=json('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
const v251=json('quality/unit08/unit08-v251-two-independent-first-law-mcq-candidates-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v235=json('quality/unit08/unit08-v235-original-exercises-inventory-no-keys.json');
const v224=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const catalog=json('portal/learning-catalog.json');
const bank=json('question-bank/manifest.json');
const near=(a,b,tol=1e-10,label='number')=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,
 label+': expected '+b+', got '+a);

assert.equal(draft.schema,'psn-nbf-grade11-unit08-carnot-and-thermodynamics-mcq-candidates-v253');
assert.equal(draft.version,'V253');
assert.equal(draft.basis.originalSourceSha256,v224.originalTextbook.sha256);
assert.equal(draft.basis.originalSourceSha256,v235.source.sha256);
assert.equal(draft.basis.originalSourceSha256,v250.originalPdf.sha256);
assert.deepEqual(draft.basis.originalPrintedPagesVisuallyReinspected,[151]);
assert.deepEqual(draft.basis.frameworkOriginalPagesDirectlyReinspected,[13,14]);
assert.deepEqual(draft.basis.originalQuestionIds,['MCQ 11','MCQ 12']);
assert.equal(draft.basis.originalPublisherTextRetainedInSource,true);
assert.equal(draft.basis.parentHolds,'quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
assert.equal(draft.basis.parentFiftyItemLedger,'quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
assert.equal(draft.basis.verifiedPrintedSloInventory,'quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
assert.equal(draft.basis.predecessorCandidateReview,'quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
assert.equal(draft.candidateCount,2);
assert.equal(draft.candidates.length,2);
assert.deepEqual(draft.candidates.map(c=>c.candidateId),[
 'U08-V253-CARNOT-EFFICIENCY-RATIO-01',
 'U08-V253-THERMODYNAMICS-SCOPE-02'
]);
assert.deepEqual(draft.candidates.map(c=>c.replacesOriginalReviewId),['mcq:11','mcq:12']);
assert.equal(new Set(draft.candidates.map(c=>c.candidateId)).size,2);
assert.deepEqual(draft.originalSourceHolds,['mcq:11','mcq:12']);
assert.equal(draft.originalSourceStatus,'BOTH ORIGINALS RETAINED AND BLOCKED AS-SCORED');
assert.equal(v251.candidateCount,2);
assert.equal(v252.candidateCount,2);
assert.equal(v252.releaseGate.candidateApprovedForScoring,0);
const official=v224.officialFramework.slos;
const Carnot=official.find(x=>x.printedCode==='P-11-C-23');
const Working=official.find(x=>x.printedCode==='P-11-C-16');
assert.ok(Carnot&&Working);
assert.equal(Carnot.assessment,'Summative');
assert.equal(Carnot.cognitive,'Knowledge');
assert.equal(Carnot.displayShortDescription,'Carnot efficiency limit 1 - Tc/Th');
assert.equal(Working.assessment,'Summative');
assert.equal(Working.cognitive,'Knowledge + Understanding');
assert.equal(Working.displayShortDescription,'Carnot engine working principle');

for(const c of draft.candidates){
 const prev=v249.entries.find(x=>x.id===c.replacesOriginalReviewId);
 const held=v250.sourceHolds.find(x=>x.id===c.replacesOriginalReviewId);
 assert.ok(prev&&held,'Must reference previously source-held publisher question');
 assert.equal(prev.publisherStemStatus,'SOURCE-LEVEL-ASSESSMENT-CONCERN');
 assert.equal(prev.studentRelease,'HOLD');
 assert.equal(held.asPrintedScoredEligibility,'BLOCKED');
 assert.deepEqual(prev.printedPages,[151]);
 assert.equal(c.originalSource.printedPage,151);
 assert.equal(c.originalSource.preserveOriginal,'UNCHANGED; DISCUSSION-ONLY');
 assert.equal(c.originalSource.publisherStemOrOptionsCopied,false);
 assert.ok(c.originalSource.priorSourceIssue.length>110);
 assert.ok(c.title.length>=20);
 assert.ok(c.stem.length>=65);
 assert.deepEqual(c.options.map(o=>o.label),['A','B','C','D']);
 assert.equal(c.options.length,4);
 assert.equal(new Set(c.options.map(o=>o.text)).size,4);
 assert.equal(c.independentReview.fourDistinctOptions,true);
 assert.equal(c.independentReview.independentlyAuthored,true);
 assert.equal(c.independentReview.independentSecondReviewer,'PENDING');
 assert.equal(c.independentReview.teacherScienceApproval,'PENDING');
 assert.equal(c.independentReview.teacherAnswerKeyApproval,'PENDING');
 assert.equal(c.release.correctOptionOrApprovedKeyIncluded,false);
 assert.equal(c.release.teacherApproved,false);
 assert.equal(c.release.studentRelease,'HOLD');
 assert.equal(c.release.testBuilderImport,false);
 assert.equal(c.release.ownerApproval,'PENDING');
 assert.ok(guide.includes(c.candidateId));
}

// Carnot heat-engine *ratio* result is unique under fixed sink and reversible assumptions.
// This validates the new scenario only, not the original publisher MCQ.
const efficiency=draft.candidates[0];
assert.match(efficiency.stem,/ideal reversible Carnot heat engine/);
assert.match(efficiency.stem,/600 K/);
assert.match(efficiency.stem,/1200 K/);
assert.match(efficiency.stem,/cold reservoir remains at 300 K/);
assert.match(efficiency.stem,/ratio of the new efficiency to the initial efficiency/);
assert.deepEqual(efficiency.options.map(o=>o.text),['1.25','1.50','2.00','3.00']);
const model=efficiency.physicalModel;
assert.equal(model.model,'ideal reversible Carnot heat engine');
assert.ok(model.conditions.includes('T_C remains fixed'));
assert.ok(model.conditions.includes('temperatures are absolute kelvin'));
assert.equal(model.equation,'η_C=1−T_C/T_H');
near(1-300/600,model.initialEfficiency,1e-12,'initial Carnot efficiency');
near(1-300/1200,model.newEfficiency,1e-12,'second Carnot efficiency');
near(model.newEfficiency/model.initialEfficiency,model.ratioNewToInitial,1e-12,'efficiency factor');
assert.equal(model.ratioNewToInitial,1.5);
const efficiencyChoices=efficiency.options.map(o=>Number(o.text));
assert.equal(efficiencyChoices.filter(n=>Math.abs(n-model.ratioNewToInitial)<1e-9).length,1);
assert.match(model.limitations,/not the percentage-point efficiency increase/);
assert.equal(efficiency.candidateAssessment.closestPrintedSlo,Carnot.printedCode);
assert.equal(efficiency.candidateAssessment.closestPrintedCognitive,Carnot.cognitive);
assert.equal(efficiency.candidateAssessment.secondaryContextSlo,Working.printedCode);
assert.equal(efficiency.candidateAssessment.secondaryContextCognitive,Working.cognitive);
assert.equal(efficiency.candidateAssessment.observedItemDemand,'Application');
assert.equal(efficiency.candidateAssessment.directApplicationSloEstablished,false);
assert.match(efficiency.candidateAssessment.recommendation,/requires direct item-level summative cognitive authorization/);
assert.equal(efficiency.candidateAssessment.teacherFrameworkReview,'PENDING');
assert.equal(efficiency.independentReview.numericUniqueness,'PRELIMINARY-CHECKED');

// Definition is original, broad enough for real thermodynamic systems and not mapped to an invented SLO.
const definition=draft.candidates[1];
assert.equal(definition.stem,'Which statement most accurately describes thermodynamics as a branch of physics?');
assert.equal(definition.options.length,4);
const opts=definition.options.map(o=>o.text);
assert.equal(opts.filter(s=>/heat, work and internal energy/.test(s)).length,1);
assert.equal(opts.filter(s=>/only heat flow/.test(s)).length,1);
assert.equal(opts.filter(s=>/only to ideal gases/.test(s)).length,1);
assert.equal(opts.filter(s=>/only physical processes/.test(s)).length,1);
assert.match(definition.conceptualModel.correctScientificScope,/Energy, heat, work, internal energy/);
assert.equal(definition.conceptualModel.distractorChecks.length,3);
assert.deepEqual(definition.conceptualModel.distractorChecks.map(x=>x.theme),
 ['heat-only restriction','ideal-gas-only restriction','constant-property-only restriction']);
assert.equal(definition.conceptualModel.originalOptionsReused,false);
assert.equal(definition.candidateAssessment.verifiedDirectPrintedSummativeSlo,null);
assert.equal(definition.candidateAssessment.directSummativeSloEstablished,false);
assert.equal(definition.candidateAssessment.observedItemDemand,'Knowledge');
assert.match(definition.candidateAssessment.recommendation,/UNSCORED-ENRICHMENT-ONLY/);
assert.equal(definition.candidateAssessment.teacherFrameworkReview,'PENDING');
assert.equal(definition.independentReview.conceptualUniqueness,'PRELIMINARY-CHECKED');
const prevDefinition=v249.entries.find(x=>x.id==='mcq:12');
assert.equal(prevDefinition.candidateOfficialPrintedSlo,null);

// Guide must explicitly distinguish strong physics from missing scored authorization.
for(const phrase of ['1.50','600 K','300 K','1200 K','25 percentage points',
 'P-11-C-23','Knowledge','Application','P-11-C-16',
 'no direct authentic summative','unscored conceptual enrichment',
 'PENDING','2,250','59']){
 assert.ok(guide.toLowerCase().includes(phrase.toLowerCase()),'Teacher guide missing: '+phrase);
}
assert.match(guide,/original MCQs 11 and 12 are BLOCKED/i);
assert.match(guide,/NOT automatically authorized/);
assert.match(guide,/no approved answer-letter key/i);

const gate=draft.releaseGate;
assert.equal(gate.candidateApprovedKeys,0);
assert.equal(gate.approvedCandidates,0);
assert.equal(gate.studentReleasedCandidates,0);
assert.equal(gate.originalMcq11And12Blocked,true);
assert.equal(gate.previousSourceHoldsRemainBlocked,true);
assert.equal(gate.unit7And8ScoredQuestionCount,0);
assert.equal(gate.unit7And8AssessmentStatus,'not-published');
assert.equal(gate.pinnedUnits1To6McqCount,2250);
assert.equal(gate.catalogResourcesCount,59);
assert.equal(gate.originalPublisherQuestionsCopied,false);
assert.equal(gate.answerLettersOrTeacherKeysApproved,false);
assert.equal(gate.teacherScienceReview,'PENDING');
assert.equal(gate.teacherSloCognitiveApproval,'PENDING');
assert.equal(gate.ownerRelease,'HOLD');

const forbidden=['answerKey','correctOption','approvedTeacherMarkingScheme','originalVerbatimStem',
 'sourcePageImage','publisherFigure','publishedScore'];
const checkNoKey=o=>{
 if(Array.isArray(o))return o.forEach(checkNoKey);
 if(o&&typeof o==='object'){
  for(const k of forbidden)assert.equal(Object.hasOwn(o,k),false,'No approved keys/source copying: '+k);
  Object.values(o).forEach(checkNoKey);
 }
};checkNoKey(draft);

const units=catalog.grades.find(g=>g.grade===11).units;
for(const n of [7,8]){
 const u=units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');
 assert.equal(u.questionBankCount,0);
 assert.equal(u.assessmentStatus,'not-published');
 assert.deepEqual(u.resourceIds,[]);
}
assert.equal(units.find(x=>x.unit===7).additionalLearningPreviews.length,2);
assert.equal(units.find(x=>x.unit===8).additionalLearningPreviews.length,9);
assert.equal(units.find(x=>x.unit===7).simulationCount,2);
assert.equal(units.find(x=>x.unit===8).simulationCount,4);
assert.equal(catalog.resources.length,59);
const pinned=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(pinned,[275,206,220,640,349,560]);
assert.equal(pinned.reduce((a,b)=>a+b,0),2250);
assert.equal(v224.releaseGate.studentScoredUnit8Mcqs,0);
console.log('V253 PASS: original MCQ 11/12 source holds preserved, independent Carnot ratio/definition four-choice drafts preliminarily unique, exact authentic SLO cognitive gap retained, no approved keys or scored bank; 2250 pinned original MCQs unchanged.');
