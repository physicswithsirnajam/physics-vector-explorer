#!/usr/bin/env node
'use strict';
// V263: source-independent heat engine candidate for MCQ12; no teacher answer key, human review or scored publication.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const d=json('quality/unit08/unit08-v263-mcq12-heat-engine-principle-direct-slo-proposal-no-keys.json');
const guide=read('quality/unit08/unit08-v263-mcq12-heat-engine-direct-slo-teacher-guide.md');
const csv=read('quality/unit08/unit08-v263-mcq12-human-teacher-review-worksheet.csv');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v253=json('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
const v256=json('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v261=json('quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json');
const v262=json('quality/unit08/unit08-v262-numerical83-84-physics-slo-eligibility-no-approved-solutions.json');
const bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
const firstWavePaths=[
'quality/unit08/unit08-v251-two-independent-first-law-mcq-candidates-no-keys.json',
'quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json',
'quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json',
'quality/unit08/unit08-v254-two-independent-isothermal-and-state-mcq-candidates-no-keys.json',
'quality/unit08/unit08-v255-two-independent-numerical83-84-candidates-no-approved-solutions.json'
];
const originalIds=['mcq:2','mcq:3','mcq:9','mcq:10','mcq:11','mcq:12','mcq:14','mcq:15','numerical:8.3','numerical:8.4'];
function rowsCSV(str){
 let rows=[],row=[],item='',quoted=false;
 for(let i=0;i<str.length;i++){const c=str[i];
 if(quoted){if(c==='"'){if(str[i+1]==='"'){item+='"';i++;}else quoted=false;}else item+=c;}
 else if(c==='"')quoted=true;
 else if(c===','){row.push(item);item='';}
 else if(c==='\n'){row.push(item);rows.push(row);row=[];item='';}
 else if(c!=='\r')item+=c;
 }
 assert.equal(quoted,false);
 if(item||row.length){row.push(item);rows.push(row)}
 return rows;
}
assert.equal(d.version,'V263');
assert.equal(d.schema,'psn-grade11-unit08-v263-mcq12-independent-direct-summative-topic-redesign-no-keys');
assert.equal(d.provenance.originalPublisherTextbookSha256,fw.originalTextbook.sha256);
assert.equal(d.provenance.originalPublisherPdfNewlyReadThisVersion,false);
assert.equal(d.provenance.actualIndependentHumanTeacherReviewCompleted,false);
const source=v250.sourceHolds.find(x=>x.id==='mcq:12');
const prior=v256.items.find(x=>x.sourceReviewId==='mcq:12');
const old=v253.candidates.find(x=>x.replacesOriginalReviewId==='mcq:12');
assert.ok(source&&prior&&old);
assert.equal(d.originalSource.reviewId,'mcq:12');
assert.equal(d.originalSource.printedUnit8Page,151);
assert.equal(d.originalSource.publisherProblem,source.originalIssue);
assert.equal(d.originalSource.originalSourcePreservedUnchanged,true);
assert.equal(d.originalSource.originalScored,'BLOCKED');
assert.equal(source.asPrintedScoredEligibility,'BLOCKED');
assert.equal(d.originalSource.oldIndependentCandidateId,old.candidateId);
assert.equal(old.candidateId,prior.candidateId);
assert.equal(d.originalSource.oldIndependentDefinitionCandidatePreserved,true);
assert.equal(d.originalSource.oldDefinitionCandidateSlo,'NO-VERIFIED-DIRECT-SUMMATIVE-SLO');
assert.equal(prior.assessment.alignmentClassification,'NO-VERIFIED-DIRECT-SUMMATIVE-SLO');
assert.equal(old.candidateAssessment.verifiedDirectPrintedSummativeSlo,null);
assert.equal(old.candidateAssessment.directSummativeSloEstablished,false);
assert.equal(old.release.studentRelease,'HOLD');
assert.equal(d.originalSource.noOriginalTextReproduced,true);
const p=d.proposal,slo=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-13');
assert.ok(slo);
assert.equal(slo.assessment,'Summative');
assert.equal(slo.cognitive,'Knowledge');
assert.equal(slo.displayShortDescription,'Operating principle of heat engine');
assert.equal(slo.frameworkPdfPage,13);
assert.equal(p.candidateId,'U08-V263-HEAT-ENGINE-OPERATING-PRINCIPLE-01');
assert.equal(p.replacesOriginalReviewSlot,'mcq:12');
assert.match(p.changeClassification,/INDEPENDENT-TOPIC-CHANGE/);
assert.equal(p.newTopic,'Basic operating principle of a heat engine');
assert.ok(p.stem.length>130);
assert.match(p.stem,/repeatedly completes cycles/);
assert.match(p.stem,/hotter source and a colder sink/);
assert.deepEqual(p.options.map(x=>x.label),['A','B','C','D']);
assert.equal(new Set(p.options.map(x=>x.text)).size,4);
for(const opt of p.options) assert.ok(opt.text.length>=90,'Each original option needs readable substantive wording: '+opt.label);
assert.equal(p.originalPublisherOptionsCopied,false);
assert.equal(p.priorDefinitionOptionsCopied,false);
assert.equal(p.academicallyIndependent,true);
assert.equal(p.diagramNeeded,false);
const model=p.model;
assert.match(model.basis,/heat engine/i);
assert.match(model.expectedEnergyFlowDescription,/Q_hot input/);
assert.match(model.cyclicFirstLawMagnitudes,/DeltaU_cycle=0/);
assert.match(model.cyclicFirstLawMagnitudes,/Q_hot = W_by \+ Q_cold_rejected/);
assert.match(model.allowedOutcomeCognitive,/Knowledge/);
assert.match(model.scienceBoundary,/Kelvin-Planck/);
assert.equal(model.distractorAnalysisForHumanReview.length,3);
assert.deepEqual(model.distractorAnalysisForHumanReview.map(x=>x.label),['A','C','D']);
assert.match(model.independentFourChoiceDeskCheck,/human reviewer/i);
assert.equal(model.teacherScientificReview,'PENDING');
assert.equal(p.assessment.provisionalDirectPrintedSlo,slo.printedCode);
assert.equal(p.assessment.authenticPrintedSloShortDescription,slo.displayShortDescription);
assert.equal(p.assessment.officialAssessmentType,slo.assessment);
assert.equal(p.assessment.printedCognitive,slo.cognitive);
assert.equal(p.assessment.observedCandidateDemand,'Knowledge');
assert.equal(p.assessment.directness,'DIRECT-PROVISIONAL-NOT-CERTIFIED-AT-ITEM-LEVEL');
assert.equal(p.assessment.sourceSloCodeNotInvented,true);
assert.equal(p.assessment.officialPrintedSourceFrameworkPage,13);
assert.equal(p.assessment.teacherActualOfficialFrameworkFit,'PENDING');
assert.match(p.assessment.contrastPriorDefinitionQuestion,/no directly authenticated summative definition SLO/);
for(const key of ['qualifiedIndependentScientificReviewer','oneDefensibleOptionApproval','exactFBISEKnowledgeOutcomeApproval','distinctnessFromOtherUnit8Questions','finalStudentWordingApproval','teacherFinalAnswerKeyApproval'])
 assert.equal(p.teacherDecision[key],'PENDING');
for(const key of ['reviewerIdentity','reviewerSignedDate','evidenceLink'])assert.equal(p.teacherDecision[key],null);
assert.equal(p.teacherDecision.noApprovalImpliedByCIGreenOrGitHubMerge,true);
assert.deepEqual(p.teacherDecision.permittedNextActions,['RETAIN-DRAFT','AMEND','REWRITE','UNSCORED-ENRICHMENT','EXCLUDE']);
assert.equal(p.release.newDraftScored,'BLOCKED');
assert.equal(p.release.originalPublisherScored,'BLOCKED');
assert.equal(p.release.oldV253DefinitionCandidateScored,'BLOCKED');
assert.equal(p.release.approvedCorrectOptionLetterStored,false);
assert.equal(p.release.publishedStudentVariant,false);
assert.equal(p.release.testBuilderImport,false);
assert.equal(p.release.officialSummativeItemTeacherCertified,false);
assert.equal(p.release.ownerPermission,'HOLD');
const all=[];
for(const filename of firstWavePaths){
 const candidates=json(filename).candidates;
 assert.equal(candidates.length,2,'Two original independent drafts per first-wave batch');
 all.push(...candidates.map(x=>x.candidateId));
}
assert.equal(all.length,10);
assert.equal(new Set(all).size,10);
assert.equal(v261.candidates.length,2);
assert.equal(v262.scope.newCandidateCount,1);
assert.equal(d.consolidatedHoldAudit.currentV263SeparateMcq12Drafts,1);
const counts=d.consolidatedHoldAudit;
assert.deepEqual(counts.allOriginalSourceHoldIds,originalIds);
assert.deepEqual(v250.sourceHolds.map(x=>x.id),originalIds);
assert.equal(counts.originalNbfHeldCount,10);
assert.equal(counts.firstWaveIndependentDraftCount,10);
assert.equal(counts.laterV261ConceptualDrafts,2);
assert.equal(counts.laterV262SeparateNumerical83Drafts,1);
assert.equal(counts.totalIndependentDraftsAcrossReviewHistory,14);
assert.equal(counts.signedTeacherApprovalsForCurrentVersion,0);
assert.equal(counts.publisherOriginalsMutated,false);
assert.equal(counts.teacherApprovedKeyCount,0);
assert.equal(counts.unit7And8Statuses,'planned');
assert.equal(counts.unit7And8QuestionBankCount,0);
assert.equal(counts.unit7And8AssessmentStatus,'not-published');
assert.equal(counts.pinnedUnit1To6Mcqs,2250);
assert.equal(counts.catalogueResources,59);
for(const k of ['studentPageChanges','scoredBankChanges','firebaseOrTeacherRolesChanged','existingStudentScoresChanged'])assert.equal(counts[k],false);
assert.equal(counts.allScoredQuestionRelease,'HOLD');
const rows=rowsCSV(csv);
assert.equal(rows.length,8);
assert.deepEqual(rows[0],['source_review_id','candidate_id','review_gate','reviewer_question','evidence_to_inspect','status','reviewer','date','review_notes','proposed_disposition']);
assert.deepEqual(rows.slice(1).map(r=>r[2]),['source_preservation','official_slo_evidence','cognitive_directness','four_choice_uniqueness','cyclic_science','peer_review_and_overlap','teacher_key_and_owner_release']);
for(const row of rows.slice(1)){
 assert.equal(row.length,10);
 assert.equal(row[0],'mcq:12');
 assert.equal(row[1],p.candidateId);
 assert.ok(row[3].length>60);
 assert.deepEqual(row.slice(6),['','','',''],'No invented reviewer evidence');
 assert.equal(row[5],row[2]==='teacher_key_and_owner_release'?'HOLD':'PENDING');
}
for(const u of [7,8]){
 const item=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===u);
 assert.equal(item.status,'planned');
 assert.equal(item.assessmentStatus,'not-published');
 assert.equal(item.questionBankCount,0);
 assert.deepEqual(item.resourceIds,[]);
}
const live=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(live,[275,206,220,640,349,560]);
assert.equal(live.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const term of ['V263','MCQ 12','P-11-C-13','Knowledge','V253','V261','V262','14','2,250','59','PENDING','HOLD'])assert.ok(guide.includes(term),'Guide missing '+term);
const forbidden=['correctOption','approvedAnswerKey','approvedCorrectOption','finalMarkedKey','teacherSigned'];
const scan=v=>{if(Array.isArray(v))return v.forEach(scan);if(v&&typeof v==='object'){for(const k of forbidden)assert.equal(Object.hasOwn(v,k),false,'Forbidden key payload '+k);Object.values(v).forEach(scan);}};
scan(d);
console.log('V263 PASS: independent MCQ12 heat-engine Knowledge candidate with authentic P-11-C-13 Summative provenance; original/definition draft preserved and scored-held; 14 historical alternative drafts, seven unsigned teacher gates; 2,250 pinned MCQs and 59 resources unchanged.');
