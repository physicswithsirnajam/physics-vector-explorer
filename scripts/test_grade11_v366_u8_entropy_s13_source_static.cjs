#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V366: visual source-only Entropy and ice-melting scenario review.
 * Publisher keys, images, option texts and new school-scored MCQs NOT approved. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v366-u8-entropy-s13-nineteen-science-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const hash='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V366-U08-B17-S13-19');
assert.deepEqual(evidence.count,{
 reviewed:19,straightReviewed:15,scenarioReviewed:4,scenarioGroupCount:1,
 conceptualCandidates:13,noIdenticalStemObserved:6,exactImportedMatches:0,
 linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0
});
assert.equal(evidence.regularReviews.length,15);
assert.equal(evidence.scenarioReviews.length,4);
const groups=evidence.sourceQuestionGroups;
assert.deepEqual(groups.map(x=>[x.blockId,x.sourceCount]),[['B17',15],['S13',4]]);
assert.deepEqual(groups[0].printedQuestionsFirstPage,[1,2,3,4,5,6,7,8,9]);
assert.deepEqual(groups[0].printedQuestionsSecondPage,[10,11,12,13,14,15]);
assert.equal(groups[1].sharedStimulus,true);
assert.equal(groups[1].portalLinkedScenarioVerified,false);
const faults=evidence.originalSourceKeyCautions;
for(const [block,num,status] of [
 ['B17',5,'unqualified-adiabatic-isentropic-confusion'],
 ['B17',6,'compulsory-source-key-error'],
 ['B17',7,'compulsory-universal-second-law-correction'],
 ['B17',11,'compulsory-undefined-entropy-change-key-hold'],
 ['S13',4,'compulsory-under-specified-numerical-hold']
]){
 assert.ok(faults.some(x=>x.blockId===block&&x.printedQuestionNumber===num&&x.status===status),
   'Missing or changed original source science-key hold '+block+' Q'+num);
}
assert.equal(faults.find(x=>x.blockId==='B17'&&x.printedQuestionNumber===6).observedLetter,'c');
assert.equal(faults.find(x=>x.blockId==='B17'&&x.printedQuestionNumber===7).observedLetter,'b');
assert.equal(faults.find(x=>x.blockId==='B17'&&x.printedQuestionNumber===11).observedLetter,'b');
assert.equal(faults.find(x=>x.blockId==='S13'&&x.printedQuestionNumber===4).observedLetter,'a');
const laws=evidence.physicsPreflight.secondLaw;
assert.equal(laws.isolatedTotalEntropyNeverDecreases,true);
assert.equal(laws.entropyUniverseDeltaSMin,0);
assert.equal(laws.strictIncreaseNotUniversal,true);
assert.equal(laws.reversibleTotalEntropyGenerationJPerK,0);
assert.equal(laws.reversibleSystemEntropyMayBeNonzero,true);
assert.equal(laws.reversibleAdiabaticSystemDeltaSJPerK,0);
assert.equal(laws.irreversibleAdiabaticSystemEntropyMayIncrease,true);
assert.equal(laws.cycleWorkingSystemDeltaSJPerK,0);
const sc=evidence.physicsPreflight.exerciseS13;
assert.equal(sc.iceMassKg,0.5);
assert.equal(sc.iceInitialCelsius,0);
assert.equal(sc.warmWaterInitialCelsius,30);
assert.equal(sc.latentHeatFusionJPerKg,334000);
assert.equal(sc.iceMeltingTemperatureK,273);
assert.equal(sc.warmInitialTemperatureK,303);
const heat=sc.iceMassKg*sc.latentHeatFusionJPerKg;
const near=(a,b,why,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,why+': '+a+' vs '+b);
near(sc.iceMeltingEntropyJPerK,heat/sc.iceMeltingTemperatureK,'melting ice entropy');
assert.ok(sc.iceMeltingEntropyJPerK>611&&sc.iceMeltingEntropyJPerK<613);
near(sc.printedApproxReservoirTotalEntropyJPerK,
 heat*(1/sc.iceMeltingTemperatureK-1/sc.warmInitialTemperatureK),
 'unjustified constant-hot-reservoir numerical source shortcut');
