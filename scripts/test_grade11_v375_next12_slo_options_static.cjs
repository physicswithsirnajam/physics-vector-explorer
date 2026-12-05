#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V375: source-backed FBISE Grade XI SLO metadata, preliminary 12-item
 * option checks, no blanket approval, no student bank publication. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=x=>fs.readFileSync(path.join(root,x),'utf8'),json=x=>JSON.parse(read(x));
const entry=json('quality/master-progress/v375-u8-next12-fbise-slo-option-firstpass.json');
const guide=read('quality/master-progress/v375-u8-next12-fbise-teacher-audit-guide.md');
const prior=json('quality/master-progress/v374-u8-first10-fbise-slo-candidate-review.json');
const first=json('quality/master-progress/v371-u8-p0-first10-independent-correction-drafts.json');
const pack=json('quality/master-progress/v372-u8-p0-final12-independent-correction-drafts.json');
const last=json('quality/master-progress/v373-u8-p1-final12-independent-correction-drafts.json');
const queue=json('quality/master-progress/v370-u8-teacher-science-priority-queue.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const near=(actual,want,why,tol=1e-9)=>assert.ok(Math.abs(actual-want)<=tol,why+': '+actual+' expected '+want);
assert.equal(entry.schemaVersion,1);
assert.equal(entry.batchId,'V375-U08-NEXT12-FBISE-SLO-AND-OPTION-FIRSTPASS');
assert.equal(entry.framework.userSuppliedFile,'11_Physics_HSSC_I_model_paper_50_percent(20261129-091605).pdf');
assert.deepEqual(entry.framework.frameworkPrintedPages,[6,7,8]);
assert.deepEqual(entry.framework.combinedPdfPages,[12,13,14]);
assert.equal(entry.framework.noBlanketSummativeCertification,true);
assert.ok(entry.framework.metadataVerification.includes('Summative'));
assert.ok(guide.includes('mappings are provisional'));
assert.ok(guide.includes('NOT human-approved'));
assert.ok(guide.includes('five new teacher-check candidates'));
assert.ok(guide.includes('no fabricated SLO code'));
const official={
 'P-11-C-03':['Application',6,12],
 'P-11-C-06':['Application',7,13],
 'P-11-C-08':['Knowledge','Understanding','Application',7,13],
 'P-11-C-10':['Application',7,13],
 'P-11-C-15':['Understanding',7,13],
 'P-11-C-17':['Understanding',7,13],
 'P-11-C-22':['Understanding',8,14],
 'P-11-C-23':['Knowledge',8,14]
};
assert.deepEqual(Object.keys(entry.officialFrameworkSloMetadata),Object.keys(official));
for(const [id,data] of Object.entries(official)){
 const m=entry.officialFrameworkSloMetadata[id];
 assert.equal(m.assessment,'Summative');
 assert.deepEqual(m.cognitiveLevels,data.slice(0,-2),'Official cognitive metadata changed for '+id);
 assert.equal(m.frameworkPrintedPage,data.at(-2));
 assert.equal(m.frameworkPdfPage,data.at(-1));
 assert.ok(m.scopeSummary.length>=40);
 assert.ok(guide.includes(id));
}
const priorIds=['P-11-C-08','P-11-C-15','P-11-C-22','P-11-C-23'];
for(const id of priorIds){
 assert.deepEqual(entry.officialFrameworkSloMetadata[id],prior.officialFrameworkSloMetadata[id]);
}
assert.equal(entry.cautionFlags.length,5);
for(const id of ['V375-UNLISTED-SYSTEM-CLASSIFICATION','V375-NUMERIC-COGNITIVE-MISMATCH',
 'V375-PATH-SCOPE','V375-CYCLE-AREA','V375-WORK-SIGN'])
 assert.ok(entry.cautionFlags.some(x=>x.id===id&&x.itemIds.length>0&&x.note.length>100),
  'Missing explicit source/cognitive caution '+id);
assert.equal(first.corrections.length,10);
assert.equal(pack.corrections.length,12);
assert.equal(last.corrections.length,12);
const match=[
 ['P-11-C-22','Application','partial','hold-framework-fit-or-cognitive'],
 ['P-11-C-17','Application','partial','hold-framework-fit-or-cognitive'],
 ['P-11-C-23','Application','direct','hold-framework-fit-or-cognitive'],
 [null,'Understanding','unlisted','hold-no-explicit-slo'],
 ['P-11-C-10','Application','direct','teacher-review-candidate'],
 ['P-11-C-08','Application','direct','teacher-review-candidate'],
 ['P-11-C-03','Application','direct','teacher-review-candidate'],
 [null,'Understanding','unlisted','hold-no-explicit-slo'],
 ['P-11-C-06','Application','partial','hold-framework-fit-or-cognitive'],
 ['P-11-C-08','Understanding','partial','hold-framework-fit-or-cognitive'],
 ['P-11-C-15','Understanding','direct','teacher-review-candidate'],
 ['P-11-C-06','Application','direct','teacher-review-candidate']
],keys=['C','B','B','C','C','C','C','C','A','B','B','C'];
assert.equal(entry.reviewItems.length,12);
let correct=0;
for(let i=0;i<12;i++){
 const x=entry.reviewItems[i],d=pack.corrections[i],m=match[i];
 assert.equal(x.reviewId,'XI-U08-V375-REVIEW-'+String(i+1).padStart(2,'0'));
 assert.equal(x.independentDraftId,d.correctionId);
 assert.equal(x.originalSourceIssueId,d.sourceIssueId);
 assert.equal(x.originalSourceId,d.sourceId);
 assert.equal(x.proposedFrameworkSloId,m[0]);
 assert.equal(x.itemProposedCognitiveLevel,m[1]);
 assert.equal(x.contentFit,m[2]);
 assert.equal(x.initialAssessmentRecommendation,m[3]);
 assert.equal(x.provisionalDraftAnswer,keys[i]);
 assert.equal(x.provisionalDraftAnswer,d.provisionalScienceAnswer);
 assert.equal(x.officialFrameworkSloSummativeStatus,m[0]?'Summative':null);
 assert.deepEqual(x.listedCognitiveLevels,m[0]?entry.officialFrameworkSloMetadata[m[0]].cognitiveLevels:[]);
 assert.equal(x.cognitiveLevelWithinFrameworkListing,m[0]?
   x.listedCognitiveLevels.includes(x.itemProposedCognitiveLevel):false);
 assert.equal(x.optionLevelPreliminaryAudit.length,4);
 assert.deepEqual(x.optionLevelPreliminaryAudit.map(o=>o.label),['A','B','C','D']);
 for(let j=0;j<4;j++){
   const opt=x.optionLevelPreliminaryAudit[j];
   assert.equal(opt.isProvisionalCorrect,opt.label===x.provisionalDraftAnswer);
   assert.ok(opt.rationale.length>=20,'Every option needs a scientific falsification or proof: '+d.correctionId);
 }
 assert.equal(x.optionLevelPreliminaryAudit.filter(o=>o.isProvisionalCorrect).length,1);
 correct+=x.optionLevelPreliminaryAudit.filter(o=>o.isProvisionalCorrect).length;
 assert.ok(x.frameworkMatchRationale.length>=80);
 assert.ok(x.requiredQualifiedTeacherDecision.length>90);
 assert.ok(x.independentScientificPreflight.length>=60);
 assert.equal(x.optionAuditStatus,'automated-logic-and-arithmetic-firstpass-not-qualified-human-verification');
 assert.equal(x.sourcePublisherOptionAudit,'not-performed-publisher-keys-remain-pending');
 assert.equal(x.assignedPermanentStudentQuestionId,null);
 for(const k of ['officialIndividualSloCertified','qualifiedTeacherOneBestAnswerSigned',
   'publisherOriginalKeyCertified','copyrightIndependenceHumanChecked',
   'studentPublicationApproved','schoolScoredEligible','cloudResultSaving'])
   assert.equal(x[k],false,'Cannot certify independently authored item by automated checks: '+k);
 assert.ok(guide.includes(d.correctionId));
 assert.ok(guide.includes(d.question.stem));
 for(const choice of d.question.options)assert.ok(guide.includes(choice.text));
 assert.ok(guide.includes(x.independentScientificPreflight));
}
assert.equal(correct,12);
const summary={
 total:entry.reviewItems.length,
 directContentFit:entry.reviewItems.filter(x=>x.contentFit==='direct').length,
 partialContentFit:entry.reviewItems.filter(x=>x.contentFit==='partial').length,
 notExplicitlyListedSlo:entry.reviewItems.filter(x=>x.contentFit==='unlisted').length,
 teacherReviewCandidates:entry.reviewItems.filter(x=>x.initialAssessmentRecommendation==='teacher-review-candidate').length,
 frameworkOrCognitiveHolds:entry.reviewItems.filter(x=>x.initialAssessmentRecommendation!=='teacher-review-candidate').length,
 withNamedSloBeyondListedCognitiveLevel:entry.reviewItems.filter(x=>x.proposedFrameworkSloId&&!x.cognitiveLevelWithinFrameworkListing).length,
 unmappedNotInvented:entry.reviewItems.filter(x=>x.proposedFrameworkSloId===null).length,
 independentlyReviewedFourOptionSets:12,qualifiedHumanTeacherApproved:0,
 officialIndividualSloCertified:0,studentPublished:0
};
assert.deepEqual(summary,{total:12,directContentFit:6,partialContentFit:4,
 notExplicitlyListedSlo:2,teacherReviewCandidates:5,frameworkOrCognitiveHolds:7,
 withNamedSloBeyondListedCognitiveLevel:3,unmappedNotInvented:2,
 independentlyReviewedFourOptionSets:12,qualifiedHumanTeacherApproved:0,
 officialIndividualSloCertified:0,studentPublished:0});
assert.deepEqual(entry.summary,summary);
assert.deepEqual(entry.reviewItems.filter(x=>x.initialAssessmentRecommendation==='teacher-review-candidate').map(x=>x.independentDraftId),
 ['XI-U08-V372-DRAFT-05','XI-U08-V372-DRAFT-06','XI-U08-V372-DRAFT-07','XI-U08-V372-DRAFT-11','XI-U08-V372-DRAFT-12']);
assert.deepEqual(entry.reviewItems.filter(x=>!x.proposedFrameworkSloId).map(x=>x.independentDraftId),
 ['XI-U08-V372-DRAFT-04','XI-U08-V372-DRAFT-08']);
assert.deepEqual(entry.reviewItems.filter(x=>x.proposedFrameworkSloId&&!x.cognitiveLevelWithinFrameworkListing).map(x=>x.independentDraftId),
 ['XI-U08-V372-DRAFT-01','XI-U08-V372-DRAFT-02','XI-U08-V372-DRAFT-03']);
assert.deepEqual(entry.cumulativeReviewProgress,{
 v374Reviewed:10,v375Reviewed:12,teacherDraftsWithPreliminarySloCandidateAudit:22,teacherDraftsYetToAudit:12,
 cumulativeTeacherReviewCandidates:10,cumulativeHeldForSloOrScopeReview:12,
 cumulativeOfficialIndividualSloCertified:0,cumulativeQualifiedTeacherApprovals:0
});
const pre=pack.corrections.map(x=>x.deterministicPhysicsPreflight);
assert.equal(pre[0].iceEntropyJPerK,200);
assert.equal(pre[0].bathEntropyJPerK,-182);
assert.equal(pre[0].totalEntropyJPerK,18);
near(pre[0].totalEntropyJPerK,pre[0].heatToIceJ/pre[0].iceMeltingK-pre[0].heatToIceJ/pre[0].bathK,'ice/bath ΔS');
near(pre[1].coldKelvin,pre[1].hotKelvin*pre[1].coolingCOP/(1+pre[1].coolingCOP),'Carnot refrigerator COP');
near(pre[2].oldEfficiency,1-pre[2].coldK/pre[2].initialHotK,'initial η');
near(pre[2].newEfficiency,1-pre[2].coldK/pre[2].newHotK,'new η');
near(pre[2].efficiencyRatio,pre[2].newEfficiency/pre[2].oldEfficiency,'η multiplier');
assert.equal(pre[3].correctSystemKind,'open');
near(pre[4].finalPressureMPa,pre[4].initialPressureMPa*pre[4].initialVolumeL/pre[4].finalVolumeL,'Boyle two tanks');
near(pre[5].deltaInternalEnergyJ,pre[5].heatIntoGasJ-pre[5].heatLostThroughWallJ-pre[5].netWorkByJ,'rigid First Law');
near(pre[6].moles,pre[6].pressureAtm*pre[6].volumeL/(pre[6].gasConstantLAtmPerMolK*pre[6].temperatureK),'ideal amount');
assert.equal(pre[7].classification,'open');
assert.deepEqual(pre[8].workOrdering,['isobaric','isothermal','reversible-adiabatic']);
assert.equal(pre[9].pathDependentQuantity,'heat');
assert.equal(pre[10].systemEntropyIncrease,true);
near(pre[11].netWorkByJ,pre[11].workExpansionJ+pre[11].workCompressionJ,'PV loop work');
assert.equal(pre[11].netWorkByJ,400);
assert.equal(queue.queueCount,34);
assert.equal(queue.secondRoundCorrectionPhase.latestBatch,'V373');
assert.equal(queue.secondRoundCorrectionPhase.teacherDraftsPrepared,34);
assert.equal(queue.secondRoundCorrectionPhase.qualifiedTeacherApprovals,0);
assert.ok(queue.issues.every(x=>x.status==='awaiting-qualified-teacher-review'));
assert.ok(queue.issues.every(x=>!x.qualifiedHumanSignoff&&!x.sourceAnswerScientificallyApproved&&!x.officialFbiseSummativeSloCertified&&!x.studentPublicationApproved));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(u8.blocks.length,18);
assert.equal(u8.scenarioSets.length,13);
for(const s of u8.scenarioSets){
 assert.equal(s.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(s.portalScenarioMatchStatus,'not-published');
 assert.equal(s.scienceKeyQcStatus,'pending');
 assert.equal(s.teacherApprovalStatus,'pending');
}
function csv(line){const out=[];let v='',quoted=false;for(let i=0;i<line.length;i++){
 const ch=line[i];
 if(ch==='"'){if(quoted&&line[i+1]==='"'){v+='"';i++}else quoted=!quoted;}
 else if(ch===','&&!quoted){out.push(v);v='';}else v+=ch;
}out.push(v);assert.equal(quoted,false);return out;}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const head=csv(lines.shift()),idx=Object.fromEntries(head.map((x,i)=>[x,i]));
assert.equal(head.length,15);
const seen=new Set(),tot={u7:0,u8:0,concept:0,exact:0,linked:0,keys:0,signoffs:0};
for(const line of lines){
 const r=csv(line),id=r[idx.source_id];assert.equal(r.length,15);assert.ok(!seen.has(id));seen.add(id);
 assert.equal(r[idx.transcription_status],'visual-indexed');
 tot.concept+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 tot.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 tot.linked+=Number(Boolean(r[idx.portal_question_id]));
 tot.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 tot.signoffs+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7')tot.u7++;else{assert.equal(r[idx.unit],'8');tot.u8++;}
}
assert.equal(seen.size,318);
assert.deepEqual(tot,{u7:117,u8:201,concept:236,exact:0,linked:0,keys:0,signoffs:0});
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
],ids=new Set();
for(const f of publicFiles)for(const item of json(f).questions){assert.ok(!ids.has(item.id));ids.add(item.id);}
assert.equal(ids.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const p of [p7,p8]){
 assert.equal(p.schoolScoredEligible,false);assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);assert.equal(p.officialSummativeCountCertified,0);
}
assert.deepEqual(entry.releaseGuards,{
 originalSourceItemsCertified:0,officialIndividualSloApprovals:0,
 qualifiedTeacherApprovals:0,studentPublishedQuestionCount:0,
 publicGrade11ProvisionalQuestionCount:2364,publicUnit8QuestionCount:60,
 originalNbfUnit8HeldExercises:50,heldIndependentUnit8Alternatives:14,
 schoolScoredEligibility:false,cloudResultSaving:false
});
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V375 FBISE/OPTION FIRSTPASS QC PASS: 12 teacher-only independent MCQs option-checked, five candidate maps, seven holds, three cognitive mismatches and two no-SLO cases; cumulative 22/34 preliminarily audited. Official SLO/human approvals zero; 318 indexed original sources and 2364 existing provisional public MCQs unchanged.');
