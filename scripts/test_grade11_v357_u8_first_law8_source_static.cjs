#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V357: original visual source indexing, irregular printed labels and first-law
 * scientific caution; neither an approved guidebook answer key nor public MCQ import. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(base,p),'utf8'),json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v357-u8-first-law8-numbering-science-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
const printed=[1,3,4,5,8,9,10,11];
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V357-U08-B07-8');
assert.deepEqual(evidence.originalPrintedQuestionNumbers,printed);
assert.deepEqual(evidence.missingPrintedLabels,[2,6,7]);
assert.equal(evidence.reviews.length,8);
assert.deepEqual(evidence.count,{
 reviewed:8,visiblePrintedLabels:8,skippedPrintedLabels:3,
 conceptualCandidates:5,noIdenticalStemObserved:3,
 exactImportedMatches:0,sourceAnswerKeysVerified:0,humanApproved:0
});
assert.ok(evidence.sourceIdNumberingPolicy.includes('B07-Q001..Q008'));
assert.ok(evidence.scienceCautions.some(s=>s.includes('Q4')&&s.includes('cannot be uniquely calculated')));
assert.ok(evidence.scienceCautions.some(s=>s.includes('Q3')&&s.includes('open')));
assert.ok(evidence.scienceCautions.some(s=>s.includes('Q5')&&s.includes('Q10')&&s.includes('Q11')));
assert.ok(evidence.scienceCautions.some(s=>s.includes('answer-key strip')&&s.includes('1–8')));
assert.equal(evidence.signConventionPreflight.bySystem,'DeltaU=Q-W_by');
assert.equal(evidence.signConventionPreflight.onSystem,'DeltaU=Q+W_on');
assert.equal(evidence.signConventionPreflight.onAndByOpposite,true);
const q4=evidence.numericalPreflight.questionPrinted4;
assert.equal(q4.heatAddedJ,110);
assert.equal(q4.statedInternalEnergyJ,40);
assert.equal(q4.internalEnergyChangeSpecified,false);
assert.equal(q4.workDeterminate,false);
assert.equal(q4.status,'compulsory-source-wording-hold');
assert.equal(q4.ifInternalEnergyRiseWere40J.hypotheticalWorkBySystemJ,70);
assert.equal(q4.heatAddedJ-q4.statedInternalEnergyJ,70);
const q8=evidence.numericalPreflight.questionPrinted8;
assert.equal(q8.heatAddedJ,200);
assert.equal(q8.workBySystemJ,80);
assert.equal(q8.changeInternalEnergyJ,q8.heatAddedJ-q8.workBySystemJ);
assert.equal(q8.changeInternalEnergyJ,120);
assert.equal(evidence.numericalPreflight.questionPrinted9.heatDirection,'into-system');
assert.equal(evidence.numericalPreflight.questionPrinted9.changeInternalEnergy,'negative');
assert.equal(evidence.numericalPreflight.questionPrinted9.workBySystemConstraint,'greater-than-heat-input');
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((x,u)=>x+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sha);
for(const [id,version,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],
 ['B04','V354',9],['B05','V355',4],['B06','V356',8],['B07','V357',8]
]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Missing source block '+id);
 assert.equal(b.sourceReviewBatch,version);
 assert.equal(b.visibleCount,count);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
