#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V355: guidebook source-only review of four ordinary MCQs and one entire
   four-question linked P-V scenario. No source question release or teacher signoff. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v355-u8-gas-work-pv-scenario8-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V355-U08-B05-S03-8');
assert.deepEqual(evidence.count,{
 reviewed:8,ordinaryReviewed:4,scenarioReviewed:4,scenarioGroupCount:1,
 conceptualCandidates:7,noIdenticalStemObserved:1,exactImportedMatches:0,
 linkedPortalScenarioMatches:0,humanApproved:0,sourceAnswerKeysVerified:0
});
assert.equal(evidence.ordinaryReviews.length,4);
assert.equal(evidence.scenarioReviews.length,4);
assert.ok(evidence.scienceCautions.some(s=>s.includes('B05 Q2')&&s.includes('pressure')));
assert.ok(evidence.scienceCautions.some(s=>s.includes('S03')&&s.includes('different')));
const ordinary=evidence.ordinaryWorkPreflight;
assert.equal(ordinary.pressurePa,101325);
assert.equal(ordinary.initialVolumeM3,0.003);
assert.equal(ordinary.finalVolumeM3,0.006);
assert.ok(Math.abs(ordinary.pressurePa*(ordinary.finalVolumeM3-ordinary.initialVolumeM3)-303.975)<1e-10);
assert.equal(ordinary.computedWorkByGasJ,303.975);
assert.equal(ordinary.roundedWorkJ,304);
const plot=evidence.graphPreflight;
assert.equal(plot.groupIntegrity,'one-shared-stimulus-four-linked-questions-must-remain-together');
assert.equal(plot.equalInitialStates,true);
assert.equal(plot.equalFinalStates,false);
assert.equal(plot.sourceNarrativeClaim,'same final state');
assert.equal(plot.processX.initial.volumeM3,0.002);
assert.equal(plot.processX.final.volumeM3,0.002);
assert.equal(plot.processY.initial.volumeM3,0.002);
assert.equal(plot.processY.final.volumeM3,0.004);
assert.equal(plot.processX.initial.pressurePa,100000);
assert.equal(plot.processX.final.pressurePa,300000);
assert.equal(plot.processY.initial.pressurePa,100000);
assert.equal(plot.processY.final.pressurePa,300000);
assert.equal(plot.processX.workByGasJ,0);
assert.equal(plot.processY.workByGasJ,400);
assert.notEqual(plot.processX.final.volumeM3,plot.processY.final.volumeM3,
 'Guidebook scenario falsely says same final thermodynamic state');
const W_X=(plot.processX.initial.pressurePa+plot.processX.final.pressurePa)*0.5*
 (plot.processX.final.volumeM3-plot.processX.initial.volumeM3);
const W_Y=(plot.processY.initial.pressurePa+plot.processY.final.pressurePa)*0.5*
 (plot.processY.final.volumeM3-plot.processY.initial.volumeM3);
