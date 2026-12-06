#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V364: original publisher Carnot MCQ source index and scientific risk review.
 * Not an imported, published, scored or teacher-certified answer bank. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const ev=json('quality/master-progress/v364-u8-carnot18-source-science-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(ev.schemaVersion,1);assert.equal(ev.batchId,'V364-U08-B15-18');
assert.equal(ev.reviews.length,18);
assert.deepEqual(ev.count,{reviewed:18,conceptualCandidates:16,noIdenticalStemObserved:2,exactImportedMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.deepEqual(ev.sourcePrintedNumbers,Array.from({length:18},(_,i)=>i+1));
assert.equal(ev.scan.fileSha256,sha);
assert.equal(ev.scan.pdfPage,18);assert.equal(ev.scan.printedPage,287);assert.equal(ev.scan.side,'right');
const observations=ev.publisherAnswerKeyObservation;
assert.equal(observations.printedOptionLetters.length,18);
assert.equal(observations.printedOptionLetters[6],'b');
assert.equal(observations.printedOptionLetters[11],'b');
assert.equal(observations.printedOptionLetters[17],'c');
for(const [num,status] of [[7,'compulsory-physical-efficiency-bound-hold'],[12,'compulsory-internal-energy-versus-delta-u-hold'],[13,'compulsory-pv-enclosed-area-clarification'],[18,'reservoir-temperature-domain-qualification']]){
 const h=observations.keyReviewHolds.find(x=>x.printedQuestionNumber===num);
 assert.ok(h,'Missing historical science HOLD for source Q'+num);
 assert.equal(h.status,status);
}
assert.ok(ev.scienceCautions.some(x=>x.includes('Q7')&&x.includes('η<1')));
assert.ok(ev.scienceCautions.some(x=>x.includes('Q12')&&x.includes('ΔU_cycle=0')));
assert.ok(ev.scienceCautions.some(x=>x.includes('Q13')&&x.includes('ENCLOSED')));
assert.ok(ev.scienceCautions.some(x=>x.includes('Q18')&&x.includes('T_c>100')));
const math=ev.numericalPreflight;
const near=(value,expected,label,absTolerance=1e-9)=>assert.ok(Math.abs(value-expected)<absTolerance, label+' '+value+' vs '+expected);
for(const [key,hot,cold,roundedPercent] of [
 ['q03',200,17,38],['q08',100,0,null],['q15',427,77,50]
]){
 const p=math[key];assert.equal(p.hotTemperatureC,hot);assert.equal(p.coldTemperatureC,cold);
 near(p.hotTemperatureK,hot+273.15,key+' hot K');
 near(p.coldTemperatureK,cold+273.15,key+' cold K');
 near(p.efficiency,1-(cold+273.15)/(hot+273.15),key+' Carnot eta');
 near(p.efficiencyPercent,p.efficiency*100,key+' percent');
 assert.ok(p.efficiency>0&&p.efficiency<1,'Real positive-temperature Carnot eta must be less than 1');
 if(roundedPercent!==null)assert.equal(p.nearestPrintedChoicePercent,roundedPercent);
}
assert.ok(math.q03.efficiencyPercent>38&&math.q03.efficiencyPercent<39);
assert.ok(math.q08.efficiencyPercent>26&&math.q08.efficiencyPercent<27);
assert.ok(math.q15.efficiencyPercent>49&&math.q15.efficiencyPercent<51);
assert.equal(math.q17.heatInputToWorkRatio,5);
assert.equal(math.q17.thermalEfficiency,1/5);
assert.equal(math.q17.thermalEfficiencyPercent,20);
assert.equal(math.q18.requiresColdTemperatureAboveReduction,true);
assert.ok(math.q18.exampleColdTemperatureK>math.q18.temperatureReductionK);
assert.equal(math.q18.initialEfficiency,0.4);
assert.equal(math.q18.afterReductionEfficiency,0.5);
assert.ok(math.q18.afterReductionEfficiency>math.q18.initialEfficiency);
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((n,x)=>n+x.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,version,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],['B04','V354',9],
 ['B05','V355',4],['B06','V356',8],['B07','V357',8],['B08','V358',9],
 ['B09','V359',12],['B10','V360',1],['B11','V360',1],['B12','V361',10],
 ['B13','V362',4],['B14','V363',3],['B15','V364',18]
]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Historical source block missing '+id);
 assert.equal(b.visibleCount,count);
 assert.equal(b.sourceReviewBatch,version);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
const b15=u8.blocks.find(x=>x.id==='B15');
assert.equal(b15.printedPages,'287');assert.equal(b15.scanSpread,'18R');
assert.equal(b15.numberingReinspectionStatus,'confirmed-18-consecutive-numbered-source-questions');
assert.ok(b15.reviewNote.includes('Q7'));
assert.ok(b15.reviewNote.includes('Q12'));
assert.ok(b15.reviewNote.includes('Q13'));
for(const sid of ['S03','S05','S07','S08','S09']){
 const s=u8.scenarioSets.find(x=>x.id===sid);
 assert.equal(s.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(s.portalScenarioMatchStatus,'not-published');
}
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publicIds=new Set();
for(const f of publicFiles)for(const q of json(f).questions){
 assert.ok(!publicIds.has(q.id),'Duplicate independent student question '+q.id);
 publicIds.add(q.id);
}
assert.equal(publicIds.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(p7.scenarioGroupCount,0);
assert.equal(p8.liveMcqCount,u8Live.count);assert.equal(p8.scenarioGroupCount,u8Live.groups);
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
 const fields=[];let str='',quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){if(quoted&&line[i+1]==='"'){str+='"';i++;}else quoted=!quoted;}
  else if(ch===','&&!quoted){fields.push(str);str='';}
  else str+=ch;
 }
 fields.push(str);assert.equal(quoted,false,'Bad CSV quoting');return fields;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const cols=csv(lines.shift()),idx=Object.fromEntries(cols.map((x,i)=>[x,i]));
assert.equal(cols.length,15);
const rows=new Map(),t={u7:0,u8Indexed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,signed:0};
for(const line of lines){
 const r=csv(line),id=r[idx.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate source ID '+id);
 rows.set(id,r);
 t.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 t.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 t.linked+=Number(!!r[idx.portal_question_id]);
 t.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 t.signed+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7'){t.u7++;assert.equal(r[idx.transcription_status],'visual-indexed');}
 else{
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
 'The original Unit8 guidebook source-slot count must remain 201');
assert.ok(t.u8Indexed>=133,
 'The first 133 Unit8 Carnot-through source indices must remain');
assert.ok(t.conceptual>=181,
 'The V364 historical conceptual links must remain');
for(const key of ['exact','linked','keys','signed'])
 assert.equal(t[key],0,'No publisher original import, keyed item or teacher approval');
let candidates=0;
const set=new Set();
for(let i=0;i<18;i++){
 const q=ev.reviews[i],id='XI-GB-U08-B15-Q'+String(i+1).padStart(3,'0');
 assert.equal(q.sourceId,id);
 assert.ok(!set.has(id),'Repeated V364 reviewed source '+id);set.add(id);
 assert.equal(q.blockId,'B15');
 assert.equal(q.printedQuestionNumber,i+1);
 assert.equal(q.sourceSlotNumber,i+1);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,18);assert.equal(q.scan.printedPage,287);assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publicIds.has(candidate),'Candidate missing from existing independent Unit8 60 '+candidate);
  candidates++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>35&&q.reviewNote.length>50);
 const r=rows.get(id);assert.ok(r,'Missing source crosswalk row '+id);
 assert.equal(r[idx.kind],'straight');assert.equal(r[idx.block_id],'B15');
 assert.equal(r[idx.printed_pages],'287');assert.equal(r[idx.scan_spread],'18R');
 assert.equal(r[idx.printed_question_number],String(i+1));
 assert.equal(r[idx.transcription_status],'visual-indexed');
 assert.equal(r[idx.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[idx.review_note].includes('V364'));
}
assert.equal(set.size,18);assert.equal(candidates,16);
assert.equal(ev.reviews[10].firstPassPortalStatus,'no-identical-stem-observed');
assert.equal(ev.reviews[12].firstPassPortalStatus,'no-identical-stem-observed');
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V364 SOURCE QC PASS: Unit7 117 + Unit8 133 = 250/318 indexed, Unit8 68 pending, 181 tentative conceptual links. Carnot Q7/Q12/Q13 science holds and 18 scanned source identities protected; 2364 provisional independent public MCQs unchanged.');
