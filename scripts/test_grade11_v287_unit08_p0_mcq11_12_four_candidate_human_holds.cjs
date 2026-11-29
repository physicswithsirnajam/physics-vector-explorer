#!/usr/bin/env node
'use strict';
// V287: preserve original NBF P0 MCQ11/12 as non-scored while separately reviewing
// four V253/V261/V263 independent candidates. CI is NEVER teacher or owner signoff.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),j=p=>JSON.parse(read(p));
const p=j('quality/unit08/unit08-v287-two-p0-original-mcq11-12-four-independent-candidates-no-keys.json');
const worksheet=read('quality/unit08/unit08-v287-two-p0-mcq11-12-four-alternatives-human-review-gates.csv');
const guide=read('quality/unit08/unit08-v287-two-p0-carnot-definition-four-alternatives-teacher-guide.md');
const reg=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json');
const v238=j('quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v250=j('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v253=j('quality/unit08/unit08-v253-two-independent-carnot-and-definition-mcq-candidates-no-keys.json');
const v261=j('quality/unit08/unit08-v261-two-conceptual-fbise-slo-fit-mcq-redesigns-no-keys.json');
const v263=j('quality/unit08/unit08-v263-mcq12-heat-engine-principle-direct-slo-proposal-no-keys.json');
const v256=j('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v286=j('quality/unit08/unit08-v286-two-p0-original-mcq09-10-three-candidate-source-holds.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function csvRows(s){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<s.length;i++){
 const c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else quoted=false;}else cell+=c;}
 else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell='';}
 else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
 else if(c!=='\r')cell+=c;
}assert.equal(quoted,false,'CSV must end closed quotes');if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const official=new Map(v224.officialFramework.slos.map(x=>[x.printedCode,x]));
const ids=['mcq:11','mcq:12'];
const cids=['U08-V253-CARNOT-EFFICIENCY-RATIO-01','U08-V261-CARNOT-EFFICIENCY-LIMIT-RECOGNITION-02','U08-V253-THERMODYNAMICS-SCOPE-02','U08-V263-HEAT-ENGINE-OPERATING-PRINCIPLE-01'];
const codes=['P-11-C-23','P-11-C-23',null,'P-11-C-13'];
assert.equal(p.schema,'psn-grade11-unit08-v287-p0-mcq11-12-four-separate-carnot-definition-engine-alternative-human-holds');
assert.equal(p.version,'V287');
assert.equal(p.provenance.originalNbfTextbookSha256,v224.originalTextbook.sha256);
assert.equal(p.provenance.originalPublisherPage151FreshlyReopened,false);
assert.equal(p.provenance.sourceHumanAcademicSigned,false);
const pr=p.progress;
assert.equal(pr.originalUnit8EndExercises,50);
assert.equal(pr.originalSourceHeldP0Total,10);
assert.deepEqual(pr.previousP0HumanPacketIds,[...v286.progress.originalP0AlreadyPreparedEvidencePackets,...v286.progress.newP0EvidenceIds]);
assert.deepEqual(pr.previousP0HumanPacketIds,['mcq:2','mcq:3','mcq:9','mcq:10']);
assert.deepEqual(pr.newP0PacketIds,ids);
assert.equal(pr.totalP0InitialHumanDecisionPacketCoverage,6);
assert.equal(pr.remainingP0WithoutDedicatedDecisionPacket,4);
assert.equal(pr.totalDistinctNewCandidateReviewLanes,4);
assert.equal(pr.allIndependentAlternativesRemainUnsigned,14);
assert.equal(pr.p1FirstUnsignedDossiers,21);assert.equal(pr.p2FirstUnsignedScienceReviews,11);
assert.equal(pr.p3FirstUnsignedStandardReviews,8);
assert.equal(pr.teacherApprovedOriginalAnswerKeys,0);
assert.equal(pr.directItemOfficialSummativeCognitiveSignoffs,0);
assert.equal(pr.originalOwnerScoredReleases,0);assert.equal(pr.independentCandidateOwnerScoredReleases,0);
assert.equal(reg.progress.uniqueOriginalEndExercises,50);
assert.equal(reg.progress.p0OriginalSourceHeld,10);
assert.equal(reg.progress.historicalIndependentAlternativeDrafts,14);
assert.deepEqual(p.originals.map(x=>x.id),ids);
assert.deepEqual(p.independentCandidates.map(x=>x.candidateId),cids);
for(const [i,id] of ids.entries()){
 const x=p.originals[i],r=reg.items.find(y=>y.id===id),t=v249.entries.find(y=>y.id===id);
 const s=v238.items.find(y=>y.sourceNumber===String(i+11)),h=v250.sourceHolds.find(y=>y.id===id);
 assert.ok(x&&r&&t&&s&&h,'Exact source pedigree required: '+id);
 assert.equal(r.priority,'P0-ORIGINAL-SOURCE-HOLD');
 assert.equal(r.sourceIntegrity.sourceRepairOrExclusionMandatory,true);
 assert.equal(r.teacherWorkflow.qualifiedSourceFullTextAndFigureReview,'BLOCKED-SOURCE-DEFECT');
 assert.equal(t.studentRelease,'HOLD');
 assert.equal(t.approvedAnswerOrMarkingScheme,false);
 assert.equal(t.publisherStemStatus,'SOURCE-LEVEL-ASSESSMENT-CONCERN');
 assert.equal(s.studentRelease,'HOLD');assert.equal(s.teacherReview,'PENDING');
 assert.equal(h.asPrintedScoredEligibility,'BLOCKED');assert.equal(h.originalStemDisposition,'RETAIN-UNCHANGED-AS-PRIMARY-SOURCE');
 assert.equal(h.teacherPhysicsApproval,'PENDING');assert.equal(h.teacherFrameworkSloApproval,'PENDING');assert.equal(h.teacherAnswerKeyApproval,'PENDING');
 assert.equal(h.candidateQuestionBankImport,false);
 assert.equal(x.printedOriginalNumber,String(i+11));
 assert.deepEqual(x.originalNbfPages,[151]);
 assert.equal(x.originalSourceReviewFile,r.priorReviewFile);
 assert.equal(x.priorScienceSource,s.reason);assert.equal(x.priorV250SourceConcern,h.originalIssue);
 assert.equal(x.originalPublisher.sourceOriginalFullStemAndChoicesNotCopied,true);
 assert.equal(x.originalPublisher.sourceActuallyVisuallyReopenedInV287,false);
 assert.equal(x.originalPublisher.sourceDefectFlag,'MCQ-'+(i+11));
 assert.equal(x.originalPublisher.sourceAsPrintedScored,'BLOCKED');
 assert.equal(x.originalPublisher.qualifiedOriginalPhysicsAndStemReview,'PENDING');
 assert.equal(x.originalPublisher.qualifiedSourceDisposition,null);
 assert.equal(x.originalPublisher.originalAnswerOrMarksApproved,false);
 assert.equal(x.originalPublisher.ownerScoredRelease,'HOLD');
 const f=x.officialPrintedSourceCandidate,auth=r.academicRisk.candidateAuthenticPrintedCode?official.get(r.academicRisk.candidateAuthenticPrintedCode):null;
 assert.equal(f.code,auth?.printedCode??null);
 assert.equal(f.assessment,auth?.assessment??null);
 assert.equal(f.cognitive,auth?.cognitive??null);
 assert.equal(f.frameworkPdfPage,auth?.frameworkPdfPage??null);
 assert.equal(f.observedSourceCognitive,i===0?'Application':'Knowledge');
 assert.equal(f.previousDirectItemFit,i===0?'PROVISIONAL-CANDIDATE':'NOT-ESTABLISHED');
 assert.equal(f.sourceHumanDirectSloCognitiveApproved,false);
 assert.ok(x.sourceScienceReview.sourceProblem.length>115);
 assert.equal(x.sourceScienceReview.evidence.length,4);
 assert.deepEqual(x.independentCandidateIds,r.independentAlternativeDrafts.map(y=>y.candidateId));
 for(const gate of ['exactOriginalSourceAllOptions','independentSourceScienceAndUniqueness','authenticOriginalDirectSummativeSlo','sourceCognitiveAndScoringDisposition','teacherSourceAnswerOrUnscoredExplanation'])assert.equal(x.humanOriginalGates[gate],'PENDING');
 for(const blank of ['namedQualifiedTeacher','nativeSourceEvidence','fullOfficialFrameworkProof','teacherDispositionEvidence'])assert.equal(x.humanOriginalGates[blank],null);
 assert.equal(x.humanOriginalGates.ownerScoredRelease,'HOLD');
 assert.equal(x.originalStudentScored,false);
}
assert.equal(p.originals[0].officialPrintedSourceCandidate.code,'P-11-C-23');
assert.equal(p.originals[0].officialPrintedSourceCandidate.cognitive,'Knowledge');
assert.equal(p.originals[1].officialPrintedSourceCandidate.code,null);
assert.equal(p.originals[1].officialPrintedSourceCandidate.cognitive,null);
for(let i=0;i<4;i++){
 const x=p.independentCandidates[i],src=i===3?v263.proposal:i===1?v261.candidates.find(y=>y.candidateId===cids[i]):v253.candidates.find(y=>y.candidateId===cids[i]);
 const q=codes[i]?official.get(codes[i]):null;
 assert.ok(src&&(!codes[i]||q),'Actual candidate and official printed code required: '+cids[i]);
 assert.equal(x.candidateId,cids[i]);
 assert.equal(x.linkedPublisherOriginalId,i<2?'mcq:11':'mcq:12');
 assert.equal(x.independentOriginalAuthoring,true);
 assert.equal(x.sourceNbfOriginalStemOptionsNotCopied,true);
 assert.equal(x.originalPublisherQuestionReplacement,false);
 assert.equal(x.priorQuestionNewTopicChange,i===3);
 assert.equal(x.ownStemAndFourAnswerOptionsNotCopiedToV287,true);
 assert.equal(x.requiredIndependentTeacherScienceChecks.length,4);
 const sc=x.candidateOfficialPrintedMapping;
 assert.equal(sc.code,q?.printedCode??null);
 assert.equal(sc.assessment,q?.assessment??null);
 assert.equal(sc.cognitive,q?.cognitive??null);
 assert.equal(sc.frameworkPdfPage,q?.frameworkPdfPage??null);
 assert.equal(sc.observedCandidateCognitive,i===0?'Application':'Knowledge');
 assert.equal(sc.candidateTeacherFullOriginalDirectSummativeAndCognitiveCertified,false);
 for(const gate of ['allFourChoicesAndDistinctOriginality','independentScienceAndAllDistractors','teacherAuthenticDirectSummativeAndCognitive','qualifiedTeacherApprovedCandidateKeyAndMarks','secondIndependentScienceReviewer'])assert.equal(x.humanCandidateGates[gate],'PENDING');
 for(const blank of ['teacherReviewer','secondaryReviewer','sourceEvidence','officialFullPrintedOutcomeEvidence','signedCandidateKey'])assert.equal(x.humanCandidateGates[blank],null);
 assert.equal(x.humanCandidateGates.ownerScoredRelease,'HOLD');
 assert.equal(x.candidateStudentScored,false);
 assert.equal(src.options.length,4);
 assert.deepEqual(src.options.map(y=>y.label),['A','B','C','D']);
 assert.equal(new Set(src.options.map(y=>y.text)).size,4);
 if(i===0||i===2){
  const mat=v256.items.find(y=>y.candidateId===cids[i]);
  assert.ok(mat);
  assert.equal(src.replacesOriginalReviewId,x.linkedPublisherOriginalId);
  assert.equal(src.originalSource.publisherStemOrOptionsCopied,false);
  assert.equal(src.release.studentRelease,'HOLD');
  assert.equal(src.release.testBuilderImport,false);
  assert.equal(src.release.teacherApproved,false);
  assert.equal(mat.release.candidateScored,'BLOCKED');
  assert.equal(mat.assessment.directItemLevelSummativeCertification,false);
 }else if(i===1){
  assert.equal(src.independentReplacementFor,'mcq:11');
  assert.equal(src.publishedOriginalTextCopied,false);
  assert.equal(src.publisherAnswerOptionsCopied,false);
  assert.equal(src.release.studentScored,'BLOCKED');
  assert.equal(src.release.ownerPermission,'HOLD');
  assert.equal(src.release.testBuilderImported,false);
 }else{
  assert.equal(src.replacesOriginalReviewSlot,'mcq:12');
  assert.equal(src.academicallyIndependent,true);
  assert.equal(src.originalPublisherOptionsCopied,false);
  assert.equal(src.priorDefinitionOptionsCopied,false);
  assert.equal(src.release.newDraftScored,'BLOCKED');
  assert.equal(src.release.originalPublisherScored,'BLOCKED');
  assert.equal(src.release.oldV253DefinitionCandidateScored,'BLOCKED');
  assert.equal(src.release.testBuilderImport,false);
  assert.equal(src.release.ownerPermission,'HOLD');
 }
}
const a=p.independentCandidates[0],b=p.independentCandidates[1],c=p.independentCandidates[2],d=p.independentCandidates[3];
assert.equal(a.candidateOfficialPrintedMapping.priorProvisionalDirectness,'COGNITIVE-MISMATCH-NO-VERIFIED-DIRECT-APPLICATION-SLO');
assert.equal(b.candidateOfficialPrintedMapping.priorProvisionalDirectness,'DIRECT-PROVISIONAL-REDESIGN');
assert.equal(c.candidateOfficialPrintedMapping.priorProvisionalDirectness,'NO-VERIFIED-DIRECT-SUMMATIVE-SLO');
assert.equal(d.candidateOfficialPrintedMapping.priorProvisionalDirectness,'DIRECT-PROVISIONAL-NOT-CERTIFIED-AT-ITEM-LEVEL');
const numeric=a.conditionalScienceModel;
assert.deepEqual({hotInitialK:numeric.hotInitialK,coldFixedK:numeric.coldFixedK,hotNewK:numeric.hotNewK},{hotInitialK:600,coldFixedK:300,hotNewK:1200});
assert.equal(1-numeric.coldFixedK/numeric.hotInitialK,numeric.oldEta);
assert.equal(1-numeric.coldFixedK/numeric.hotNewK,numeric.newEta);
assert.equal(numeric.newEta/numeric.oldEta,numeric.ratioNewToOld);
assert.equal((numeric.newEta-numeric.oldEta)*100,numeric.percentagePointIncrease);
assert.equal((numeric.newEta/numeric.oldEta-1)*100,numeric.relativeIncreasePercent);
assert.equal(b.conditionalScienceModel.isCarnotHeatEngine,true);
assert.ok(b.conditionalScienceModel.carnotLimit.includes('1−T_C/T_H'));
assert.equal(c.conditionalScienceModel.sourceOriginalOptionsCopied,false);
assert.equal(d.conditionalScienceModel.independentTopicChange,true);
assert.equal(d.conditionalScienceModel.cycleInternalEnergyChange,0);
assert.equal(1200+300,1500,'Synthetic separate heat-engine energy conservation, not approved candidate answer letter');
const rows=csvRows(worksheet);
assert.equal(rows.length,37,'Header plus six lanes × six evidence gates');
const columns=['original_id','review_lane','independent_candidate_id','printed_publisher_page','release_lane_status','authentic_printed_slo_candidate','official_printed_cognitive','observed_item_cognitive','human_gate','human_source_science_slo_review_required','decision','qualified_source_or_candidate_teacher','independent_second_reviewer','source_original_pdf_proof','independent_conditional_science_evidence','actual_official_framework_outcome_evidence','signed_original_or_candidate_answer_marks','owner_separate_release_evidence'];
assert.deepEqual(rows[0],columns);
const originalGates=['exactOriginalSourceAllOptions','independentSourceScienceAndUniqueness','authenticOriginalDirectSummativeSlo','sourceCognitiveAndScoringDisposition','teacherSourceAnswerOrUnscoredExplanation','originalOwnerScoredRelease'];
const alternativeGates=['allFourChoicesAndDistinctOriginality','independentScienceAndAllDistractors','teacherAuthenticDirectSummativeAndCognitive','qualifiedTeacherApprovedCandidateKeyAndMarks','secondIndependentScienceReviewer','ownerScoredRelease'];
for(const id of ids){
 const group=rows.slice(1).filter(x=>x[0]===id&&x[1]==='ORIGINAL-PUBLISHER');
 assert.equal(group.length,6);assert.deepEqual(group.map(x=>x[8]),originalGates);
 for(const row of group){assert.equal(row[2],'');assert.equal(row[4],'SOURCE-BLOCKED');assert.equal(row[7],id==='mcq:11'?'Application':'Knowledge');}
}
for(const x of p.independentCandidates){
 const group=rows.slice(1).filter(row=>row[2]===x.candidateId);
 assert.equal(group.length,6);assert.deepEqual(group.map(row=>row[8]),alternativeGates);
 for(const row of group){assert.equal(row[0],x.linkedPublisherOriginalId);assert.equal(row[4],'CANDIDATE-BLOCKED');assert.equal(row[7],x.candidateOfficialPrintedMapping.observedCandidateCognitive);}
}
assert.equal(rows.slice(1).filter(x=>x[10]==='PENDING').length,30);
assert.equal(rows.slice(1).filter(x=>x[10]==='HOLD').length,6);
for(const row of rows.slice(1)){
 assert.equal(row.length,18);assert.equal(row[3],'151');assert.ok(row[9].length>80);
 assert.equal(row[10],['originalOwnerScoredRelease','ownerScoredRelease'].includes(row[8])?'HOLD':'PENDING');
 assert.deepEqual(row.slice(11),['','','','','','','']);
}
assert.equal(p.humanReviewWorksheet,'quality/unit08/unit08-v287-two-p0-mcq11-12-four-alternatives-human-review-gates.csv');
for(const [name,value] of Object.entries(p.studentSourceHolds))if(typeof value==='boolean')assert.equal(value,true,'No original nor alternative source scored-release approved: '+name);
assert.equal(p.studentSourceHolds.grade11Unit7and8Status,'planned');
assert.equal(p.studentSourceHolds.grade11Unit7and8AssessmentStatus,'not-published');
assert.equal(p.studentSourceHolds.grade11Unit7and8QuestionBankCount,0);
assert.equal(p.studentSourceHolds.pinnedUnit1to6PublicMCQs,2250);
assert.equal(p.studentSourceHolds.pinnedPortalResourceEntries,59);
assert.equal(p.studentSourceHolds.ownerScoredOriginalAndCandidateApproval,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((sum,n)=>sum+n,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const unit=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(unit.status,'planned');assert.equal(unit.assessmentStatus,'not-published');
 assert.equal(unit.questionBankCount,0);assert.deepEqual(unit.resourceIds,[]);
}
for(const term of ['V287','MCQ 11','MCQ 12','P-11-C-23','P-11-C-13','U08-V253-CARNOT-EFFICIENCY-RATIO-01','U08-V261-CARNOT-EFFICIENCY-LIMIT-RECOGNITION-02','U08-V253-THERMODYNAMICS-SCOPE-02','U08-V263-HEAT-ENGINE-OPERATING-PRINCIPLE-01','1.50','30 academic PENDING','six distinct owner HOLD','6/10','14 independent','2,250','59','V288'])assert.ok(guide.includes(term),'Teacher guide omitted '+term);
console.log('V287 PASS: genuine original P0 MCQ11/12 still blocked; separate V253 Application Carnot ratio / V261 Knowledge formula / V253 missing-SLO definition / V263 Knowledge heat-engine topic-change candidate all unsigned. 36 human gates pending/HOLD, protected 2250 MCQs and 59 resources.');
