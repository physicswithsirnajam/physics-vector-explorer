#!/usr/bin/env node
'use strict';
/* V346: Unit7 guidebook B03, 11 visual summaries; no keys, exact imports, or certified SLOs. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v346-u7-polycrystalline-11-firstpass.json');
const previous=json('quality/master-progress/v345-u7-p223-firstpass-13.json');
const inventory=json('quality/master-progress/guidebook-source-blocks-v344.json');
const csv=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().split('\n');
const manifest=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const u7=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const u8=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V346-U07-P223-224-B03-11');
assert.equal(evidence.reviewDate,'2026-12-01');
assert.deepEqual(evidence.count,{reviewed:11,conceptualCandidates:5,noIdenticalStemObserved:6,exactImportedMatches:0,humanApproved:0});
assert.equal(evidence.reviews.length,11);
assert.equal(previous.reviews.length,13);
assert.equal(inventory.units.find(x=>x.unit===7).localSourceSha256,'b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a');
assert.equal(inventory.units.find(x=>x.unit===7).blocks.find(x=>x.id==='B03').visibleCount,11);
assert.equal(manifest.totalPublicBrowserPracticeMcqCount,manifest.coreReleasedBankMcqCount+manifest.provisionalBrowserPracticeAdditions.reduce((s,u)=>s+u.liveMcqCount,0));
assert.equal(u7.schoolScoredEligible,false);assert.equal(u8.schoolScoredEligible,false);
assert.equal(u7.cloudResultSaving,false);assert.equal(u8.cloudResultSaving,false);
assert.equal(u7.originalNbfEndExerciseStillHeld,34);assert.equal(u7.sourceTopicMcqRemainingHeldCount,240-u7.liveMcqCount);
assert.equal(u8.sourceOriginalNbfHeldExerciseCount,50);assert.equal(u8.independentTeacherAlternativesHeldCount,14);
const existing=new Set();
for(const p of ['question-bank/grade-11/unit-07-v303-first30-staged-review.json',
'question-bank/grade-11/unit-07-v308-next12-staged-review.json',
'question-bank/grade-11/unit-07-v318-next12-original-source-staged.json']){
 for(const q of json(p).questions){
  assert.ok(!existing.has(q.id),'Duplicate original Unit7 portal source ID');
  existing.add(q.id);
 }
}
assert.equal(existing.size,54,'All 54 currently published original Unit7 IDs should remain present');
const old=new Set(previous.reviews.map(x=>x.sourceId)),newIds=new Set(evidence.reviews.map(x=>x.sourceId));
assert.equal(old.size,13);assert.equal(newIds.size,11);
for(const id of newIds)assert.equal(old.has(id),false,'No repeated guidebook record between source-review batches');
let concepts=0;
for(let i=0;i<11;i++){
 const q=evidence.reviews[i],n=i+1;
 assert.equal(q.sourceId,'XI-GB-U07-B03-Q'+String(n).padStart(3,'0'));
 assert.equal(q.printedQuestionNumber,n);
 assert.equal(q.blockId,'B03');
 assert.equal(q.scan.pdfPage,n<=5?3:4);
 assert.equal(q.scan.printedPage,n<=5?223:224);
 assert.equal(q.scan.side,n<=5?'right':'left');
 assert.equal(q.scan.fileSha256,inventory.units.find(x=>x.unit===7).localSourceSha256);
 assert.ok(q.topicSummary.length>20&&q.reviewNote.length>40);
 assert.equal(q.firstPassSourceStatus,'visually-indexed-only');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const id of q.candidatePortalIds)assert.ok(existing.has(id),'Conceptual portal candidate does not exist: '+id);
 concepts+=q.candidatePortalIds.length;
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
}
assert.equal(concepts,5);
function splitCSV(line){const parts=[];let v='',quoted=false;for(let i=0;i<line.length;i++){const c=line[i];
 if(c==='"'){if(quoted&&line[i+1]==='"'){v+='"';i++}else quoted=!quoted;}
 else if(c===','&&!quoted){parts.push(v);v=''}else v+=c;
 }parts.push(v);assert.equal(quoted,false);return parts}
const header=splitCSV(csv.shift());
const idx=Object.fromEntries(header.map((x,i)=>[x,i]));
const rows=new Map(),status={v345:0,v346:0,other:0};
for(const line of csv){
 const row=splitCSV(line),id=row[idx.source_id];
 assert.equal(row.length,header.length);assert.ok(!rows.has(id));rows.set(id,row);
 assert.equal(row[idx.portal_question_id],'','No source item is certified as an exact import');
 assert.equal(row[idx.answer_qc_status],'not-reviewed');assert.equal(row[idx.teacher_signoff_status],'not-signed');
 if(old.has(id)){status.v345++;assert.equal(row[idx.transcription_status],'visual-indexed');assert.ok(row[idx.review_note].includes('V345'));}
 else if(newIds.has(id)){
  status.v346++;
  const ref=evidence.reviews.find(x=>x.sourceId===id);
  assert.equal(row[idx.transcription_status],'visual-indexed');
  assert.equal(row[idx.portal_match_status],ref.firstPassPortalStatus);
  assert.ok(row[idx.review_note].includes('V346')&&row[idx.review_note].includes('not an exact import'));
  assert.equal(row[idx.unit],'7');
  assert.equal(row[idx.block_id],'B03');
  assert.equal(Number(row[idx.printed_question_number]),ref.printedQuestionNumber);
 } else {
  status.other++;
  // Newer visual-index batches must not change the original V345/V346 evidence.
  if(row[idx.transcription_status]==='visual-indexed'){
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(row[idx.portal_match_status]),'Visual indexing is not an exact publisher import');
   assert.ok(row[idx.review_note].includes('not an exact'),'Source review note must disclose non-exact status');
  }else{
   assert.equal(row[idx.transcription_status],'not-transcribed');
   assert.equal(row[idx.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);assert.deepEqual(status,{v345:13,v346:11,other:294});
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('First-pass visual index: ')&&dashboard.includes('conceptual candidates: '));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V346 SOURCE QC PASS: original V345 13 and V346 11 source rows remain consistent; all later visual indices remain non-certified and no exact imports/teacher approvals are invented.');
