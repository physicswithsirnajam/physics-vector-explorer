#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V356: exact printed-number/gap guard and gas-law arithmetic preflight.
 * Publisher stems/options/key are neither included nor approved for student use. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(base,p),'utf8');
const json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v356-u8-gas-laws8-numbering-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const hash='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
const printNos=[1,2,3,4,5,6,8,10];
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V356-U08-B06-8');
assert.deepEqual(evidence.count,{reviewed:8,visiblePrintedLabels:8,skippedPrintedLabels:2,
 conceptualCandidates:7,noIdenticalStemObserved:1,exactImportedMatches:0,
 sourceAnswerKeysVerified:0,humanApproved:0});
assert.deepEqual(evidence.originalPrintedQuestionNumbers,printNos);
assert.deepEqual(evidence.missingPrintedLabels,[7,9]);
assert.equal(evidence.reviews.length,8);
assert.ok(evidence.sourceIdNumberingPolicy.includes('B06-Q001..Q008'));
assert.ok(evidence.scienceCautions.some(s=>s.includes('Q2')&&s.includes('Q8')&&s.includes('Q10')));
function near(actual,expected,label,relative=1e-6){
 assert.ok(Math.abs(actual-expected)<=Math.max(1e-11,Math.abs(expected)*relative),
  label+': '+actual+' versus expected '+expected);
}
const pf=evidence.numericalPreflight;
const jar=pf.sealedJar,balloon=pf.heliumBalloon,compress=pf.isothermalCompression;
assert.equal(jar.initialTemperatureC,20);
assert.equal(jar.finalTemperatureC,32);
assert.equal(jar.initialPressurePa,100000);
near(jar.computedFinalPressurePa,jar.initialPressurePa*(305.15/293.15),'fixed-volume P/T');
assert.equal(jar.roundedPressureKPa,104);
assert.ok(jar.assumption.includes('rigid'));
assert.equal(balloon.initialTemperatureC,20);
assert.equal(balloon.finalTemperatureC,40);
assert.equal(balloon.initialVolumeLiters,2);
near(balloon.computedFinalVolumeLiters,2*(313.15/293.15),'constant-P V/T');
near(balloon.roundedFinalVolumeLiters,2.14,'helium balloon rounded final volume',0.005);
assert.ok(balloon.assumption.includes('constant pressure'));
assert.equal(compress.initialPressurePa,100000);
assert.equal(compress.initialVolumeM3,0.25);
assert.equal(compress.finalVolumeM3,0.1);
near(compress.computedFinalPressurePa,250000,'isothermal PV');
assert.equal(compress.roundedFinalPressureKPa,250);
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((n,x)=>n+x.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,hash);
const b6=u8.blocks.find(x=>x.id==='B06');
assert.equal(b6.kind,'straight');
assert.equal(b6.printedPages,'267');
assert.equal(b6.scanSpread,'8R');
assert.equal(b6.visibleCount,8);
assert.deepEqual(b6.visiblePrintedNumbers,printNos);
assert.deepEqual(b6.printedNumberSequenceVerified,printNos);
assert.deepEqual(b6.missingPrintedNumbersVerified,[7,9]);
assert.equal(b6.numberingReinspectionStatus,'verified-visual-gap-no-phantom-questions');
assert.equal(b6.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(b6.sourceReviewBatch,'V356');
assert.equal(b6.exactImportedQuestionCount,0);
assert.equal(b6.scienceKeyQcStatus,'pending');
assert.equal(b6.teacherApprovalStatus,'pending');
const past=[
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],
 ['B04','V354',9],['B05','V355',4]
];
for(const [id,version,count] of past){
 const b=u8.blocks.find(x=>x.id===id);
 assert.equal(b.sourceReviewBatch,version,'Historical review version lost: '+id);
 assert.equal(b.visibleCount,count,'Historical source block size changed: '+id);
}
const s3=u8.scenarioSets.find(s=>s.id==='S03');
assert.equal(s3.visibleCount,4);
assert.equal(s3.sourceReviewBatch,'V355');
assert.equal(s3.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s3.portalScenarioMatchStatus,'not-published');
const pubFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const pubIds=new Set();
for(const file of pubFiles)
 for(const q of json(file).questions){
  assert.ok(!pubIds.has(q.id),'Duplicate independently authored provisional public item '+q.id);
  pubIds.add(q.id);
 }