assert.ok(Math.abs(W_X)<1e-10);
assert.ok(Math.abs(W_Y-400)<1e-10);
assert.ok(W_Y>W_X);
const u7=ledger.units.find(u=>u.unit===7),u8=ledger.units.find(u=>u.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((sum,u)=>sum+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [block,version,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],['B04','V354',9],['B05','V355',4]
]){
 const r=u8.blocks.find(x=>x.id===block);
 assert.ok(r);
 assert.equal(r.visibleCount,count);
 assert.equal(r.sourceReviewBatch,version);
 assert.equal(r.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(r.exactImportedQuestionCount,0);
 assert.equal(r.scienceKeyQcStatus,'pending');
 assert.equal(r.teacherApprovalStatus,'pending');
}
const b05=u8.blocks.find(x=>x.id==='B05'),s03=u8.scenarioSets.find(x=>x.id==='S03');
assert.equal(b05.printedPages,'265');
assert.equal(b05.scanSpread,'7R');
assert.equal(s03.visibleCount,4);
assert.equal(s03.printedPages,'265');
assert.equal(s03.scanSpread,'7R');
assert.equal(s03.sourceReviewBatch,'V355');
assert.equal(s03.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(s03.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s03.portalScenarioMatchStatus,'not-published');
assert.equal(s03.exactImportedQuestionCount,0);
assert.equal(s03.scienceKeyQcStatus,'pending');
assert.equal(s03.teacherApprovalStatus,'pending');
assert.ok(s03.reviewNote.includes('different volumes'));
const provisionalPublicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publishedIds=new Set();
for(const file of provisionalPublicFiles)
 for(const q of json(file).questions){
  assert.ok(!publishedIds.has(q.id),'Duplicate independently authored public ID: '+q.id);
  publishedIds.add(q.id);
 }
assert.equal(publishedIds.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const pub7=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===7),
 pub8=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
assert.equal(pub7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(pub7.scenarioGroupCount,0);
assert.equal(pub8.liveMcqCount,u8Live.count);
assert.equal(pub8.scenarioGroupCount,u8Live.groups);
assert.equal(pub8.verifiedSharedStimulusCount,0);
assert.equal(pub7.originalNbfEndExerciseStillHeld,34);
assert.equal(pub7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(pub8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(pub8.independentTeacherAlternativesHeldCount,14);
for(const u of [pub7,pub8]){
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
function parse(line){
 let a=[],v='',q=false;
 for(let i=0;i<line.length;i++){
  let c=line[i];
  if(c==='"'){if(q&&line[i+1]==='"'){v+='"';i++}else q=!q;}
  else if(c===','&&!q){a.push(v);v='';}else v+=c;
 }
 a.push(v);assert.equal(q,false,'Unclosed CSV quote');return a;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=parse(lines.shift()),ix=Object.fromEntries(headers.map((x,i)=>[x,i]));
assert.equal(headers.length,15);
const source=new Map();
const tally={u7:0,b01:0,b02:0,b03:0,b04:0,b05:0,s03:0,u8AdditionalIndexed:0,u8Pending:0,
 conceptual:0,imported:0,linked:0,keys:0,signed:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!source.has(id),'Source ID repeated: '+id);source.set(id,r);
 tally.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 tally.imported+=Number(r[ix.portal_match_status]==='verified-exact');
 tally.linked+=Number(!!r[ix.portal_question_id]);
 tally.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 tally.signed+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){
  tally.u7++;assert.equal(r[ix.transcription_status],'visual-indexed');
 }else if(r[ix.unit]==='8'){
  const b=r[ix.block_id];
  const key=b==='B01'?'b01':b==='B02'?'b02':b==='B03'?'b03':b==='B04'?'b04':
   b==='B05'?'b05':b==='S03'?'s03':null;
  if(key){
   tally[key]++;
   assert.equal(r[ix.transcription_status],'visual-indexed');
   const version=b==='S03'?'V355':'V'+(350+Number(b.slice(1)));
   assert.ok(r[ix.review_note].includes(version),'Review version omitted: '+id);
   assert.ok(r[ix.review_note].includes('not an exact source import'));
  }else if(r[ix.transcription_status]==='visual-indexed'){
   tally.u8AdditionalIndexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]),
     'Later Unit8 visual indexing cannot certify exact imported publisher items');
   assert.ok(r[ix.review_note].includes('not an exact source import'),
     'Source versus portal identity must remain distinct for future batches');
  }else{
   tally.u8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }else throw Error('Unexpected guidebook unit for source '+id);
}
assert.equal(source.size,318);
assert.equal(tally.u7,117);
assert.equal(tally.b01,8);
assert.equal(tally.b02,8);
assert.equal(tally.b03,10);
assert.equal(tally.b04,9);
assert.equal(tally.b05,4);
assert.equal(tally.s03,4);
assert.equal(tally.u8AdditionalIndexed+tally.u8Pending,158,
 'V355 historical source-scope is fixed; later separate Unit8 visual-index batches are allowed');
assert.ok(tally.conceptual>=114,'Earlier 114 tentative conceptual links must be retained');
for(const key of ['imported','linked','keys','signed'])
 assert.equal(tally[key],0,'No copied guidebook imports or unsanctioned teacher approvals');
const all=evidence.ordinaryReviews.concat(evidence.scenarioReviews),ids=new Set();
let candidates=0;
for(const q of all){
 assert.ok(!ids.has(q.sourceId),'Duplicate reviewed source '+q.sourceId);ids.add(q.sourceId);
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,7);
 assert.equal(q.scan.printedPage,265);
 assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publishedIds.has(candidate),'Nonexistent independently authored public candidate: '+candidate);
  candidates++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>30);
 assert.ok(q.reviewNote.length>45);
 const row=source.get(q.sourceId);assert.ok(row);
 assert.equal(row[ix.kind],q.sourceCategory);
 assert.equal(row[ix.block_id],q.blockId);
 assert.equal(row[ix.printed_pages],'265');
 assert.equal(row[ix.scan_spread],'7R');
 assert.equal(row[ix.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(row[ix.portal_match_status],q.firstPassPortalStatus);
}
assert.equal(ids.size,8);
assert.equal(candidates,7);
for(let n=1;n<=4;n++){
 assert.ok(ids.has('XI-GB-U08-B05-Q'+String(n).padStart(3,'0')));
 assert.ok(ids.has('XI-GB-U08-S03-Q'+String(n).padStart(2,'0')));
}
assert.equal(evidence.scenarioReviews[2].firstPassPortalStatus,'no-identical-stem-observed');
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V355 SOURCE QC PASS: Unit 7 117 + Unit 8 B01–B05 and intact S03 43 = 160/318 indexed, 158 Unit8 unindexed, 114 tentative conceptual matches, zero exact imports or signed keys, PV work X=0 J Y=400 J and unequal final states, 2364 public self-practice questions unchanged.');