assert.ok(sc.printedApproxReservoirTotalEntropyJPerK>60&&sc.printedApproxReservoirTotalEntropyJPerK<62);
assert.equal(sc.printedQ4ResultRoundedJPerK,61);
assert.equal(sc.warmWaterMassGiven,false);
assert.equal(sc.finalEquilibriumTemperatureGiven,false);
assert.equal(sc.iceWarmingAfterMeltingPossible,true);
assert.equal(sc.uniqueTotalEntropyNumberDeterminate,false);
assert.equal(sc.wholeSystemQualitativeEntropyChange,'nonnegative');
const example=evidence.physicsPreflight.page295ExampleAndAssignment;
near(example.exampleEntropyGainJPerK,
 example.exampleIceMassKg*example.exampleLatentHeatJPerKg/example.exampleTemperatureK,'0.7 kg ice example');
assert.ok(example.exampleEntropyGainJPerK>861&&example.exampleEntropyGainJPerK<862);
near(example.assignmentEntropyChangeJPerK,example.assignmentRemovedHeatJ/example.assignmentBodyTemperatureK,
 'reversible entropy decrease from -7373 J at 423 K');
assert.ok(example.assignmentEntropyChangeJPerK<0&&example.assignmentEntropyChangeJPerK>-18);
assert.ok(evidence.scienceCautions.some(x=>x.includes('B17 Q6')&&x.includes('false')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('B17 Q7')&&x.includes('≥0')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('B17 Q11')&&x.includes('maximum')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('S13 Q4')&&x.includes('303')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((a,u)=>a+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,hash);
for(const [id,ver,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],['B04','V354',9],
 ['B05','V355',4],['B06','V356',8],['B07','V357',8],['B08','V358',9],
 ['B09','V359',12],['B10','V360',1],['B11','V360',1],['B12','V361',10],
 ['B13','V362',4],['B14','V363',3],['B15','V364',18],['B16','V365',3],['B17','V366',15]
]){
 const b=u8.blocks.find(x=>x.id===id);assert.ok(b,'Missing source block '+id);
 assert.equal(b.visibleCount,count);assert.equal(b.sourceReviewBatch,ver);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');assert.equal(b.teacherApprovalStatus,'pending');
}
const b17=u8.blocks.find(x=>x.id==='B17');
assert.equal(b17.printedPages,'295–296');
assert.equal(b17.scanSpread,'22R–23L');
assert.equal(b17.scanPageDistribution,'p295/PDF22R: printed Q1–Q9; p296/PDF23L: printed Q10–Q15');
assert.ok(b17.reviewNote.includes('Q6')&&b17.reviewNote.includes('Q7')&&b17.reviewNote.includes('Q11'));
const s13=u8.scenarioSets.find(x=>x.id==='S13');
assert.equal(s13.visibleCount,4);
assert.equal(s13.printedPages,'296');
assert.equal(s13.scanSpread,'23L');
assert.equal(s13.sourceReviewBatch,'V366');
assert.equal(s13.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(s13.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s13.portalScenarioMatchStatus,'not-published');
assert.equal(s13.exactImportedQuestionCount,0);
assert.equal(s13.scienceKeyQcStatus,'pending');
assert.equal(s13.teacherApprovalStatus,'pending');
assert.ok(s13.reviewNote.includes('Q4')&&s13.reviewNote.includes('unknown warm-water mass'));
for(const id of ['S03','S05','S07','S08','S09','S12']){
 const old=u8.scenarioSets.find(s=>s.id===id);
 assert.equal(old.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(old.portalScenarioMatchStatus,'not-published');
}
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const pubFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const pub=new Set();
for(const f of pubFiles)for(const q of json(f).questions){
 assert.ok(!pub.has(q.id),'Duplicate existing independent public question '+q.id);
 pub.add(q.id);
}
assert.equal(pub.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p7.scenarioGroupCount,0);assert.equal(p8.scenarioGroupCount,u8Live.groups);
assert.equal(p8.verifiedSharedStimulusCount,0);
assert.equal(p7.originalNbfEndExerciseStillHeld,34);
assert.equal(p7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const p of [p7,p8]){
 assert.equal(p.schoolScoredEligible,false);assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);assert.equal(p.officialSummativeCountCertified,0);
}
function csv(line){
 const out=[];let str='',quote=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quote&&line[i+1]==='"'){str+='"';i++}else quote=!quote;}
  else if(c===','&&!quote){out.push(str);str='';}else str+=c;
 }
 out.push(str);assert.equal(quote,false,'Unterminated CSV source row quote');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=csv(lines.shift()),idx=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const rows=new Map(),totals={u7:0,u8Indexed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,signed:0};
