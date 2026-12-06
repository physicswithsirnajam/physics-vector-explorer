#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V350: seven separate guidebook source scenario groups, exactly four linked MCQs
 * each; neither an authorized publisher import nor student-scored practice release. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const evidence=json('quality/master-progress/v350-u7-seven-scenarios-28-firstpass.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grades=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
const older=[
 json('quality/master-progress/v345-u7-p223-firstpass-13.json'),
 json('quality/master-progress/v346-u7-polycrystalline-11-firstpass.json'),
 json('quality/master-progress/v347-u7-amorphous-lattice-14-firstpass.json'),
 json('quality/master-progress/v348-u7-elasticity22-firstpass.json'),
 json('quality/master-progress/v349-u7-remaining29-firstpass.json')
];
assert.equal(evidence.schemaVersion,1);
assert.equal(evidence.batchId,'V350-U07-S01-S07-28');
assert.equal(evidence.groupCount,7);assert.equal(evidence.groupSize,4);
assert.equal(evidence.reviews.length,28);
assert.deepEqual(evidence.count,{
 reviewed:28,conceptualCandidates:21,noIdenticalStemObserved:7,
 exactImportedMatches:0,humanApproved:0,linkedPortalScenarioMatches:0
});
const unit7=ledger.units.find(u=>u.unit===7),unit8=ledger.units.find(u=>u.unit===8);
assert.equal(unit7.categoryTally.total,117);
assert.equal(unit7.categoryTally.straightIncludingEndUnit,89);
assert.equal(unit7.categoryTally.scenario,28);
assert.equal(unit8.categoryTally.total,201);
assert.equal(ledger.units.reduce((sum,u)=>sum+u.categoryTally.total,0),318);
assert.equal(unit7.localSourceSha256,'b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a');
assert.ok(unit7.scenarioGroupReview.includes('not published scenarios'));
assert.equal(unit7.scenarioSets.length,7);
const publishedUnit7=grades.provisionalBrowserPracticeAdditions.find(u=>u.unit===7);
const publishedUnit8=grades.provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
assert.equal(publishedUnit7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(publishedUnit7.scenarioGroupCount,0,
 'A guidebook SOURCE scenario must not automatically become a published student scenario');
assert.equal(publishedUnit7.verifiedSharedStimulusCount,0);
assert.equal(publishedUnit8.scenarioGroupCount,u8Live.groups);
for(const u of [publishedUnit7,publishedUnit8]){
 assert.equal(u.schoolScoredEligible,false);
 assert.equal(u.cloudResultSaving,false);
 assert.equal(u.individualSloVerifiedCount,0);
 assert.equal(u.officialSummativeCountCertified,0);
}
assert.equal(publishedUnit7.originalNbfEndExerciseStillHeld,34);
assert.equal(publishedUnit7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(publishedUnit8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(publishedUnit8.independentTeacherAlternativesHeldCount,14);
assert.equal(grades.totalPublicBrowserPracticeMcqCount,
 grades.coreReleasedBankMcqCount+grades.provisionalBrowserPracticeAdditions.reduce((n,u)=>n+u.liveMcqCount,0));
const portalIds=new Set();
for(const p of [
 'question-bank/grade-11/unit-07-v303-first30-staged-review.json',
 'question-bank/grade-11/unit-07-v308-next12-staged-review.json',
 'question-bank/grade-11/unit-07-v318-next12-original-source-staged.json'
])for(const q of json(p).questions){
 assert.ok(!portalIds.has(q.id),'Duplicate portal Unit7 ID '+q.id);portalIds.add(q.id);
}
assert.equal(portalIds.size,54);
const prior=new Map(older.flatMap(d=>d.reviews.map(q=>[q.sourceId,q])));
assert.equal(prior.size,89);
const review=new Map(evidence.reviews.map(q=>[q.sourceId,q]));
assert.equal(review.size,28);
const groups=new Map(evidence.scenarios.map(g=>[g.scenarioId,g]));
assert.equal(groups.size,7);
let links=0;
const printLocations=[
 ['S01',[225,225,225,225],[4,4,4,4],['right','right','right','right']],
 ['S02',[225,225,226,226],[4,4,5,5],['right','right','left','left']],
 ['S03',[226,226,226,226],[5,5,5,5],['left','left','left','left']],
 ['S04',[232,232,232,232],[9,9,9,9],['left','left','left','left']],
 ['S05',[233,233,233,233],[9,9,9,9],['right','right','right','right']],
 ['S06',[239,240,240,240],[12,13,13,13],['right','left','left','left']],
 ['S07',[240,240,240,240],[13,13,13,13],['left','left','left','left']]
];
for(const [scenario,printed,pdf,sides] of printLocations){
 const group=groups.get(scenario),raw=unit7.scenarioSets.find(x=>x.id===scenario);
 assert.ok(group&&raw,'Missing original four-question stimulus '+scenario);
 assert.equal(group.visibleCount,4);
 assert.equal(group.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(raw.visibleCount,4);assert.equal(raw.reviewBatch,'V350');
 assert.equal(raw.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(raw.portalScenarioMatchStatus,'not-published');
 assert.equal(raw.answerKeyScienceQC,'pending');
 assert.equal(raw.humanTeacherSignoff,'pending');
 for(let n=1;n<=4;n++){
  const id='XI-GB-U07-'+scenario+'-Q'+String(n).padStart(2,'0');
  const q=review.get(id);
  assert.ok(q&&!prior.has(id),'Missing/new duplicate source MCQ '+id);
  assert.equal(q.scenarioId,scenario);
  assert.equal(q.questionWithinScenario,n);
  assert.equal(q.scenarioQuestionCount,4);
  assert.equal(q.scan.pdfPage,pdf[n-1]);
  assert.equal(q.scan.printedPage,printed[n-1]);
  assert.equal(q.scan.side,sides[n-1]);
  assert.equal(q.scan.fileSha256,unit7.localSourceSha256);
  assert.equal(q.sourceCategory,'scenario');
  assert.equal(q.firstPassSourceStatus,'visual-indexed');
  assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(q.firstPassPortalStatus));
  assert.equal(q.candidatePortalIds.length,q.firstPassPortalStatus==='conceptual-candidate'?1:0);
  for(const id of q.candidatePortalIds)assert.ok(portalIds.has(id),'Unknown released Unit7 conceptual candidate '+id);
  links+=q.candidatePortalIds.length;
  assert.ok(q.topicSummary.length>20&&q.reviewNote.length>35);
  assert.equal(q.exactImportedMatchConfirmed,false);
  assert.equal(q.linkedPortalScenarioConfirmed,false);
  assert.equal(q.answerKeyScientificallyVerified,false);
  assert.equal(q.humanTeacherSignoff,false);
 }
}
assert.equal(links,21);
assert.ok(groups.get('S02').scienceReviewFlags.some(x=>x.includes('Farman')&&x.includes('Rehman')));
assert.ok(groups.get('S05').scienceReviewFlags.some(x=>x.includes('yield point')));
assert.ok(groups.get('S06').scienceReviewFlags.some(x=>x.includes('Double energy')));
function near(actual,expected,label){
 assert.ok(Math.abs(actual-expected)<=Math.max(1e-12,1e-10*Math.abs(expected)),
  label+': expected '+expected+', obtained '+actual);
}
// Independently derive explicitly printed scenario values; this is arithmetic
// preflight ONLY, not a publisher answer-key or official assessment signoff.
near(2.0e11/1.2e11,5/3,'S04 copper:steel extension and area scaling');
near(10/0.20,50,'S06 spring stiffness N/m');
near(0.5*(10/0.20)*(0.15**2),0.5625,'S06 energy J');
near((0.10/0.20)**2,0.25,'S06 energy ratio');
near(20/0.10,200,'S07 graph spring stiffness N/m');
near(0.5*20*0.10,1.0,'S07 force–extension triangle energy J');
near((0.20/0.10)**2,4,'S07 doubled extension energy ratio');
function csvParse(line){
 let a=[],v='',q=false;
 for(let i=0;i<line.length;i++){
  let c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){v+='"';i++}else q=!q;}
  else if(c===','&&!q){a.push(v);v='';}else v+=c;
 }
 a.push(v);assert.equal(q,false,'Unclosed source CSV quote');return a;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const cols=csvParse(lines.shift()),ix=Object.fromEntries(cols.map((x,i)=>[x,i]));
assert.equal(cols.length,15);
const seen=new Set(),state={previous:0,scenario:0,unit8Pending:0,unit8Indexed:0,conceptual:0,imported:0};
const perGroup=new Map();
for(const line of lines){
 const r=csvParse(line),id=r[ix.source_id],p=prior.get(id),q=review.get(id);
 assert.equal(r.length,15);
 assert.ok(!seen.has(id),'Crosswalk duplicate '+id);seen.add(id);
 assert.equal(r[ix.portal_question_id],'','No direct imported guidebook question can be inferred from concept overlap');
 assert.equal(r[ix.answer_qc_status],'not-reviewed');
 assert.equal(r[ix.teacher_signoff_status],'not-signed');
 if(p){
  state.previous++;
  assert.equal(r[ix.transcription_status],'visual-indexed');
  assert.equal(r[ix.portal_match_status],p.firstPassPortalStatus);
 }else if(q){
  state.scenario++;
  assert.equal(r[ix.grade],'11');assert.equal(r[ix.unit],'7');
  assert.equal(r[ix.kind],'scenario');assert.equal(r[ix.block_id],q.scenarioId);
  assert.equal(r[ix.printed_pages],String(q.scan.printedPage));
  assert.equal(r[ix.scan_spread],String(q.scan.pdfPage)+(q.scan.side==='right'?'R':'L'));
  assert.equal(r[ix.printed_question_number],String(q.questionWithinScenario));
  assert.equal(r[ix.transcription_status],'visual-indexed');
  assert.equal(r[ix.portal_match_status],q.firstPassPortalStatus);
  assert.ok(r[ix.review_note].includes('V350')&&r[ix.review_note].includes('linked stimulus'));
  assert.ok(r[ix.review_note].includes('not an exact source import'));
  perGroup.set(q.scenarioId,(perGroup.get(q.scenarioId)||0)+1);
 }else{
  assert.equal(r[ix.unit],'8','All Unit7 source questions must be visually indexed');
  if(r[ix.transcription_status]==='visual-indexed'){
   state.unit8Indexed++;
   assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[ix.portal_match_status]),
    'Future indexed Unit8 source row is not an exact publisher import');
   assert.ok(r[ix.review_note].includes('not an exact source import'),
    'Indexed Unit8 rows must retain distinct source/portal identity');
  }else{
   state.unit8Pending++;
   assert.equal(r[ix.transcription_status],'not-transcribed');
   assert.equal(r[ix.portal_match_status],'not-audited');
  }
 }
 state.conceptual+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 state.imported+=Number(r[ix.portal_match_status]==='verified-exact');
}
assert.equal(seen.size,318);
assert.equal(state.previous,89);
assert.equal(state.scenario,28);
assert.equal(state.unit8Pending+state.unit8Indexed,201);
assert.ok(state.conceptual>=80,'Historical 80 Unit7 tentative conceptual matches remain');
assert.equal(state.imported,0,'No unverified publisher imports permitted');
assert.equal(perGroup.size,7);
for(const [k,n] of perGroup)assert.equal(n,4,'Truncated source scenario '+k);
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('First-pass visual index: '));
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V350 SOURCE QC PASS: all Unit7 117/117 source MCQs visually indexed (89 straight/end-unit + 7 intact four-MCQ scenarios), 80 tentative conceptual links, 0 imported/signed-off scenarios, Unit8 201 initial source slots remain pending, 318 total source IDs; source-only arithmetic preflight and academic holds intact.');
