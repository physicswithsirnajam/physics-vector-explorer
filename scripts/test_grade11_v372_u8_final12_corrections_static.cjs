#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V372: final twelve independent P0 teacher-only alternatives.
 * Absolutely no publisher source-key certification, formal student release or scored result writes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const prior=json('quality/master-progress/v371-u8-p0-first10-independent-correction-drafts.json');
const packPath='quality/master-progress/v372-u8-p0-final12-independent-correction-drafts.json';
const pack=json(packPath);
const queue=json('quality/master-progress/v370-u8-teacher-science-priority-queue.json');
const guide=read('quality/master-progress/v372-u8-p0-final12-teacher-review.md');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
const expected=[
 'XI-GB-U08-S13-Q04','XI-GB-U08-B18-Q010','XI-GB-U08-B18-Q011',
 'XI-GB-U08-B18-Q012','XI-GB-U08-S04-Q01','XI-GB-U08-S06-Q02',
 'XI-GB-U08-S02-Q02','XI-GB-U08-B18-Q003','XI-GB-U08-B18-Q009',
 'XI-GB-U08-B18-Q015','XI-GB-U08-B17-Q005','XI-GB-U08-B15-Q013'
];
const keys=['C','B','B','C','C','C','C','C','A','B','B','C'];
const near=(actual,expected,reason,tol=1e-10)=>assert.ok(Math.abs(actual-expected)<=tol,reason+': '+actual+' versus '+expected);
assert.equal(pack.schemaVersion,1);
assert.equal(pack.batchId,'V372-U08-FINAL12-P0-INDEPENDENT-DRAFTS');
assert.equal(pack.inputReviewQueuePath,'quality/master-progress/v370-u8-teacher-science-priority-queue.json');
assert.equal(pack.priorTeacherDraftPath,'quality/master-progress/v371-u8-p0-first10-independent-correction-drafts.json');
assert.equal(pack.sourceBankType,'teacher-only-independent-corrections');
assert.equal(pack.sourceIssuePriority,'P0');
assert.equal(pack.draftCount,12);
assert.equal(pack.corrections.length,12);
assert.equal(pack.cumulativeP0DraftCount,22);
assert.equal(pack.remainingP0UndraftedCount,0);
assert.equal(pack.remainingP1UndraftedCount,12);
assert.equal(pack.firstPassSourceIndexedTotal,318);
for(const key of ['sourceKeyHumanSignoffCount','independentDraftQualifiedTeacherSignoffCount',
 'officialFbiseItemSummativeMappingCertifiedCount','studentPublicMcqAdditionCount'])
 assert.equal(pack[key],0,'No publication/signoff can be granted by draft review');