assert.equal(pubIds.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===7);
const p8=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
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
function parse(line){
 let a=[],v='',quote=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){if(quote&&line[i+1]==='"'){v+='"';i++}else quote=!quote;}
  else if(ch===','&&!quote){a.push(v);v='';}
  else v+=ch;
 }
 a.push(v);assert.equal(quote,false,'Unclosed CSV quoted value');return a;
}
const allLines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const heads=parse(allLines.shift()),ix=Object.fromEntries(heads.map((x,i)=>[x,i]));
assert.equal(heads.length,15);
const rows=new Map();
const totals={u7:0,u8Reviewed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,teacherSignoffs:0};
for(const line of allLines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Repeated guidebook source ID '+id);
 rows.set(id,r);
 assert.equal(r[ix.portal_question_id],'','No publisher source declared a verified portal import');
 assert.equal(r[ix.answer_qc_status],'not-reviewed');
 assert.equal(r[ix.teacher_signoff_status],'not-signed');
 totals.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 totals.linked+=Number(!!r[ix.portal_question_id]);
 totals.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 totals.teacherSignoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){
  totals.u7++;assert.equal(r[ix.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[ix.unit],'8');
  if(r[ix.transcription_status]==='visual-indexed'){
   totals.u8Reviewed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]));
   assert.ok(r[ix.review_note].includes('not an exact source import'));
  }else{
   totals.u8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(totals.u7,117);
assert.equal(totals.u8Reviewed+totals.u8Pending,201,
 'Historical B06 source accounting plus later source-only indices stays at 201');
assert.ok(totals.u8Reviewed>=51,'The original 51 visual indices including B06 must be retained');
assert.ok(totals.conceptual>=121,'Prior 121 conceptual candidate links must remain');
for(const k of ['exact','linked','keys','teacherSignoffs'])
 assert.equal(totals[k],0,'No unverified guidebook imports, answers or teacher approvals');
const ids=new Set();let nCandidates=0;
for(let i=0;i<8;i++){
 const q=evidence.reviews[i],id='XI-GB-U08-B06-Q'+String(i+1).padStart(3,'0');
 assert.equal(q.sourceId,id);
 assert.ok(!ids.has(id));ids.add(id);
 assert.equal(q.blockId,'B06');
 assert.equal(q.sourceSlotNumber,i+1);
 assert.equal(q.printedQuestionNumber,printNos[i]);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.fileSha256,hash);
 assert.equal(q.scan.pdfPage,8);
 assert.equal(q.scan.printedPage,267);
 assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const p of q.candidatePortalIds){assert.ok(pubIds.has(p),'Candidate not in existing 60-item Unit8 bank '+p);nCandidates++;}
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>40&&q.reviewNote.length>50);
 const row=rows.get(id);assert.ok(row);
 assert.equal(row[ix.kind],'straight');
 assert.equal(row[ix.block_id],'B06');
 assert.equal(row[ix.printed_pages],'267');
 assert.equal(row[ix.scan_spread],'8R');
 assert.equal(row[ix.printed_question_number],String(printNos[i]));
 assert.equal(row[ix.transcription_status],'visual-indexed');
 assert.equal(row[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(row[ix.review_note].includes('V356'));
}
assert.equal(ids.size,8);
assert.equal(nCandidates,7);
assert.equal(evidence.reviews[0].firstPassPortalStatus,'no-identical-stem-observed');
assert.equal(rows.has('XI-GB-U08-B06-Q009'),false,'Phantom ninth source slot');
assert.equal(rows.has('XI-GB-U08-B06-Q010'),false,'Phantom tenth source slot');
const printedRows=[...rows.entries()].filter(([id])=>id.startsWith('XI-GB-U08-B06-Q'));
assert.equal(printedRows.length,8);
assert.deepEqual(printedRows.map(([id,r])=>Number(r[ix.printed_question_number])).sort((a,b)=>a-b),printNos);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V356 SOURCE QC PASS: printed labels [1,2,3,4,5,6,8,10] verified without phantom Q7/Q9; 168/318 indexed (Unit8 51/201), 150 Unit8 pending, 121 conceptual links, source gas-law numerics correct, provisional 2364-item public bank and holds untouched.');
