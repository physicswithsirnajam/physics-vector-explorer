#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V363 publisher source-only Second Law and one intact four-item scenario audit.
   No copyright source MCQs, source keys, scored modes or student data writes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v363-u8-second-law-s09-seven-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V363-U08-B14-S09-7');
assert.deepEqual(evidence.count,{reviewed:7,straightReviewed:3,scenarioReviewed:4,scenarioGroupCount:1,
 conceptualCandidates:6,noIdenticalStemObserved:1,exactImportedMatches:0,
 linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.equal(evidence.regularReviews.length,3);
assert.equal(evidence.scenarioReviews.length,4);
assert.deepEqual(evidence.sourceQuestionGroups.map(x=>[x.blockId,x.sourceCount]),[['B14',3],['S09',4]]);
assert.equal(evidence.sourceQuestionGroups[1].sharedStimulus,true);
assert.equal(evidence.sourceQuestionGroups[1].portalLinkedScenarioVerified,false);
const qc=evidence.printedKeyReview;
assert.equal(qc.length,4);
const broad=qc.find(q=>q.blockId==='B14'&&q.printedQuestionNumber===2);
assert.ok(broad);
assert.equal(broad.observedLetter,'a');
assert.equal(broad.competingPrintedLetter,'d');
assert.equal(broad.status,'compulsory-question-key-reconciliation');
assert.equal(evidence.physicsPreflight.sourceQuestionB14Q2.uniqueTeacherApprovedCorrectedLetter,null);
assert.equal(evidence.physicsPreflight.sourceQuestionB14Q2.status,'hold-ambiguous-source-question');
assert.equal(evidence.physicsPreflight.kelvinPlanck.cyclicDevice,true);
assert.equal(evidence.physicsPreflight.kelvinPlanck.soleEffectSingleReservoirHeatToWorkForbidden,true);
assert.equal(evidence.physicsPreflight.clausius.soleEffectColdToHotHeatTransferForbidden,true);
assert.equal(evidence.physicsPreflight.clausius.equivalentToKelvinPlanck,true);
assert.equal(evidence.physicsPreflight.engine.heatRejectedForOrdinaryTwoReservoirCycle,true);
assert.equal(evidence.physicsPreflight.engine.efficiencyStrictlyLessThanOne,true);
const experiment=evidence.physicsPreflight.thoughtExperiment;
assert.equal(experiment.heatAbsorbedJ,500);
assert.equal(experiment.workDeliveredJ,500);
assert.equal(experiment.otherNetEffects,false);
assert.equal(experiment.violatesSecondLaw,true);
assert.equal(experiment.violatesFirstLawSolelyFromEnergyNumbers,false);
assert.ok(evidence.scienceCautions.some(x=>x.includes('B14 Q1')&&x.includes('ambiguous')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('B14 Q2')&&x.includes('key a')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('S09 Q3')&&x.includes('500 J')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('S09 Q4')&&x.includes('equivalent')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((sum,u)=>sum+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,version,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],
 ['B04','V354',9],['B05','V355',4],['B06','V356',8],
 ['B07','V357',8],['B08','V358',9],['B09','V359',12],
 ['B10','V360',1],['B11','V360',1],['B12','V361',10],
 ['B13','V362',4],['B14','V363',3]
]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Missing source block '+id);
 assert.equal(b.visibleCount,count,'Source positions changed '+id);
 assert.equal(b.sourceReviewBatch,version);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
const b14=u8.blocks.find(x=>x.id==='B14');
assert.equal(b14.printedPages,'283');
assert.equal(b14.scanSpread,'16R');
assert.ok(b14.reviewNote.includes('Q2'));
assert.ok(b14.reviewNote.includes('hold'));
const s09=u8.scenarioSets.find(x=>x.id==='S09');
assert.equal(s09.visibleCount,4);
assert.equal(s09.printedPages,'283');
assert.equal(s09.scanSpread,'16R');
assert.equal(s09.sourceReviewBatch,'V363');
assert.equal(s09.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(s09.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s09.portalScenarioMatchStatus,'not-published');
assert.equal(s09.exactImportedQuestionCount,0);
assert.equal(s09.scienceKeyQcStatus,'pending');
assert.equal(s09.teacherApprovalStatus,'pending');
for(const id of ['S03','S05','S07','S08']){
 const prev=u8.scenarioSets.find(x=>x.id===id);
 assert.equal(prev.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(prev.portalScenarioMatchStatus,'not-published');
}
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const pubFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const published=new Set();
for(const file of pubFiles)for(const q of json(file).questions){
 assert.ok(!published.has(q.id),'Duplicate independent pilot question '+q.id);
 published.add(q.id);
}
assert.equal(published.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p7.scenarioGroupCount,0);
assert.equal(p8.liveMcqCount,u8Live.count);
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
function parseCSV(line){
 const out=[];let val='',quote=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quote&&line[i+1]==='"'){val+='"';i++}else quote=!quote;}
  else if(c===','&&!quote){out.push(val);val='';}
  else val+=c;
 }
 out.push(val);assert.equal(quote,false,'Malformed source CSV quotation');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=parseCSV(lines.shift()),col=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const rows=new Map(),counts={unit7:0,unit8Indexed:0,unit8Pending:0,conceptual:0,exact:0,assigned:0,keys:0,teacherSigned:0};
for(const line of lines){
 const r=parseCSV(line),id=r[col.source_id];
 assert.equal(r.length,15,'Nonstandard CSV row '+id);
 assert.ok(!rows.has(id),'Duplicate source ID '+id);
 rows.set(id,r);
 counts.conceptual+=Number(r[col.portal_match_status]==='conceptual-candidate');
 counts.exact+=Number(r[col.portal_match_status]==='verified-exact');
 counts.assigned+=Number(Boolean(r[col.portal_question_id]));
 counts.keys+=Number(r[col.answer_qc_status]!=='not-reviewed');
 counts.teacherSigned+=Number(r[col.teacher_signoff_status]!=='not-signed');
 if(r[col.unit]==='7'){
  counts.unit7++;
  assert.equal(r[col.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[col.unit],'8');
  if(r[col.transcription_status]==='visual-indexed'){
   counts.unit8Indexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[col.portal_match_status]));
   assert.ok(r[col.review_note].includes('not an exact source import'));
  }else{
   counts.unit8Pending++;
   assert.equal(r[col.transcription_status],'not-transcribed');
   assert.equal(r[col.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(counts.unit7,117);
assert.equal(counts.unit8Indexed+counts.unit8Pending,201,
 'Unit8 guidebook source inventory remains 201 after future source-only reviews');
assert.ok(counts.unit8Indexed>=115,
 'All 115 historical V363 Unit8 source positions must remain indexed');
assert.ok(counts.conceptual>=165,
 'V363 historical 165 tentative conceptual overlaps must remain recorded');
for(const key of ['exact','assigned','keys','teacherSigned'])
 assert.equal(counts[key],0,'Publisher imports, uncertified original keys and teacher signoffs remain withheld');
const reviewed=[...evidence.regularReviews,...evidence.scenarioReviews],ids=new Set();
let links=0;
for(const q of reviewed){
 assert.ok(!ids.has(q.sourceId),'Repeated new source review '+q.sourceId);
 ids.add(q.sourceId);
 assert.equal(q.sourceCategory,q.blockId==='S09'?'scenario':'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,16);
 assert.equal(q.scan.printedPage,283);
 assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(published.has(candidate),'Unknown existing independent Unit8 topical candidate '+candidate);
  links++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>40&&q.reviewNote.length>60);
 const r=rows.get(q.sourceId);assert.ok(r);
 assert.equal(r[col.block_id],q.blockId);
 assert.equal(r[col.kind],q.sourceCategory);
 assert.equal(r[col.printed_pages],'283');
 assert.equal(r[col.scan_spread],'16R');
 assert.equal(r[col.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(r[col.transcription_status],'visual-indexed');
 assert.equal(r[col.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[col.review_note].includes('V363'));
}
assert.equal(reviewed.length,7);
assert.equal(ids.size,7);
assert.equal(links,6);
for(let n=1;n<=3;n++)assert.ok(ids.has('XI-GB-U08-B14-Q'+String(n).padStart(3,'0')));
for(let n=1;n<=4;n++)assert.ok(ids.has('XI-GB-U08-S09-Q'+String(n).padStart(2,'0')));
assert.equal(evidence.regularReviews[1].firstPassPortalStatus,'no-identical-stem-observed');
assert.deepEqual(evidence.scenarioReviews.map(x=>x.printedQuestionNumber),[1,2,3,4]);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V363 SOURCE QC PASS: Unit7 117 + Unit8 115 = 232/318 visual indices; Unit8 86 pending; 165 conceptual links. Original Second Law B14 Q2 key a remains unapproved; S09 intact four-item Kelvin–Planck/Clausius source scenario; 2364 pilot public MCQs unchanged.');
