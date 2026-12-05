#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V361: source-only guidebook B12/S07 heat-engine audit, not publisher question
 * reproduction, independently keyed questions or approved scored assessment. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v361-u8-heat-engine-s07-fourteen-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V361-U08-B12-S07-14');
assert.deepEqual(evidence.count,{reviewed:14,straightReviewed:10,scenarioReviewed:4,
 scenarioGroupCount:1,conceptualCandidates:8,noIdenticalStemObserved:6,
 exactImportedMatches:0,linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.equal(evidence.regularReviews.length,10);
assert.equal(evidence.scenarioReviews.length,4);
assert.equal(evidence.physicsPreflight.scenarioGroupIntegrity,
 'one-shared-heat-flow-diagram-four-linked-source-questions');
const c=evidence.physicsPreflight.cycle;
assert.equal(c.heatFromHotJ,800);
assert.equal(c.heatRejectedToColdJ,500);
assert.equal(c.workOutJ,c.heatFromHotJ-c.heatRejectedToColdJ);
assert.equal(c.workOutJ,300);
assert.equal(c.thermalEfficiency,c.workOutJ/c.heatFromHotJ);
assert.equal(c.thermalEfficiency,0.375);
assert.equal(c.thermalEfficiencyPercent,37.5);
assert.equal(c.changeInInternalEnergyCycleJ,0);
assert.equal(evidence.physicsPreflight.sparkIgnition.sparkNearEndOf,'compression');
assert.equal(evidence.physicsPreflight.sparkIgnition.principalOutwardWorkStroke,'power');
assert.equal(evidence.physicsPreflight.sparkIgnition.sourceIgnitionChoiceNeedsTimingCaveat,true);
assert.equal(evidence.physicsPreflight.sourceEfficiencyClaims.universallyFixed,false);
assert.equal(evidence.physicsPreflight.sourceEfficiencyClaims.q9ApproxPercent,25);
assert.ok(evidence.scienceCautions.some(x=>x.includes('B12 Q5')&&x.includes('efficiency')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('B12 Q6')&&x.includes('spark')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('S07')&&x.includes('four')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((sum,u)=>sum+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,ver,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],
 ['B04','V354',9],['B05','V355',4],['B06','V356',8],
 ['B07','V357',8],['B08','V358',9],['B09','V359',12],
 ['B10','V360',1],['B11','V360',1],['B12','V361',10]
]){
 const block=u8.blocks.find(x=>x.id===id);
 assert.ok(block,'Missing historical source block '+id);
 assert.equal(block.visibleCount,count);
 assert.equal(block.sourceReviewBatch,ver);
 assert.equal(block.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(block.exactImportedQuestionCount,0);
 assert.equal(block.scienceKeyQcStatus,'pending');
 assert.equal(block.teacherApprovalStatus,'pending');
}
const b12=u8.blocks.find(x=>x.id==='B12');
assert.equal(b12.printedPages,'279');
assert.equal(b12.scanSpread,'14R');
const s7=u8.scenarioSets.find(x=>x.id==='S07');
assert.equal(s7.visibleCount,4);
assert.equal(s7.printedPages,'279');
assert.equal(s7.scanSpread,'14R');
assert.equal(s7.sourceReviewBatch,'V361');
assert.equal(s7.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(s7.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s7.portalScenarioMatchStatus,'not-published');
assert.equal(s7.exactImportedQuestionCount,0);
assert.equal(s7.scienceKeyQcStatus,'pending');
assert.equal(s7.teacherApprovalStatus,'pending');
for(const id of ['S03','S05']){
 const old=u8.scenarioSets.find(x=>x.id===id);
 assert.equal(old.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(old.portalScenarioMatchStatus,'not-published');
}
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publicIds=new Set();
for(const file of publicFiles)for(const q of json(file).questions){
 assert.ok(!publicIds.has(q.id),'Duplicate independent public ID '+q.id);
 publicIds.add(q.id);
}
assert.equal(publicIds.size,60);
const public7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 public8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(public7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(public7.scenarioGroupCount,0);
assert.equal(public8.liveMcqCount,u8Live.count);
assert.equal(public8.scenarioGroupCount,u8Live.groups);
assert.equal(public8.verifiedSharedStimulusCount,0);
assert.equal(public7.originalNbfEndExerciseStillHeld,34);
assert.equal(public7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(public8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(public8.independentTeacherAlternativesHeldCount,14);
for(const p of [public7,public8]){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
function parse(line){
 const out=[];let text='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){text+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){out.push(text);text='';}
  else text+=c;
 }
 out.push(text);assert.equal(quoted,false,'Unterminated quoted CSV value');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=parse(lines.shift()),ix=Object.fromEntries(headers.map((k,i)=>[k,i]));
assert.equal(headers.length,15);
const rows=new Map(),counts={unit7:0,unit8:0,unit8Pending:0,conceptual:0,exact:0,assigned:0,keyed:0,signed:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Repeated guidebook source '+id);
 rows.set(id,r);
 counts.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 counts.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 counts.assigned+=Number(Boolean(r[ix.portal_question_id]));
 counts.keyed+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 counts.signed+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){
  counts.unit7++;
  assert.equal(r[ix.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[ix.unit],'8');
  if(r[ix.transcription_status]==='visual-indexed'){
   counts.unit8++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]));
   assert.ok(r[ix.review_note].includes('not an exact source import'));
  }else{
   counts.unit8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(counts.unit7,117);
assert.equal(counts.unit8+counts.unit8Pending,201,
 'Unit8 source slots remain 201 as later visual reviews are added');
assert.ok(counts.unit8>=100,
 'The first 100 visually indexed Unit8 questions through V361 remain intact');
assert.ok(counts.conceptual>=152,
 'Earlier 152 tentative conceptual overlaps must not be lost');
for(const key of ['exact','assigned','keyed','signed'])
 assert.equal(counts[key],0,'Publisher imports or certified original keys remain withheld');
const all=[...evidence.regularReviews,...evidence.scenarioReviews],sourceIds=new Set();
let conceptual=0;
for(const q of all){
 assert.ok(!sourceIds.has(q.sourceId),'Duplicate newly indexed source '+q.sourceId);
 sourceIds.add(q.sourceId);
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,14);
 assert.equal(q.scan.printedPage,279);
 assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publicIds.has(candidate),'Nonexistent public concept candidate '+candidate);
  conceptual++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.linkedPortalScenarioConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 const sourceRow=rows.get(q.sourceId);assert.ok(sourceRow);
 assert.equal(sourceRow[ix.block_id],q.blockId);
 assert.equal(sourceRow[ix.kind],q.sourceCategory);
 assert.equal(sourceRow[ix.printed_pages],'279');
 assert.equal(sourceRow[ix.scan_spread],'14R');
 assert.equal(sourceRow[ix.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(sourceRow[ix.transcription_status],'visual-indexed');
 assert.equal(sourceRow[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(sourceRow[ix.review_note].includes('V361'));
}
assert.equal(conceptual,8);
assert.equal(sourceIds.size,14);
for(let n=1;n<=10;n++)assert.ok(sourceIds.has('XI-GB-U08-B12-Q'+String(n).padStart(3,'0')));
for(let n=1;n<=4;n++)assert.ok(sourceIds.has('XI-GB-U08-S07-Q'+String(n).padStart(2,'0')));
assert.deepEqual(evidence.scenarioReviews.map(q=>q.printedQuestionNumber),[1,2,3,4]);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V361 SOURCE QC PASS: Unit7 117 + Unit8 B12/S07 through 100 = 217/318 visually indexed; 101 Unit8 remaining, 152 tentative conceptual links, intact 4-question heat-engine source scenario with work 300 J and efficiency 37.5%; zero original publisher imports or approvals and 2364 existing provisional public items unchanged.');
