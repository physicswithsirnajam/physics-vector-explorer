#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V365: source-only refrigerator, shared S12 and Assignment 8.5 math review.
 * This is NOT a publisher MCQ release, keyed source bank or scored school test. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const e=json('quality/master-progress/v365-u8-refrigerator-s12-seven-assignment85-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(e.schemaVersion,1);
assert.equal(e.batchId,'V365-U08-B16-S12-7');
assert.deepEqual(e.count,{reviewed:7,straightReviewed:3,scenarioReviewed:4,scenarioGroupCount:1,
 conceptualCandidates:7,noIdenticalStemObserved:0,exactImportedMatches:0,
 linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.equal(e.reviews.length,7);
assert.deepEqual(e.sourceQuestionGroups.map(x=>[x.blockId,x.sourceCount,x.printedPage,x.pdfPage]),[
 ['B16',3,291,20],['S12',4,292,21]
]);
assert.equal(e.sourceQuestionGroups[1].sharedStimulus,true);
assert.equal(e.sourceQuestionGroups[1].portalLinkedScenarioVerified,false);
assert.deepEqual(e.sourcePrintedAnswerKeyObservations.B16,['b','b','c']);
assert.deepEqual(e.sourcePrintedAnswerKeyObservations.S12,['b','a','b','a']);
assert.equal(e.sourcePrintedAnswerKeyObservations.publisherKeysScientificallyVerified,false);
const p=e.physicsPreflight;
assert.equal(p.refrigerator.coolingCOPDefinition,'COP_c=Q_c/W');
assert.equal(p.refrigerator.heatingCOPDefinition,'COP_h=Q_h/W');
assert.equal(p.refrigerator.hotSideHeatBalance,'Q_h=Q_c+W');
assert.equal(p.refrigerator.idealCarnotCooling,'COP_c=T_c/(T_h-T_c)');
assert.equal(p.refrigerator.idealCarnotHeating,'COP_h=T_h/(T_h-T_c)');
const s12=p.scenarioS12;
assert.equal(s12.coolingCOP,4);
assert.equal(s12.heatRemovedFromColdJ,8000);
assert.equal(s12.compressorWorkJ,s12.heatRemovedFromColdJ/s12.coolingCOP);
assert.equal(s12.compressorWorkJ,2000);
assert.equal(s12.heatRejectedToHotJ,s12.heatRemovedFromColdJ+s12.compressorWorkJ);
assert.equal(s12.heatRejectedToHotJ,10000);
assert.equal(s12.sourceQuestionCount,4);
assert.equal(s12.sharedStimulus,true);
const sample=p.printedExampleP291;
assert.equal(sample.coldKelvin,279);assert.equal(sample.hotKelvin,310);
assert.equal(sample.idealCoolingCOP,sample.coldKelvin/(sample.hotKelvin-sample.coldKelvin));
assert.equal(sample.idealHeatingCOP,sample.hotKelvin/(sample.hotKelvin-sample.coldKelvin));
assert.equal(sample.idealCoolingCOP,9);assert.equal(sample.idealHeatingCOP,10);
assert.equal(sample.workJ,1);assert.equal(sample.heatExtractedColdJ,9);
assert.equal(sample.heatReleasedHotJ,10);
const a=p.assignment85P291;
assert.equal(a.hotCelsiusMustExceedColdCelsius,true);
assert.equal(a.sourceErroneousIntermediateNumerator,'t_h-273');
assert.equal(a.correctedNumerator,'t_h+273');
assert.equal(a.printedFinalExpressionIsCorrect,true,
 'Do not falsely call the final p291 heating COP formula erroneous');
assert.equal(a.idealHeatingCOPThermodynamicExpression,'(t_h+273.15)/(t_h-t_c)');
assert.equal(a.correctionPriority,'compulsory worked-step typography correction');
assert.ok(e.scienceCautions.some(x=>x.includes('Assignment 8.5')&&x.includes('intermediate')));
assert.ok(e.scienceCautions.some(x=>x.includes('S12 Q4')&&x.includes('2000 J')));
assert.ok(e.scienceCautions.some(x=>x.includes('S12 Q3')&&x.includes('Clausius')));
assert.ok(e.scienceCautions.some(x=>x.includes('B16 Q2')&&x.includes('Carnot')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((n,x)=>n+x.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,version,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],['B04','V354',9],
 ['B05','V355',4],['B06','V356',8],['B07','V357',8],['B08','V358',9],
 ['B09','V359',12],['B10','V360',1],['B11','V360',1],['B12','V361',10],
 ['B13','V362',4],['B14','V363',3],['B15','V364',18],['B16','V365',3]
]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Missing source block '+id);assert.equal(b.visibleCount,count);
 assert.equal(b.sourceReviewBatch,version);assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');assert.equal(b.teacherApprovalStatus,'pending');
}
const b16=u8.blocks.find(x=>x.id==='B16');
assert.equal(b16.printedPages,'291');assert.equal(b16.scanSpread,'20R');
assert.ok(b16.reviewNote.includes('Assignment 8.5'));
const s=u8.scenarioSets.find(x=>x.id==='S12');
assert.equal(s.visibleCount,4);assert.equal(s.printedPages,'292');
assert.equal(s.scanSpread,'21L');assert.equal(s.sourceReviewBatch,'V365');
assert.equal(s.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(s.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s.portalScenarioMatchStatus,'not-published');
assert.equal(s.exactImportedQuestionCount,0);
assert.equal(s.scienceKeyQcStatus,'pending');assert.equal(s.teacherApprovalStatus,'pending');
for(const old of ['S03','S05','S07','S08','S09']){
 const sc=u8.scenarioSets.find(x=>x.id===old);
 assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(sc.portalScenarioMatchStatus,'not-published');
}
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const published=new Set();
for(const file of publicFiles)for(const q of json(file).questions){
 assert.ok(!published.has(q.id),'Duplicate independent public question '+q.id);
 published.add(q.id);
}
assert.equal(published.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p7.scenarioGroupCount,0);assert.equal(p8.scenarioGroupCount,u8Live.groups);
assert.equal(p8.verifiedSharedStimulusCount,0);
assert.equal(p7.originalNbfEndExerciseStillHeld,34);
assert.equal(p7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const x of [p7,p8]){
 assert.equal(x.schoolScoredEligible,false);assert.equal(x.cloudResultSaving,false);
 assert.equal(x.individualSloVerifiedCount,0);assert.equal(x.officialSummativeCountCertified,0);
}
function parse(line){
 const out=[];let v='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){v+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){out.push(v);v='';}else v+=c;
 }
 out.push(v);assert.equal(quoted,false,'Unterminated source CSV quote');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const hdr=parse(lines.shift()),ix=Object.fromEntries(hdr.map((x,i)=>[x,i]));
assert.equal(hdr.length,15);
const rows=new Map(),t={u7:0,u8Indexed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,signed:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate original source row '+id);rows.set(id,r);
 t.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 t.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 t.linked+=Number(!!r[ix.portal_question_id]);
 t.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 t.signed+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){t.u7++;assert.equal(r[ix.transcription_status],'visual-indexed');}
 else{
  assert.equal(r[ix.unit],'8');
  if(r[ix.transcription_status]==='visual-indexed'){
   t.u8Indexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]));
   assert.ok(r[ix.review_note].includes('not an exact source import'));
  }else{
   t.u8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(t.u7,117);
assert.equal(t.u8Indexed+t.u8Pending,201,
 'The original Unit8 guidebook source-slot count must remain 201');
assert.ok(t.u8Indexed>=140,
 'The first 140 Unit8 indexed source positions through V365 must remain');
assert.ok(t.conceptual>=188,
 'All prior V365 conceptual candidates must remain in the source crosswalk');
for(const key of ['exact','linked','keys','signed'])
 assert.equal(t[key],0,'Original publisher MCQ imports or source-key teacher signoffs remain withheld');
const expectedIds=['XI-GB-U08-B16-Q001','XI-GB-U08-B16-Q002','XI-GB-U08-B16-Q003',
 'XI-GB-U08-S12-Q01','XI-GB-U08-S12-Q02','XI-GB-U08-S12-Q03','XI-GB-U08-S12-Q04'];
assert.deepEqual(e.reviews.map(x=>x.sourceId),expectedIds);
let links=0;
for(const q of e.reviews){
 const scen=q.blockId==='S12';
 assert.equal(q.sourceCategory,scen?'scenario':'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,scen?21:20);
 assert.equal(q.scan.printedPage,scen?292:291);
 assert.equal(q.scan.side,scen?'left':'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.equal(q.firstPassPortalStatus,'conceptual-candidate');
 assert.equal(q.candidatePortalIds.length,1);
 for(const id of q.candidatePortalIds){assert.ok(published.has(id),'Unknown published conceptual candidate '+id);links++;}
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>40&&q.reviewNote.length>55);
 const r=rows.get(q.sourceId);assert.ok(r);
 assert.equal(r[ix.block_id],q.blockId);
 assert.equal(r[ix.kind],q.sourceCategory);
 assert.equal(r[ix.printed_pages],String(q.scan.printedPage));
 assert.equal(r[ix.scan_spread],String(q.scan.pdfPage)+(scen?'L':'R'));
 assert.equal(r[ix.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(r[ix.transcription_status],'visual-indexed');
 assert.equal(r[ix.portal_match_status],'conceptual-candidate');
 assert.ok(r[ix.review_note].includes('V365'));
}
assert.equal(links,7);
assert.deepEqual(e.reviews.filter(q=>q.blockId==='S12').map(q=>q.printedQuestionNumber),[1,2,3,4]);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V365 SOURCE QC PASS: Unit7 117 + Unit8 140 = 257/318 visual positions; Unit8 61 unindexed, 188 conceptual candidates. Three refrigerator and intact four-source S12; W=2000 J, Q_h=10000 J; assignment intermediate sign typo flagged, final formula preserved, 2364 independent public practice MCQs unchanged.');
