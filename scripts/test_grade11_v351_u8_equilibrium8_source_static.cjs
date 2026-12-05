#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V351: copyright-safe, image-verified guidebook source inventory only.
   Not an imported question bank, approved guidebook key or student assessment. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const records=json('quality/master-progress/v351-u8-thermal-equilibrium8-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const manifest=json('question-bank/manifest.json');
const grade=manifest.grades.find(g=>g.grade===11);
assert.equal(records.schemaVersion,1);
assert.equal(records.batchId,'V351-U08-B01-8');
assert.equal(records.reviews.length,8);
assert.deepEqual(records.count,{reviewed:8,conceptualCandidates:7,
 noIdenticalStemObserved:1,exactImportedMatches:0,humanApproved:0,sourceAnswerKeysVerified:0});
const u7=ledger.units.find(u=>u.unit===7),u8=ledger.units.find(u=>u.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((a,u)=>a+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,'343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3');
const b01=u8.blocks.find(b=>b.id==='B01');
assert.equal(b01.visibleCount,8);
assert.equal(b01.printedPages,'254–255');
assert.equal(b01.scanSpread,'2L–2R');
assert.equal(b01.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(b01.sourceReviewBatch,'V351');
assert.equal(b01.exactImportedQuestionCount,0);
assert.equal(b01.scienceKeyQcStatus,'pending');
assert.equal(b01.teacherApprovalStatus,'pending');
const portalFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publicIds=new Set();
for(const p of portalFiles){
 const j=json(p);
 for(const q of j.questions){assert.ok(!publicIds.has(q.id),'Repeated public source ID '+q.id);publicIds.add(q.id)}
}
assert.equal(publicIds.size,60,'Current Unit8 independent provisional practice bank is 60');
const u7published=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const u8published=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(u7published.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(u7published.scenarioGroupCount,0);
assert.equal(u8published.liveMcqCount,u8Live.count);
assert.equal(u8published.scenarioGroupCount,u8Live.groups);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
for(const u of [u7published,u8published]){
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
assert.equal(u8published.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(u8published.independentTeacherAlternativesHeldCount,14);
assert.equal(u7published.originalNbfEndExerciseStillHeld,34);
assert.equal(u7published.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
function parse(line){
 const v=[];let field='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){field+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){v.push(field);field='';}
  else field+=c;
 }
 v.push(field);assert.equal(quoted,false,'Unclosed source CSV quotation');return v;
}
const all=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=parse(all.shift()),col=Object.fromEntries(headers.map((x,i)=>[x,i]));
assert.equal(headers.length,15);
const rows=new Map();
for(const line of all){
 const fields=parse(line);assert.equal(fields.length,headers.length);
 const id=fields[col.source_id];assert.ok(!rows.has(id),'Duplicate source ID '+id);
 assert.equal(fields[col.portal_question_id],'','No exact source-to-portal imported item');
 assert.equal(fields[col.answer_qc_status],'not-reviewed');
 assert.equal(fields[col.teacher_signoff_status],'not-signed');
 rows.set(id,fields);
}
assert.equal(rows.size,318);
const expectedIds=new Set();
let candidateCount=0;
for(let i=0;i<8;i++){
 const q=records.reviews[i],number=i+1;
 const id='XI-GB-U08-B01-Q'+String(number).padStart(3,'0');
 expectedIds.add(id);
 assert.equal(q.sourceId,id);
 assert.equal(q.blockId,'B01');
 assert.equal(q.printedQuestionNumber,number);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.fileSha256,u8.localSourceSha256);
 assert.equal(q.scan.pdfPage,2);
 assert.equal(q.scan.printedPage,number<=3?254:255);
 assert.equal(q.scan.side,number<=3?'left':'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const portalId of q.candidatePortalIds){
  assert.ok(publicIds.has(portalId),'Unpublished Unit8 conceptual candidate '+portalId);
  candidateCount++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>25&&q.reviewNote.length>50);
 const r=rows.get(id);assert.ok(r);
 assert.equal(r[col.unit],'8');
 assert.equal(r[col.kind],'straight');
 assert.equal(r[col.block_id],'B01');
 assert.equal(r[col.printed_pages],String(q.scan.printedPage));
 assert.equal(r[col.scan_spread],String(q.scan.pdfPage)+(q.scan.side==='left'?'L':'R'));
 assert.equal(r[col.printed_question_number],String(number));
 assert.equal(r[col.transcription_status],'visual-indexed');
 assert.equal(r[col.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[col.review_note].includes('V351'));
 assert.ok(r[col.review_note].includes('not an exact source import'));
}
assert.equal(candidateCount,7);
const risky=records.reviews[1];
assert.equal(risky.sourceId,'XI-GB-U08-B01-Q002');
assert.equal(risky.candidatePortalIds.length,0);
assert.ok(records.scienceCautions.some(s=>s.includes('balloon')&&s.includes('assumptions')));
let stat={unit7Reviewed:0,unit8Reviewed:0,unit8AdditionalIndexed:0,unit8Unreviewed:0,conceptual:0,verified:0};
for(const [id,r] of rows){
 if(r[col.unit]==='7'){
  stat.unit7Reviewed++;
  assert.equal(r[col.transcription_status],'visual-indexed');
 } else {
  assert.equal(r[col.unit],'8');
  if(expectedIds.has(id))stat.unit8Reviewed++;
  else if(r[col.transcription_status]==='visual-indexed'){
   stat.unit8AdditionalIndexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[col.portal_match_status]),
    'Later Unit8 visual indices must not assert imported keys or source duplicates');
   assert.ok(r[col.review_note].includes('not an exact source import'),
    'All later Unit8 visual index batches preserve source-versus-portal provenance');
  }else{
   stat.unit8Unreviewed++;
   assert.equal(r[col.transcription_status],'not-transcribed');
   assert.equal(r[col.portal_match_status],'not-audited');
  }
 }
 stat.conceptual+=Number(r[col.portal_match_status]==='conceptual-candidate');
 stat.verified+=Number(r[col.portal_match_status]==='verified-exact');
}
assert.equal(stat.unit7Reviewed,117);
assert.equal(stat.unit8Reviewed,8);
assert.equal(stat.unit8AdditionalIndexed+stat.unit8Unreviewed,193,
 'V351 B01 historical evidence remains separate from later Unit8 source batches');
assert.ok(stat.conceptual>=87,'V351 historic conceptual links have not been lost');
assert.equal(stat.verified,0,'Unverified guidebook exact imports must remain zero');
const dash=read('quality/master-progress/dashboard.html');
assert.ok(dash.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dash));
console.log('V351 SOURCE QC PASS: Unit7 117 plus Unit8 B01 8 = 125/318 visually indexed, 87 tentative conceptual references, 0 exact imports or teacher approvals, 193 remaining initial Unit8 slots; 2364 provisional public practice MCQs and all academic holds intact.');
