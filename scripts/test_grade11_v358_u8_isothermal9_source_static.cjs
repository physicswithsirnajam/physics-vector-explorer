#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V358: original scan source-only index; a source conceptual overlap is not an
   imported, keyed, approved or student-scored publisher MCQ. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const review=json('quality/master-progress/v358-u8-isothermal9-science-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(review.schemaVersion,1);
assert.equal(review.batchId,'V358-U08-B08-9');
assert.equal(review.reviews.length,9);
assert.deepEqual(review.count,{reviewed:9,conceptualCandidates:7,
 noIdenticalStemObserved:2,exactImportedMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.ok(review.scienceCautions.some(s=>s.includes('Q1')&&s.includes('pressure')));
assert.ok(review.scienceCautions.some(s=>s.includes('Q4')&&s.includes('real gas')));
assert.ok(review.scienceCautions.some(s=>s.includes('Q6')&&s.includes('B06')));
assert.ok(review.scienceCautions.some(s=>s.includes('Q8')&&s.includes('positions 1 and 2')));
assert.ok(review.scienceCautions.some(s=>s.includes('Q9')&&s.includes('both')));
const p=review.physicsPreflight;
assert.equal(p.fixedIdealGasIsotherm.temperatureConstant,true);
assert.equal(p.fixedIdealGasIsotherm.pvConstant,true);
assert.equal(p.fixedIdealGasIsotherm.changeInternalEnergyJ,0);
assert.equal(p.fixedIdealGasIsotherm.heatEqualsWorkBySystem,true);
assert.equal(p.fixedIdealGasIsotherm.graphPV,'decreasing rectangular hyperbola');
assert.equal(p.fixedIdealGasIsotherm.graphVVsInverseP,'straight line');
assert.equal(p.firstLaw.workBySystem,'DeltaU=Q-W_by');
assert.equal(p.firstLaw.workOnSystem,'DeltaU=Q+W_on');
assert.equal(p.firstLaw.generalWorkByForm,'Q=DeltaU+W_by');
assert.equal(p.firstLaw.specialIsothermalIdealGasForm,'Q=W_by');
assert.equal(p.firstLaw.bothSourceQ9OptionsDefensible,true);
assert.equal(p.missingDiagramReference.printedQuestionNumber,8);
assert.deepEqual(p.missingDiagramReference.positionsReferenced,[1,2]);
assert.equal(p.missingDiagramReference.labeledPositionsFoundInNeighboringSketches,false);
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((n,u)=>n+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,ver,n] of [['B01','V351',8],['B02','V352',8],
 ['B03','V353',10],['B04','V354',9],['B05','V355',4],
 ['B06','V356',8],['B07','V357',8],['B08','V358',9]]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Missing guidebook source block '+id);
 assert.equal(b.sourceReviewBatch,ver);
 assert.equal(b.visibleCount,n);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
const b8=u8.blocks.find(b=>b.id==='B08');
assert.equal(b8.printedPages,'275');
assert.equal(b8.scanSpread,'12R');
assert.ok(b8.reviewNote.includes('Q9')&&b8.reviewNote.includes('Q8'));
const b6=u8.blocks.find(b=>b.id==='B06');
const b7=u8.blocks.find(b=>b.id==='B07');
assert.deepEqual(b6.printedNumberSequenceVerified,[1,2,3,4,5,6,8,10]);
assert.deepEqual(b7.printedNumberSequenceVerified,[1,3,4,5,8,9,10,11]);
const s3=u8.scenarioSets.find(x=>x.id==='S03');
assert.equal(s3.visibleCount,4);
assert.equal(s3.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s3.portalScenarioMatchStatus,'not-published');
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publicIds=new Set();
for(const file of publicFiles)for(const q of json(file).questions){
 assert.ok(!publicIds.has(q.id),'Repeated independent public item '+q.id);
 publicIds.add(q.id);
}
assert.equal(publicIds.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const pub7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 pub8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(pub7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(pub7.scenarioGroupCount,0);
assert.equal(pub8.liveMcqCount,u8Live.count);
assert.equal(pub8.scenarioGroupCount,u8Live.groups);
assert.equal(pub8.verifiedSharedStimulusCount,0);
assert.equal(pub7.originalNbfEndExerciseStillHeld,34);
assert.equal(pub7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(pub8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(pub8.independentTeacherAlternativesHeldCount,14);
for(const u of [pub7,pub8]){
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
function parse(line){
 const a=[];let v='',q=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(q&&line[i+1]==='"'){v+='"';i++}else q=!q;}
  else if(c===','&&!q){a.push(v);v='';}
  else v+=c;
 }
 a.push(v);assert.equal(q,false,'Unclosed source CSV quoting');return a;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=parse(lines.shift()),ix=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const map=new Map(),tally={u7:0,u8Reviewed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,approved:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!map.has(id),'Repeated source ID '+id);
 map.set(id,r);
 assert.equal(r[ix.portal_question_id],'');
 assert.equal(r[ix.answer_qc_status],'not-reviewed');
 assert.equal(r[ix.teacher_signoff_status],'not-signed');
 tally.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 tally.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 tally.linked+=Number(!!r[ix.portal_question_id]);
 tally.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 tally.approved+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){
  tally.u7++;
  assert.equal(r[ix.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[ix.unit],'8');
  if(r[ix.transcription_status]==='visual-indexed'){
   tally.u8Reviewed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]));
   assert.ok(r[ix.review_note].includes('not an exact source import'));
  }else{
   tally.u8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }
}
assert.equal(map.size,318);
assert.equal(tally.u7,117);
assert.equal(tally.u8Reviewed+tally.u8Pending,201,
 'Source inventory remains at 201 Unit8 positions after later source-only audits');
assert.ok(tally.u8Reviewed>=68,'All 68 previously indexed Unit8 positions remain');
assert.ok(tally.conceptual>=133,'Prior 133 tentative conceptual links remain');
for(const k of ['exact','linked','keys','approved'])
 assert.equal(tally[k],0,'Original publisher imports and teacher-key approvals remain zero');
const b8Rows=[...map.entries()].filter(([id,r])=>r[ix.unit]==='8'&&r[ix.block_id]==='B08');
assert.equal(b8Rows.length,9);
assert.deepEqual(b8Rows.map(([id,r])=>Number(r[ix.printed_question_number])).sort((a,b)=>a-b),
 [1,2,3,4,5,6,7,8,9]);
let candidateCount=0;
for(let i=0;i<9;i++){
 const q=review.reviews[i],id='XI-GB-U08-B08-Q'+String(i+1).padStart(3,'0');
 assert.equal(q.sourceId,id);
 assert.equal(q.blockId,'B08');
 assert.equal(q.sourceSlotNumber,i+1);
 assert.equal(q.printedQuestionNumber,i+1);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,12);
 assert.equal(q.scan.printedPage,275);
 assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publicIds.has(candidate),'Unpublished candidate '+candidate);
  candidateCount++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>35&&q.reviewNote.length>45);
 const r=map.get(id);assert.ok(r);
 assert.equal(r[ix.kind],'straight');
 assert.equal(r[ix.block_id],'B08');
 assert.equal(r[ix.printed_pages],'275');
 assert.equal(r[ix.scan_spread],'12R');
 assert.equal(r[ix.printed_question_number],String(i+1));
 assert.equal(r[ix.transcription_status],'visual-indexed');
 assert.equal(r[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[ix.review_note].includes('V358'));
}
assert.equal(candidateCount,7);
assert.equal(review.reviews[0].firstPassPortalStatus,'no-identical-stem-observed');
assert.equal(review.reviews[5].firstPassPortalStatus,'no-identical-stem-observed');
assert.ok(review.reviews[8].reviewNote.includes('both are true'));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V358 SOURCE QC PASS: Unit7 117 + Unit8 B01-B08 68 = 185/318 indexed; Unit8 133 pending; 133 tentative conceptual links; Q9 multiple-defensible-option flag and Q8 missing diagram labels preserved, public 2364-item practice bank unchanged with academic holds.');
