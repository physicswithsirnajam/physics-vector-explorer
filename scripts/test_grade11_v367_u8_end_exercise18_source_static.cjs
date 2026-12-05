#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V367: guidebook Text Book Exercise 18 MCQ original source index only.
 * No publisher wording/options/figures/answer key imported, published or approved. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const e=json('quality/master-progress/v367-u8-end-exercise18-source-firstpass.json');
const led=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
const sourceHash='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(e.schemaVersion,1);
assert.equal(e.batchId,'V367-U08-B18-18');
assert.deepEqual(e.count,{reviewed:18,conceptualCandidates:13,noIdenticalStemObserved:5,
 exactImportedMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.equal(e.reviews.length,18);
assert.deepEqual(e.sourcePrintedNumberSequence,Array.from({length:18},(_,i)=>i+1));
assert.equal(e.scan.fileSha256,sourceHash);
assert.equal(e.scan.printedPage,297);
assert.equal(e.scan.pdfPage,23);
assert.equal(e.scan.side,'right');
assert.deepEqual(e.scan.keyExplanationPrintedPages,[298,299]);
assert.equal(e.scan.keyExplanationPdfPage,24);
assert.ok(e.sourceEvidencePolicy.includes('No reproduction'));
for(const [qid,pattern] of [
 [3,/metabolism|adiabatic/i],[9,/maximum work|initial state/i],
 [10,/room temperature|hot.side temperature/i],
 [11,/explanation.*(200|temperature)|200.*100/i],
 [12,/open thermodynamic system|constant system mass/i],
 [15,/gravitational potential|kinetic energy/i]
]){
 const r=e.reviews[qid-1];
 assert.ok(pattern.test(r.reviewNote),
  'Original critical source QC missing for Q'+qid);
 assert.equal(r.answerKeyScientificallyVerified,false);
 assert.equal(r.humanTeacherSignoff,false);
}
assert.ok(e.scienceCautions.some(x=>x.includes('Q10')&&x.includes('300 K')));
assert.ok(e.scienceCautions.some(x=>x.includes('Q11')&&x.includes('200 K')));
assert.ok(e.scienceCautions.some(x=>x.includes('Q12')&&x.includes('open systems')));
assert.ok(e.scienceCautions.some(x=>x.includes('Q15')&&x.includes('kinetic energy')));
const p=e.physicsPreflight;
assert.equal(p.q05.pressurePa,600000);
assert.equal(p.q05.initialVolumeM3,5);
assert.equal(p.q05.finalVolumeM3,20);
assert.equal(p.q05.workByJ,p.q05.pressurePa*(p.q05.finalVolumeM3-p.q05.initialVolumeM3));
assert.equal(p.q05.workByJ,9000000);
assert.equal(p.q07.hotK,600);
assert.equal(p.q07.coldK,300);
assert.equal(p.q07.workPerCycleJ,800);
assert.equal(p.q07.efficiency,1-p.q07.coldK/p.q07.hotK);
assert.equal(p.q07.heatInputPerCycleJ,p.q07.workPerCycleJ/p.q07.efficiency);
assert.equal(p.q07.heatInputPerCycleJ,1600);
const q8=p.q08;
assert.equal(q8.firstHotK,473.15);
assert.equal(q8.firstColdK,273.15);
assert.equal(q8.secondHotK,273.15);
assert.equal(q8.secondColdK,73.15);
const close=(got,want,label,tol=1e-9)=>assert.ok(Math.abs(got-want)<=tol,label+': '+got+' vs '+want);
close(q8.firstEfficiency,1-q8.firstColdK/q8.firstHotK,'first Carnot efficiency');
close(q8.secondEfficiency,1-q8.secondColdK/q8.secondHotK,'second Carnot efficiency');
close(q8.firstOverSecond,q8.firstEfficiency/q8.secondEfficiency,'ratio of first and second efficiencies');
close(q8.firstOverSecond,q8.printedNearestOption,'nearest 0.577',0.001);
assert.equal(p.q10.coolingCOP,5);
assert.equal(p.q10.hotReservoirTemperatureGivenInStem,false);
assert.equal(p.q10.hotReservoirTemperatureAssumedBySourceSolutionK,300);
assert.equal(p.q10.conditionalColdReservoirK,250);
assert.equal(p.q10.numericalAnswerWithoutThDeterminate,false);
assert.equal(p.q10.formula,'T_c=5*T_h/6');
assert.equal(p.q11.hotTempDoubled,true);
assert.equal(p.q11.sourceInventedHotK,200);
assert.equal(p.q11.sourceInventedColdK,100);
assert.equal(p.q11.sourceClaimedFactor,1.5);
assert.equal(p.q11.temperatureRatioDependency,true);
assert.equal(p.q11.universalFactor,false);
const ratio=r=>(1-r/2)/(1-r);
close(ratio(0.5),1.5,'source explanation invented reservoir ratio');
assert.notEqual(ratio(0.5),ratio(0.25),'efficiency scaling factor cannot be universal');
assert.equal(p.q12.openThermodynamicSystemsExist,true);
assert.equal(p.q12.printedOptionsSufficientToDefineThermodynamics,false);
assert.equal(p.q14.isothermalIdealGasDeltaUJ,0);
assert.equal(p.q14.realGasSameTDoesNotEnsureDeltaUZero,true);
assert.equal(p.q15.internalEnergyChangePathIndependent,true);
assert.equal(p.q15.gravitationalPotentialEnergyChangePathIndependent,true);
assert.equal(p.q15.kineticEnergyChangeBetweenMechanicalStatesPathIndependent,true);
assert.equal(p.q15.sourceNeedsSingleBestAnswerRewrite,true);
assert.equal(p.q16.gasConstantJPerMolK,8.314);
assert.equal(p.q16.avogadroPerMol,6.022e23);
close(p.q16.boltzmannJPerK,p.q16.gasConstantJPerMolK/p.q16.avogadroPerMol,'k_B',1e-30);
const u7=led.units.find(u=>u.unit===7),u8=led.units.find(u=>u.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(led.units.reduce((n,u)=>n+u.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,sourceHash);
for(const [id,batch,count] of [
 ['B01','V351',8],['B02','V352',8],['B03','V353',10],['B04','V354',9],
 ['B05','V355',4],['B06','V356',8],['B07','V357',8],['B08','V358',9],
 ['B09','V359',12],['B10','V360',1],['B11','V360',1],['B12','V361',10],
 ['B13','V362',4],['B14','V363',3],['B15','V364',18],
 ['B16','V365',3],['B17','V366',15],['B18','V367',18]
]){
 const b=u8.blocks.find(x=>x.id===id);
 assert.ok(b,'Missing source block '+id);
 assert.equal(b.visibleCount,count);
 assert.equal(b.sourceReviewBatch,batch);
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.exactImportedQuestionCount,0);
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
}
const b18=u8.blocks.find(x=>x.id==='B18');
assert.equal(b18.kind,'end-of-unit');
assert.equal(b18.printedPages,'297');
assert.equal(b18.scanSpread,'23R');
assert.equal(b18.numberingReinspectionStatus,'verified-eighteen-consecutive-numbered-end-of-unit-questions');
for(const k of ['Q10','Q11','Q12','Q15'])assert.ok(b18.reviewNote.includes(k));
for(const id of ['S03','S05','S07','S08','S09','S12','S13']){
 const sc=u8.scenarioSets.find(x=>x.id===id);
 assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(sc.portalScenarioMatchStatus,'not-published');
}
const remaining=['S01','S02','S04','S06','S10','S11'];
const stillPendingGroups=u8.scenarioSets.filter(x=>!x.sourceReviewBatch).map(x=>x.id).sort();
assert.ok(stillPendingGroups.every(x=>remaining.includes(x)),
 'Later source-only scenario batches may clear, never add to, the six pending groups');
for(const id of remaining){
 const sc=u8.scenarioSets.find(x=>x.id===id);
 assert.equal(sc.visibleCount,4);
 if(sc.sourceReviewBatch!==undefined){
  assert.equal(sc.sourceVisualIndexStatus,'visual-indexed-only');
  assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
  assert.equal(sc.portalScenarioMatchStatus,'not-published');
  assert.equal(sc.exactImportedQuestionCount,0);
  assert.equal(sc.scienceKeyQcStatus,'pending');
  assert.equal(sc.teacherApprovalStatus,'pending');
 }
}
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const bankFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const publicIds=new Set();
for(const f of bankFiles)for(const q of json(f).questions){
 assert.ok(!publicIds.has(q.id),'Duplicate independent public MCQ '+q.id);
 publicIds.add(q.id);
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
function csv(line){
 const cols=[];let field='',quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){if(quoted&&line[i+1]==='"'){field+='"';i++}else quoted=!quoted;}
  else if(ch===','&&!quoted){cols.push(field);field='';}
  else field+=ch;
 }
 cols.push(field);assert.equal(quoted,false,'Unclosed original CSV quotation');return cols;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const headers=csv(lines.shift()),idx=Object.fromEntries(headers.map((h,i)=>[h,i]));
assert.equal(headers.length,15);
const rows=new Map(),totals={u7:0,u8Indexed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,signed:0};
for(const line of lines){
 const r=csv(line),id=r[idx.source_id];
 assert.equal(r.length,15,'Malformed source crosswalk '+id);
 assert.ok(!rows.has(id),'Duplicate source ID '+id);
 rows.set(id,r);
 totals.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 totals.linked+=Number(Boolean(r[idx.portal_question_id]));
 totals.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 totals.signed+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7'){
  totals.u7++;assert.equal(r[idx.transcription_status],'visual-indexed');
 }else{
  assert.equal(r[idx.unit],'8');
  if(r[idx.transcription_status]==='visual-indexed'){
   totals.u8Indexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[idx.portal_match_status]));
   assert.ok(r[idx.review_note].includes('not an exact source import'));
  }else{
   totals.u8Pending++;
   assert.equal(r[idx.transcription_status],'not-transcribed');
   assert.equal(r[idx.portal_match_status],'not-audited');
  }
 }
}
assert.equal(rows.size,318);
assert.equal(totals.u7,117);
assert.equal(totals.u8Indexed+totals.u8Pending,201,
 'Unit8 source inventory remains exactly 201 after successor indexing batches');
