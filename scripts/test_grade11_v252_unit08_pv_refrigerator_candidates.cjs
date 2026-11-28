#!/usr/bin/env node
'use strict';
/* V252 source-independent student question CANDIDATES: not approved student keys. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const q=json('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
const guide=read('quality/unit08/unit08-v252-pv-and-refrigerator-candidates-teacher-review.md');
const v251=json('quality/unit08/unit08-v251-two-independent-first-law-mcq-candidates-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v235=json('quality/unit08/unit08-v235-original-exercises-inventory-no-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const catalog=json('portal/learning-catalog.json'),bank=json('question-bank/manifest.json');
const near=(a,b,tol=1e-10,msg='numeric check')=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,msg+': '+a+' != '+b);

assert.equal(q.schema,'psn-nbf-grade11-unit08-independent-pv-and-refrigerator-mcq-candidates-v252');
assert.equal(q.version,'V252');
assert.equal(q.basis.originalSourceSha256,fw.originalTextbook.sha256);
assert.equal(q.basis.originalSourceSha256,v235.source.sha256);
assert.equal(q.basis.originalSourceSha256,v250.originalPdf.sha256);
assert.deepEqual(q.basis.sourcePageVisuallyInspected,[151]);
assert.deepEqual(q.basis.sourceQuestionIds,['MCQ 9','MCQ 10']);
assert.equal(q.basis.originalsPreserved,true);
assert.equal(q.basis.previousReviewedCandidates,'quality/unit08/unit08-v251-two-independent-first-law-mcq-candidates-no-keys.json');
assert.equal(q.basis.originalSourceHoldPlan,'quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
assert.equal(q.basis.academicSourceLedger,'quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
assert.equal(q.basis.frameworkManifest,'quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
assert.equal(q.candidateCount,2);
assert.equal(q.candidates.length,2);
assert.deepEqual(q.candidates.map(x=>x.replacesOriginalReviewId),['mcq:9','mcq:10']);
assert.deepEqual(q.candidates.map(x=>x.candidateId),[
 'U08-V252-PV-MAX-WORK-01','U08-V252-CARNOT-REFRIGERATOR-COP-02']);
assert.equal(new Set(q.candidates.map(x=>x.candidateId)).size,2);
assert.equal(v251.candidateCount,2);
assert.deepEqual(v251.candidates.map(x=>x.release.studentRelease),['HOLD','HOLD']);

const verified={
 work:fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-06'),
 refrigerator:fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-17'),
 carnotEngine:fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-23')
};
assert.equal(verified.work.assessment,'Summative');
assert.equal(verified.work.cognitive,'Application');
assert.equal(verified.work.displayShortDescription,'Constant-pressure P delta V work');
assert.equal(verified.refrigerator.assessment,'Summative');
assert.equal(verified.refrigerator.cognitive,'Understanding');
assert.equal(verified.refrigerator.displayShortDescription,'Refrigerator as reverse heat engine');
assert.equal(verified.carnotEngine.cognitive,'Knowledge');
assert.equal(verified.carnotEngine.displayShortDescription,'Carnot efficiency limit 1 - Tc/Th');

for(const candidate of q.candidates){
 const old=v249.entries.find(x=>x.id===candidate.replacesOriginalReviewId);
 const issue=v250.sourceHolds.find(x=>x.id===candidate.replacesOriginalReviewId);
 assert.ok(old&&issue,'Candidate must reference existing held source');
 assert.equal(old.compulsorySourceRepairOrExclusionBeforeSingleKey,true);
 assert.equal(old.studentRelease,'HOLD');
 assert.equal(issue.asPrintedScoredEligibility,'BLOCKED');
 assert.deepEqual(old.printedPages,[151]);
 assert.equal(candidate.originalSource.printedPage,151);
 assert.equal(candidate.originalSource.preserveOriginal,'UNCHANGED; DISCUSSION-ONLY');
 assert.equal(candidate.originalSource.stemAndOptionsCopied,false);
 assert.equal(candidate.options.length,4);
 assert.deepEqual(candidate.options.map(x=>x.label),['A','B','C','D']);
 assert.equal(new Set(candidate.options.map(x=>x.text)).size,4);
 assert.ok(candidate.options.every(x=>x.text.length>=5));
 assert.ok(candidate.stem.length>200);
 assert.equal(candidate.independentReview.fourDistinctOptions,true);
 assert.equal(candidate.independentReview.firstPassUniqueScientificResult,true);
 assert.equal(candidate.independentReview.scientificConditionsSpecified,true);
 assert.equal(candidate.independentReview.independentSecondReviewer,'PENDING');
 assert.equal(candidate.independentReview.teacherScienceApproval,'PENDING');
 assert.equal(candidate.independentReview.teacherSloApproval,'PENDING');
 assert.equal(candidate.independentReview.teacherAnswerKeyApproval,'PENDING');
 assert.equal(candidate.release.answerLetterKeyStored,false);
 assert.equal(candidate.release.approvedTeacherKeyPublished,false);
 assert.equal(candidate.release.studentRelease,'HOLD');
 assert.equal(candidate.release.testBuilderImport,false);
 assert.equal(candidate.release.ownerApproval,'PENDING');
 assert.ok(guide.includes(candidate.candidateId));
}

// Original diagram is a new source file with exact, internally calculable geometry.
const pv=q.candidates[0],fig=pv.originalFigure;
assert.equal(fig.path,'quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg');
assert.equal(fig.sourceIndependent,true);
assert.equal(fig.teacherReviewed,false);
assert.equal(fig.studentReleased,false);
assert.match(fig.diagramType,/SI axes/);
const svg=read(fig.path);
assert.match(svg,/<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
assert.match(svg,/<title id="title">/);
assert.match(svg,/<desc id="desc">/);
assert.match(svg,/<\/svg>/);
for(const t of ['P (Pa)','V (m³)','100,000','200,000','300,000','Path I','Path II','Path III','1.0 m³','3.0 m³','Not copied from the NBF textbook']){
 assert.ok(svg.includes(t),'Missing accessible original PV content: '+t);
}
assert.ok(svg.includes('M340 350 H740')&&svg.includes('M340 260 H740')&&svg.includes('M340 170 H740'),
 'Three horizontal source-independent isobars must share the same volume interval');
assert.equal(svg.split('marker-end="url(#path-').length-1,3);
const m=pv.scienceModel;
assert.equal(m.volumeStartCubicMetres,1);
assert.equal(m.volumeFinalCubicMetres,3);
near(m.volumeFinalCubicMetres-m.volumeStartCubicMetres,m.volumeChangeCubicMetres);
assert.deepEqual(m.pressurePascals,{"I":100000,"II":200000,"III":300000});
assert.deepEqual(m.workByJoules,{"I":200000,"II":400000,"III":600000});
const w=Object.keys(m.pressurePascals).map(k=>({
 name:k,work:m.pressurePascals[k]*m.volumeChangeCubicMetres}));
for(const row of w)near(row.work,m.workByJoules[row.name],1e-9,'PV work '+row.name);
const greatest=Math.max(...w.map(x=>x.work));
assert.equal(greatest,600000);
assert.equal(w.filter(x=>x.work===greatest).length,1);
assert.equal(pv.options.filter(x=>x.text.includes('600 kJ')).length,1);
assert.equal(pv.options.filter(x=>x.text.includes('equal work')).length,1);
assert.equal(pv.candidateAssessment.primaryPrintedSlo,verified.work.printedCode);
assert.equal(pv.candidateAssessment.officialPrintedCognitive,verified.work.cognitive);
assert.equal(pv.candidateAssessment.observedItemDemand,'Application');
assert.match(pv.candidateAssessment.directness,/DIRECT-PROVISIONAL/);

// The COP problem must be numerically unique yet NOT be mislabelled direct summative.
const cop=q.candidates[1],refrig=cop.scienceModel;
assert.ok(cop.stem.includes('ideal reversible (Carnot) refrigerator'));
assert.ok(cop.stem.includes('T_H = 300 K'));
assert.equal(refrig.variables.hotReservoirKelvin,300);
assert.equal(refrig.variables.coolingCop,5);
near(refrig.variables.hotReservoirKelvin*refrig.variables.coolingCop/(1+refrig.variables.coolingCop),
 refrig.conditionalColdKelvin,1e-12,'Carnot cabinet temperature');
near(refrig.conditionalColdKelvin/(refrig.variables.hotReservoirKelvin-refrig.conditionalColdKelvin),5,1e-12,'COP inversion');
assert.ok(refrig.conditionalColdKelvin<refrig.variables.hotReservoirKelvin);
const guesses=cop.options.map(x=>Number(x.text.replace(' K','')));
assert.deepEqual(guesses,[225,240,250,275]);
assert.equal(new Set(guesses).size,4);
assert.equal(guesses.filter(t=>Math.abs(t/(300-t)-5)<1e-9).length,1);
assert.equal(cop.candidateAssessment.contextPrintedSlo,verified.refrigerator.printedCode);
assert.equal(cop.candidateAssessment.officialPrintedCognitive,verified.refrigerator.cognitive);
assert.equal(cop.candidateAssessment.observedItemDemand,'Application');
assert.match(cop.candidateAssessment.directness,/NOT-ESTABLISHED-FOR-NUMERICAL-COP/);
assert.match(cop.candidateAssessment.improperOutcomeToAvoid,/NOT an automatic authorization/);
assert.match(cop.candidateAssessment.requiredResolution,/unscored enrichment/);
assert.match(q.reviewDecision,/only a contextual fit/);
assert.match(guide,/NO DIRECT COP-CALCULATION SUMMATIVE OUTCOME/);
assert.match(guide,/graded release based solely/);
assert.match(guide,/independently authored/);

const expected=q.expectedChecks;
assert.deepEqual(expected.sourceHoldsStayBlocked,['mcq:9','mcq:10']);
assert.equal(expected.newOriginalDiagram,fig.path);
assert.deepEqual(expected.workByGasValuesJoules,[200000,400000,600000]);
assert.equal(expected.refrigeratorColdKelvin,250);
assert.equal(expected.candidateSourceTextCopied,false);
assert.equal(expected.candidateTeacherApproved,false);
const gate=q.releaseGate;
assert.equal(gate.candidateApprovedKeys,0);
assert.equal(gate.candidateApprovedForScoring,0);
assert.equal(gate.publishedStudentCandidates,0);
assert.equal(gate.originallyHeldSourceMCQ9And10,'BLOCKED');
assert.equal(gate.originalOtherV249SourceHolds,'BLOCKED');
assert.equal(gate.grade7And8ScoredBankCount,0);
assert.equal(gate.grade7And8AssessmentStatus,'not-published');
assert.equal(gate.originalPinnedUnits1to6McqCount,2250);
assert.equal(gate.originalResourceCatalogCount,59);
assert.equal(gate.originalPdfPagesCopied,false);
assert.equal(gate.publisherSourceFigureCopied,false);
assert.equal(gate.independentFigureApproved,false);
assert.equal(gate.teacherScienceSignoff,'PENDING');
assert.equal(gate.teacherItemSloSignoff,'PENDING');
assert.equal(gate.ownerReleasePermission,'HOLD');
const forbidden=['answerKey','correctOption','correctAnswer','approvedTeacherMarkingScheme',
 'sourceStem','originalVerbatimStem','sourcePageImage','publisherFigure','publishedScore'];
const scan=x=>{if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){
 for(const k of forbidden)assert.ok(!Object.hasOwn(x,k),'Do not publish approved key or original source: '+k);
 Object.values(x).forEach(scan);
}};scan(q);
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
assert.equal(fw.releaseGate.studentScoredUnit8Mcqs,0);
console.log('V252 PASS: two independent four-choice original candidates, PV isobar diagram/source geometry and unique 600 kJ max, reversible Carnot cooling COP uniquely 250 K but direct summative SLO not verified, no approved keys or scored bank, 2250 pinned MCQs unchanged.');