assert.equal(pack.existingGrade11PublicProvisionalMcqCount,2364);
assert.equal(pack.existingUnit8PublicProvisionalMcqCount,60);
assert.ok(pack.requirementsBeforeRelease.some(x=>x.includes('summative theory SLO')));
assert.ok(pack.requirementsBeforeRelease.some(x=>x.includes('NEW permanent student-bank ID')||x.includes('new permanent student')));
assert.ok(guide.includes('TEACHER REVIEW ONLY'));
assert.ok(guide.includes('NOT FOR STUDENT RELEASE'));
assert.ok(guide.includes('22/22 P0'));
assert.equal(prior.corrections.length,10);
assert.equal(prior.studentPublicMcqAdditionCount,0);
assert.equal(queue.queueCount,34);
assert.deepEqual(queue.countByPriority,{P0:22,P1:12});
assert.equal(queue.issues.length,34);
assert.ok(['V372','V373'].includes(queue.secondRoundCorrectionPhase.latestBatch));
assert.ok(queue.secondRoundCorrectionPhase.teacherDraftsPrepared>=22);
assert.equal(queue.secondRoundCorrectionPhase.highPriorityIssuesStillWithoutIndependentDraft,0);
assert.ok(queue.secondRoundCorrectionPhase.remainingAllIssuesWithoutIndependentDraft<=12);
assert.ok(queue.secondRoundCorrectionPhase.outstandingPriority1Count<=12);
assert.equal(queue.secondRoundCorrectionPhase.fullAnswerOptionReviewComplete,false);
assert.equal(queue.secondRoundCorrectionPhase.qualifiedTeacherApprovals,0);
assert.equal(queue.secondRoundCorrectionPhase.publicationsApproved,0);
const labels=['A','B','C','D'];
const sourceIds=new Set(),draftIds=new Set();
for(let i=0;i<pack.corrections.length;i++){
 const item=pack.corrections[i],sourceId=expected[i];
 const issue=queue.issues.find(x=>x.sourceId===sourceId);
 assert.equal(item.sourceId,sourceId);
 assert.equal(item.correctionId,'XI-U08-V372-DRAFT-'+String(i+1).padStart(2,'0'));
 assert.equal(item.sourceIssueId,'XI-U08-QC-'+String(i+11).padStart(3,'0'));
 assert.ok(!sourceIds.has(sourceId));sourceIds.add(sourceId);
 assert.ok(!draftIds.has(item.correctionId));draftIds.add(item.correctionId);
 assert.ok(issue,'Missing original source issue '+sourceId);
 assert.equal(issue.priority,'P0');
 assert.equal(issue.sourceId,sourceId);
 assert.equal(issue.issueId,item.sourceIssueId);
 assert.equal(issue.printedPages,item.sourceOriginalPrintedPage);
 assert.equal(issue.scanSpread,item.sourceOriginalScan);
 assert.equal(issue.issueType,item.originalIssueType);
 assert.equal(issue.scienceProblem,item.originalSourceProblem);
 assert.equal(issue.status,'awaiting-qualified-teacher-review');
 assert.equal(issue.independentCorrectionDraftId,item.correctionId);
 assert.equal(issue.independentCorrectionDraftPath,packPath);
 assert.equal(issue.correctionDraftStatus,'teacher-only-draft-not-yet-approved');
 assert.equal(issue.originalPublisherKeyApprovalUnchanged,true);
 assert.equal(item.teacherDraftStatus,'independently-authored-unapproved');
 assert.ok(item.topic.length>20);
 assert.ok(item.question.stem.length>50);
 assert.equal(item.question.options.length,4);
 assert.deepEqual(item.question.options.map(o=>o.label),labels);
 assert.equal(new Set(item.question.options.map(o=>o.text)).size,4);
 assert.ok(item.question.options.every(o=>o.text.trim().length>=1),'Mathematical answer choices such as 2 are valid');
 assert.equal(item.provisionalScienceAnswer,keys[i]);
 assert.ok(item.workedTeacherExplanation.length>90);
 assert.ok(item.independentCorrectionRationale.length>80);
 assert.equal(item.educationClassification.officialSummativeSloId,null);
 assert.equal(item.educationClassification.officialSloCognitiveLevel,null);
 assert.equal(item.educationClassification.qualifiedTeacherValidated,false);
 assert.equal(item.humanTeacherSignoff,false);
 assert.equal(item.finalTeacherDisposition,null);
 const c=item.copyrightAndStudentRelease;
 assert.equal(c.publicStudentQuestionId,null);
 for(const field of ['publisherOriginalQuestionCopied','publisherOriginalOptionSetCopied',
 'publisherFigureUsed','studentPublicationApproved','schoolScoredEligibility','cloudResultSaving'])
  assert.equal(c[field],false,'No publication or source rights: '+field);
 assert.ok(item.requiredTeacherDecision.includes('REWRITE-INDEPENDENTLY'));
 assert.ok(item.requiredTeacherDecision.includes('FBISE summative SLO/cognitive'));
 assert.ok(guide.includes(item.correctionId));
 assert.ok(guide.includes(item.sourceId));
 assert.ok(guide.includes(item.question.stem));
 assert.ok(guide.includes(item.workedTeacherExplanation));
}
assert.equal(draftIds.size,12);
assert.equal(sourceIds.size,12);
const combined=[...prior.corrections,...pack.corrections];
assert.equal(combined.length,22);
assert.equal(new Set(combined.map(x=>x.sourceId)).size,22);
assert.equal(new Set(combined.map(x=>x.correctionId)).size,22);
const p0=queue.issues.filter(x=>x.priority==='P0'),p1=queue.issues.filter(x=>x.priority==='P1');
assert.equal(p0.length,22);assert.equal(p1.length,12);
assert.ok(p0.every(x=>x.independentCorrectionDraftId&&x.correctionDraftStatus==='teacher-only-draft-not-yet-approved'));
for(const item of p1){
 if(item.independentCorrectionDraftId){
  assert.ok(item.independentCorrectionDraftId.startsWith('XI-U08-V373-DRAFT-'));
  assert.equal(item.correctionDraftStatus,'teacher-only-draft-not-yet-approved');
 }else assert.equal(item.independentCorrectionDraftId,undefined);
}
assert.ok(queue.issues.every(x=>x.status==='awaiting-qualified-teacher-review'));
for(const issue of queue.issues){
 for(const k of ['qualifiedHumanSignoff','sourceAnswerScientificallyApproved',
 'officialFbiseSummativeSloCertified','studentPublicationApproved'])
  assert.equal(issue[k],false,'Original guidebook review issue not teacher approved: '+issue.sourceId);
}
const [ice,fridge,carnot,open,gas,rigid,moles,human,work,heat,entropy,cycle]=pack.corrections.map(x=>x.deterministicPhysicsPreflight);
assert.equal(ice.heatToIceJ,54600);
assert.equal(ice.iceMeltingK,273);
assert.equal(ice.bathK,300);
near(ice.iceEntropyJPerK,ice.heatToIceJ/ice.iceMeltingK,'ice entropy');
near(ice.bathEntropyJPerK,-ice.heatToIceJ/ice.bathK,'constant reservoir entropy');
near(ice.totalEntropyJPerK,ice.iceEntropyJPerK+ice.bathEntropyJPerK,'combined entropy');
assert.equal(ice.totalEntropyJPerK,18);
assert.equal(ice.constantHotReservoir,true);
assert.equal(fridge.coolingCOP,5);
assert.equal(fridge.hotKelvin,300);
near(fridge.coldFromCOPKelvin,fridge.coolingCOP*fridge.hotKelvin/(fridge.coolingCOP+1),
 'ideal refrigerator temperature');
