#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V353: source-index and independent math preflight, not publisher MCQ import,
   verified textbook/guidebook answer keys or student-scored exam release. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v353-u8-ideal-gas10-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const manifest=json('question-bank/manifest.json');
const grade=manifest.grades.find(g=>g.grade===11);
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V353-U08-B03-10');
assert.deepEqual(evidence.count,{reviewed:10,conceptualCandidates:8,
 noIdenticalStemObserved:2,exactImportedMatches:0,humanApproved:0,sourceAnswerKeysVerified:0});
assert.equal(evidence.reviews.length,10);
assert.ok(evidence.scienceCautions.some(x=>x.includes('Q3')&&x.includes('Q5')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('Q7')&&x.includes('n=1')));
assert.ok(evidence.scienceCautions.some(x=>x.includes('Q10')&&x.includes('J K^-1')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((a,x)=>a+x.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,'343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3');
const block=u8.blocks.find(x=>x.id==='B03');
assert.equal(block.visibleCount,10);
assert.equal(block.topic,'Ideal gas equation');
assert.equal(block.printedPages,'259');
assert.equal(block.scanSpread,'4R');
assert.equal(block.sourceVisualIndexStatus,'visual-indexed-only');
assert.equal(block.sourceReviewBatch,'V353');
assert.equal(block.exactImportedQuestionCount,0);
assert.equal(block.scienceKeyQcStatus,'pending');
assert.equal(block.teacherApprovalStatus,'pending');
for(const [b,version] of [['B01','V351'],['B02','V352']])
 assert.equal(u8.blocks.find(x=>x.id===b).sourceReviewBatch,version,
  'Earlier indexed blocks cannot be lost');
const assignment=evidence.assignmentCheck;
assert.equal(assignment.printedPage,259);
assert.equal(assignment.pdfPage,4);
assert.equal(assignment.status,'mathematical-discrepancy-held-for-manual-signoff');
const calculated=assignment.pressurePa*assignment.volumeM3/
 (assignment.boltzmannJPerK*assignment.temperatureK);
assert.ok(Math.abs(calculated-4.893719806763285e26)/calculated<1e-12);
assert.ok(Math.abs(assignment.recomputedMoleculeCount-calculated)<1e12);
assert.equal(assignment.recomputedRounded,'4.89 × 10^26 molecules');
assert.equal(assignment.sourcePrintedResultAppears,'4.89 × 10^25 molecules');
assert.equal(Math.round(Math.log10(calculated)),27); // log10(4.89e26) ~26.69
const publicPaths=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publishedIds=new Set();
for(const p of publicPaths)
 for(const q of json(p).questions){
  assert.ok(!publishedIds.has(q.id),'Duplicated public Unit8 question '+q.id);
  publishedIds.add(q.id);
 }
assert.equal(publishedIds.size,60);
const publicU7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const publicU8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(publicU7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(publicU7.scenarioGroupCount,0);
assert.equal(publicU8.liveMcqCount,u8Live.count);
assert.equal(publicU8.scenarioGroupCount,u8Live.groups);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(publicU7.originalNbfEndExerciseStillHeld,34);
assert.equal(publicU7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(publicU8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(publicU8.independentTeacherAlternativesHeldCount,14);
for(const u of [publicU7,publicU8]){
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
function parse(line){
 const out=[];let v='',q=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(q&&line[i+1]==='"'){v+='"';i++}else q=!q;}
  else if(c===','&&!q){out.push(v);v='';}
  else v+=c;
 }
 out.push(v);assert.equal(q,false,'Unclosed CSV quotation');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=parse(lines.shift()),ix=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const rows=new Map(),stat={u7:0,b01:0,b02:0,b03:0,u8AdditionalIndexed:0,u8Pending:0,conceptual:0,exact:0,sourceLinked:0,keyReviewed:0,approved:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate source identifier '+id);
 rows.set(id,r);
 stat.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 stat.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 stat.sourceLinked+=Number(!!r[ix.portal_question_id]);
 stat.keyReviewed+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 stat.approved+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){stat.u7++;assert.equal(r[ix.transcription_status],'visual-indexed');}
 else if(id.startsWith('XI-GB-U08-B01-Q')){
  stat.b01++;assert.equal(r[ix.transcription_status],'visual-indexed');
  assert.ok(r[ix.review_note].includes('V351'));
 }else if(id.startsWith('XI-GB-U08-B02-Q')){
  stat.b02++;assert.equal(r[ix.transcription_status],'visual-indexed');
  assert.ok(r[ix.review_note].includes('V352'));
 }else if(id.startsWith('XI-GB-U08-B03-Q')){
  stat.b03++;assert.equal(r[ix.transcription_status],'visual-indexed');
  assert.ok(r[ix.review_note].includes('V353'));
 }else if(r[ix.unit]==='8'&&r[ix.transcription_status]==='visual-indexed'){
  stat.u8AdditionalIndexed++;
  assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]),
    'Future Unit8 source-only reviews must not assert imported publisher items');
  assert.ok(r[ix.review_note].includes('not an exact source import'),
    'Source-only review must retain original-versus-portal distinction');
 }else{
  stat.u8Pending++;
  assert.equal(r[ix.unit],'8');
  assert.equal(r[ix.transcription_status],'not-transcribed');
  assert.equal(r[ix.portal_match_status],'not-audited');
 }
}
assert.equal(rows.size,318);
assert.equal(stat.u7,117);
assert.equal(stat.b01,8);
assert.equal(stat.b02,8);
assert.equal(stat.b03,10);
assert.equal(stat.u8AdditionalIndexed+stat.u8Pending,175,
 'The original V353 B01-B03 26/201 historical source review remains unchanged');
assert.ok(stat.conceptual>=100,'Previous 100 tentative conceptual links must be preserved');
for(const key of ['exact','sourceLinked','keyReviewed','approved'])
 assert.equal(stat[key],0,'No exact publisher imports, verified keys or teacher approvals');
let candidateCount=0,sourceIds=new Set();
for(let i=0;i<10;i++){
 const q=evidence.reviews[i],n=i+1,id='XI-GB-U08-B03-Q'+String(n).padStart(3,'0');
 assert.equal(q.sourceId,id);
 assert.ok(!sourceIds.has(id));sourceIds.add(id);
 assert.equal(q.blockId,'B03');
 assert.equal(q.printedQuestionNumber,n);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.pdfPage,4);
 assert.equal(q.scan.printedPage,259);
 assert.equal(q.scan.side,'right');
 assert.equal(q.scan.fileSha256,u8.localSourceSha256);
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publishedIds.has(candidate),'Unknown existing public candidate '+candidate);
  candidateCount++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>30);
 assert.ok(q.reviewNote.length>55);
 const row=rows.get(id);assert.ok(row);
 assert.equal(row[ix.kind],'straight');
 assert.equal(row[ix.block_id],'B03');
 assert.equal(row[ix.printed_question_number],String(n));
 assert.equal(row[ix.printed_pages],'259');
 assert.equal(row[ix.scan_spread],'4R');
 assert.equal(row[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(row[ix.review_note].includes('not an exact source import'));
}
assert.equal(sourceIds.size,10);
assert.equal(candidateCount,8);
assert.equal(evidence.reviews[2].firstPassPortalStatus,'no-identical-stem-observed');
assert.equal(evidence.reviews[4].firstPassPortalStatus,'no-identical-stem-observed');
const dash=read('quality/master-progress/dashboard.html');
assert.ok(dash.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dash));
console.log('V353 SOURCE QC PASS: Unit7 117; Unit8 B01+B02+B03 = 26; total 143/318 indexed, 175 Unit8 source slots unindexed, 100 tentative conceptual overlaps, 0 imported/signed, assignment exponent corrected to ~4.89e26, all 2364 public pilot practice items and academic holds intact.');
