#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V354: Copyright-safe source indexing only; no publisher original answer-key certification,
   independent teacher signoff, student account changes, or auto-publication. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(base,p),'utf8');
const json=p=>JSON.parse(read(p));
const review=json('quality/master-progress/v354-u8-kinetic-theory9-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(review.schemaVersion,1);
assert.equal(review.batchId,'V354-U08-B04-9');
assert.equal(review.reviews.length,9);
assert.deepEqual(review.count,{reviewed:9,conceptualCandidates:7,noIdenticalStemObserved:2,
 exactImportedMatches:0,humanApproved:0,sourceAnswerKeysVerified:0});
assert.equal(review.sciencePreflight.temperatureSchoolApproxK,300);
assert.ok(Math.abs(review.sciencePreflight.meanTranslationalKineticEnergyJ-6.21e-21)<1e-30);
assert.ok(review.scienceCautions.some(x=>x.includes('Q2')&&x.includes('vector')));
assert.ok(review.scienceCautions.some(x=>x.includes('Q3')&&x.includes('per molecule')));
assert.ok(review.scienceCautions.some(x=>x.includes('Q5')&&x.includes('Q9')));
assert.ok(review.scienceCautions.some(x=>x.includes('Q7')&&x.includes('volume')));
assert.ok(review.scienceCautions.some(x=>x.includes('Q8')&&x.includes('phase change')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(u7.categoryTally.total+u8.categoryTally.total,318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,v,n] of [['B01','V351',8],['B02','V352',8],['B03','V353',10],['B04','V354',9]]){
 const block=u8.blocks.find(x=>x.id===id);
 assert.equal(block.visibleCount,n,'Source count changed: '+id);
 assert.equal(block.sourceReviewBatch,v,'Historical source block lost: '+id);
 assert.equal(block.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(block.exactImportedQuestionCount,0);
 assert.equal(block.scienceKeyQcStatus,'pending');
 assert.equal(block.teacherApprovalStatus,'pending');
}
const b4=u8.blocks.find(x=>x.id==='B04');
assert.equal(b4.printedPages,'262');
assert.equal(b4.scanSpread,'6L');
const portalFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publicIds=new Set();
for(const file of portalFiles){
 for(const q of json(file).questions){
  assert.ok(!publicIds.has(q.id),'Public question duplicate '+q.id);
  publicIds.add(q.id);
 }
}
assert.equal(publicIds.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p7.scenarioGroupCount,0);
assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p8.scenarioGroupCount,u8Live.groups);
assert.equal(p7.originalNbfEndExerciseStillHeld,34);
assert.equal(p7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const u of [p7,p8]){
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
function parse(line){
 let out=[],s='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){s+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){out.push(s);s='';}
  else s+=c;
 }
 out.push(s);assert.equal(quoted,false,'Unterminated CSV quotation');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=parse(lines.shift()),ix=Object.fromEntries(headers.map((x,i)=>[x,i]));
assert.equal(headers.length,15);
const rows=new Map(),counts={unit7:0,b01:0,b02:0,b03:0,b04:0,u8AdditionalIndexed:0,u8Pending:0,conceptual:0,exact:0,linked:0,scienceKey:0,signoffs:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate guidebook source '+id);
 rows.set(id,r);
 counts.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 counts.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 counts.linked+=Number(!!r[ix.portal_question_id]);
 counts.scienceKey+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 counts.signoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){
  counts.unit7++;assert.equal(r[ix.transcription_status],'visual-indexed');
 }else if(r[ix.unit]==='8'){
  const matched=r[ix.block_id].match(/^B0([1-4])$/);
  if(matched){
   const block=Number(matched[1]);
   const key=['','b01','b02','b03','b04'][block];
   counts[key]++;
   assert.equal(r[ix.transcription_status],'visual-indexed');
   assert.ok(r[ix.review_note].includes('V'+(350+block)),
    'Each prior source block retains its original version marker');
  }else if(r[ix.transcription_status]==='visual-indexed'){
   counts.u8AdditionalIndexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]),
     'Future Unit8 indexing cannot declare exact publisher imports');
   assert.ok(r[ix.review_note].includes('not an exact source import'),
     'Later source reviews must preserve provenance of copied versus original questions');
  }else{
   counts.u8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }else throw Error('Unexpected grade-unit source '+id);
}
assert.equal(rows.size,318);
assert.equal(counts.unit7,117);
assert.equal(counts.b01,8);
assert.equal(counts.b02,8);
assert.equal(counts.b03,10);
assert.equal(counts.b04,9);
assert.equal(counts.u8AdditionalIndexed+counts.u8Pending,166,
 'V354 historical B01-B04 reviewed source counts must remain unchanged');
assert.ok(counts.conceptual>=107,'Prior 107 conceptual links must remain');
for(const key of ['exact','linked','scienceKey','signoffs'])
 assert.equal(counts[key],0,'No independently certified source imports, keys or teacher approvals');
let candidates=0;
for(let i=0;i<9;i++){
 const q=review.reviews[i],n=i+1,id='XI-GB-U08-B04-Q'+String(n).padStart(3,'0');
 assert.equal(q.sourceId,id);
 assert.equal(q.blockId,'B04');
 assert.equal(q.printedQuestionNumber,n);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,6);
 assert.equal(q.scan.printedPage,262);
 assert.equal(q.scan.side,'left');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publicIds.has(candidate),'Unknown already published conceptual candidate '+candidate);
  candidates++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>25&&q.reviewNote.length>50);
 const r=rows.get(id);assert.ok(r,'Missing source row '+id);
 assert.equal(r[ix.kind],'straight');
 assert.equal(r[ix.block_id],'B04');
 assert.equal(r[ix.printed_pages],'262');
 assert.equal(r[ix.scan_spread],'6L');
 assert.equal(r[ix.printed_question_number],String(n));
 assert.equal(r[ix.transcription_status],'visual-indexed');
 assert.equal(r[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[ix.review_note].includes('not an exact source import'));
}
assert.equal(candidates,7);
assert.equal(review.reviews[1].firstPassPortalStatus,'no-identical-stem-observed');
assert.equal(review.reviews[3].firstPassPortalStatus,'no-identical-stem-observed');
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V354 SOURCE QC PASS: Unit7 117 + Unit8 B01-B04 35 = 152/318 indexed; 166 pending Unit8; 107 conceptual links; 0 exact guidebook imports or teacher signoffs; 2364 unchanged ungraded provisional MCQs and academic holds.');
