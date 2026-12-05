#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V360 source-only provenance + physics checks. Does not publish publisher
 * questions, figures, answer tables or grade data for students. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const ev=json('quality/master-progress/v360-u8-isochoric-isobaric-s05-six-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(ev.schemaVersion,1);
assert.equal(ev.batchId,'V360-U08-B10-B11-S05-6');
assert.equal(ev.reviews.length,6);
assert.deepEqual(ev.count,{reviewed:6,straightReviewed:2,scenarioReviewed:4,scenarioGroupCount:1,
 conceptualCandidates:5,noIdenticalStemObserved:1,exactImportedMatches:0,
 linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.deepEqual(ev.sourceQuestionGroups.map(g=>[g.blockId,g.sourceCount]),
 [['B10',1],['B11',1],['S05',4]]);
assert.equal(ev.sourceQuestionGroups[2].sharedStimulus,true);
assert.equal(ev.sourceQuestionGroups[2].portalLinkedScenarioVerified,false);
assert.ok(ev.scienceCautions.some(x=>x.includes('S05 Q3')&&x.includes('EXPANSION')));
assert.ok(ev.scienceCautions.some(x=>x.includes('S05 Q4')&&x.includes('free expansion')));
assert.ok(ev.scienceCautions.some(x=>x.includes('B11 Q1')&&x.includes('reversible')));
const calc=ev.physicsPreflight;
assert.equal(calc.isochoric.boundaryWorkBySystemJ,0);
assert.equal(calc.isochoric.heatEqualsInternalEnergyChangeOnlyIfNoOtherWork,true);
assert.deepEqual(calc.isobaricWorkComparison.ranking,
 ['W_isobaric','W_isothermal','W_reversible_adiabatic']);
assert.equal(calc.isobaricWorkComparison.validForArbitraryIrreversiblePaths,false);
const s=calc.sharedS05;
assert.equal(s.temperatureK,300);
assert.equal(s.initialPressurePa,100000);
assert.equal(s.initialVolumeM3,0.02);
assert.equal(s.finalVolumeM3,0.01);
assert.equal(s.originalProcessDirection,'compression');
assert.equal(s.computedFinalPressurePa,s.initialPressurePa*s.initialVolumeM3/s.finalVolumeM3);
assert.equal(s.computedFinalPressurePa,200000);
assert.equal(s.isothermalIdealGasDeltaUJ,0);
assert.equal(calc.q3SourceDirectionContradiction.originalStimulus,'compression');
assert.equal(calc.q3SourceDirectionContradiction.questionTerm,'expansion');
assert.equal(calc.q3SourceDirectionContradiction.stemCorrectionRequired,true);
assert.equal(calc.q4Hypothetical.initialVolumeL,5);
assert.equal(calc.q4Hypothetical.finalVolumeL,20);
assert.equal(calc.q4Hypothetical.heatTransferJ,0);
assert.equal(calc.q4Hypothetical.positiveWorkRequiredForCooling,true);
assert.equal(calc.q4Hypothetical.freeExpansionMayLeaveIdealGasTemperatureUnchanged,true);
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((n,u)=>n+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,version,n] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],
 ['B04','V354',9],['B05','V355',4],['B06','V356',8],
 ['B07','V357',8],['B08','V358',9],['B09','V359',12],
 ['B10','V360',1],['B11','V360',1]
]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Missing indexed source block '+id);
 assert.equal(b.visibleCount,n);
 assert.equal(b.sourceReviewBatch,version);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
const b10=u8.blocks.find(x=>x.id==='B10'),b11=u8.blocks.find(x=>x.id==='B11');
for(const b of [b10,b11]){
 assert.equal(b.printedPages,'276');assert.equal(b.scanSpread,'13L');
}
const scenario=u8.scenarioSets.find(x=>x.id==='S05');
assert.equal(scenario.visibleCount,4);
assert.equal(scenario.printedPages,'276');
assert.equal(scenario.scanSpread,'13L');
assert.equal(scenario.sourceReviewBatch,'V360');
assert.equal(scenario.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(scenario.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(scenario.portalScenarioMatchStatus,'not-published');
assert.equal(scenario.exactImportedQuestionCount,0);
assert.equal(scenario.scienceKeyQcStatus,'pending');
assert.equal(scenario.teacherApprovalStatus,'pending');
assert.ok(scenario.reviewNote.includes('Q3'));
const s3=u8.scenarioSets.find(x=>x.id==='S03');
assert.equal(s3.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s3.portalScenarioMatchStatus,'not-published');
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const pubFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publicIds=new Set();
for(const f of pubFiles)for(const q of json(f).questions){
 assert.ok(!publicIds.has(q.id),'Duplicate independent public item '+q.id);
 publicIds.add(q.id);
}
assert.equal(publicIds.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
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
 const out=[];let s='',quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){if(quoted&&line[i+1]==='"'){s+='"';i++}else quoted=!quoted;}
  else if(ch===','&&!quoted){out.push(s);s='';}
  else s+=ch;
 }
 out.push(s);assert.equal(quoted,false,'Unterminated CSV quote');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=parse(lines.shift()),idx=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const rows=new Map(),t={unit7Indexed:0,unit8Indexed:0,unit8Pending:0,conceptual:0,exact:0,sourceLinked:0,keys:0,approved:0};
for(const line of lines){
 const r=parse(line),id=r[idx.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicated source ID '+id);rows.set(id,r);
 t.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 t.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 t.sourceLinked+=Number(!!r[idx.portal_question_id]);
 t.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 t.approved+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7'){
  t.unit7Indexed++;assert.equal(r[idx.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[idx.unit],'8');
  if(r[idx.transcription_status]==='visual-indexed'){
   t.unit8Indexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[idx.portal_match_status]));
   assert.ok(r[idx.review_note].includes('not an exact source import'));
  }else{
   t.unit8Pending++;
   assert.equal(r[idx.transcription_status],'not-transcribed');
   assert.equal(r[idx.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(t.unit7Indexed,117);
assert.equal(t.unit8Indexed+t.unit8Pending,201,
 'All initial 201 Unit8 source slots remain under the same source provenance');
assert.ok(t.unit8Indexed>=86,'The prior 86 Unit8 reviewed sources must remain');
assert.ok(t.conceptual>=144,'V360 historical 144 conceptual links must remain');
for(const k of ['exact','sourceLinked','keys','approved'])
 assert.equal(t[k],0,'Do not silently certify publisher keys, imports or teacher approvals');
const expectedIds=[
 'XI-GB-U08-B10-Q001','XI-GB-U08-B11-Q001',
 'XI-GB-U08-S05-Q01','XI-GB-U08-S05-Q02','XI-GB-U08-S05-Q03','XI-GB-U08-S05-Q04'
];
assert.deepEqual(ev.reviews.map(q=>q.sourceId),expectedIds);
let candidateCount=0;
for(const q of ev.reviews){
 assert.equal(q.sourceCategory,q.blockId==='S05'?'scenario':'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,13);
 assert.equal(q.scan.printedPage,276);
 assert.equal(q.scan.side,'left');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const id of q.candidatePortalIds){
  assert.ok(publicIds.has(id),'Conceptual candidate not in original Unit8 public bank '+id);
  candidateCount++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>45&&q.reviewNote.length>60);
 const r=rows.get(q.sourceId);assert.ok(r,'Missing crosswalk source '+q.sourceId);
 assert.equal(r[idx.block_id],q.blockId);
 assert.equal(r[idx.kind],q.sourceCategory);
 assert.equal(r[idx.printed_pages],'276');
 assert.equal(r[idx.scan_spread],'13L');
 assert.equal(r[idx.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(r[idx.transcription_status],'visual-indexed');
 assert.equal(r[idx.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[idx.review_note].includes('V360'));
}
assert.equal(candidateCount,5);
const s05=ev.reviews.filter(q=>q.blockId==='S05');
assert.deepEqual(s05.map(q=>q.printedQuestionNumber),[1,2,3,4]);
assert.equal(ev.reviews[1].firstPassPortalStatus,'no-identical-stem-observed');
assert.ok(/expan/i.test(s05[2].reviewNote),'Review must flag the source expansion term');
assert.ok(/compress/i.test(s05[2].reviewNote),'Review must flag the actual compression stimulus');
assert.equal(ev.physicsPreflight.q3SourceDirectionContradiction.stemCorrectionRequired,true);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V360 SOURCE QC PASS: Unit7 117 + Unit8 86=203/318 indexed, 115 Unit8 pending, 144 tentative conceptual links, one intact four-question isothermal compression scenario, P_final=200 kPa, scenario wording holds; zero source imports/keys/student releases and unchanged 2364 provisional public MCQs.');
