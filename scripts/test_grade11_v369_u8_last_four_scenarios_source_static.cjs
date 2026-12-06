#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V369 completes FIRST PASS VISUAL SOURCE INDEX ONLY, not source key approval.
 * No original publisher questions, options, graphics or answer tables are released. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const ev=json('quality/master-progress/v369-u8-last-four-scenarios-sixteen-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const hash='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
const close=(value,expected,reason,tol=1e-9)=>assert.ok(Math.abs(value-expected)<=tol,reason+': '+value+' != '+expected);
assert.equal(ev.schemaVersion,1);
assert.equal(ev.batchId,'V369-U08-S04-S06-S10-S11-16');
assert.deepEqual(ev.count,{reviewed:16,scenarioReviewed:16,scenarioGroupCount:4,
 conceptualCandidates:15,noIdenticalStemObserved:1,exactImportedMatches:0,
 linkedPortalScenarioMatches:0,sourceAnswerKeysVerified:0,humanApproved:0});
assert.equal(ev.reviews.length,16);
assert.equal(ev.scannedGroups.length,4);
const locators=[
 {id:'S04',page:268,pdf:9,side:'left',scan:'9L',key:['c','b','c','b']},
 {id:'S06',page:277,pdf:13,side:'right',scan:'13R',key:['d','b','c','a']},
 {id:'S10',page:288,pdf:19,side:'left',scan:'19L',key:['b','a','a','c']},
 {id:'S11',page:289,pdf:19,side:'right',scan:'19R',key:['c','b','b','b']}
];
for(const v of locators){
 const group=ev.scannedGroups.find(x=>x.blockId===v.id);
 assert.ok(group,'Missing original source group '+v.id);
 assert.equal(group.printedPage,v.page);
 assert.equal(group.pdfPage,v.pdf);
 assert.equal(group.side,v.side);
 assert.equal(group.sourceCount,4);
 assert.equal(group.sharedStimulus,true);
 assert.equal(group.sourceAnswerStripPresent,true);
 assert.equal(group.verifiedIndependentPortalLinkedScenario,false);
 assert.deepEqual(ev.observedPublisherAnswerLetters[v.id],v.key);
}
assert.equal(ev.observedPublisherAnswerLetters.publisherKeysScientificallyVerified,false);
const flags=ev.criticalScienceHolds;
for(const [id,num,part] of [
 ['S04',1,'LNG'],['S04',2,'movable'],
 ['S06',2,'open control'],['S06',3,'separate'],
 ['S06',4,'Cp>Cv'],['S10',4,'strictly'],
 ['S11',2,'74.4']
]){
 assert.ok(flags.some(f=>f.blockId===id&&f.printedQuestionNumber===num&&f.issue.includes(part)),
 'Missing physics/source-quality hold for '+id+' Q'+num);
}
const m=ev.physicsPreflight;
const a=m.S04;
assert.equal(a.gasPhaseModelMustBeCorrected,true);
assert.equal(a.initialPressureMPa,2.5);
assert.equal(a.initialVolumeL,15);
assert.equal(a.newVolumeBoyleL,10);
close(a.finalPressureBoyleMPa,a.initialPressureMPa*a.initialVolumeL/a.newVolumeBoyleL,'S04 Boyle pressure');
assert.equal(a.finalPressureBoyleMPa,3.75);
assert.equal(a.initialTemperatureRoundedK,300);
assert.equal(a.hotTemperatureRoundedK,330);
close(a.finalVolumeConstantPressureL,15*330/300,'S04 Charles volume');
assert.equal(a.finalVolumeConstantPressureL,16.5);
close(a.finalPressureConstantVolumeMPa,2.5*330/300,'S04 heated rigid-gas pressure');
assert.equal(a.finalPressureConstantVolumeMPa,2.75);
assert.equal(a.doubledCelsiusTemperatureC,54);
assert.equal(a.doubledCelsiusTemperatureRoundedK,327);
close(a.pressureAfterCelsiusDoublingMPa,2.5*327/300,'S04 27->54C pressure');
close(a.pressureIncreasePercent,9,'S04 27->54C pressure rise');
const b=m.S06;
assert.equal(b.sourceSealedButValveVents,true);
assert.equal(b.sourceActuallyOpenIfSteamVents,true);
assert.equal(b.fixedVolumeBoundaryWorkJ,0);
assert.equal(b.heatInputStatedJ,800);
assert.equal(b.energyEscapingThroughValveStatedJ,200);
assert.equal(b.conditionalClosedSystemDeltaUJ,600);
assert.equal(b.sourceValveLossCannotAutomaticallyBeHeatOnly,true);
assert.equal(b.separateIsobaricHypotheticalNetHeatJ,600);
assert.equal(b.separateIsobaricWorkByJ,150);
assert.equal(b.separateIsobaricDeltaUJ,450);
assert.equal(b.sameMolesHeatCapacityRelation,'C_p>C_v');
assert.equal(b.isochoricTemperatureRiseLargerAssumingEqualQAndN,true);
const c=m.S10;
assert.equal(c.hotKelvin,400);
assert.equal(c.coldKelvin,300);
close(c.carnotEfficiency,1-c.coldKelvin/c.hotKelvin,'S10 Carnot eta');
assert.equal(c.carnotEfficiency,0.25);
assert.equal(c.receivedHeatJ,800);
assert.equal(c.workOutJ,c.carnotEfficiency*c.receivedHeatJ);
assert.equal(c.workOutJ,200);
assert.equal(c.heatRejectedJ,c.receivedHeatJ-c.workOutJ);
assert.equal(c.heatRejectedJ,600);
assert.equal(c.irreversibleEfficiencyStrictlyLessThanCarnot,true);
const d=m.S11;
assert.equal(d.hotCelsius,900);
assert.equal(d.coldCelsius,27);
assert.equal(d.hotKelvin,1173.15);
assert.equal(d.coldKelvin,300.15);
close(d.carnotUpperBoundEfficiency,1-d.coldKelvin/d.hotKelvin,'S11 Carnot bound');
close(d.carnotUpperBoundEfficiency*100,74.415,'S11 74.4 percent rounding',0.02);
assert.equal(d.heatReceivedJ,1000);
assert.equal(d.workOutJ,250);
assert.equal(d.heatRejectedJ,d.heatReceivedJ-d.workOutJ);
assert.equal(d.heatRejectedJ,750);
assert.equal(d.hotReservoirHeldFixedForSummerComparison,true);
assert.equal(d.ambientIncreaseReducesCarnotBound,true);
assert.ok(ev.scienceCautions.some(x=>x.includes('S04')&&x.includes('cryogenically')));
assert.ok(ev.scienceCautions.some(x=>x.includes('S06')&&x.includes('enthalpy')));
assert.ok(ev.scienceCautions.some(x=>x.includes('S10 Q4')&&x.includes('strictly')));
assert.ok(ev.scienceCautions.some(x=>x.includes('S11 Q2')&&x.includes('real CNG')));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(ledger.units.reduce((n,x)=>n+x.categoryTally.total,0),318);
assert.equal(u8.localSourceSha256,hash);
const expectedBlocks=[8,8,10,9,4,8,8,9,12,1,1,10,4,3,18,3,15,18];
assert.equal(u8.blocks.length,18);
for(let i=0;i<18;i++){
 const block=u8.blocks.find(x=>x.id==='B'+String(i+1).padStart(2,'0'));
 assert.ok(block,'Missing original source block '+(i+1));
 assert.equal(block.visibleCount,expectedBlocks[i]);
 assert.equal(block.sourceVisualIndexStatus,'visual-indexed-only');
 assert.ok(/^V3\d{2}$/.test(block.sourceReviewBatch));
 assert.equal(block.exactImportedQuestionCount,0);
 assert.equal(block.scienceKeyQcStatus,'pending');
 assert.equal(block.teacherApprovalStatus,'pending');
}
assert.equal(u8.scenarioSets.length,13);
for(let i=1;i<=13;i++){
 const id='S'+String(i).padStart(2,'0');
 const sc=u8.scenarioSets.find(x=>x.id===id);
 assert.ok(sc,'Missing original scenario '+id);
 assert.equal(sc.visibleCount,4);
 assert.equal(sc.sourceVisualIndexStatus,'visual-indexed-only');
 assert.ok(/^V3\d{2}$/.test(sc.sourceReviewBatch));
 assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(sc.portalScenarioMatchStatus,'not-published');
 assert.equal(sc.exactImportedQuestionCount,0);
 assert.equal(sc.scienceKeyQcStatus,'pending');
 assert.equal(sc.teacherApprovalStatus,'pending');
}
for(const v of locators){
 const sc=u8.scenarioSets.find(x=>x.id===v.id);
 assert.equal(sc.printedPages,String(v.page));
 assert.equal(sc.scanSpread,v.scan);
 assert.equal(sc.sourceReviewBatch,'V369');
 assert.ok(sc.reviewNote.length>100);
}
const s02=u8.scenarioSets.find(x=>x.id==='S02');
assert.equal(s02.printedPages,'260');
assert.equal(s02.scanSpread,'5L');
assert.equal(s02.sourceAnswerExplanationPrintedPages,'261');
assert.equal(s02.sourceAnswerExplanationScanSpread,'5R');
assert.deepEqual(u8.blocks.find(x=>x.id==='B06').missingPrintedNumbersVerified,[7,9]);
assert.deepEqual(u8.blocks.find(x=>x.id==='B07').missingPrintedNumbersVerified,[2,6,7]);
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const published=new Set();
for(const file of publicFiles)for(const q of json(file).questions){
 assert.ok(!published.has(q.id),'Duplicate independent student practice '+q.id);
 published.add(q.id);
}
assert.equal(published.size,60);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p7.scenarioGroupCount,0);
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
 const out=[];let field='',quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'){if(quoted&&line[i+1]==='"'){field+='"';i++}else quoted=!quoted;}
  else if(ch===','&&!quoted){out.push(field);field='';}
  else field+=ch;
 }
 out.push(field);assert.equal(quoted,false,'Malformed source CSV quoted cell');return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=csv(lines.shift()),ix=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const rows=new Map(),totals={u7Indexed:0,u8Indexed:0,u8Pending:0,conceptual:0,exact:0,linked:0,keys:0,signoffs:0};
