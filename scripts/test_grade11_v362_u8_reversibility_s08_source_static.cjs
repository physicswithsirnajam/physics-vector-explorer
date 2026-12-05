#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V362: publisher-source visual index only; no approved keys or public source imports. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(base,f),'utf8'),json=f=>JSON.parse(read(f));
const ev=json('quality/master-progress/v362-u8-reversibility-s08-eight-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(ev.schemaVersion,1);
assert.equal(ev.batchId,'V362-U08-B13-S08-8');
assert.deepEqual(ev.count,{reviewed:8,straightReviewed:4,scenarioReviewed:4,
 scenarioGroupCount:1,conceptualCandidates:7,noIdenticalStemObserved:1,
 exactImportedMatches:0,linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.equal(ev.regularReviews.length,4);
assert.equal(ev.scenarioReviews.length,4);
assert.deepEqual(ev.sourceQuestionGroups.map(x=>[x.blockId,x.sourceCount]),
 [['B13',4],['S08',4]]);
assert.equal(ev.sourceQuestionGroups[1].sharedStimulus,true);
assert.equal(ev.sourceQuestionGroups[1].portalLinkedScenarioVerified,false);
const keyErrors=ev.printedKeyQc.filter(x=>x.status==='compulsory-source-key-error');
assert.equal(keyErrors.length,2);
assert.deepEqual(keyErrors.map(x=>[x.blockId,x.printedQuestionNumber,x.printedKeyLetterObserved,x.scientificallyExpectedConditionalOptionLetter]),[
 ['B13',1,'c','b'],['B13',2,'c','b']
]);
const physics=ev.physicsPreflight;
assert.equal(physics.reversibleDefinition.systemRestored,true);
assert.equal(physics.reversibleDefinition.surroundingsRestored,true);
assert.equal(physics.reversibleDefinition.noNetResidualChange,true);
assert.equal(physics.reversibleDefinition.returningSystemOnlySufficient,false);
assert.equal(physics.friction.dissipationGeneratesEntropy,true);
assert.equal(physics.friction.adiabaticEquivalentToIrreversible,false);
assert.equal(physics.mixing.spontaneousThermalMixingIrreversible,true);
assert.equal(physics.mixing.cyclicProcess,false);
assert.equal(physics.scenario.originalQuestionCount,4);
assert.equal(physics.scenario.finiteTemperatureDifferenceProducesIrreversibility,true);
assert.equal(physics.scenario.quasistaticAndFrictionlessAloneSufficient,false);
assert.deepEqual(physics.scenario.offStimulusPrintedNumbers,[2,3,4]);
assert.ok(ev.scienceCautions.some(x=>x.includes('B13 printed Q1')&&x.includes('adiabatic')));
assert.ok(ev.scienceCautions.some(x=>x.includes('B13 printed Q2')&&x.includes('cyclic')));
assert.ok(ev.scienceCautions.some(x=>x.includes('B13 printed Q3')&&x.includes('lignifications')));
assert.ok(ev.scienceCautions.some(x=>x.includes('B13 printed Q4')&&x.includes('surroundings')));
assert.ok(ev.scienceCautions.some(x=>x.includes('S08 Q4')&&x.includes('tea')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((sum,u)=>sum+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,version,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],
 ['B04','V354',9],['B05','V355',4],['B06','V356',8],
 ['B07','V357',8],['B08','V358',9],['B09','V359',12],
 ['B10','V360',1],['B11','V360',1],['B12','V361',10],['B13','V362',4]
]){
 const block=u8.blocks.find(x=>x.id===id);
 assert.ok(block,'Missing source block '+id);
 assert.equal(block.visibleCount,count,'Source block count changed '+id);
 assert.equal(block.sourceReviewBatch,version,'Historical block index changed '+id);
 assert.equal(block.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(block.exactImportedQuestionCount,0);
 assert.equal(block.scienceKeyQcStatus,'pending');
 assert.equal(block.teacherApprovalStatus,'pending');
}
const b13=u8.blocks.find(x=>x.id==='B13');
assert.equal(b13.printedPages,'281');
assert.equal(b13.scanSpread,'15R');
assert.ok(b13.reviewNote.includes('Q1')&&b13.reviewNote.includes('Q2'));
const s08=u8.scenarioSets.find(x=>x.id==='S08');
assert.equal(s08.visibleCount,4);
assert.equal(s08.printedPages,'281');
assert.equal(s08.scanSpread,'15R');
assert.equal(s08.sourceReviewBatch,'V362');
assert.equal(s08.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(s08.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s08.portalScenarioMatchStatus,'not-published');
assert.equal(s08.exactImportedQuestionCount,0);
assert.equal(s08.scienceKeyQcStatus,'pending');
assert.equal(s08.teacherApprovalStatus,'pending');
for(const id of ['S03','S05','S07']){
 const previous=u8.scenarioSets.find(x=>x.id===id);
 assert.equal(previous.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(previous.portalScenarioMatchStatus,'not-published');
}
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publishedIds=new Set();
for(const file of publicFiles)for(const q of json(file).questions){
 assert.ok(!publishedIds.has(q.id),'Repeated existing independently authored public MCQ '+q.id);
 publishedIds.add(q.id);
}
assert.equal(publishedIds.size,60);
const pub7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 pub8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(pub7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(pub7.scenarioGroupCount,0);
assert.equal(pub8.liveMcqCount,u8Live.count);
assert.equal(pub8.scenarioGroupCount,u8Live.groups);
assert.equal(pub8.verifiedSharedStimulusCount,0);
assert.equal(pub7.originalNbfEndExerciseStillHeld,34);
assert.equal(pub7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(pub8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(pub8.independentTeacherAlternativesHeldCount,14);
for(const p of [pub7,pub8]){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
function csv(line){
 const out=[];let val='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){val+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){out.push(val);val='';}
  else val+=c;
 }
 out.push(val);assert.equal(quoted,false,'Unterminated CSV quotation');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=csv(lines.shift()),idx=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const rows=new Map(),totals={u7:0,u8Reviewed:0,u8Pending:0,conceptual:0,exact:0,assigned:0,keys:0,signoffs:0};
for(const line of lines){
 const r=csv(line),id=r[idx.source_id];
 assert.equal(r.length,15,'Malformed source crosswalk CSV row '+id);
 assert.ok(!rows.has(id),'Repeated source '+id);
 rows.set(id,r);
 totals.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 totals.assigned+=Number(Boolean(r[idx.portal_question_id]));
 totals.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 totals.signoffs+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7'){totals.u7++;assert.equal(r[idx.transcription_status],'visual-indexed');}
 else{
  assert.equal(r[idx.unit],'8');
  if(r[idx.transcription_status]==='visual-indexed'){
   totals.u8Reviewed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[idx.portal_match_status]));
   assert.ok(r[idx.review_note].includes('not an exact source import'));
  }else{
   totals.u8Pending++;
   assert.equal(r[idx.transcription_status],'not-transcribed');
   assert.equal(r[idx.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(totals.u7,117);
assert.equal(totals.u8Reviewed+totals.u8Pending,201,
 'Unit8 source-slot inventory remains 201 after later visual-only indexing');
assert.ok(totals.u8Reviewed>=108,
 'Original V362 source evidence must retain its 108 indexed Unit8 slots');
assert.ok(totals.conceptual>=159,
 'Historical 159 tentative conceptual links remain recorded');
for(const key of ['exact','assigned','keys','signoffs'])
 assert.equal(totals[key],0,'No uncertified source keys, publisher imports or teacher signoffs');
const newRecords=[...ev.regularReviews,...ev.scenarioReviews];
assert.equal(newRecords.length,8);
assert.deepEqual(newRecords.map(x=>x.sourceId),[
 'XI-GB-U08-B13-Q001','XI-GB-U08-B13-Q002','XI-GB-U08-B13-Q003','XI-GB-U08-B13-Q004',
 'XI-GB-U08-S08-Q01','XI-GB-U08-S08-Q02','XI-GB-U08-S08-Q03','XI-GB-U08-S08-Q04'
]);
let conceptLinks=0;
for(const q of newRecords){
 assert.equal(q.sourceCategory,q.blockId==='S08'?'scenario':'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,15);
 assert.equal(q.scan.printedPage,281);
 assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publishedIds.has(candidate),'Conceptual link must resolve to an existing independent Unit8 item '+candidate);
  conceptLinks++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>35&&q.reviewNote.length>50);
 const r=rows.get(q.sourceId);assert.ok(r);
 assert.equal(r[idx.kind],q.sourceCategory);
 assert.equal(r[idx.block_id],q.blockId);
 assert.equal(r[idx.printed_pages],'281');
 assert.equal(r[idx.scan_spread],'15R');
 assert.equal(r[idx.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(r[idx.transcription_status],'visual-indexed');
 assert.equal(r[idx.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[idx.review_note].includes('V362'));
}
assert.equal(conceptLinks,7);
assert.equal(ev.regularReviews[2].firstPassPortalStatus,'no-identical-stem-observed');
assert.deepEqual(ev.scenarioReviews.map(x=>x.printedQuestionNumber),[1,2,3,4]);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V362 SOURCE QC PASS: Unit7 117 + Unit8 108 = 225/318 indexed; 93 Unit8 pending, 159 tentative conceptual links; incorrect source B13 keys c→b for Q1 and Q2, S08 four-item linkage and entropy cautions preserved; 2364-item provisional public student bank unchanged.');
