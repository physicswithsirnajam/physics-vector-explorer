#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V373: teacher-only P1 draft science QA. CI never certifies a publisher key or releases a student item. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=x=>fs.readFileSync(path.join(root,x),'utf8'),json=x=>JSON.parse(read(x));
const q=json('quality/master-progress/v370-u8-teacher-science-priority-queue.json');
const a=json('quality/master-progress/v371-u8-p0-first10-independent-correction-drafts.json');
const b=json('quality/master-progress/v372-u8-p0-final12-independent-correction-drafts.json');
const path373='quality/master-progress/v373-u8-p1-final12-independent-correction-drafts.json';
const d=json(path373),guide=read('quality/master-progress/v373-u8-p1-final12-teacher-review.md');
const led=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const check=(x,y,n,tol=1e-9)=>assert.ok(Math.abs(x-y)<=tol,n+': '+x+' versus '+y);
assert.equal(d.schemaVersion,1);
assert.equal(d.batchId,'V373-U08-ALL12-P1-INDEPENDENT-DRAFTS');
assert.equal(d.sourceBankType,'teacher-only-independent-corrections');
assert.equal(d.sourceIssuePriority,'P1');
assert.equal(d.draftCount,12);
assert.equal(d.corrections.length,12);
assert.equal(d.cumulativeP0DraftCount,22);
assert.equal(d.cumulativeP1DraftCount,12);
assert.equal(d.allSourceIssueDraftCount,34);
assert.equal(d.remainingSourceIssueUndraftedCount,0);
assert.equal(d.firstPassSourceIndexedTotal,318);
for(const k of ['sourceKeyHumanSignoffCount','independentDraftQualifiedTeacherSignoffCount',
 'officialFbiseItemSummativeMappingCertifiedCount','studentPublicMcqAdditionCount'])
 assert.equal(d[k],0);
