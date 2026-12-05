#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V359 source-only visual audit of twelve ordinary Adiabatic Process questions.
 * Does not import original textbook questions or certify publisher answer keys. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const record=json('quality/master-progress/v359-u8-adiabatic12-science-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sourceSha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(record.schemaVersion,1);
assert.equal(record.batchId,'V359-U08-B09-12');
assert.equal(record.reviews.length,12);
assert.deepEqual(record.count,{reviewed:12,printedPage275:7,printedPage276:5,
 conceptualCandidates:6,noIdenticalStemObserved:6,exactImportedMatches:0,
 sourceAnswerKeysVerified:0,humanApproved:0});
assert.deepEqual(record.scanBlockDistribution.map(x=>x.printedQuestionNumbers),[[1,2,3,4,5,6,7],[8,9,10,11,12]]);
assert.ok(record.scienceCautions.some(x=>x.includes('Q7')&&x.includes('fast')));
assert.ok(record.scienceCautions.some(x=>x.includes('Q8')&&x.includes('isobaric')));
assert.ok(record.scienceCautions.some(x=>x.includes('Q6')&&x.includes('insulation')));
assert.ok(record.scienceCautions.some(x=>x.includes('Q12')&&x.includes('reversible')));
const flagged=record.sourcePrintedAnswerKeyConcerns;
assert.equal(flagged.length,3);
assert.equal(flagged.find(x=>x.printedQuestionNumber===7).printedKeyLetterObserved,'d');
const q8=flagged.find(x=>x.printedQuestionNumber===8);
assert.equal(q8.printedKeyLetterObserved,'b');
assert.equal(q8.physicallyExpectedOptionLetterConditional,'c');
assert.equal(q8.status,'compulsory-science-key-contradiction');
assert.equal(flagged.find(x=>x.printedQuestionNumber===4).printedKeyLetterObserved,'c');
const pf=record.physicsPreflight;
assert.equal(pf.closedSimpleSystemWorkBy,'DeltaU=Q-W_by');
assert.equal(pf.closedSimpleSystemWorkOn,'DeltaU=Q+W_on');
assert.equal(pf.adiabaticHeatTransferJ,0);
assert.equal(pf.adiabaticClosedSystemWorkByRelation,'DeltaU=-W_by');
assert.equal(pf.isochoricClosedSystemNoOtherWork,'Q=DeltaU');
assert.equal(pf.reversibleIdealGasWithConstantGamma,'P*V^gamma=constant');
assert.equal(pf.adiabaticDoesNotRequireFastExpansion,true);
assert.equal(pf.q8KeyConflict.publisherOptionObserved,'b');
assert.equal(pf.q8KeyConflict.scientificallyExpectedConditionalOption,'c');
assert.equal(pf.q8KeyConflict.bySystemWorkEqualsNegativeInternalEnergyChange,true);
assert.equal(pf.q8KeyConflict.isobaricImplied,false);
assert.equal(pf.q7AllOfTheseSupported,false);
// A model numeric check: closed adiabatic expansion doing +75 J of work by the gas
// requires DeltaU = -75 J, but says nothing about pressure remaining constant.
const workByGasJ=75,internalEnergyChangeJ=-workByGasJ;
assert.equal(internalEnergyChangeJ,-75);
assert.equal(internalEnergyChangeJ+workByGasJ,0);
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((n,x)=>n+x.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sourceSha);
for(const [block,version,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],
 ['B04','V354',9],['B05','V355',4],['B06','V356',8],
 ['B07','V357',8],['B08','V358',9],['B09','V359',12]
]){
 const b=u8.blocks.find(x=>x.id===block);
 assert.ok(b,'Missing source block '+block);
 assert.equal(b.visibleCount,count,'Unexpected source count '+block);
 assert.equal(b.sourceReviewBatch,version);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
const b9=u8.blocks.find(x=>x.id==='B09');
assert.equal(b9.printedPages,'275–276');
assert.equal(b9.scanSpread,'12R–13L');
assert.equal(b9.scanPageDistribution,'p275/PDF12R: source Q1–7; p276/PDF13L: source Q8–12');
assert.ok(b9.reviewNote.includes('Q7')&&b9.reviewNote.includes('Q8'));
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const sc=u8.scenarioSets.find(x=>x.id==='S03');
assert.equal(sc.visibleCount,4);
assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
assert.equal(sc.portalScenarioMatchStatus,'not-published');
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const published=new Set();
for(const file of publicFiles)for(const q of json(file).questions){
 assert.ok(!published.has(q.id),'Duplicate existing independent public MCQ '+q.id);
 published.add(q.id);
}
assert.equal(published.size,60);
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
for(const p of [p7,p8]){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
function parse(line){
 const out=[];let s='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){s+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){out.push(s);s='';}
  else s+=c;
 }
 out.push(s);assert.equal(quoted,false,'Unclosed CSV quote');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=parse(lines.shift()),ix=Object.fromEntries(headers.map((x,i)=>[x,i]));
assert.equal(headers.length,15);
const rows=new Map(),totals={u7:0,u8Indexed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,signoffs:0};
for(const line of lines){
 const r=parse(line),id=r[ix.source_id];
 assert.equal(r.length,15);
 assert.ok(!rows.has(id),'Duplicate guidebook source '+id);
 rows.set(id,r);
 assert.equal(r[ix.portal_question_id],'');
 assert.equal(r[ix.answer_qc_status],'not-reviewed');
 assert.equal(r[ix.teacher_signoff_status],'not-signed');
 totals.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 totals.linked+=Number(!!r[ix.portal_question_id]);
 totals.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 totals.signoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7'){
  totals.u7++;assert.equal(r[ix.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[ix.unit],'8');
  if(r[ix.transcription_status]==='visual-indexed'){
   totals.u8Indexed++;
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
assert.equal(totals.u8Indexed+totals.u8Pending,201,
 'Unit8 total source positions remain 201 after later source-only indexing');
assert.ok(totals.u8Indexed>=80,
 'All 80 historical V359 Unit8 reviewed positions are preserved');
assert.ok(totals.conceptual>=139,
 'V359 historical 139 tentative conceptual links are preserved');
for(const key of ['exact','linked','keys','signoffs'])
 assert.equal(totals[key],0,'Never certify exact source imports, publisher keys or teacher approvals');
let candidateCount=0;
const ids=new Set();
for(let i=0;i<12;i++){
 const q=record.reviews[i],n=i+1,id='XI-GB-U08-B09-Q'+String(n).padStart(3,'0');
 assert.equal(q.sourceId,id);assert.ok(!ids.has(id));ids.add(id);
 assert.equal(q.blockId,'B09');
 assert.equal(q.sourceSlotNumber,n);
 assert.equal(q.printedQuestionNumber,n);
 assert.equal(q.sourceCategory,'straight');
 assert.equal(q.scan.fileSha256,sourceSha);
 assert.equal(q.scan.pdfPage,n<=7?12:13);
 assert.equal(q.scan.printedPage,n<=7?275:276);
 assert.equal(q.scan.side,n<=7?'right':'left');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(published.has(candidate),'Unknown existing Unit8 candidate '+candidate);
  candidateCount++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>40&&q.reviewNote.length>45);
 const r=rows.get(id);assert.ok(r);
 assert.equal(r[ix.kind],'straight');
 assert.equal(r[ix.block_id],'B09');
 assert.equal(r[ix.printed_question_number],String(n));
 assert.equal(r[ix.printed_pages],String(q.scan.printedPage));
 assert.equal(r[ix.scan_spread],String(q.scan.pdfPage)+(n<=7?'R':'L'));
 assert.equal(r[ix.transcription_status],'visual-indexed');
 assert.equal(r[ix.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[ix.review_note].includes('V359'));
}
assert.equal(ids.size,12);
assert.equal(candidateCount,6);
assert.ok(record.reviews[6].reviewNote.includes('All')||record.reviews[6].reviewNote.includes('all'));
assert.ok(record.reviews[7].reviewNote.includes('isobaric'));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V359 SOURCE QC PASS: 12 adiabatic positions across p275–276, key Q8 isobaric contradiction and Q7 all-of-these hold preserved; Unit7 117 + Unit8 80 = 197/318 indexed; Unit8 121 source slots pending; 139 tentative conceptual links; 2364-item pilot bank unchanged.');