for(const line of lines){
 const r=csv(line),id=r[ix.source_id];
 assert.equal(r.length,15,'Original source CSV row must have 15 fields: '+id);
 assert.ok(!rows.has(id),'Duplicate source ID '+id);rows.set(id,r);
 totals.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 totals.linked+=Number(!!r[ix.portal_question_id]);
 totals.keys+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 totals.signoffs+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 assert.equal(r[ix.transcription_status],'visual-indexed','All 318 preliminary slots must be visually indexed: '+id);
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]));
 if(r[ix.unit]==='7'){
  totals.u7Indexed++;
  assert.ok(/not an exact|further QC required/.test(r[ix.review_note]),
   'Historical Unit7 evidence must keep its original no-exact-import safeguards');
 }else{
  assert.equal(r[ix.unit],'8');
  totals.u8Indexed++;
  assert.ok(r[ix.review_note].includes('not an exact source import'));
 }
}
assert.equal(rows.size,318);
assert.deepEqual(totals,{u7Indexed:117,u8Indexed:201,u8Pending:0,conceptual:236,
 exact:0,linked:0,keys:0,signoffs:0});
assert.equal(evidenceCheck(),16);
function evidenceCheck(){
 let links=0;
 const ids=new Set();
 for(const q of ev.reviews){
  assert.ok(!ids.has(q.sourceId),'Repeated original V369 source ID '+q.sourceId);ids.add(q.sourceId);
  const loc=locators.find(v=>v.id===q.blockId);
  assert.ok(loc,'Source review refers to an unknown scenario '+q.sourceId);
  assert.equal(q.sourceCategory,'scenario');
  assert.equal(q.scan.fileSha256,hash);
  assert.equal(q.scan.printedPage,loc.page);
  assert.equal(q.scan.pdfPage,loc.pdf);
  assert.equal(q.scan.side,loc.side);
  assert.equal(q.firstPassSourceStatus,'visual-indexed');
  assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
  assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
  for(const candidate of q.candidatePortalIds){
   assert.ok(published.has(candidate),'Nonexistent independent Unit8 conceptual candidate '+candidate);
   links++;
  }
  assert.equal(q.exactImportedMatchConfirmed,false);
  assert.equal(q.linkedPortalScenarioConfirmed,false);
  assert.equal(q.answerKeyScientificallyVerified,false);
  assert.equal(q.humanTeacherSignoff,false);
  assert.ok(q.topicSummary.length>45&&q.reviewNote.length>70);
  const row=rows.get(q.sourceId);assert.ok(row,'No source row '+q.sourceId);
  assert.equal(row[ix.unit],'8');
  assert.equal(row[ix.kind],'scenario');
  assert.equal(row[ix.block_id],q.blockId);
  assert.equal(row[ix.printed_pages],String(loc.page));
  assert.equal(row[ix.scan_spread],loc.scan);
  assert.equal(row[ix.printed_question_number],String(q.printedQuestionNumber));
  assert.equal(row[ix.transcription_status],'visual-indexed');
  assert.equal(row[ix.portal_match_status],q.firstPassPortalStatus);
  assert.ok(row[ix.review_note].includes('V369'));
 }
 assert.equal(links,15);
 assert.equal(ev.reviews.length,16);
 for(const loc of locators)
  for(let n=1;n<=4;n++)assert.ok(ids.has('XI-GB-U08-'+loc.id+'-Q'+String(n).padStart(2,'0')));
 return ids.size;
}
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V369 SOURCE QC PASS: preliminary visual-index crosswalk 318/318 (Unit7 117+Unit8 201), 0 visual slots pending, all 13 intact 4-item original Unit8 source scenarios, 236 tentative conceptual links. LNG phase and venting pressure-cooker physics held; S04 gas-law / S06 First Law / S10 Carnot / S11 car engine arithmetic checked. Exact publisher imports/approved keys/teacher signoffs zero; existing 2364 provisional independent public MCQs unchanged.');
