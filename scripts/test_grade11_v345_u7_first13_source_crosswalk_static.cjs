#!/usr/bin/env node
'use strict';
/* V345: 13 visual-index-only guidebook records, no publisher text or false approvals. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const memo=json('quality/master-progress/v345-u7-p223-firstpass-13.json');
const inventory=json('quality/master-progress/guidebook-source-blocks-v344.json');
const manifest=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const dashboard=read('quality/master-progress/dashboard.html');
const columns=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().split('\n');
const header=columns.shift().split(',');
const position=Object.fromEntries(header.map((n,i)=>[n,i]));
const expected=[
 'source_id','grade','unit','kind','block_id','topic_or_scenario','printed_pages','scan_spread',
 'printed_question_number','transcription_status','portal_match_status','portal_question_id',
 'answer_qc_status','teacher_signoff_status','review_note'
];
assert.deepEqual(header,expected);
assert.equal(memo.batchId,'V345-U07-P223-B01-B02-13');
assert.equal(memo.reviewDate,'2026-12-01');
assert.equal(memo.schemaVersion,1);
assert.equal(memo.reviews.length,13);
assert.deepEqual(memo.count,{reviewed:13,conceptualCandidates:5,noIdenticalStemObserved:8,exactImportedMatches:0,humanApproved:0});
assert.equal(inventory.units.find(x=>x.unit===7).localSourceSha256,'b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a');
assert.equal(inventory.units.find(x=>x.unit===8).localSourceSha256,'343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3');
const u7=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
      u8=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.ok(u7.liveMcqCount>0&&u8.liveMcqCount>0);
for(const u of [u7,u8]) {
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
assert.equal(u7.sourceTopicMcqRemainingHeldCount,240-u7.liveMcqCount);
assert.equal(u7.originalNbfEndExerciseStillHeld,34);
assert.equal(u8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(u8.independentTeacherAlternativesHeldCount,14);
const portalIds=new Set();
for(const file of [
 'question-bank/grade-11/unit-07-v303-first30-staged-review.json',
 'question-bank/grade-11/unit-07-v308-next12-staged-review.json',
 'question-bank/grade-11/unit-07-v318-next12-original-source-staged.json'
]) for(const q of json(file).questions) {
 assert.ok(!portalIds.has(q.id),'Duplicate published source ID: '+q.id);
 portalIds.add(q.id);
}
assert.equal(portalIds.size,54);
const reviewMap=new Map(memo.reviews.map(x=>[x.sourceId,x]));
assert.equal(reviewMap.size,13,'No duplicate review IDs');
function parseQuotedCSV(line){
 const row=[];let value='',quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){
   if(quoted&&line[i+1]==='"'){value+='"';i++;}
   else quoted=!quoted;
  }else if(ch===','&&!quoted){row.push(value);value='';}
  else value+=ch;
 }
 row.push(value);
 assert.equal(quoted,false,'Unclosed CSV quoted field');
 return row;
}
const reviewed=new Set();let total=0,indexed=0,conceptual=0,notExact=0;
for(const line of columns){
 const id=line.slice(0,line.indexOf(','));
 let raw=line;
 // Only the reviewed first 13 records are required to have comma-free first-pass notes;
 // all other legacy rows may contain CSV-escaped content.
 const item=reviewMap.get(id);
 if(item){
  const row=parseQuotedCSV(raw);
  assert.equal(row.length,15,'First-pass row unexpectedly requires advanced CSV quoting: '+id);
  assert.equal(row[position.unit],'7');assert.equal(row[position.grade],'11');
  assert.equal(row[position.printed_pages],'223');assert.equal(row[position.scan_spread],'3R');
  assert.equal(row[position.transcription_status],'visual-indexed');
  assert.equal(row[position.portal_match_status],item.firstPassPortalStatus);
  assert.equal(row[position.portal_question_id],'','No unverified exact source import is permitted');
  assert.equal(row[position.answer_qc_status],'not-reviewed');
  assert.equal(row[position.teacher_signoff_status],'not-signed');
  assert.ok(row[position.review_note].includes('V345'));
  assert.equal(item.exactImportedMatchConfirmed,false);
  assert.equal(item.answerKeyScientificallyVerified,false);
  assert.equal(item.humanTeacherSignoff,false);
  assert.equal(item.scan.pdfPage,3);assert.equal(item.scan.printedPage,223);
  assert.equal(item.scan.fileSha256,inventory.units.find(x=>x.unit===7).localSourceSha256);
  assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(item.firstPassPortalStatus));
  assert.equal(item.candidatePortalIds.length,item.firstPassPortalStatus==='conceptual-candidate'?1:0);
  for(const candidate of item.candidatePortalIds){
   assert.ok(portalIds.has(candidate),'Conceptual candidate does not exist in the 54 real published source question IDs: '+candidate);
  }
  if(item.candidatePortalIds.length)conceptual++;else notExact++;
  reviewed.add(id);indexed++;
 }else{
  // Later versioned first-pass batches may be indexed; the original V345 13 must remain unchanged.
  const other=parseQuotedCSV(line);
  assert.equal(other.length,15);
  assert.equal(other[position.portal_question_id],'','No later source may claim exact imported identity without a certified workflow');
  assert.equal(other[position.answer_qc_status],'not-reviewed');
  assert.equal(other[position.teacher_signoff_status],'not-signed');
  if(other[position.transcription_status]==='visual-indexed'){
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(other[position.portal_match_status]),'Only non-certified source indexing may follow V345');
  }else{
   assert.equal(other[position.transcription_status],'not-transcribed');
   assert.equal(other[position.portal_match_status],'not-audited');
  }
 }
 total++;
}
assert.equal(total,318);
assert.equal(indexed,13);assert.equal(conceptual,5);assert.equal(notExact,8);
assert.equal(reviewed.size,reviewMap.size);
assert.ok(dashboard.includes("First-pass visual index: "));
assert.ok(dashboard.includes("No candidate is an exact imported match."));
assert.ok(dashboard.includes("status==='conceptual-candidate'"));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V345 PASS: first 13/318 corrected guidebook source slots visually indexed, 5 conceptual candidates valid in released Unit7 source, 8 no-identical-stem observations, 0 exact imports, keys and human approvals unchanged, all source holds intact.');