assert.equal(fridge.coldKelvin,250);
assert.equal(fridge.model,'reversible-Carnot');
assert.equal(carnot.initialHotK,500);
assert.equal(carnot.coldK,200);
assert.equal(carnot.newHotK,1000);
near(carnot.oldEfficiency,1-carnot.coldK/carnot.initialHotK,'initial Carnot efficiency');
near(carnot.newEfficiency,1-carnot.coldK/carnot.newHotK,'new Carnot efficiency');
near(carnot.efficiencyRatio,carnot.newEfficiency/carnot.oldEfficiency,'Carnot ratio');
near(carnot.efficiencyRatio,4/3,'nonuniversal factor');
assert.equal(open.correctSystemKind,'open');
assert.equal(open.massCrossingPermitted,true);
assert.equal(open.energyCrossingPermitted,true);
assert.equal(open.containedMassAlwaysConstant,false);
assert.equal(gas.gasPhase,'assumed-ideal-compressed-gas');
assert.equal(gas.gasMassConserved,true);
assert.equal(gas.temperatureSame,true);
near(gas.finalPressureMPa,gas.initialPressureMPa*gas.initialVolumeL/gas.finalVolumeL,'CNG gas Boyle relation');
assert.equal(gas.finalPressureMPa,3);
assert.equal(rigid.massOutflow,false);
near(rigid.netHeatIntoGasJ,rigid.heatIntoGasJ-rigid.heatLostThroughWallJ,'rigid vessel net heat');
near(rigid.deltaInternalEnergyJ,rigid.netHeatIntoGasJ-rigid.netWorkByJ,'rigid vessel first law');
assert.equal(rigid.deltaInternalEnergyJ,650);
near(moles.moles,moles.pressureAtm*moles.volumeL/(moles.gasConstantLAtmPerMolK*moles.temperatureK),
 'correct gas amount');
