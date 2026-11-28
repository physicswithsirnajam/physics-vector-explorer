#!/usr/bin/env node
'use strict';
/* V254 independently authored Unit 8 candidates, teacher-review only; no scored bank. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const d=json('quality/unit08/unit08-v254-two-independent-isothermal-and-state-mcq-candidates-no-keys.json');
const guide=read('quality/unit08/unit08-v254-isothermal-and-state-function-teacher-review.md');
const v253=json('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v235=json('quality/unit08/unit08-v235-original-exercises-inventory-no-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const catalog=json('portal/learning-catalog.json');
const bank=json('question-bank/manifest.json');
const near=(a,b,tol=1e-8,m='arithmetic')=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,m+': expected '+b+' found '+a);

assert.equal(d.schema,'psn-nbf-grade11-unit08-isothermal-and-state-function-mcq-candidates-v254');
assert.equal(d.version,'V254');
assert.equal(d.basis.originalPdfSha256,fw.originalTextbook.sha256);
assert.equal(d.basis.originalPdfSha256,v235.source.sha256);
assert.deepEqual(d.basis.printedPageDirectlyReinspected,[151]);
assert.deepEqual(d.basis.originalReviewIds,['mcq:14','mcq:15']);
assert.equal(d.basis.publisherOriginalsPreserved,true);
assert.equal(d.basis.originalFiftyLedger,'quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
assert.equal(d.basis.originalHoldRemediationPlan,'quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
assert.equal(d.basis.officialFrameworkManifest,'quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
assert.equal(d.basis.previousCandidateBatch,'quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
assert.equal(v253.candidateCount,2);
assert.equal(v253.releaseGate.studentReleasedCandidates,0);
assert.equal(d.candidateCount,2);
assert.equal(d.candidates.length,2);
assert.deepEqual(d.candidates.map(x=>x.candidateId),[
 'U08-V254-ISOTHERMAL-IDEAL-GAS-FIRST-LAW-01',
 'U08-V254-FIRST-LAW-PATH-INDEPENDENT-DELTA-U-02'
]);
assert.deepEqual(d.candidates.map(x=>x.replacesOriginalReviewId),['mcq:14','mcq:15']);
assert.equal(new Set(d.candidates.map(x=>x.candidateId)).size,2);
assert.match(d.conclusion,/NOT an approval/);

const outcome=code=>fw.officialFramework.slos.find(x=>x.printedCode===code);
const firstlaw=outcome('P-11-C-08'),graph=outcome('P-11-C-10');
assert.ok(firstlaw&&graph);
assert.equal(firstlaw.assessment,'Summative');
assert.equal(firstlaw.cognitive,'Knowledge + Understanding + Application');
assert.equal(firstlaw.displayShortDescription,'First law Q, delta U and work sign usage');
assert.equal(graph.assessment,'Summative');
assert.equal(graph.cognitive,'Application');
assert.equal(graph.displayShortDescription,'Constant-temperature pressure-volume graph');

for(const x of d.candidates){
 const prior=v249.entries.find(e=>e.id===x.replacesOriginalReviewId);
 const hold=v250.sourceHolds.find(e=>e.id===x.replacesOriginalReviewId);
 assert.ok(prior&&hold,'Must reference actual blocked source exercise '+x.replacesOriginalReviewId);
 assert.equal(prior.studentRelease,'HOLD');
 assert.equal(prior.compulsorySourceRepairOrExclusionBeforeSingleKey,true);
 assert.equal(hold.asPrintedScoredEligibility,'BLOCKED');
 assert.deepEqual(prior.printedPages,[151]);
 assert.equal(x.originalSource.printedPage,151);
 assert.equal(x.originalSource.preservation,'UNCHANGED; SOURCE-DISCUSSION-ONLY');
 assert.equal(x.originalSource.publisherStemOptionsOrFigureCopied,false);
 assert.ok(x.originalSource.issue.length>90);
 assert.ok(x.title.length>20);
 assert.ok(x.stem.length>160);
 assert.deepEqual(x.options.map(o=>o.label),['A','B','C','D']);
 assert.equal(new Set(x.options.map(o=>o.text)).size,4,'Four distinct alternatives');
 assert.equal(x.framework.primaryPrintedSlo,firstlaw.printedCode);
 assert.equal(x.framework.officialPrimaryCognitive,firstlaw.cognitive);
 assert.equal(x.framework.officialPrimaryAssessment,firstlaw.assessment);
 assert.equal(x.framework.teacherMappingApproval,'PENDING');
 assert.equal(x.review.candidateScientificUniqueness,'PRELIMINARY');
 assert.equal(x.review.fourDistinctOptions,true);
 assert.equal(x.review.secondIndependentReviewer,'PENDING');
 assert.equal(x.review.teacherScienceSignoff,'PENDING');
 assert.equal(x.review.teacherApprovedAnswerKey,'NOT-PREPARED');
 assert.equal(x.release.approvedKeyIncluded,false);
 assert.equal(x.release.studentRelease,'HOLD');
 assert.equal(x.release.scoredBankImport,false);
 assert.equal(x.release.ownerApproval,'PENDING');
 assert.ok(guide.includes(x.candidateId));
}
const iso=d.candidates[0];
assert.match(iso.stem,/fixed amount of ideal gas/);
assert.match(iso.stem,/PV = constant/);
assert.match(iso.stem,/expands slowly/);
assert.match(iso.stem,/heat transferred INTO/);
assert.match(iso.stem,/work done BY/);
assert.equal(iso.framework.secondaryPrintedSlo,graph.printedCode);
assert.equal(iso.framework.officialSecondaryCognitive,graph.cognitive);
assert.equal(iso.framework.observedCandidateDemand,'Application');
assert.match(iso.framework.fit,/DIRECT-PROVISIONAL/);
assert.deepEqual(iso.options.map(x=>x.text),[
 'ΔU = 0 and Q = W_by','ΔU = 0 and Q = 0',
 'ΔU > 0 and Q = W_by','ΔU < 0 and Q = −W_by'
]);
const pm=iso.physics;
assert.equal(pm.initial.volumeCubicMetres,1);
assert.equal(pm.initial.pressurePascals,400000);
assert.equal(pm.final.volumeCubicMetres,2);
assert.equal(pm.final.pressurePascals,200000);
near(pm.initial.volumeCubicMetres*pm.initial.pressurePascals,
 pm.final.volumeCubicMetres*pm.final.pressurePascals,1e-6,'Both ideal-gas endpoints lie on same isotherm');
assert.equal(pm.firstLawConvention,'ΔU=Q−W_by; Q into gas positive and work done by gas positive');
assert.match(pm.idealGasInternalEnergy,/depends only on T/);
near(pm.initial.pressurePascals*pm.initial.volumeCubicMetres*
 Math.log(pm.final.volumeCubicMetres/pm.initial.volumeCubicMetres),
 pm.conditionalWorkJoules,1e-6,'Isothermal work-by positivity/size');
assert.ok(pm.conditionalWorkJoules>0);
assert.ok(pm.independentlyRequired.includes('ΔU=0'));
assert.ok(pm.independentlyRequired.includes('Q=W_by>0'));
assert.match(pm.importantModelLimit,/nonideal substances/);
assert.equal(iso.originalIndependentDiagram.sourceIndependent,true);
assert.equal(iso.originalIndependentDiagram.teacherApproved,false);
assert.equal(iso.originalIndependentDiagram.studentPublished,false);
const svg=read(iso.originalIndependentDiagram.path);
assert.match(svg,/<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
assert.match(svg,/<title id="title">/);
assert.match(svg,/<desc id="desc">/);
assert.match(svg,/<\/svg>/);
for(const word of ['P (Pa)','V (m³)','400,000','200,000','A: V = 1.0 m³','B: V = 2.0 m³','PV = constant','T = constant','not copied']){
 assert.ok(svg.toLowerCase().includes(word.toLowerCase()),'Independent SVG missing '+word);
}
assert.match(svg,/M380\.00 160\.00/);
assert.match(svg,/L630\.00 310\.00/);
assert.match(svg,/marker-end="url\(#motion\)"/);
assert.ok(!/www\.studymaster|studyplus/i.test(svg),'No old publisher source watermark copied');

const state=d.candidates[1];
assert.match(state.stem,/same initial equilibrium state A/);
assert.match(state.stem,/same final equilibrium state B/);
assert.match(state.stem,/ΔU = Q − W_by/);
assert.equal(state.framework.observedCandidateDemand,'Understanding');
assert.equal(state.framework.priorOriginalSloGapPreserved,true);
assert.match(state.framework.fit,/DIRECT-PROVISIONAL/);
const texts=state.options.map(x=>x.text);
assert.equal(texts.filter(x=>/internal energy, ΔU/.test(x)).length,1);
assert.equal(texts.filter(x=>/heat transferred/.test(x)).length,1);
assert.equal(texts.filter(x=>/boundary work/.test(x)).length,1);
assert.equal(texts.filter(x=>/highest temperature/.test(x)).length,1);
const sp=state.physics;
assert.match(sp.stateProperty,/function of equilibrium state/);
assert.match(sp.originalAmbiguityGuard,/kinetic or gravitational potential energy/);
assert.deepEqual(sp.independentPathExample.map(x=>x.path),['I','II']);
for(const p of sp.independentPathExample)near(p.heatIntoSystemJ-p.workBySystemJ,p.deltaInternalEnergyJ,1e-10,'First Law '+p.path);
assert.equal(sp.independentPathExample[0].deltaInternalEnergyJ,sp.independentPathExample[1].deltaInternalEnergyJ);
assert.notEqual(sp.independentPathExample[0].heatIntoSystemJ,sp.independentPathExample[1].heatIntoSystemJ);
assert.notEqual(sp.independentPathExample[0].workBySystemJ,sp.independentPathExample[1].workBySystemJ);

for(const term of ['original MCQs 14 and 15','P-11-C-08','P-11-C-10','277{,}259','2,250','59','PENDING','NOT-PUBLISHED','state property']){
 assert.ok(guide.toLowerCase().includes(term.toLowerCase()),'Teacher guide missing '+term);
}
const gate=d.releaseGate;
assert.equal(gate.approvedCandidateKeys,0);
assert.equal(gate.teacherApprovedCandidates,0);
assert.equal(gate.studentReleasedCandidates,0);
assert.equal(gate.originalMcqs14And15Blocked,true);
assert.equal(gate.allOtherOriginalV249SourceHoldsBlocked,true);
assert.equal(gate.grade7And8ScoredBankCount,0);
assert.equal(gate.grade7And8AssessmentStatus,'not-published');
assert.equal(gate.originalPinnedUnit1To6Mcqs,2250);
assert.equal(gate.originalResourceCatalogCount,59);
assert.equal(gate.originalPublisherStemOptionsCopied,false);
assert.equal(gate.originalPublisherFigureCopied,false);
assert.equal(gate.independentFigureApproved,false);
assert.equal(gate.humanPhysicsSignoff,'PENDING');
assert.equal(gate.humanFrameworkCognitiveSignoff,'PENDING');
assert.equal(gate.humanApprovedKeySignoff,'PENDING');
assert.equal(gate.ownerRelease,'HOLD');
const forbidden=['answerKey','correctOption','publishedTeacherKey','approvedMarkingScheme','originalVerbatimStem','publisherFigure','sourcePageImage','publishedStudentScore'];
const scan=x=>{if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){
 for(const k of forbidden)assert.equal(Object.hasOwn(x,k),false,'Publisher source or approved solution leaked: '+k);
 Object.values(x).forEach(scan);
}};scan(d);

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
console.log('V254 PASS: source-held original MCQs14/15 preserved, new isothermal P–V ideal-gas model and state-function First Law options independently checked, exact authentic SLO candidates pending, no teacher keys released, pinned 2250 MCQs protected.');
