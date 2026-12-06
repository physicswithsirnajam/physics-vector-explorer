#!/usr/bin/env node
'use strict';
/* V349 original-source editorial QC: last 29 Unit7 straight/EOU MCQs.
   No publisher question text, answer key, formal teacher approval or cloud data. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const source=json('quality/master-progress/guidebook-source-blocks-v344.json');
const evidence=json('quality/master-progress/v349-u7-remaining29-firstpass.json');
const previous=[
 json('quality/master-progress/v345-u7-p223-firstpass-13.json'),
 json('quality/master-progress/v346-u7-polycrystalline-11-firstpass.json'),
 json('quality/master-progress/v347-u7-amorphous-lattice-14-firstpass.json'),
 json('quality/master-progress/v348-u7-elasticity22-firstpass.json')
];
const manifest=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V349-U07-B07-B09-29');
assert.deepEqual(evidence.count,{reviewed:29,conceptualCandidates:21,noIdenticalStemObserved:8,exactImportedMatches:0,humanApproved:0});
assert.deepEqual(previous.map(x=>x.reviews.length),[13,11,14,22]);
assert.equal(source.units.find(x=>x.unit===7).localSourceSha256,'b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a');
assert.equal(source.units.find(x=>x.unit===7).categoryTally.total,117);
assert.equal(source.units.find(x=>x.unit===8).categoryTally.total,201);
assert.equal(source.units.reduce((sum,u)=>sum+u.categoryTally.total,0),318);
const blocks=source.units.find(x=>x.unit===7).blocks;
for(const [block,n,printed,spread] of [['B07',13,'235–236','10R–11L'],['B08',6,'239','12R'],['B09',10,'241','13R']]){
 const b=blocks.find(x=>x.id===block);
 assert.equal(b.visibleCount,n);
 assert.equal(b.printedPages,printed);
 assert.equal(b.scanSpread,spread);
}
assert.equal(evidence.locatorCorrection.historicalPrintedPage,'242');
assert.equal(evidence.locatorCorrection.verifiedPrintedPage,'241');
assert.equal(evidence.locatorCorrection.blockId,'B09');
const portalIds=new Set();
for(const p of ['question-bank/grade-11/unit-07-v303-first30-staged-review.json','question-bank/grade-11/unit-07-v308-next12-staged-review.json','question-bank/grade-11/unit-07-v318-next12-original-source-staged.json'])
 for(const q of json(p).questions){assert.ok(!portalIds.has(q.id));portalIds.add(q.id)}
assert.equal(portalIds.size,54);
const previousMap=new Map(previous.flatMap(d=>d.reviews.map(x=>[x.sourceId,x])));
assert.equal(previousMap.size,60,'V345–V348 source records were lost or duplicated');
const newMap=new Map(evidence.reviews.map(x=>[x.sourceId,x]));
assert.equal(newMap.size,29);
let newCandidates=0;
for(const [block,limit] of [['B07',13],['B08',6],['B09',10]]){
 for(let i=1;i<=limit;i++){
  const id='XI-GB-U07-'+block+'-Q'+String(i).padStart(3,'0'),q=newMap.get(id);
  assert.ok(q,'Missing guidebook B07–B09 slot '+id);
  assert.ok(!previousMap.has(id),'Duplicate previously reviewed source '+id);
  const expectedPage=block==='B07'?(i<=6?235:236):block==='B08'?239:241;
  const expectedPdf=block==='B07'?(i<=6?10:11):block==='B08'?12:13;
  assert.equal(q.blockId,block);
  assert.equal(q.printedQuestionNumber,i);
  assert.equal(q.scan.printedPage,expectedPage);
  assert.equal(q.scan.pdfPage,expectedPdf);
  assert.equal(q.scan.side,expectedPdf===11?'left':'right');
  assert.equal(q.scan.fileSha256,source.units.find(x=>x.unit===7).localSourceSha256);
  assert.equal(q.sourceCategory,block==='B09'?'end-of-unit':'straight');
  assert.equal(q.firstPassSourceStatus,'visually-indexed-only');
  assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
  assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
  for(const candidate of q.candidatePortalIds)assert.ok(portalIds.has(candidate),'Not a real Unit7 released candidate ID: '+candidate);
  newCandidates+=q.candidatePortalIds.length;
  assert.ok(q.topicSummary.length>20&&q.reviewNote.length>35);
  assert.equal(q.exactImportedMatchConfirmed,false);assert.equal(q.answerKeyScientificallyVerified,false);assert.equal(q.humanTeacherSignoff,false);
 }
}
assert.equal(newCandidates,21);
assert.ok(newMap.get('XI-GB-U07-B07-Q007').reviewNote.includes('energy per volume'));
assert.ok(newMap.get('XI-GB-U07-B08-Q003').reviewNote.includes('energy density'));
assert.ok(newMap.get('XI-GB-U07-B09-Q008').reviewNote.includes('pressure conversion'));
function parse(line){const a=[];let v='',quote=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quote&&line[i+1]==='"'){v+='"';i++}else quote=!quote;}else if(c===','&&!quote){a.push(v);v='';}else v+=c;}a.push(v);assert.equal(quote,false,'Unterminated quoted field');return a;}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=parse(lines.shift()),idx=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const seen=new Set(),count={prior:0,current:0,unreviewed:0,conceptual:0};
for(const str of lines){
 const r=parse(str),id=r[idx.source_id],old=previousMap.get(id),next=newMap.get(id);
 assert.equal(r.length,header.length);assert.ok(!seen.has(id),'Duplicate source crosswalk ID '+id);seen.add(id);
 assert.equal(r[idx.portal_question_id],'','No guidebook source is certified as an exact portal import');
 assert.equal(r[idx.answer_qc_status],'not-reviewed');
 assert.equal(r[idx.teacher_signoff_status],'not-signed');
 if(old){
  count.prior++;
  assert.equal(r[idx.transcription_status],'visual-indexed');
  assert.equal(r[idx.portal_match_status],old.firstPassPortalStatus);
 }else if(next){
  count.current++;
  assert.equal(r[idx.unit],'7');
  assert.equal(r[idx.block_id],next.blockId);
  assert.equal(r[idx.printed_question_number],String(next.printedQuestionNumber));
  assert.equal(r[idx.printed_pages],String(next.scan.printedPage));
  assert.equal(r[idx.scan_spread],String(next.scan.pdfPage)+(next.scan.side==='left'?'L':'R'));
  assert.equal(r[idx.transcription_status],'visual-indexed');
  assert.equal(r[idx.portal_match_status],next.firstPassPortalStatus);
  assert.ok(r[idx.review_note].includes('V349'));
  assert.ok(r[idx.review_note].includes('not an exact guidebook import'));
 }else{
  // Later approved visual-index-only source batches may be added, but never
  // alter V345-V349's original 89 source records or claim exact imports.
  count.unreviewed++;
  if(r[idx.transcription_status]==='visual-indexed'){
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[idx.portal_match_status]),
     'Source-only index cannot certify identical publisher import');
   assert.ok(r[idx.review_note].includes('not an exact'),
     'Source-only index must explicitly distinguish overlap from exact import');
  }else{
   assert.equal(r[idx.transcription_status],'not-transcribed');
   assert.equal(r[idx.portal_match_status],'not-audited');
  }
 }
 count.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
}
assert.equal(seen.size,318);
assert.equal(count.prior,60);assert.equal(count.current,29);assert.equal(count.unreviewed,229);assert.ok(count.conceptual>=59,'The original 59 V345–V349 conceptual candidate rows remain');
const unit7=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const unit8=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
for(const u of [unit7,unit8]){assert.equal(u.schoolScoredEligible,false);assert.equal(u.cloudResultSaving,false);assert.equal(u.individualSloVerifiedCount,0);assert.equal(u.officialSummativeCountCertified,0)}
assert.equal(unit7.originalNbfEndExerciseStillHeld,34);assert.equal(unit7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(unit8.sourceOriginalNbfHeldExerciseCount,50);assert.equal(unit8.independentTeacherAlternativesHeldCount,14);
assert.equal(manifest.totalPublicBrowserPracticeMcqCount,
 manifest.coreReleasedBankMcqCount+manifest.provisionalBrowserPracticeAdditions.reduce((sum,u)=>sum+u.liveMcqCount,0));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V349 HISTORICAL QC PASS: all original 89 straight/end-unit source rows remain indexed, plus optional future first-pass scenarios; 318 unique source IDs, no false exact-import claim or change to academic holds.');