assert.ok(moles.moles>243&&moles.moles<245);
assert.equal(moles.nearestMoles,244);
assert.equal(human.matterExchange,true);
assert.equal(human.heatExchange,true);
assert.equal(human.classification,'open');
assert.equal(human.adiabaticByFastingAlone,false);
assert.equal(work.initialStateCommon,true);
assert.equal(work.finalVolumeCommon,true);
assert.equal(work.expansion,true);
assert.equal(work.gammaGreaterThanOne,true);
assert.deepEqual(work.workOrdering,['isobaric','isothermal','reversible-adiabatic']);
assert.equal(heat.fixedEndpoints,true);
assert.equal(heat.pathDependentQuantity,'heat');
assert.deepEqual(heat.stateChangeQuantities,['internal','kinetic','gravitational-potential']);
assert.equal(entropy.closed,true);
assert.equal(entropy.rigid,true);
assert.equal(entropy.adiabatic,true);
assert.equal(entropy.irreversible,true);
assert.equal(entropy.finalTemperatureGreater,true);
assert.equal(entropy.systemEntropyIncrease,true);
assert.equal(cycle.clockwise,true);
assert.equal(cycle.highPressureKPa,300);
assert.equal(cycle.lowPressureKPa,100);
assert.equal(cycle.initialVolumeL,1);
assert.equal(cycle.finalExpansionVolumeL,3);
near(cycle.workExpansionJ,cycle.highPressureKPa*(cycle.finalExpansionVolumeL-cycle.initialVolumeL),
 'PV expansion kPa·L->J');
near(cycle.workCompressionJ,cycle.lowPressureKPa*(cycle.initialVolumeL-cycle.finalExpansionVolumeL),
 'PV compression');
near(cycle.netWorkByJ,cycle.workExpansionJ+cycle.workCompressionJ,'closed PV loop area');
assert.equal(cycle.netWorkByJ,400);
assert.equal(ledger.units.find(u=>u.unit===7).categoryTally.total,117);
const u8=ledger.units.find(u=>u.unit===8);
assert.equal(u8.categoryTally.total,201);
assert.equal(u8.blocks.length,18);
assert.equal(u8.scenarioSets.length,13);
for(const s of u8.scenarioSets){
 assert.equal(s.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(s.portalScenarioMatchStatus,'not-published');
 assert.equal(s.scienceKeyQcStatus,'pending');
 assert.equal(s.teacherApprovalStatus,'pending');
}
function parseCSV(line){
 const res=[];let cur='',quoted=false;
 for(let i=0;i<line.length;i++){
  const char=line[i];
  if(char==='"'){if(quoted&&line[i+1]==='"'){cur+='"';i++}else quoted=!quoted;}
  else if(char===','&&!quoted){res.push(cur);cur='';}
  else cur+=char;
 }
 res.push(cur);assert.equal(quoted,false,'CSV quotes balanced');return res;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=parseCSV(lines.shift()),ix=Object.fromEntries(header.map((s,i)=>[s,i]));
assert.equal(header.length,15);
const rows=new Map(),counts={u7:0,u8:0,conceptual:0,keys:0,signoffs:0,linked:0,exact:0};
for(const line of lines){
 const r=parseCSV(line),id=r[ix.source_id];assert.equal(r.length,15);
 assert.ok(!rows.has(id));rows.set(id,r);
 assert.equal(r[ix.transcription_status],'visual-indexed');
 counts.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 counts.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 counts.signoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 counts.linked+=Number(Boolean(r[ix.portal_question_id]));
 counts.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 if(r[ix.unit]==='7')counts.u7++;else {assert.equal(r[ix.unit],'8');counts.u8++;}
}
assert.equal(rows.size,318);
assert.deepEqual(counts,{u7:117,u8:201,conceptual:236,keys:0,signoffs:0,linked:0,exact:0});
for(const d of combined){
 const r=rows.get(d.sourceId);assert.ok(r,'No stable original source ID '+d.sourceId);
 assert.equal(r[ix.answer_qc_status],'not-reviewed');
 assert.equal(r[ix.teacher_signoff_status],'not-signed');
 assert.equal(r[ix.portal_question_id],'');
}
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const ids=new Set();
for(const file of publicFiles)for(const question of json(file).questions){
 assert.ok(!ids.has(question.id),'No duplicated public independent question');
 ids.add(question.id);
}
assert.equal(ids.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p8.verifiedSharedStimulusCount,0);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const p of [p7,p8]){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V372 TEACHER-DRAFT QC PASS: 22/22 P0 original source issues have separately authored draft proposals (10 V371 + 12 V372), 12 P1 remain undrafted, ZERO source key or teacher approvals, all 318 original guidebook positions indexed, 236 topic links only and 2364 student provisional MCQs unchanged.');