for(const line of lines){
 const r=csv(line),id=r[idx.source_id];assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate source slot '+id);rows.set(id,r);
 totals.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 totals.linked+=Number(Boolean(r[idx.portal_question_id]));
 totals.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 totals.signed+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7'){
  totals.u7++;assert.equal(r[idx.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[idx.unit],'8');
  if(r[idx.transcription_status]==='visual-indexed'){
   totals.u8Indexed++;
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
assert.equal(totals.u8Indexed+totals.u8Pending,201,
 'Keep full Unit8 source inventory at 201 during additional source-only audits');
assert.ok(totals.u8Indexed>=159,
 'Preserve all 159 historical Unit8 visual indices through V366');
assert.ok(totals.conceptual>=201,
 'Preserve all 201 historical tentative topic-level links through V366');
for(const key of ['exact','linked','keys','signed'])
 assert.equal(totals[key],0,
  'No original publisher MCQ imports, verified keys, or human teacher signoffs');
const newly=[...evidence.regularReviews,...evidence.scenarioReviews],newIds=new Set();
let conceptual=0;
for(const q of newly){
 assert.ok(!newIds.has(q.sourceId),'Repeated V366 source ID '+q.sourceId);
 newIds.add(q.sourceId);
 const isS13=q.blockId==='S13';
 const is295=q.blockId==='B17'&&q.printedQuestionNumber<=9;
 assert.equal(q.sourceCategory,isS13?'scenario':'straight');
 assert.equal(q.scan.fileSha256,hash);
 assert.equal(q.scan.pdfPage,is295?21:22);
 assert.equal(q.scan.printedPage,is295?295:296);
 assert.equal(q.scan.side,is295?'right':'left');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const id of q.candidatePortalIds){assert.ok(pub.has(id),'Unknown independent public source candidate '+id);conceptual++;}
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>40&&q.reviewNote.length>50);
 const r=rows.get(q.sourceId);assert.ok(r,'Missing source crosswalk '+q.sourceId);
 assert.equal(r[idx.block_id],q.blockId);
 assert.equal(r[idx.kind],q.sourceCategory);
 assert.equal(r[idx.printed_pages],String(q.scan.printedPage));
 assert.equal(r[idx.scan_spread],String(q.scan.pdfPage)+(is295?'R':'L'));
 assert.equal(r[idx.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(r[idx.transcription_status],'visual-indexed');
 assert.equal(r[idx.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[idx.review_note].includes('V366'));
}
assert.equal(newIds.size,19);
assert.equal(conceptual,13);
for(let n=1;n<=15;n++)assert.ok(newIds.has('XI-GB-U08-B17-Q'+String(n).padStart(3,'0')));
for(let n=1;n<=4;n++)assert.ok(newIds.has('XI-GB-U08-S13-Q'+String(n).padStart(2,'0')));
assert.deepEqual(evidence.scenarioReviews.map(q=>q.printedQuestionNumber),[1,2,3,4]);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V366 SOURCE QC PASS: Unit7 117 + Unit8 159 = 276/318 indexed; Unit8 42 still pending, 201 tentative conceptual candidates. Entropy source keys Q5/Q6/Q7/Q11 held and S13 ice melting +612 J/K versus invalid +61 J/K total held; 2364 existing independent provisional student MCQs unchanged.');
