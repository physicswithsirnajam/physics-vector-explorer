#!/usr/bin/env node
'use strict';
/* V256: NO human approvals or scored releases. Verify ten-item crosswalk and academic holds. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const d=json('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const guide=read('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-review.md');
const register=json('quality/unit08/unit08-v255-consolidated-ten-source-hold-candidate-register-no-keys.json');
const source=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const ledger=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const exact=['mcq:2','mcq:3','mcq:9','mcq:10','mcq:11','mcq:12','mcq:14','mcq:15','numerical:8.3','numerical:8.4'];
const expectedClass={
 'mcq:2':'DIRECT-PROVISIONAL','mcq:3':'DIRECT-PROVISIONAL','mcq:9':'DIRECT-PROVISIONAL',
 'mcq:10':'NO-VERIFIED-DIRECT-APPLICATION-SLO',
 'mcq:11':'COGNITIVE-MISMATCH-NO-VERIFIED-DIRECT-APPLICATION-SLO',
 'mcq:12':'NO-VERIFIED-DIRECT-SUMMATIVE-SLO',
 'mcq:14':'DIRECT-PROVISIONAL','mcq:15':'DIRECT-PROVISIONAL',
 'numerical:8.3':'POSSIBLE-DIRECT-MATCH-NOT-ESTABLISHED',
 'numerical:8.4':'COGNITIVE-MISMATCH-NO-VERIFIED-DIRECT-APPLICATION-SLO'
};
const expectedSlo={
 'mcq:2':'P-11-C-08','mcq:3':'P-11-C-08','mcq:9':'P-11-C-06',
 'mcq:10':'P-11-C-17','mcq:11':'P-11-C-23','mcq:12':null,
 'mcq:14':'P-11-C-08','mcq:15':'P-11-C-08',
 'numerical:8.3':'P-11-C-03','numerical:8.4':'P-11-C-23'
};
const demand={
 'mcq:2':'Application','mcq:3':'Application','mcq:9':'Application',
 'mcq:10':'Application','mcq:11':'Application','mcq:12':'Knowledge',
 'mcq:14':'Application','mcq:15':'Understanding','numerical:8.3':'Application',
 'numerical:8.4':'Application'
};
const near=(actual,target,eps=1e-9)=>assert.ok(Math.abs(actual-target)<=eps,actual+' expected '+target);
assert.equal(d.schema,'psn-nbf-grade11-unit08-ten-candidate-teacher-adjudication-matrix-v256');
assert.equal(d.version,'V256');
assert.equal(d.source.originalPdfSha256,fw.originalTextbook.sha256);
assert.equal(d.source.originalPdfSha256,register.originalSourceSha256);
assert.match(d.source.evidenceBasis,/not a fresh source-PDF inspection/);
assert.equal(d.counts.sourceHeldOriginals,10);
assert.equal(d.counts.independentAlternatives,10);
assert.equal(d.counts.sourceHeldMcqs,8);
assert.equal(d.counts.sourceHeldNumericals,2);
assert.equal(d.items.length,10);
assert.deepEqual(d.items.map(x=>x.sourceReviewId),exact);
assert.deepEqual(d.items.map(x=>x.sourceReviewId).slice().sort(),source.sourceHolds.map(x=>x.id).slice().sort());
assert.deepEqual(d.items.map(x=>x.sourceReviewId),register.items.map(x=>x.sourceReviewId));
assert.equal(new Set(d.items.map(x=>x.candidateId)).size,10);
const official=code=>fw.officialFramework.slos.find(s=>s.printedCode===code);
const classes={};
const onlyPending=[
 'independentSecondHumanReview','scientificTeacherApproval','officialSloCognitiveTeacherApproval',
 'teacherAnswerKeyOrWorkedSolutionApproval'
];
for(const item of d.items){
 const original=source.sourceHolds.find(x=>x.id===item.sourceReviewId);
 const prev=register.items.find(x=>x.sourceReviewId===item.sourceReviewId);
 const v249=ledger.entries.find(x=>x.id===item.sourceReviewId);
 assert.ok(original&&prev&&v249);
 const candidate=json(item.candidateFile).candidates.find(x=>x.candidateId===item.candidateId);
 assert.ok(candidate,'Candidate record exists and matches: '+item.candidateId);
 assert.equal(item.candidateFile,prev.candidateFile);
 assert.equal(item.candidateVersion,prev.reviewVersion);
 assert.equal(item.candidateId,prev.candidateId);
 assert.equal(item.category,original.category);
 assert.equal(item.originalPublisher.topic,original.originalTopic);
 assert.equal(item.originalPublisher.sourceScienceConcern,original.originalIssue);
 assert.deepEqual(item.originalPublisher.printedPages,original.originalPrintedPages);
 assert.equal(original.asPrintedScoredEligibility,'BLOCKED');
 assert.equal(v249.studentRelease,'HOLD');
 assert.equal(item.originalPublisher.preservedUnchanged,true);
 assert.equal(item.originalPublisher.scoredEligibility,'BLOCKED');
 assert.equal(item.release.sourceAsPrintedScored,'BLOCKED');
 assert.equal(item.release.candidateScored,'BLOCKED');
 assert.equal(item.release.candidateUnscoredPublished,false);
 assert.equal(item.release.bankImport,false);
 assert.equal(candidate.release.studentRelease,'HOLD');
 assert.equal(item.provisionalCandidate.firstPassScientificStatus,'PRELIMINARY-ONLY');
 assert.ok(item.provisionalCandidate.modelOrReasoningReviewPrompt.length>60);
 assert.ok(item.provisionalCandidate.additionalReviewNote.length>55);
 for(const key of onlyPending) assert.equal(item.decisions[key],'PENDING',item.sourceReviewId+' '+key);
 assert.equal(item.decisions.ownerScoredReleaseApproval,'HOLD');
 if(['mcq:9','mcq:14'].includes(item.sourceReviewId))assert.equal(item.decisions.diagramAccessibilityApproval,'PENDING');
 else assert.equal(item.decisions.diagramAccessibilityApproval,'NOT-APPLICABLE');
 assert.equal(item.assessment.alignmentClassification,expectedClass[item.sourceReviewId]);
 assert.equal(item.assessment.primaryContextOrProvisionalSlo,expectedSlo[item.sourceReviewId]);
 assert.equal(item.assessment.observedCandidateDemand,demand[item.sourceReviewId]);
 assert.equal(item.assessment.directItemLevelSummativeCertification,false);
 assert.ok(item.assessment.teacherNextStep.length>12);
 if(item.assessment.primaryContextOrProvisionalSlo){
   const slo=official(item.assessment.primaryContextOrProvisionalSlo);
   assert.ok(slo,'No invented SLO code '+item.assessment.primaryContextOrProvisionalSlo);
   assert.equal(slo.assessment,'Summative');
   assert.equal(item.assessment.printedSloAssessment,'Summative');
   assert.equal(item.assessment.printedSloCognitive,slo.cognitive);
 } else {
   assert.equal(item.assessment.printedSloAssessment,null);
   assert.equal(item.assessment.printedSloCognitive,null);
 }
 classes[item.assessment.alignmentClassification]=(classes[item.assessment.alignmentClassification]||0)+1;
 assert.ok(guide.includes(item.sourceReviewId.replace('mcq:','MCQ ').replace('numerical:','Numerical ')),
   'Review table must mention every held item');
}
assert.deepEqual(Object.fromEntries(Object.entries(classes).sort()),d.counts.alignmentClassCounts);
assert.deepEqual(Object.values(classes).slice().sort((a,b)=>a-b),[1,1,1,2,5]);
assert.equal(d.counts.independentlyHumanScienceApproved,0);
assert.equal(d.counts.teacherSummativeApproved,0);
assert.equal(d.counts.teacherKeyApproved,0);
assert.equal(d.counts.ownerReleased,0);
for(const [k,v] of Object.entries(d.policies))assert.equal(v,true,'Policy must be enforced '+k);
const idx=id=>d.items.find(x=>x.sourceReviewId===id);
assert.equal(idx('mcq:12').assessment.primaryContextOrProvisionalSlo,null);
assert.equal(idx('mcq:10').assessment.printedSloCognitive,'Understanding');
assert.equal(idx('mcq:11').assessment.printedSloCognitive,'Knowledge');
assert.equal(idx('numerical:8.4').assessment.printedSloCognitive,'Knowledge');
assert.equal(idx('numerical:8.3').assessment.printedSloCognitive,'Application');
assert.equal(idx('mcq:15').assessment.observedCandidateDemand,'Understanding');
assert.equal(idx('mcq:14').assessment.observedCandidateDemand,'Application');
// Recalculate core numerical and state-model safeguards independently of the proposed review classifications.
const v252=json('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
const v253=json('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
const v254=json('quality/unit08/unit08-v254-two-independent-isothermal-and-state-mcq-candidates-no-keys.json');
const v255=json('quality/unit08/unit08-v255-two-independent-numerical83-84-candidates-no-approved-solutions.json');
near(5*300/(5+1),250);
near((1-300/1200)/(1-300/600),1.5);
const isothermal=v254.candidates.find(x=>x.candidateId.includes('ISOTHERMAL'));
near(isothermal.physics.initial.volumeCubicMetres*isothermal.physics.initial.pressurePascals,
     isothermal.physics.final.volumeCubicMetres*isothermal.physics.final.pressurePascals);
near(v255.candidates[0].given.initialVolumeCubicMetres*
     v255.candidates[0].given.temperatureIncreaseKelvin/v255.candidates[0].given.initialAbsoluteTemperatureKelvin,100/273.15);
near(v255.candidates[1].given.heatAbsorbedFromHotJoules*
    (1-v255.candidates[1].given.coldReservoirKelvin/v255.candidates[1].given.hotReservoirKelvin),200);
assert.equal(v252.candidates.length,2);
assert.equal(v253.candidates.length,2);
// Ensure primary portal/scoring boundaries remain unchanged.
const units=catalog.grades.find(x=>x.grade===11).units;
for(const n of [7,8]){
 const u=units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');
 assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);
 assert.deepEqual(u.resourceIds,[]);
}
assert.equal(catalog.resources.length,59);
assert.equal(d.releaseGate.catalogueResources,59);
const pinned=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(pinned,[275,206,220,640,349,560]);
assert.equal(pinned.reduce((a,b)=>a+b,0),2250);
assert.equal(d.releaseGate.priorPinnedGrade11Unit1To6Mcqs,2250);
assert.equal(d.releaseGate.unit7ScoredBankCount,0);
assert.equal(d.releaseGate.unit8ScoredBankCount,0);
assert.equal(d.releaseGate.unit7And8AssessmentStatus,'not-published');
assert.equal(d.releaseGate.studentPagesChanged,false);
assert.equal(d.releaseGate.studentResultsChanged,false);
assert.equal(d.releaseGate.firebaseOrTeacherRolesChanged,false);
assert.equal(d.releaseGate.teacherOwnerAuthorization,'HOLD');
for(const term of ['V256','P-11-C-03','P-11-C-23','P-11-C-08',
 '2,250','59','PENDING','HOLD','0.366099','200 J',
 'source-level','independent','UNSCORED']){
 assert.ok(guide.toLowerCase().includes(term.toLowerCase()),'Guide missing '+term);
}
const forbidden=['answerKey','correctOption','approvedAnswerLetter','approvedWorkedSolution','publishedMarkingScheme','originalVerbatimStem','publisherPageImage'];
const scan=x=>{if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){
 for(const k of forbidden)assert.equal(Object.hasOwn(x,k),false,'V256 must not store answer/publisher field: '+k);
 Object.values(x).forEach(scan);
}};scan(d);
console.log('V256 PASS: all ten held-source originals and independent candidates linked, 5 direct-provisional + 1 uncertain numerical + 4 framework gaps, teacher/second-reviewer/release holds enforced, 2250 pinned MCQs and 59 portal resources untouched.');