assert.equal(d.existingGrade11PublicProvisionalMcqCount,2364);
assert.equal(d.existingUnit8PublicProvisionalMcqCount,60);
assert.ok(d.requirementsBeforeRelease.some(x=>x.includes('summative theory')));
assert.ok(d.requirementsBeforeRelease.some(x=>x.includes('separate future PR')));
assert.ok(guide.includes('UNAPPROVED TEACHER-ONLY DRAFTS'));
assert.ok(guide.includes('34 now have a draft proposal'));
assert.equal(a.corrections.length,10);
assert.equal(b.corrections.length,12);
assert.equal(q.queueCount,34);
assert.deepEqual(q.countByPriority,{P0:22,P1:12});
assert.equal(q.issues.length,34);
const status=q.secondRoundCorrectionPhase;
assert.equal(status.latestBatch,'V373');
assert.equal(status.teacherDraftsPrepared,34);
assert.equal(status.remainingAllIssuesWithoutIndependentDraft,0);
assert.equal(status.highPriorityIssuesStillWithoutIndependentDraft,0);
assert.equal(status.p0TeacherDraftsPrepared,22);
assert.equal(status.p1TeacherDraftsPrepared,12);
assert.equal(status.outstandingPriority1Count,0);
assert.equal(status.fullAnswerOptionReviewComplete,false);
assert.equal(status.qualifiedTeacherApprovals,0);
assert.equal(status.publicationsApproved,0);
const expected=[
 'XI-GB-U08-B13-Q003','XI-GB-U08-B13-Q004','XI-GB-U08-B14-Q001',
 'XI-GB-U08-B15-Q018','XI-GB-U08-S06-Q03','XI-GB-U08-S01-Q03',
 'XI-GB-U08-S10-Q04','XI-GB-U08-S11-Q02','XI-GB-U08-B18-Q014',
 'XI-GB-U08-B17-Q009','XI-GB-U08-S04-Q02','XI-GB-U08-S06-Q04'
],keys=['C','C','B','B','C','B','C','B','C','C','B','C'];
const ids=new Set(),drafts=new Set();
for(let i=0;i<12;i++){
 const x=d.corrections[i],s=expected[i],issue=q.issues.find(y=>y.sourceId===s);
 assert.equal(x.sourceId,s);
 assert.equal(x.sourceIssueId,'XI-U08-QC-'+String(i+23).padStart(3,'0'));
 assert.equal(x.correctionId,'XI-U08-V373-DRAFT-'+String(i+1).padStart(2,'0'));
 assert.ok(!ids.has(s));ids.add(s);
 assert.ok(!drafts.has(x.correctionId));drafts.add(x.correctionId);
 assert.ok(issue,'Original P1 source record missing '+s);
 assert.equal(issue.priority,'P1');
 assert.equal(issue.issueId,x.sourceIssueId);
 assert.equal(issue.independentCorrectionDraftId,x.correctionId);
 assert.equal(issue.independentCorrectionDraftPath,path373);
 assert.equal(issue.correctionDraftStatus,'teacher-only-draft-not-yet-approved');
 assert.equal(issue.originalPublisherKeyApprovalUnchanged,true);
 assert.equal(issue.status,'awaiting-qualified-teacher-review');
 assert.equal(issue.printedPages,x.sourceOriginalPrintedPage);
 assert.equal(issue.scanSpread,x.sourceOriginalScan);
 assert.equal(issue.issueType,x.originalIssueType);
 assert.equal(issue.scienceProblem,x.originalSourceProblem);
 assert.equal(x.teacherDraftStatus,'independently-authored-unapproved');
 assert.ok(x.question.stem.length>65);
 assert.deepEqual(x.question.options.map(z=>z.label),['A','B','C','D']);
 assert.equal(new Set(x.question.options.map(z=>z.text)).size,4);
 assert.ok(x.question.options.every(z=>z.text.trim().length>=1));
 assert.equal(x.provisionalScienceAnswer,keys[i]);
 assert.ok(x.workedTeacherExplanation.length>100);
 assert.ok(x.independentCorrectionRationale.length>90);
 assert.equal(x.educationClassification.qualifiedTeacherValidated,false);
 assert.equal(x.educationClassification.officialSummativeSloId,null);
 assert.equal(x.educationClassification.officialSloCognitiveLevel,null);
 assert.equal(x.humanTeacherSignoff,false);
 assert.equal(x.finalTeacherDisposition,null);
 const rights=x.copyrightAndStudentRelease;
 assert.equal(rights.publicStudentQuestionId,null);
 for(const k of ['publisherOriginalQuestionCopied','publisherOriginalOptionSetCopied','publisherFigureUsed',
  'studentPublicationApproved','schoolScoredEligibility','cloudResultSaving'])
  assert.equal(rights[k],false);
 assert.match(x.requiredTeacherDecision,/REWRITE-INDEPENDENTLY/);
 assert.ok(guide.includes(x.correctionId));
 assert.ok(guide.includes(x.sourceId));
 assert.ok(guide.includes(x.question.stem));
 assert.ok(guide.includes(x.workedTeacherExplanation));
}
assert.equal(ids.size,12);
const all=[...a.corrections,...b.corrections,...d.corrections];
assert.equal(all.length,34);
assert.equal(new Set(all.map(x=>x.sourceId)).size,34);
assert.equal(new Set(all.map(x=>x.correctionId)).size,34);
assert.ok(q.issues.every(x=>x.independentCorrectionDraftId));
assert.ok(q.issues.every(x=>x.correctionDraftStatus==='teacher-only-draft-not-yet-approved'));
for(const x of q.issues){
 assert.equal(x.status,'awaiting-qualified-teacher-review');
 for(const k of ['qualifiedHumanSignoff','sourceAnswerScientificallyApproved',
  'officialFbiseSummativeSloCertified','studentPublicationApproved'])
  assert.equal(x[k],false,'Teacher signoff and student publication remain held');
}
const P=d.corrections.map(x=>x.deterministicPhysicsPreflight);
assert.equal(P[0],null);
assert.equal(P[1].systemRestored,true);
assert.equal(P[1].surroundingsRestored,false);
assert.equal(P[1].thermodynamicallyReversible,false);
assert.equal(P[2].clausiusSoleEffectColdToHotForbidden,true);
assert.equal(P[2].workDrivenRefrigerationAllowed,true);
const cr=P[3];assert.equal(cr.hotInitialK,600);assert.equal(cr.coldInitialK,350);
assert.equal(cr.temperatureDecreaseK,100);assert.equal(cr.hotFinalK,500);assert.equal(cr.coldFinalK,250);
assert.ok(cr.hotInitialK>cr.coldInitialK&&cr.coldInitialK>cr.temperatureDecreaseK);
check(cr.initialEfficiency,1-cr.coldInitialK/cr.hotInitialK,'Initial Carnot');
check(cr.finalEfficiency,1-cr.coldFinalK/cr.hotFinalK,'Reduced-temp Carnot');
check(cr.finalEfficiency-cr.initialEfficiency,1/12,'Efficiency percentage-point change');
const w=P[4];assert.equal(w.closedSystem,true);assert.equal(w.movingBoundary,true);
assert.equal(w.netHeatJ,700);assert.equal(w.workByJ,200);
assert.equal(w.deltaInternalEnergyJ,w.netHeatJ-w.workByJ);assert.equal(w.deltaInternalEnergyJ,500);
const k=P[5];assert.equal(k.ambientC,35);assert.equal(k.temperatureK,308);
assert.equal(k.boltzmannJPerK,1.38e-23);
check(k.averageTranslationalKineticEnergyJ,1.5*k.boltzmannJPerK*k.temperatureK,'Molecule mean energy',1e-31);
assert.ok(k.averageTranslationalKineticEnergyJ>6.37e-21&&k.averageTranslationalKineticEnergyJ<6.39e-21);
const c=P[6];assert.equal(c.hotK,500);assert.equal(c.coldK,300);
check(c.carnotEfficiency,1-c.coldK/c.hotK,'Carnot bound');assert.equal(c.carnotEfficiency,0.4);
assert.equal(c.irreversibleStrictlyBelowCarnot,true);
const car=P[7];assert.equal(car.hotCelsius,800);assert.equal(car.coldCelsius,20);
assert.equal(car.hotKelvin,1073.15);assert.equal(car.coldKelvin,293.15);
check(car.carnotEfficiency,1-car.coldKelvin/car.hotKelvin,'Car theoretical bound');
assert.ok(car.carnotEfficiency>0.726&&car.carnotEfficiency<0.728);
const iso=P[8];assert.equal(iso.fixedMoles,true);assert.equal(iso.idealGas,true);
assert.equal(iso.isothermal,true);assert.equal(iso.deltaInternalEnergyJ,0);
const entr=P[9];assert.equal(entr.reversibleHeatInJ,900);assert.equal(entr.temperatureK,300);
assert.equal(entr.entropyChangeJPerK,entr.reversibleHeatInJ/entr.temperatureK);
assert.equal(entr.entropyChangeJPerK,3);
const gas=P[10];assert.equal(gas.constantPressure,true);assert.equal(gas.movablePiston,true);
assert.equal(gas.initialVolumeL,10);assert.equal(gas.initialKelvin,300);assert.equal(gas.finalKelvin,360);
check(gas.finalVolumeL,gas.initialVolumeL*gas.finalKelvin/gas.initialKelvin,'Movable piston gas volume');
assert.equal(gas.finalVolumeL,12);
const heat=P[11];assert.equal(heat.molesEach,2);assert.equal(heat.heatInputEachJ,600);
assert.equal(heat.CvPerMoleR,1.5);assert.equal(heat.CpPerMoleR,2.5);
check(heat.ratioDeltaTVoverDeltaTP,heat.CpPerMoleR/heat.CvPerMoleR,'Cp/Cv rise ratio');
check(heat.deltaTVK,heat.heatInputEachJ/(heat.molesEach*heat.CvPerMoleR*heat.gasConstantJPerMolK),'Isochoric rise');
check(heat.deltaTPK,heat.heatInputEachJ/(heat.molesEach*heat.CpPerMoleR*heat.gasConstantJPerMolK),'Isobaric rise');
assert.ok(heat.deltaTVK>heat.deltaTPK);
assert.equal(led.units.find(x=>x.unit===7).categoryTally.total,117);
const u8=led.units.find(x=>x.unit===8);
assert.equal(u8.categoryTally.total,201);assert.equal(u8.blocks.length,18);
assert.equal(u8.scenarioSets.length,13);
for(const s of u8.scenarioSets){
 assert.equal(s.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(s.portalScenarioMatchStatus,'not-published');
 assert.equal(s.scienceKeyQcStatus,'pending');
 assert.equal(s.teacherApprovalStatus,'pending');
}
function csv(line){const out=[];let value='',quoted=false;for(let i=0;i<line.length;i++){
const c=line[i];if(c==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++}else quoted=!quoted;}
else if(c===','&&!quoted){out.push(value);value='';}else value+=c;
}out.push(value);assert.equal(quoted,false);return out;}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=csv(lines.shift()),ix=Object.fromEntries(header.map((v,i)=>[v,i]));
assert.equal(header.length,15);
const rows=new Map(),t={u7:0,u8:0,concept:0,exact:0,linked:0,keys:0,signoffs:0};
for(const line of lines){
 const r=csv(line),id=r[ix.source_id];assert.equal(r.length,15);
 assert.ok(!rows.has(id));rows.set(id,r);
 assert.equal(r[ix.transcription_status],'visual-indexed');
 t.concept+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 t.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 t.linked+=Number(Boolean(r[ix.portal_question_id]));
 t.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 t.signoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7')t.u7++;else{assert.equal(r[ix.unit],'8');t.u8++;}
}
assert.equal(rows.size,318);
assert.deepEqual(t,{u7:117,u8:201,concept:236,exact:0,linked:0,keys:0,signoffs:0});
for(const x of q.issues){
 const r=rows.get(x.sourceId);assert.ok(r);
 assert.equal(r[ix.unit],'8');assert.equal(r[ix.block_id],x.sourceBlock);
 assert.equal(r[ix.printed_pages],x.printedPages);assert.equal(r[ix.scan_spread],x.scanSpread);
 assert.equal(r[ix.answer_qc_status],'not-reviewed');
 assert.equal(r[ix.teacher_signoff_status],'not-signed');
 assert.equal(r[ix.portal_question_id],'');
}
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
],pub=new Set();
for(const f of publicFiles)for(const item of json(f).questions){
 assert.ok(!pub.has(item.id),'Duplicate public Unit8 ID '+item.id);pub.add(item.id);
}
assert.equal(pub.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p8.verifiedSharedStimulusCount,0);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const p of [p7,p8]){
 assert.equal(p.schoolScoredEligible,false);assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V373 TEACHER P1 QC PASS: all 34 Unit8 source issues have 34 independent draft proposals (22 P0 +12 P1), zero teacher/source/SLO approvals, source 318/318 indexed, 236 tentative concept links and 2364 public provisional Grade XI student MCQs unchanged.');
