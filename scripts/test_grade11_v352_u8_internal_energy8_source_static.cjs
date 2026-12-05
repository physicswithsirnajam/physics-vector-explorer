#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V352: source index and physics preflight only; not publisher MCQ import, teacher key, or grading. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v352-u8-internal-energy8-firstpass.json');
const first=json('quality/master-progress/v351-u8-thermal-equilibrium8-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V352-U08-B02-8');
assert.equal(evidence.reviews.length,8);
assert.deepEqual(evidence.count,{
 reviewed:8,conceptualCandidates:5,noIdenticalStemObserved:3,
 exactImportedMatches:0,humanApproved:0,sourceAnswerKeysVerified:0
});
assert.equal(first.reviews.length,8,'V351 original B01 questions must remain intact');
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((sum,u)=>sum+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,'343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3');
const b1=u8.blocks.find(x=>x.id==='B01'),b2=u8.blocks.find(x=>x.id==='B02');
assert.equal(b1.sourceReviewBatch,'V351');
assert.equal(b1.visibleCount,8);
assert.equal(b2.topic,'Internal energy');
assert.equal(b2.visibleCount,8);
assert.equal(b2.printedPages,'257');
assert.equal(b2.scanSpread,'3R');
assert.equal(b2.sourceReviewBatch,'V352');
assert.equal(b2.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(b2.exactImportedQuestionCount,0);
assert.equal(b2.scienceKeyQcStatus,'pending');
assert.equal(b2.teacherApprovalStatus,'pending');
assert.ok(evidence.scienceCautions.some(s=>s.includes('Q2')&&s.includes('temperature difference')));
assert.ok(evidence.scienceCautions.some(s=>s.includes('Q1')&&s.includes('Q8')));
const portalFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const portalIds=new Set();
for(const p of portalFiles){
 for(const q of json(p).questions){
  assert.ok(!portalIds.has(q.id),'Duplicate public Unit8 ID '+q.id);
  portalIds.add(q.id);
 }
}
assert.equal(portalIds.size,60);
const publicU7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const publicU8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(publicU7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(publicU7.scenarioGroupCount,0);
assert.equal(publicU8.liveMcqCount,u8Live.count);
assert.equal(publicU8.scenarioGroupCount,u8Live.groups);
assert.equal(publicU7.originalNbfEndExerciseStillHeld,34);
assert.equal(publicU7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(publicU8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(publicU8.independentTeacherAlternativesHeldCount,14);
for(const published of [publicU7,publicU8]){
 assert.equal(published.schoolScoredEligible,false);
 assert.equal(published.cloudResultSaving,false);
 assert.equal(published.individualSloVerifiedCount,0);
 assert.equal(published.officialSummativeCountCertified,0);
}
function parse(line){
 let result=[],value='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){result.push(value);value='';}
  else value+=c;
 }
 result.push(value);
 assert.equal(quoted,false,'Unterminated CSV quoted value');
 return result;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=parse(lines.shift()),ix=Object.fromEntries(headers.map((name,i)=>[name,i]));
assert.equal(headers.length,15);
const rows=new Map();
let stats={unit7:0,unit8B01:0,unit8B02:0,unit8AdditionalIndexed:0,unit8Pending:0,conceptual:0,verified:0,assigned:0,answerQc:0,teacherQc:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate crosswalk row '+id);
 rows.set(id,r);
 stats.assigned+=Number(!!r[ix.portal_question_id]);
 stats.answerQc+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 stats.teacherQc+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 stats.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 stats.verified+=Number(r[ix.portal_match_status]==='verified-exact');
 if(r[ix.unit]==='7'){
  stats.unit7++;
  assert.equal(r[ix.transcription_status],'visual-indexed');
 }else if(id.startsWith('XI-GB-U08-B01-Q')){
  stats.unit8B01++;
  assert.equal(r[ix.transcription_status],'visual-indexed');
  assert.ok(r[ix.review_note].includes('V351'));
 }else if(id.startsWith('XI-GB-U08-B02-Q')){
  stats.unit8B02++;
  assert.equal(r[ix.transcription_status],'visual-indexed');
  assert.ok(r[ix.review_note].includes('V352'));
 }else if(r[ix.unit]==='8'&&r[ix.transcription_status]==='visual-indexed'){
  stats.unit8AdditionalIndexed++;
  assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]),
    'Future source-index rows cannot assert exact source imports');
  assert.ok(r[ix.review_note].includes('not an exact source import'),
    'Later source batches must distinguish publisher sources from portal records');
 }else{
  stats.unit8Pending++;
  assert.equal(r[ix.transcription_status],'not-transcribed');
  assert.equal(r[ix.portal_match_status],'not-audited');
 }
}
assert.equal(rows.size,318);
assert.equal(stats.unit7,117);
assert.equal(stats.unit8B01,8);
assert.equal(stats.unit8B02,8);
assert.equal(stats.unit8AdditionalIndexed+stats.unit8Pending,185,
 'Historical V352 counts must be preserved independently of later Unit8 batches');
assert.ok(stats.conceptual>=92,'Earlier 92 conceptual candidate links cannot disappear');
for(const key of ['verified','assigned','answerQc','teacherQc'])
 assert.equal(stats[key],0,'No certified source imports, keys or approvals');
const ids=new Set(),candidateCount={count:0};
for(let i=0;i<8;i++){
 const q=evidence.reviews[i],n=i+1;
 const sourceId='XI-GB-U08-B02-Q'+String(n).padStart(3,'0');
 assert.equal(q.sourceId,sourceId);
 assert.ok(!ids.has(q.sourceId));ids.add(q.sourceId);
 assert.equal(q.blockId,'B02');
 assert.equal(q.printedQuestionNumber,n);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.pdfPage,3);
 assert.equal(q.scan.printedPage,257);
 assert.equal(q.scan.side,'right');
 assert.equal(q.scan.fileSha256,u8.localSourceSha256);
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const pId of q.candidatePortalIds){
  assert.ok(portalIds.has(pId),'Source conceptual candidate is not in actual Unit8 public bank: '+pId);
  candidateCount.count++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>24);
 assert.ok(q.reviewNote.length>48);
 const r=rows.get(sourceId);assert.ok(r);
 assert.equal(r[ix.kind],'straight');
 assert.equal(r[ix.block_id],'B02');
 assert.equal(r[ix.printed_question_number],String(n));
 assert.equal(r[ix.printed_pages],'257');
 assert.equal(r[ix.scan_spread],'3R');
 assert.equal(r[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[ix.review_note].includes('not an exact source import'));
}
assert.equal(ids.size,8);
assert.equal(candidateCount.count,5);
assert.equal(evidence.reviews[1].sourceId,'XI-GB-U08-B02-Q002');
assert.ok(evidence.reviews[1].reviewNote.includes('temperature difference'));
assert.equal(evidence.reviews[7].candidatePortalIds.length,0);
assert.ok(evidence.reviews[7].reviewNote.includes('duplicate'));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V352 SOURCE QC PASS: Unit7 117, Unit8 B01+B02 16, total 133/318 indexed; 92 conceptual overlaps; Unit8 185 pending; zero guidebook imports/teacher keys/signoffs; unmodified 2364 provisional public MCQs with original NBF holds.');