assert.ok(totals.u8Indexed>=177,'Preserve all 177 original V367 Unit8 source indices');
assert.ok(totals.conceptual>=214,'Preserve all 214 tentative links at the V367 checkpoint');
for(const key of ['exact','linked','keys','signed'])
 assert.equal(totals[key],0,'Publisher source imports/keys/teacher approval remain zero');
let candidates=0;
const ids=new Set();
for(let i=0;i<18;i++){
 const q=e.reviews[i],id='XI-GB-U08-B18-Q'+String(i+1).padStart(3,'0');
 assert.equal(q.sourceId,id);
 assert.ok(!ids.has(id));ids.add(id);
 assert.equal(q.blockId,'B18');
 assert.equal(q.sourceCategory,'end-of-unit');
 assert.equal(q.sourceSlotNumber,i+1);
 assert.equal(q.printedQuestionNumber,i+1);
 assert.equal(q.scan.fileSha256,sourceHash);
 assert.equal(q.scan.printedPage,297);
 assert.equal(q.scan.pdfPage,23);
 assert.equal(q.scan.side,'right');
 assert.equal(q.firstPassSourceStatus,'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
 assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
 for(const candidate of q.candidatePortalIds){
  assert.ok(publicIds.has(candidate),'Candidate not in independent public pilot '+candidate);
  candidates++;
 }
 assert.equal(q.exactImportedMatchConfirmed,false);
 assert.equal(q.answerKeyScientificallyVerified,false);
 assert.equal(q.humanTeacherSignoff,false);
 assert.ok(q.topicSummary.length>40&&q.reviewNote.length>50);
 const r=rows.get(id);assert.ok(r,'Missing source crosswalk '+id);
 assert.equal(r[idx.kind],'end-of-unit');
 assert.equal(r[idx.block_id],'B18');
 assert.equal(r[idx.printed_pages],'297');
 assert.equal(r[idx.scan_spread],'23R');
 assert.equal(r[idx.printed_question_number],String(i+1));
 assert.equal(r[idx.transcription_status],'visual-indexed');
 assert.equal(r[idx.portal_match_status],q.firstPassPortalStatus);
 assert.ok(r[idx.review_note].includes('V367'));
}
assert.equal(ids.size,18);
assert.equal(candidates,13);
const pending=[...rows.values()].filter(r=>r[idx.unit]==='8'&&r[idx.transcription_status]==='not-transcribed');
assert.equal(pending.length,stillPendingGroups.length*4);
assert.ok(pending.length<=24);
assert.deepEqual([...new Set(pending.map(r=>r[idx.block_id]))].sort(),stillPendingGroups);
assert.ok(pending.every(r=>r[idx.kind]==='scenario'));
assert.ok(pending.every(r=>r[idx.review_note].includes('intact four-question')));
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V367 SOURCE QC PASS: 18 textbook-exercise MCQs on p297 / PDF23R; Unit7 117 + Unit8 177 = 294/318 indexed; remaining exactly six intact Unit8 4-MCQ scenario groups (24 positions); 214 tentative conceptual overlaps; invalid Q10/Q11/Q12 and other source-key holds enforced; Grade XI 2364 public pilot MCQs unchanged.');
