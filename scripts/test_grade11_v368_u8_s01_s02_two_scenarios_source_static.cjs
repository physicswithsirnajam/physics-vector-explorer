#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V368: source-only two intact four-item scenarios on original p260/PDF5L.
 * No publisher questions, artwork, answer table or human-uncertified keys released. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const e=json('quality/master-progress/v368-u8-s01-s02-eight-scenario-science-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
const hash='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(e.schemaVersion,1);
assert.equal(e.batchId,'V368-U08-S01-S02-8');
assert.deepEqual(e.count,{reviewed:8,scenarioReviewed:8,scenarioGroupCount:2,
 conceptualCandidates:7,noIdenticalStemObserved:1,exactImportedMatches:0,
 linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.equal(e.reviews.length,8);
assert.deepEqual(e.groupEvidence.map(g=>[g.blockId,g.sourceCount,g.printedQuestionPage,g.questionScan]),[
 ['S01',4,260,'5L'],['S02',4,260,'5L']
]);
assert.deepEqual(e.originalSourceKeyObservations.S01,['c','a','b','b']);
assert.deepEqual(e.originalSourceKeyObservations.S02,['b','a','c','a']);
assert.equal(e.originalSourceKeyObservations.scientificallyQualifiedTeacherSignoff,false);
assert.equal(e.groupEvidence[0].sourceAnswerTablePage,260);
assert.equal(e.groupEvidence[0].sourceAnswerScan,'5L');
assert.equal(e.groupEvidence[1].sourceAnswerTablePage,261);
assert.equal(e.groupEvidence[1].sourceAnswerScan,'5R');
assert.equal(e.groupEvidence[1].correctedPreliminaryPrintedQuestionPage,261);
assert.equal(e.groupEvidence[1].correctedPreliminaryScan,'5R');
for(const g of e.groupEvidence){
 assert.equal(g.sharedStimulus,true);
 assert.equal(g.verifiedIndependentStudentScenario,false);
}
const s1=e.physicsPreflight.S01,s2=e.physicsPreflight.S02;
assert.equal(s1.lemonadeInitialC,5);
assert.equal(s1.surroundingAmbientC,35);
assert.equal(s1.question3GasOutsideC,27);
assert.equal(s1.sourceAmbientMismatchRequiresClarification,true);
assert.equal(s1.q3Kelvin,300);
assert.equal(s1.q3BoltzmannJPerK,1.38e-23);
const near=(a,b,why,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol,why+': '+a+' vs '+b);
near(s1.q3AverageTranslationalKineticEnergyJ,1.5*s1.q3BoltzmannJPerK*s1.q3Kelvin,'source S01 Q3 thermal KE',1e-32);
near(s1.q3AverageTranslationalKineticEnergyJ,6.21e-21,'source S01 Q3 chosen answer',1e-32);
assert.equal(s1.q4InitialKelvin,278.15);
assert.equal(s1.q4FinalKelvin,288.15);
near(s1.q4KineticEnergyFactor,s1.q4FinalKelvin/s1.q4InitialKelvin,'source S01 Q4 kelvin kinetic energy ratio',1e-12);
near(s1.q4KineticEnergyFactor,1.036,'source S01 Q4 approximate ratio',0.001);
assert.deepEqual(s1.doubleWallVacuumSuppresses,['conduction-via-gap-gas','convection-via-gap-gas']);
assert.equal(s1.radiationStillPossible,true);
assert.equal(s2.initialPressureAtm,200);
assert.equal(s2.cylinderVolumeL,50);
assert.equal(s2.initialKelvin,300);
assert.equal(s2.idealGasRLatmPerMolK,0.0821);
const computedN=s2.initialPressureAtm*s2.cylinderVolumeL/(s2.idealGasRLatmPerMolK*s2.initialKelvin);
near(s2.gasMoles,computedN,'CNG ideal-gas moles',1e-10);
near(s2.gasMoles,s2.sourceAnswerChoiceMoles,'correct printed option ~406 mol',1);
assert.equal(s2.sourceAnswerChoiceMoles,406);
assert.equal(s2.sourceErroneousExplanationMoles,4.6);
assert.ok(Math.abs(s2.gasMoles-s2.sourceErroneousExplanationMoles)>400,
 'The source worked-result typo must not silently become a teaching answer');
assert.equal(s2.q3FinalKelvin,330);
near(s2.q3FinalPressureAtm,s2.initialPressureAtm*s2.q3FinalKelvin/s2.initialKelvin,'S02 Q3 new pressure',1e-12);
assert.equal(s2.q3FinalPressureAtm,220);
assert.equal(s2.q4FinalKelvin,250);
assert.equal(s2.q4ConstantPressure,true);
assert.equal(s2.q4InternalEnergyDecreasesForIdealGas,true);
assert.equal(s2.answerExplanationPrintedPage,261);
assert.equal(s2.answerExplanationScan,'5R');
assert.equal(s2.questionPrintedPage,260);
assert.equal(s2.questionScan,'5L');
assert.ok(e.scienceCautions.some(x=>x.includes('S01 Q3')&&x.includes('35°C')));
assert.ok(e.scienceCautions.some(x=>x.includes('S02 Q2')&&x.includes('4.6')));
assert.ok(e.scienceCautions.some(x=>x.includes('S02 Q3')&&x.includes('220 atm')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((v,x)=>v+x.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,hash);
for(const [id,batch,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],['B04','V354',9],
 ['B05','V355',4],['B06','V356',8],['B07','V357',8],['B08','V358',9],
 ['B09','V359',12],['B10','V360',1],['B11','V360',1],['B12','V361',10],
 ['B13','V362',4],['B14','V363',3],['B15','V364',18],
 ['B16','V365',3],['B17','V366',15],['B18','V367',18]
]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Missing indexed source block '+id);
 assert.equal(b.visibleCount,count);
 assert.equal(b.sourceReviewBatch,batch);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
for(const [id,batch] of [['S01','V368'],['S02','V368']]){
 const sc=u8.scenarioSets.find(x=>x.id===id);
 assert.ok(sc,'Missing scenario '+id);
 assert.equal(sc.visibleCount,4);
 assert.equal(sc.printedPages,'260');
 assert.equal(sc.scanSpread,'5L');
 assert.equal(sc.sourceReviewBatch,batch);
 assert.equal(sc.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(sc.portalScenarioMatchStatus,'not-published');
 assert.equal(sc.exactImportedQuestionCount,0);
 assert.equal(sc.scienceKeyQcStatus,'pending');
 assert.equal(sc.teacherApprovalStatus,'pending');
}
const s02=u8.scenarioSets.find(x=>x.id==='S02');
assert.equal(s02.sourceAnswerExplanationPrintedPages,'261');
assert.equal(s02.sourceAnswerExplanationScanSpread,'5R');
assert.ok(s02.sourceQuestionLocatorCorrection.includes('p260/PDF5L'));
assert.ok(s02.reviewNote.includes('4.6'));
for(const id of ['S03','S05','S07','S08','S09','S12','S13']){
 const sc=u8.scenarioSets.find(x=>x.id===id);
 assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(sc.portalScenarioMatchStatus,'not-published');
}
const remaining=['S04','S06','S10','S11'];
const pendingGroups=u8.scenarioSets.filter(x=>!x.sourceReviewBatch).map(x=>x.id).sort();
assert.ok(pendingGroups.every(id=>remaining.includes(id)),
 'Later source-only scenario batches may clear, never add to, the historical four unreviewed groups');
for(const id of remaining){
 const sc=u8.scenarioSets.find(x=>x.id===id);
 assert.equal(sc.visibleCount,4);
 if(sc.sourceReviewBatch!==undefined){
  assert.equal(sc.sourceVisualIndexStatus,'visual-indexed-only');
  assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
  assert.equal(sc.portalScenarioMatchStatus,'not-published');
  assert.equal(sc.exactImportedQuestionCount,0);
  assert.equal(sc.scienceKeyQcStatus,'pending');
  assert.equal(sc.teacherApprovalStatus,'pending');
 }
}
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const pub=new Set();
for(const f of publicFiles)for(const q of json(f).questions){
 assert.ok(!pub.has(q.id),'Duplicate public independent Unit8 question '+q.id);
 pub.add(q.id);
}
assert.equal(pub.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p7.scenarioGroupCount,0);
assert.equal(p8.scenarioGroupCount,u8Live.groups);
assert.equal(p8.verifiedSharedStimulusCount,0);
assert.equal(p7.originalNbfEndExerciseStillHeld,34);
assert.equal(p7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const p of [p7,p8]){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
function csv(line){
 const parts=[];let field='',quote=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quote&&line[i+1]==='"'){field+='"';i++}else quote=!quote;}
  else if(c===','&&!quote){parts.push(field);field='';}else field+=c;
 }
 parts.push(field);assert.equal(quote,false,'Bad CSV quote');return parts;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=csv(lines.shift()),idx=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const rows=new Map(),t={u7:0,u8Indexed:0,u8Pending:0,conceptual:0,exact:0,assigned:0,keys:0,signed:0};
for(const line of lines){
 const r=csv(line),id=r[idx.source_id];
 assert.equal(r.length,15,'Malformed source CSV '+id);
 assert.ok(!rows.has(id),'Repeated source slot '+id);
 rows.set(id,r);
 t.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 t.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 t.assigned+=Number(Boolean(r[idx.portal_question_id]));
 t.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 t.signed+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7'){
  t.u7++;assert.equal(r[idx.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[idx.unit],'8');
  if(r[idx.transcription_status]==='visual-indexed'){
   t.u8Indexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[idx.portal_match_status]));
   assert.ok(r[idx.review_note].includes('not an exact source import'));
  }else{
   t.u8Pending++;
   assert.equal(r[idx.transcription_status],'not-transcribed');
   assert.equal(r[idx.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(t.u7,117);
assert.equal(t.u8Indexed+t.u8Pending,201,
 'All 201 Unit8 original source positions remain after follow-up visual indexing');
assert.ok(t.u8Indexed>=185,
 'All original 185 Unit8 V368 visual indices must persist');
assert.ok(t.conceptual>=221,
 'All 221 historical tentative conceptual links must persist');
for(const key of ['exact','assigned','keys','signed'])
 assert.equal(t[key],0,'No exact publisher imports, approved keys or human teacher signoffs');
assert.equal(e.reviews.length,8);
const expectedIds=[
 'XI-GB-U08-S01-Q01','XI-GB-U08-S01-Q02','XI-GB-U08-S01-Q03','XI-GB-U08-S01-Q04',
 'XI-GB-U08-S02-Q01','XI-GB-U08-S02-Q02','XI-GB-U08-S02-Q03','XI-GB-U08-S02-Q04'
];
assert.deepEqual(e.reviews.map(q=>q.sourceId),expectedIds);
let candidates=0;
for(const q of e.reviews){
 assert.equal(q.sourceCategory,'scenario');
 assert.equal(q.scan.fileSha256,hash);
 assert.equal(q.scan.printedPage,260);
 assert.equal(q.scan.pdfPage,5);
 assert.equal(q.scan.side,'left');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(pub.has(candidate),'Unknown existing independent Unit8 topical candidate '+candidate);
  candidates++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>35&&q.reviewNote.length>60);
 const r=rows.get(q.sourceId);assert.ok(r);
 assert.equal(r[idx.unit],'8');
 assert.equal(r[idx.block_id],q.blockId);
 assert.equal(r[idx.kind],'scenario');
 assert.equal(r[idx.printed_pages],'260');
 assert.equal(r[idx.scan_spread],'5L');
 assert.equal(r[idx.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(r[idx.transcription_status],'visual-indexed');
 assert.equal(r[idx.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[idx.review_note].includes('V368'));
}
assert.equal(candidates,7);
assert.equal(e.reviews[1].firstPassPortalStatus,'no-identical-stem-observed');
const pending=[...rows.values()].filter(r=>r[idx.unit]==='8'&&r[idx.transcription_status]==='not-transcribed');
assert.equal(pending.length,pendingGroups.length*4);
assert.ok(pending.length<=16);
assert.deepEqual([...new Set(pending.map(r=>r[idx.block_id]))].sort(),pendingGroups);
assert.ok(pending.every(r=>r[idx.kind]==='scenario'));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V368 SOURCE QC PASS: 2 intact four-item source scenarios S01 and S02 share printed p260 PDF5L; S02 answer panel p261, printed erroneous n=4.6 corrected to ~406 mol; S01 T context held; Unit7 117 + Unit8 185 = 302/318, Unit8 16 scenario slots remain, 221 tentative links; 2364 public provisional MCQs unchanged.');