const b7=u8.blocks.find(x=>x.id==='B07');
assert.equal(b7.printedPages,'274');
assert.equal(b7.scanSpread,'12L');
assert.deepEqual(b7.visiblePrintedNumbers,printed);
assert.deepEqual(b7.printedNumberSequenceVerified,printed);
assert.deepEqual(b7.missingPrintedNumbersVerified,[2,6,7]);
assert.equal(b7.numberingReinspectionStatus,'verified-visual-gap-no-phantom-questions');
const b6=u8.blocks.find(x=>x.id==='B06');
assert.deepEqual(b6.missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(b6.printedNumberSequenceVerified,[1,2,3,4,5,6,8,10]);
const s03=u8.scenarioSets.find(x=>x.id==='S03');
assert.equal(s03.sourceReviewBatch,'V355');
assert.equal(s03.visibleCount,4);
assert.equal(s03.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(s03.portalScenarioMatchStatus,'not-published');
const pubFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const pubIds=new Set();
for(const file of pubFiles)for(const q of json(file).questions){
 assert.ok(!pubIds.has(q.id),'Duplicate independent public question ID '+q.id);
 pubIds.add(q.id);
}
assert.equal(pubIds.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p7.scenarioGroupCount,0);
assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p8.scenarioGroupCount,u8Live.groups);
assert.equal(p8.verifiedSharedStimulusCount,0);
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
 const fields=[];let v='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){v+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){fields.push(v);v='';}
  else v+=c;
 }
 fields.push(v);assert.equal(quoted,false,'Unclosed source CSV quote');return fields;
}
const csv=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const heads=parse(csv.shift()),ix=Object.fromEntries(heads.map((s,i)=>[s,i]));
assert.equal(heads.length,15);
const rows=new Map(),totals={u7:0,u8Reviewed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,teacherSignoffs:0};
for(const line of csv){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate source '+id);rows.set(id,r);
 assert.equal(r[ix.portal_question_id],'','Publisher-original import must not be invented');
 assert.equal(r[ix.answer_qc_status],'not-reviewed');
 assert.equal(r[ix.teacher_signoff_status],'not-signed');
 totals.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 totals.linked+=Number(!!r[ix.portal_question_id]);
 totals.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 totals.teacherSignoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){
  totals.u7++;assert.equal(r[ix.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[ix.unit],'8');
  if(r[ix.transcription_status]==='visual-indexed'){
   totals.u8Reviewed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]));
   assert.ok(r[ix.review_note].includes('not an exact source import'));
  }else{
   totals.u8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(totals.u7,117);
assert.equal(totals.u8Reviewed+totals.u8Pending,201,
 'The Unit8 source inventory remains 201 with later source-only batches');
assert.ok(totals.u8Reviewed>=59,
 'The first 59 Unit8 visually indexed questions through V357 remain recorded');
assert.ok(totals.conceptual>=126,
 'Historical 126 tentative conceptual links must not be lost');
for(const key of ['exact','linked','keys','teacherSignoffs'])
 assert.equal(totals[key],0,'No unverified publisher imports/keys/teacher approvals');
const b7rows=[...rows.entries()].filter(([id,r])=>r[ix.unit]==='8'&&r[ix.block_id]==='B07');
assert.equal(b7rows.length,8,'Do not invent source MCQs from skipped B07 printed labels');
assert.deepEqual(b7rows.map(([id,r])=>Number(r[ix.printed_question_number])).sort((a,b)=>a-b),printed);
assert.ok(!rows.has('XI-GB-U08-B07-Q009'));
assert.ok(!rows.has('XI-GB-U08-B07-Q010'));
assert.ok(!rows.has('XI-GB-U08-B07-Q011'));
let candidates=0;
for(let i=0;i<8;i++){
 const q=evidence.reviews[i],id='XI-GB-U08-B07-Q'+String(i+1).padStart(3,'0');
 assert.equal(q.sourceId,id);
 assert.equal(q.blockId,'B07');
 assert.equal(q.sourceSlotNumber,i+1);
 assert.equal(q.printedQuestionNumber,printed[i]);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.fileSha256,sha);
 assert.equal(q.scan.pdfPage,12);
 assert.equal(q.scan.printedPage,274);
 assert.equal(q.scan.side,'left');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(pubIds.has(candidate),'Unpublished candidate: '+candidate);candidates++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>40&&q.reviewNote.length>45);
 const r=rows.get(id);assert.ok(r);
 assert.equal(r[ix.kind],'straight');
 assert.equal(r[ix.block_id],'B07');
 assert.equal(r[ix.printed_pages],'274');
 assert.equal(r[ix.scan_spread],'12L');
 assert.equal(r[ix.printed_question_number],String(printed[i]));
 assert.equal(r[ix.transcription_status],'visual-indexed');
 assert.equal(r[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[ix.review_note].includes('V357'));
}
assert.equal(candidates,5);
assert.equal(evidence.reviews[0].firstPassPortalStatus,'no-identical-stem-observed');
assert.equal(evidence.reviews[2].printedQuestionNumber,4);
assert.ok(evidence.reviews[2].reviewNote.includes('insufficient'));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V357 SOURCE QC PASS: printed B07 labels [1,3,4,5,8,9,10,11] valid; no phantom labels 2,6,7. Unit7 117 + Unit8 59 = 176/318 visual indices; Unit8 142 unindexed; 126 tentative conceptual links; Q4 indeterminate as written, Q8 ΔU=+120 J; public 2364-item pilot and all source HOLDs unchanged.');
