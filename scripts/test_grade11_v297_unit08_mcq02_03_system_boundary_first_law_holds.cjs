#!/usr/bin/env node
'use strict';
/* V297 unsigned original-source vs independent V251 First Law sign/thermal-boundary evidence regression. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),j=p=>JSON.parse(read(p));
const pack=j('quality/unit08/unit08-v297-mcq02-03-source-boundary-v251-first-law-review-holds.json'),r=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),audit=j('quality/unit08/unit08-v237-end-mcq01-06-review-no-keys.json'),plan=j('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json'),
v251=j('quality/unit08/unit08-v251-two-independent-first-law-mcq-candidates-no-keys.json'),earlier=j('quality/unit08/unit08-v285-two-p0-original-mcq02-03-human-source-candidate-no-keys.json'),intake=j('quality/unit08/unit08-v291-ten-p0-original-fourteen-candidate-private-evidence-intake-template.json'),
v296=j('quality/unit08/unit08-v296-mcq11-carnot-doubling-source-v253-v261-review-holds.json'),fw=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),bank=j('question-bank/manifest.json'),
catalog=j('portal/learning-catalog.json');
const origIds=["mcq:2","mcq:3"],candIds=["U08-V251-FL-ADIA-COMPRESSION-01","U08-V251-FL-ISOBARIC-EXPANSION-02"];
assert.equal(pack.schema,'psn-grade11-unit08-v297-mcq02-mcq03-original-system-boundary-v251-first-law-two-candidate-unsigned');
assert.equal(pack.version,'V297');
assert.equal(pack.provenance.sourceNbfSha256,fw.originalTextbook.sha256);
for(const field of ['publisherOriginalPdfNewlyReopenedV297','officialFBISEPdfNewlyReopenedV297','actualQualifiedHumanPhysicsReviewProvided'])assert.equal(pack.provenance[field],false);
for(const field of ['noPublisherFullStemOrOptionCopyInPublicRepo','noHumanPrivateSignaturesCommitted'])assert.equal(pack.provenance[field],true);
assert.deepEqual([pack.summary.sourceUnit8Originals,pack.summary.sourceP0OriginalsAllHeld,pack.summary.authoredAlternativesTotalUnapproved],[50,10,14]);
assert.deepEqual([pack.summary.publisherOriginalsReviewedHere,pack.summary.separateIndependentCandidatesHere,pack.summary.sourceOriginalGateRows,pack.summary.independentCandidateGateRows,pack.summary.specialHumanScienceSloChecks,pack.summary.totalHumanReviewGateRows,pack.summary.humanAcademicScienceSloTasksPending,pack.summary.ownerDistinctReleaseHolds],[2,2,14,14,10,38,34,4]);
for(const key of ['qualifiedOriginalAndCandidateTeacherApprovedAnswerKeys','signedOriginalAndCandidateOfficialItemDirectSloCognitive','independentSecondHumanReviewerApprovals','ownerScoredPermissions'])assert.equal(pack.summary[key],0);
assert.equal(r.items.length,50);
assert.equal(v296.summary.ownerScoredReleases,0);
const outcome=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-08');
const pwork=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-06');
assert.ok(outcome&&pwork);
assert.equal(outcome.assessment,'Summative');
assert.equal(outcome.cognitive,'Knowledge + Understanding + Application');
assert.equal(outcome.displayShortDescription,'First law Q, delta U and work sign usage');
assert.equal(pwork.assessment,'Summative');assert.equal(pwork.cognitive,'Application');
assert.deepEqual(pack.sourceOriginals.map(x=>x.id),origIds);
assert.deepEqual(pack.independentCandidates.map(x=>x.candidateId),candIds);
assert.equal(pack.sourceOriginals.length,2);assert.equal(pack.independentCandidates.length,2);
for(let i=0;i<2;i++){
const o=pack.sourceOriginals[i],source=r.items.find(x=>x.id===o.id),
old=audit.items.find(x=>x.sourceNumber===String(i+2)),planned=plan.sourceHolds.find(x=>x.id===o.id),
prev=intake.originalCases.find(x=>x.id===o.id);
assert.ok(source&&old&&planned&&prev);
assert.equal(source.priority,'P0-ORIGINAL-SOURCE-HOLD');
assert.deepEqual(source.printedNbfPages,[150]);
assert.equal(o.sourceDefectFromPriorIndependentAudit,source.sourceIntegrity.existingSourceReason);
assert.equal(old.reason,source.sourceIntegrity.existingSourceReason);
assert.equal(planned.asPrintedScoredEligibility,'BLOCKED');
assert.equal(o.sourceAsPrintedScoreStatus,'P0-ORIGINAL-SOURCE-HOLD');
assert.equal(o.publisherSourceStemOptionsUntouched,true);
assert.equal(o.originalNbfPdfFreshlyReopenedInV297,false);
assert.equal(o.exactOriginalSourceFullStemAndOptionsProvenFromNewVisualEvidence,false);
assert.equal(o.tentativePrintedOfficial.code,'P-11-C-08');
assert.equal(o.tentativePrintedOfficial.assessment,outcome.assessment);
assert.equal(o.tentativePrintedOfficial.cognitive,outcome.cognitive);
assert.equal(o.tentativePrintedOfficial.observedSourceDemand,'Understanding');
assert.equal(o.tentativePrintedOfficial.itemLevelOriginalDirectTheorySloApproved,false);
assert.equal(o.independentAlternativeCandidateId,candIds[i]);
assert.equal(o.teacherOriginalScoredDisposition,null);
assert.equal(o.teacherApprovedOriginalAnswer,null);
assert.equal(o.ownerScoredRelease,'HOLD');
assert.equal(o.studentScored,false);
assert.deepEqual(o.gateStates.map(x=>x.gateId),prev.gateStates.map(x=>x.gateId));
assert.deepEqual(o.gateStates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
const c=pack.independentCandidates[i],draft=v251.candidates.find(x=>x.candidateId===c.candidateId),
prevC=intake.candidateCases.find(x=>x.candidateId===c.candidateId);
assert.ok(draft&&prevC);
assert.equal(draft.replacesOriginalReviewId,o.id);
assert.equal(c.linkedOriginalId,o.id);
assert.equal(c.authoredDraftSourceFile,'quality/unit08/unit08-v251-two-independent-first-law-mcq-candidates-no-keys.json');
assert.equal(c.authoredStemAndOptionsUnchanged,true);
assert.equal(c.publisherSourceAndChoicesNotCopied,true);
assert.equal(c.candidateRelease,'HOLD');
assert.equal(c.studentScored,false);
assert.equal(c.officialProvisional.code,'P-11-C-08');
assert.equal(c.officialProvisional.assessment,outcome.assessment);
assert.equal(c.officialProvisional.printedCognitive,outcome.cognitive);
assert.equal(c.officialProvisional.observedDemand,'Application');
assert.equal(c.officialProvisional.teacherItemLevelDirectTheorySloCertification,false);
assert.equal(c.teacherExactApprovedAnswerKey,null);
assert.equal(c.independentSecondHumanScienceSloSigned,false);
assert.equal(c.ownerScoredRelease,'HOLD');
assert.deepEqual(c.gateStates.map(x=>x.gateId),prevC.gateStates.map(x=>x.gateId));
assert.deepEqual(c.gateStates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
assert.deepEqual(draft.options.map(x=>x.label),['A','B','C','D']);
assert.equal(new Set(draft.options.map(x=>x.text)).size,4);
assert.equal(draft.candidateAssessment.printedSlo,'P-11-C-08');
assert.equal(draft.candidateAssessment.observedItemDemand,'Application');
for(const g of [...o.gateStates,...c.gateStates]){
 assert.ok(g.specificHumanReviewPrompt.length>65);
 assert.equal(g.independentSecondReviewerRef,null);
 assert.equal(g.ownerAuthorizationRef,null);
}
}
assert.match(pack.sourceOriginals[0].originalSourceScientificNonUniqueness,/isochoric/);
assert.match(pack.sourceOriginals[0].originalSourceScientificNonUniqueness,/adiabatic/);
assert.match(pack.sourceOriginals[0].originalSourceScientificNonUniqueness,/mechanical work/);
assert.match(pack.sourceOriginals[1].originalSourceScientificNonUniqueness,/no unique body system boundary/);
const piston=pack.independentCandidates[0].signModel,gas=pack.independentCandidates[1].signModel;
assert.equal(piston.kind,'INSULATED_MOVABLE_PISTON_ADIABATIC_COMPRESSION');
for(const key of ['closedFixedIdealGas','QinEqualsZero','deltaVolumeNegative','workByGasNegative','workOnGasPositive','deltaInternalEnergyPositive','notIsochoric'])assert.equal(piston[key],true,key);
assert.equal(piston.firstLaw,'ΔU=Q−W_by');assert.equal(piston.exactScoredAnswerLetter,null);
assert.equal(gas.kind,'FIXED_PRESSURE_SLOW_PISTON_EXPANSION');
for(const key of ['closedFixedIdealGas','constantPressure','deltaVolumePositive','workByGasPositive','heatIntoGasPositive','constantPressureDoesNotMeanZeroWork'])assert.equal(gas[key],true,key);
assert.equal(gas.boundaryWork,'W_by=PΔV');
assert.equal(gas.firstLaw,'ΔU=Q−PΔV');
assert.equal(gas.exactScoredAnswerLetter,null);
assert.equal(gas.wrongAnswer,undefined);
assert.equal(gas.officialProvisional,undefined);
assert.equal(pack.independentCandidates[1].officialProvisional.secondarySupportCode,'P-11-C-06');
assert.equal(pack.additionalHumanCrosschecks.length,10);
for(const task of pack.additionalHumanCrosschecks){assert.equal(task.status,'PENDING-HUMAN');assert.ok(task.reviewTask.length>65);assert.equal(task.privateScientificOrOfficialEvidenceRef,null);assert.equal(task.qualifiedTeacherSignatureRef,null);}
function csvRows(s){let rows=[],row=[],val='',q=false;for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){val+='"';i++;}else q=false;}else val+=c;}else if(c==='"')q=true;else if(c===','){row.push(val);val='';}else if(c==='\n'){row.push(val);rows.push(row);row=[];val='';}else if(c!=='\r')val+=c;}assert.equal(q,false);if(row.length||val){row.push(val);rows.push(row)}return rows;}
const rows=csvRows(read('quality/unit08/unit08-v297-mcq02-03-four-lane-human-science-slo-gates.csv'));
assert.equal(rows.length,39);
assert.deepEqual(rows[0],["lane","item_or_candidate_id","linked_source_original_id","printed_nbf_page","gate_order","gate_id","human_source_boundary_work_sign_official_slo_or_owner_review_request","initial_status","publisher_page_or_candidate_evidence_ref_private","qualified_science_teacher_ruling_ref_private","second_independent_teacher_ref_private","full_official_fbise_summative_cognitive_evidence_ref_private","approved_key_or_original_disposition_ref_private","owner_scored_release_ref_private"]);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING').length,24);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING-HUMAN').length,10);
assert.equal(rows.slice(1).filter(x=>x[7]==='HOLD').length,4);
let idx=1;
for(const x of pack.sourceOriginals)for(const g of x.gateStates){const row=rows[idx++];assert.equal(row[1],x.id);assert.equal(row[3],'150');assert.equal(row[5],g.gateId);assert.equal(row[6],g.specificHumanReviewPrompt);assert.equal(row[7],g.status);assert.equal(row.length,14);assert.deepEqual(row.slice(8),['','','','','','']);}
for(const x of pack.independentCandidates)for(const g of x.gateStates){const row=rows[idx++];assert.equal(row[1],x.candidateId);assert.equal(row[2],x.linkedOriginalId);assert.equal(row[5],g.gateId);assert.equal(row[6],g.specificHumanReviewPrompt);assert.equal(row[7],g.status);assert.deepEqual(row.slice(8),['','','','','','']);}
for(const x of pack.additionalHumanCrosschecks){const row=rows[idx++];assert.equal(row[5],x.gateId);assert.equal(row[6],x.reviewTask);assert.equal(row[7],'PENDING-HUMAN');assert.deepEqual(row.slice(8),['','','','','','']);}
assert.equal(idx,39);
for(const [k,v] of Object.entries(pack.releaseIntegrity))if(typeof v==='boolean')assert.equal(v,true,k);
assert.equal(pack.releaseIntegrity.ownerRelease,'HOLD');
assert.equal(pack.releaseIntegrity.studentGrade11Unit7And8Status,'planned');
assert.equal(pack.releaseIntegrity.studentGrade11Unit7And8Assessment,'not-published');
assert.equal(pack.releaseIntegrity.studentGrade11Unit7And8ScoredQuestionCount,0);
assert.equal(pack.releaseIntegrity.previousPinnedGrade11Unit1to6Mcqs,2250);
assert.equal(pack.releaseIntegrity.previousPortalLearningResources,59);
assert.deepEqual(bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=read('quality/unit08/unit08-v297-mcq02-03-flask-fasting-versus-gas-piston-first-law-teacher-guide.md');
for(const phrase of ['V297','MCQ 2','MCQ 3','adiabatic','isochoric','shaking','fasting','W_by<0','W_by=PΔV>0','P-11-C-08','P-11-C-06','38 review rows','34 academic','four independent','V298','2,250','59'])assert.ok(guide.includes(phrase),'Guide missing '+phrase);
console.log('V297 PASS: original MCQ2+3 source P0 retained, adiabatic/isochoric and fasting boundary ambiguity; independent First Law Q/W signs; 38 unsigned human gates; pinned bank and resources unchanged.');
