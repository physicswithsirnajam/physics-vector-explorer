#!/usr/bin/env node
'use strict';
/* V251: two independently written candidate MCQs, NOT approved keys or graded bank items. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const draft=json('quality/unit08/unit08-v251-two-independent-first-law-mcq-candidates-no-keys.json');
const guide=read('quality/unit08/unit08-v251-two-first-law-candidates-teacher-review.md');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v235=json('quality/unit08/unit08-v235-original-exercises-inventory-no-keys.json');
const v224=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const catalog=json('portal/learning-catalog.json');
const bank=json('question-bank/manifest.json');

assert.equal(draft.schema,'psn-nbf-grade11-unit08-independent-first-law-mcq-candidates-v251');
assert.equal(draft.version,'V251');
assert.equal(draft.basis.originalSourceSha256,v224.originalTextbook.sha256);
assert.equal(draft.basis.originalSourceSha256,v235.source.sha256);
assert.equal(draft.basis.originalSourceSha256,v250.originalPdf.sha256);
assert.deepEqual(draft.basis.visuallyReinspectedSourcePages,[150]);
assert.deepEqual(draft.basis.sourceOriginalQuestionIds,['MCQ 2','MCQ 3']);
assert.equal(draft.basis.parentReview,'quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
assert.equal(draft.basis.priorOriginalSourceLedger,'quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
assert.equal(draft.basis.frameworkLedger,'quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
assert.equal(draft.candidateCount,2);
assert.equal(draft.candidates.length,2);
assert.deepEqual(draft.candidates.map(x=>x.replacesOriginalReviewId),['mcq:2','mcq:3']);
assert.deepEqual(draft.validationExpected.sourceOriginalHoldsRemainBlocked,['mcq:2','mcq:3']);
assert.equal(draft.validationExpected.candidateOfficialSlo,'P-11-C-08');
assert.equal(draft.validationExpected.observedLevel,'Application');
assert.match(draft.curricularDesignDecision,/First Law heat\/work\/internal-energy sign usage/);
const official=v224.officialFramework.slos.find(x=>x.printedCode==='P-11-C-08');
assert.ok(official);
assert.equal(official.assessment,'Summative');
assert.equal(official.cognitive,'Knowledge + Understanding + Application');
assert.equal(official.displayShortDescription,'First law Q, delta U and work sign usage');
assert.ok(v235.sourceSections.find(x=>x.kind==='mcq').items.length===18);
for(const c of draft.candidates){
 const old=v249.entries.find(x=>x.id===c.replacesOriginalReviewId);
 const earlier=v250.sourceHolds.find(x=>x.id===c.replacesOriginalReviewId);
 assert.ok(old&&earlier,'Must be a held publisher source question');
 assert.equal(old.publisherStemStatus,'SOURCE-LEVEL-ASSESSMENT-CONCERN');
 assert.equal(old.studentRelease,'HOLD');
 assert.equal(earlier.asPrintedScoredEligibility,'BLOCKED');
 assert.equal(c.sourceOriginalPrintedPage,150);
 assert.deepEqual(old.printedPages,[150]);
 assert.equal(c.sourceOriginalStatus,'PRESERVED-UNCHANGED; DISCUSSION-ONLY');
 assert.equal(c.originalWordingCopied,false);
 assert.equal(c.originalAnswerOptionsCopied,false);
 assert.equal(c.stem.length>180,true,'Substantive physical scenario expected');
 assert.match(c.stem,/ideal gas/);
 assert.ok(c.options.length===4);
 assert.deepEqual(c.options.map(x=>x.label),['A','B','C','D']);
 assert.equal(new Set(c.options.map(x=>x.text)).size,4,'No repeated options');
 assert.ok(c.options.every(x=>x.text.length>=12));
 assert.equal(c.candidateAssessment.printedSlo,official.printedCode);
 assert.equal(c.candidateAssessment.printedSloStatus,official.assessment);
 assert.equal(c.candidateAssessment.officialPrintedCognitive,official.cognitive);
 assert.equal(c.candidateAssessment.observedItemDemand,'Application');
 assert.match(c.candidateAssessment.directness,/PENDING HUMAN ITEM-LEVEL AUTHORIZATION/);
 assert.match(c.scientificModel.signConvention,/ΔU=Q−W_by/);
 assert.equal(c.independentReview.fourDistinctOptions,true);
 assert.equal(c.independentReview.singleScientificallyDefensibleResultInSpecifiedModel,true);
 assert.equal(c.independentReview.sourceIndependenceChecked,'PRELIMINARY');
 assert.equal(c.independentReview.physicsChecked,'PRELIMINARY-FIRST-PASS');
 assert.equal(c.independentReview.independentSecondReviewer,'PENDING');
 assert.equal(c.independentReview.teacherSloApproval,'PENDING');
 assert.equal(c.independentReview.teacherAnswerKeyApproval,'PENDING');
 assert.equal(c.release.teacherKeyIncluded,false);
 assert.equal(c.release.studentRelease,'HOLD');
 assert.equal(c.release.testBuilderImport,false);
 assert.equal(c.release.ownerApproval,'PENDING');
 assert.ok(guide.includes(c.candidateId),'Teacher guide must identify draft '+c.candidateId);
}
assert.equal(new Set(draft.candidates.map(x=>x.candidateId)).size,2);
assert.notEqual(draft.candidates[0].stem,draft.candidates[1].stem);

// Independent first-law sign and process checks; no approved option-letter key stored.
const adia=draft.candidates[0];
assert.equal(adia.candidateId,'U08-V251-FL-ADIA-COMPRESSION-01');
assert.match(adia.stem,/compressed/);
assert.match(adia.stem,/thermally insulated/);
assert.match(adia.stem,/volume decreases/);
assert.ok(adia.scientificModel.constraints.includes('Q=0'));
assert.ok(adia.scientificModel.constraints.includes('ΔV<0'));
const qA=0,wByA=-120;
const deltaUA=qA-wByA;
assert.ok(wByA<0&&deltaUA>0,'Insulated piston compression must raise gas internal energy');
const correctPhysicsA=adia.options.filter(o=>
 o.text.toLowerCase().startsWith('adiabatic;')&&/ΔU\s*>\s*0/.test(o.text));
assert.equal(correctPhysicsA.length,1,'One draft option must state both relevant process and positive internal-energy change');
assert.ok(adia.options.every(o=>o===correctPhysicsA[0]||!o.text.startsWith('Adiabatic;')),
 'No second adiabatic/contradictory option');
assert.match(adia.scientificModel.counterexampleGuard,/isochoric/);

// Independent algebra verification for the four original expression strings.
// A physical example is for validation ONLY, not a student answer key.
const isob=draft.candidates[1];
assert.equal(isob.candidateId,'U08-V251-FL-ISOBARIC-EXPANSION-02');
assert.match(isob.stem,/constant pressure P/);
assert.match(isob.stem,/volume increases/);
assert.ok(isob.scientificModel.constraints.includes('ΔV>0'));
assert.ok(isob.scientificModel.constraints.includes('P remains constant'));
assert.ok(isob.scientificModel.constraints.includes('Q>0'));
const Q=500,PdV=160,expectedDU=Q-PdV;
assert.equal(expectedDU,340);
const allowedExpressions=new Map([
 ['ΔU = Q − PΔV',Q-PdV],
 ['ΔU = Q + PΔV',Q+PdV],
 ['ΔU = PΔV − Q',PdV-Q],
 ['ΔU = Q, because pressure remains constant',Q]
]);
assert.equal(allowedExpressions.size,4);
assert.deepEqual(new Set(isob.options.map(o=>o.text)),new Set(allowedExpressions.keys()));
assert.equal(isob.options.filter(o=>allowedExpressions.get(o.text)===expectedDU).length,1,
 'Exactly one candidate relation matches the First Law for a nonzero expansion-work example');
assert.ok(guide.includes('First Law'));
assert.ok(guide.includes('P-11-C-08'));
assert.ok(guide.includes('**PENDING**'));
assert.ok(guide.includes('NOT PREPARED'));
assert.match(guide,/not a finalized or teacher-certified answer-key entry/i);
assert.match(guide,/not automatic|does not automatically|not a finalized|automatic acceptance/i);

const gate=draft.releaseGate;
assert.equal(gate.candidateKeysApproved,0);
assert.equal(gate.teacherApprovedCandidates,0);
assert.equal(gate.studentReleasedCandidates,0);
assert.equal(gate.originalSourceMcq2And3StillBlocked,true);
assert.equal(gate.allOtherV249SourceHoldsStillBlocked,true);
assert.equal(gate.grade7And8ScoredBankStatus,'not-published');
assert.equal(gate.grade7And8BankCount,0);
assert.equal(gate.originalUnits1To6PinnedMcqCount,2250);
assert.equal(gate.originalResourceCatalogCount,59);
assert.equal(gate.originalPublisherTextCopied,false);
assert.equal(gate.approvedAnswerKeyPublished,false);
assert.equal(gate.teacherSignoff,'PENDING');
assert.equal(gate.ownerReleasePermission,'HOLD');
const forbidden=['answerKey','correctOption','correctAnswer','approvedTeacherMarkingScheme',
 'sourceStem','originalVerbatimStem','sourcePageImage','publisherFigure','publishedScore'];
const noForbidden=o=>{if(Array.isArray(o))return o.forEach(noForbidden);
 if(o&&typeof o==='object'){
  for(const f of forbidden)assert.ok(!Object.hasOwn(o,f),'Forbidden key or original source copy: '+f);
  Object.values(o).forEach(noForbidden);
 }};noForbidden(draft);
const grade=catalog.grades.find(g=>g.grade===11);
assert.ok(grade);
for(const n of [7,8]){
 const u=grade.units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');
 assert.equal(u.questionBankCount,0);
 assert.equal(u.assessmentStatus,'not-published');
 assert.deepEqual(u.resourceIds,[]);
}
assert.equal(grade.units.find(x=>x.unit===7).additionalLearningPreviews.length,2);
assert.equal(grade.units.find(x=>x.unit===8).additionalLearningPreviews.length,9);
assert.equal(grade.units.find(x=>x.unit===7).simulationCount,2);
assert.equal(grade.units.find(x=>x.unit===8).simulationCount,4);
assert.equal(catalog.resources.length,59);
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(v224.releaseGate.studentScoredUnit8Mcqs,0);
console.log('V251 PASS: two independently written original First Law application MCQ candidates, each four distinct options and uniquely defensible under stated signs, original publisher items still held, official P-11-C-08 candidate, no approved keys, no scored release, 2250 pinned MCQs unchanged.');
