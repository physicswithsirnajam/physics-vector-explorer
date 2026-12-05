#!/usr/bin/env node
'use strict';
// V347 evidence-only first-pass audit. No publisher content, student data or academic certification.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v347-u7-amorphous-lattice-14-firstpass.json');
const b345=json('quality/master-progress/v345-u7-p223-firstpass-13.json');
const b346=json('quality/master-progress/v346-u7-polycrystalline-11-firstpass.json');
const inventory=json('quality/master-progress/guidebook-source-blocks-v344.json');
const manifest=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(evidence.batchId,'V347-U07-P224-B04-B05-14');
assert.equal(evidence.reviews.length,14);
assert.deepEqual(evidence.count,{reviewed:14,conceptualCandidates:12,noIdenticalStemObserved:2,exactImportedMatches:0,humanApproved:0});
const u7source=inventory.units.find(x=>x.unit===7);
assert.equal(u7source.localSourceSha256,'b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a');
assert.equal(u7source.blocks.find(x=>x.id==='B04').visibleCount,6);
assert.equal(u7source.blocks.find(x=>x.id==='B05').visibleCount,8);
const published=[];
for(const p of [
 'question-bank/grade-11/unit-07-v303-first30-staged-review.json',
 'question-bank/grade-11/unit-07-v308-next12-staged-review.json',
 'question-bank/grade-11/unit-07-v318-next12-original-source-staged.json'
])published.push(...json(p).questions);
const portalIds=new Set(published.map(x=>x.id));
assert.equal(published.length,54);assert.equal(portalIds.size,54);
const oldMap=new Map([...b345.reviews,...b346.reviews].map(q=>[q.sourceId,q]));
assert.equal(oldMap.size,24);
const newMap=new Map(evidence.reviews.map(q=>[q.sourceId,q]));
assert.equal(newMap.size,14);
let candidates=0;
for(const q of evidence.reviews){
 const n=q.printedQuestionNumber,block=q.blockId;
 assert.ok(['B04','B05'].includes(block));
 assert.ok(n>=1&&n<=(block==='B04'?6:8));
 assert.equal(q.sourceId,'XI-GB-U07-'+block+'-Q'+String(n).padStart(3,'0'));
 assert.ok(!oldMap.has(q.sourceId));
 assert.equal(q.scan.pdfPage,4);assert.equal(q.scan.printedPage,224);
 assert.equal(q.scan.side,'left');assert.equal(q.scan.fileSha256,u7source.localSourceSha256);
 assert.equal(q.firstPassSourceStatus,'visually-indexed-only');
 assert.ok(q.topicSummary.length>20&&q.reviewNote.length>35);
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds)assert.ok(portalIds.has(candidate),'Candidate must exist in the released Unit7 bank: '+candidate);
 candidates+=q.candidatePortalIds.length;
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
}
assert.equal(candidates,12);
assert.ok(newMap.get('XI-GB-U07-B04-Q002').reviewNote.includes('short-range order'));
assert.ok(newMap.get('XI-GB-U07-B04-Q003').reviewNote.includes('composition'));
assert.ok(newMap.get('XI-GB-U07-B05-Q004').reviewNote.includes('primitive'));
assert.ok(newMap.get('XI-GB-U07-B05-Q007').reviewNote.includes('lattice points'));
function parse(line){
 const fields=[];let val='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){val+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){fields.push(val);val='';}
  else val+=c;
 }
 fields.push(val);assert.equal(quoted,false,'Unclosed quoted CSV field');return fields;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const columns=parse(lines.shift()),idx=Object.fromEntries(columns.map((k,i)=>[k,i]));
assert.equal(columns.length,15);
const seen=new Set(),counts={old:0,new:0,other:0,candidates:0};
for(const line of lines){
 const row=parse(line),id=row[idx.source_id],before=oldMap.get(id),next=newMap.get(id);
 assert.equal(row.length,15);assert.ok(!seen.has(id),'Repeated source ID');seen.add(id);
 assert.equal(row[idx.portal_question_id],'','No exact source import certified');
 assert.equal(row[idx.answer_qc_status],'not-reviewed');
 assert.equal(row[idx.teacher_signoff_status],'not-signed');
 if(next){
  counts.new++;
  assert.equal(row[idx.unit],'7');assert.equal(row[idx.block_id],next.blockId);
  assert.equal(row[idx.printed_pages],'224');assert.equal(row[idx.scan_spread],'4L');
  assert.equal(row[idx.printed_question_number],String(next.printedQuestionNumber));
  assert.equal(row[idx.transcription_status],'visual-indexed');
  assert.equal(row[idx.portal_match_status],next.firstPassPortalStatus);
  assert.ok(row[idx.review_note].includes('V347')&&row[idx.review_note].includes('not an exact match'));
 }else if(before){
  counts.old++;
  assert.equal(row[idx.transcription_status],'visual-indexed');
  assert.equal(row[idx.portal_match_status],before.firstPassPortalStatus);
  assert.ok(row[idx.review_note].includes(b345.reviews.some(x=>x.sourceId===id)?'V345':'V346'));
 }else{
  counts.other++;
  if(row[idx.transcription_status]==='visual-indexed'){
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(row[idx.portal_match_status]),'Later source review is not a certified exact import');
   assert.ok(row[idx.review_note].includes('not an exact'),'Later source must acknowledge unverified matching');
  }else{
   assert.equal(row[idx.transcription_status],'not-transcribed');
   assert.equal(row[idx.portal_match_status],'not-audited');
  }
 }
 counts.candidates+=Number(row[idx.portal_match_status]==='conceptual-candidate');
}
assert.equal(seen.size,318);
assert.equal(counts.old,24);assert.equal(counts.new,14);assert.equal(counts.other,280);assert.ok(counts.candidates>=22,'Original V347 conceptual candidates must remain');
assert.equal(manifest.totalPublicBrowserPracticeMcqCount,manifest.coreReleasedBankMcqCount+manifest.provisionalBrowserPracticeAdditions.reduce((t,u)=>t+u.liveMcqCount,0));
const u7=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const u8=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
for(const u of [u7,u8]){assert.equal(u.schoolScoredEligible,false);assert.equal(u.cloudResultSaving,false);assert.equal(u.officialSummativeCountCertified,0);}
assert.equal(u7.originalNbfEndExerciseStillHeld,34);
assert.equal(u7.sourceTopicMcqRemainingHeldCount,240-u7.liveMcqCount);
assert.equal(u8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(u8.independentTeacherAlternativesHeldCount,14);
console.log('V347 HISTORICAL QC PASS: original 38 indexed sources and 22 conceptual candidates preserved; later corrected source count cannot imply official imports or change academic holds.');
