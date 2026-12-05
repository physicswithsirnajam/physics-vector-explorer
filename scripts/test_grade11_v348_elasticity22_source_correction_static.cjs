#!/usr/bin/env node
'use strict';
/* V348: Correct 21->22 source MCQ count and verify 22 first-pass source locators.
 * No publisher content is imported, no student MCQ or answer key is modified. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const evidence=json('quality/master-progress/v348-u7-elasticity22-firstpass.json');
const old=[
 json('quality/master-progress/v345-u7-p223-firstpass-13.json'),
 json('quality/master-progress/v346-u7-polycrystalline-11-firstpass.json'),
 json('quality/master-progress/v347-u7-amorphous-lattice-14-firstpass.json')];
const manifest=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
assert.equal(ledger.schemaVersion,1);
assert.equal(ledger.evidenceStatus,'preliminary-visual-tally-partially-rescanned-needs-independent-verification');
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V348-U07-P231-232-B06-22');
assert.equal(evidence.reviewDate,'2026-12-01');
assert.deepEqual(evidence.count,{reviewed:22,conceptualCandidates:16,noIdenticalStemObserved:6,exactImportedMatches:0,humanApproved:0});
assert.equal(evidence.countCorrection.priorVisualTotal,21);
assert.equal(evidence.countCorrection.verifiedVisibleTotal,22);
assert.equal(evidence.countCorrection.addedStableSourceId,'XI-GB-U07-B06-Q022');
assert.equal(evidence.countCorrection.allScannedSourcesPrior,317);
assert.equal(evidence.countCorrection.allScannedSourcesCorrected,318);
const unit7=ledger.units.find(u=>u.unit===7),unit8=ledger.units.find(u=>u.unit===8);
assert.equal(unit7.localSourceSha256,'b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a');
assert.equal(unit7.blocks.find(b=>b.id==='B06').visibleCount,22);
assert.ok(unit7.blocks.find(b=>b.id==='B06').reviewNote.includes('question 22'));
assert.equal(unit7.categoryTally.straightIncludingEndUnit,89);
assert.equal(unit7.categoryTally.scenario,28);
assert.equal(unit7.categoryTally.total,117);
assert.equal(unit8.categoryTally.total,201);
assert.equal(ledger.units.reduce((a,u)=>a+u.categoryTally.total,0),318);
assert.equal(evidence.reviews.length,22);
assert.equal(old.reduce((a,b)=>a+b.reviews.length,0),38);
const portalIDs=new Set();
for(const p of [
 'question-bank/grade-11/unit-07-v303-first30-staged-review.json',
 'question-bank/grade-11/unit-07-v308-next12-staged-review.json',
 'question-bank/grade-11/unit-07-v318-next12-original-source-staged.json'
])for(const q of json(p).questions){assert.ok(!portalIDs.has(q.id));portalIDs.add(q.id);}
assert.equal(portalIDs.size,54);
const knownOld=new Map(old.flatMap(d=>d.reviews.map(r=>[r.sourceId,r])));
assert.equal(knownOld.size,38);
const fresh=new Map(evidence.reviews.map(r=>[r.sourceId,r]));
assert.equal(fresh.size,22);
let overlaps=0;
for(let n=1;n<=22;n++){
 const id='XI-GB-U07-B06-Q'+String(n).padStart(3,'0'),r=fresh.get(id);
 assert.ok(r,'Missing visible source question '+id);
 assert.ok(!knownOld.has(id),'Previously indexed record duplicated');
 assert.equal(r.blockId,'B06');assert.equal(r.printedQuestionNumber,n);
 assert.equal(r.scan.pdfPage,n<=20?8:9);
 assert.equal(r.scan.printedPage,n<=20?231:232);
 assert.equal(r.scan.side,n<=20?'right':'left');
 assert.equal(r.scan.fileSha256,unit7.localSourceSha256);
 assert.equal(r.firstPassSourceStatus,'visually-indexed-only');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r.firstPassPortalStatus));
 assert.equal(r.candidatePortalIds.length,r.firstPassPortalStatus==='conceptual-candidate'?1:0);
 assert.equal(r.sourceCategory,'straight');
 assert.ok(r.topicSummary.length>20&&r.reviewNote.length>35);
 for(const candidate of r.candidatePortalIds)assert.ok(portalIDs.has(candidate),'Portal candidate not in published 54: '+candidate);
 overlaps+=r.candidatePortalIds.length;
 assert.equal(r.exactImportedMatchConfirmed,false);
 assert.equal(r.answerKeyScientificallyVerified,false);
 assert.equal(r.humanTeacherSignoff,false);
}
assert.equal(overlaps,16);
assert.ok(fresh.get('XI-GB-U07-B06-Q004').reviewNote.includes('ambiguous'));
assert.ok(fresh.get('XI-GB-U07-B06-Q015').reviewNote.includes('rigid'));
assert.ok(fresh.get('XI-GB-U07-B06-Q022').reviewNote.includes('OMITTED'));
function parse(line){
 const a=[];let field='',quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){if(quoted&&line[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
  else if(ch===','&&!quoted){a.push(field);field='';}
  else field+=ch;
 }
 a.push(field);assert.equal(quoted,false,'Malformed quoted CSV field');return a;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=parse(lines.shift()),idx=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const seen=new Set(),count={previous:0,b06:0,unindexed:0,conceptual:0};
for(const line of lines){
 const r=parse(line),id=r[idx.source_id],prior=knownOld.get(id),next=fresh.get(id);
 assert.equal(r.length,15);assert.ok(!seen.has(id),'Duplicate source ID: '+id);seen.add(id);
 assert.equal(r[idx.portal_question_id],'','Unapproved guidebook items must never claim exact import');
 assert.equal(r[idx.answer_qc_status],'not-reviewed');
 assert.equal(r[idx.teacher_signoff_status],'not-signed');
 if(prior){
  count.previous++;
  assert.equal(r[idx.transcription_status],'visual-indexed');
  assert.equal(r[idx.portal_match_status],prior.firstPassPortalStatus);
 }else if(next){
  count.b06++;
  assert.equal(r[idx.unit],'7');assert.equal(r[idx.block_id],'B06');
  assert.equal(r[idx.printed_question_number],String(next.printedQuestionNumber));
  assert.equal(r[idx.printed_pages],String(next.scan.printedPage));
  assert.equal(r[idx.scan_spread],String(next.scan.pdfPage)+(next.scan.side==='right'?'R':'L'));
  assert.equal(r[idx.transcription_status],'visual-indexed');
  assert.equal(r[idx.portal_match_status],next.firstPassPortalStatus);
  assert.ok(r[idx.review_note].includes('V348'));
  assert.ok(r[idx.review_note].includes('not an exact publisher import'));
 }else{
  // Subsequent visual batches must not alter the first 60 V345–V348 source records.
  count.unindexed++;
  if(r[idx.transcription_status]==='visual-indexed'){
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[idx.portal_match_status]),
    'Later source index may not claim exact publisher import');
   assert.ok(r[idx.review_note].includes('not an exact'),
    'Later source evidence must retain no-exact-import disclosure');
  }else{
   assert.equal(r[idx.transcription_status],'not-transcribed');
   assert.equal(r[idx.portal_match_status],'not-audited');
  }
 }
 count.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
}
assert.equal(seen.size,318);
assert.equal(count.previous,38);assert.equal(count.b06,22);assert.equal(count.unindexed,258);assert.ok(count.conceptual>=38,'Original 38 conceptual candidates remain');
const official=manifest.provisionalBrowserPracticeAdditions.filter(u=>[7,8].includes(u.unit));
assert.equal(official.length,2);
for(const u of official){
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
const u7=official.find(u=>u.unit===7),u8=official.find(u=>u.unit===8);
assert.equal(u7.originalNbfEndExerciseStillHeld,34);
assert.equal(u7.sourceTopicMcqRemainingHeldCount,240-u7.liveMcqCount);
assert.equal(u8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(u8.independentTeacherAlternativesHeldCount,14);
assert.equal(manifest.totalPublicBrowserPracticeMcqCount,
 manifest.coreReleasedBankMcqCount+manifest.provisionalBrowserPracticeAdditions.reduce((n,u)=>n+u.liveMcqCount,0));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('giving 318 source slots across Units 7–8'));
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V348 HISTORICAL QC PASS: the corrected 22-question B06, first 60 source records, 318 stable IDs, academic HOLDS and no-exact-import rules remain intact.');
