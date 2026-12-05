#!/usr/bin/env node
'use strict';
/* V344 read-only Grade XI/IX progress dashboard quality gate.
 * No network, Firebase access, student records, answer keys or academic signoff. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const manifest=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const source=json('quality/master-progress/guidebook-source-blocks-v344.json');
const csv=read('quality/master-progress/guidebook-crosswalk-v344.csv');
const page=read('quality/master-progress/dashboard.html');
const grade=manifest.grades.find(g=>g.grade===11);
const course=catalog.grades.find(g=>g.grade===11);
assert.ok(grade&&course,'Grade XI catalog and manifest must exist');
const released=new Map(course.units.filter(u=>u.unit<=5).map(u=>[u.unit,u.questionBankCount]));
released.set(6,course.units.find(u=>u.unit===6).partialTestBuilderMcqCount);
for(const u of grade.provisionalBrowserPracticeAdditions){
 assert.ok(u.unit>=7&&Number.isInteger(u.liveMcqCount));
 assert.equal(course.units.find(x=>x.unit===u.unit).partialTestBuilderMcqCount,u.liveMcqCount,'Catalog release mismatch Unit '+u.unit);
 released.set(u.unit,u.liveMcqCount);
}
assert.equal(grade.coreReleasedBankMcqCount,[1,2,3,4,5,6].reduce((t,n)=>t+released.get(n),0));
assert.equal(grade.totalPublicBrowserPracticeMcqCount,[...released.values()].reduce((s,n)=>s+n,0));
assert.ok(Number.isInteger(grade.totalPublicBrowserPracticeMcqCount)&&grade.totalPublicBrowserPracticeMcqCount>0,'Released count must come from live manifest rather than hardcoded historic snapshot');
for(const unit of [6,7,8])assert.ok(Number.isInteger(released.get(unit))&&released.get(unit)>0,'Unit '+unit+' should remain active after any sanctioned content expansion');

assert.equal(source.schemaVersion,1);
assert.equal(source.evidenceStatus,'preliminary-visual-tally-partially-rescanned-needs-independent-verification');
assert.equal(source.studentReleasePolicy,'no-publisher-question-import-without-authorization-and-scientific-human-QC');
assert.deepEqual(source.units.map(u=>u.unit),[7,8]);
const correctTallies=new Map([[7,{straight:89,scenario:28,total:117,groups:7,blocks:9}],
                             [8,{straight:149,scenario:52,total:201,groups:13,blocks:18}]]);
const ids=new Set(),details=new Map(),blocks=new Map();
for(const u of source.units){
 const expected=correctTallies.get(u.unit);
 assert.equal(u.sourceBlockAudit,'preliminary-needs-second-review');
 assert.equal(u.grade,11);
 assert.ok(u.sourceFilename.endsWith('.pdf'));
 const straight=u.blocks.reduce((n,b)=>n+b.visibleCount,0),
  scenario=u.scenarioSets.reduce((n,s)=>n+s.visibleCount,0);
 assert.equal(straight,expected.straight);assert.equal(scenario,expected.scenario);assert.equal(straight+scenario,expected.total);
 assert.equal(u.categoryTally.total,expected.total);
 assert.equal(u.categoryTally.scenario,expected.scenario);
 assert.equal(u.categoryTally.straightIncludingEndUnit,expected.straight);
 assert.equal(u.blocks.length,expected.blocks);
 assert.equal(u.scenarioSets.length,expected.groups);
 for(const b of u.blocks){
  assert.ok(/^B\d\d$/.test(b.id)&&Number.isInteger(b.visibleCount)&&b.visibleCount>0);
  assert.ok(['straight','end-of-unit'].includes(b.kind));
  assert.ok(b.topic&&b.printedPages&&b.scanSpread);
  if(b.visiblePrintedNumbers)assert.equal(new Set(b.visiblePrintedNumbers).size,b.visibleCount);
  for(let i=1;i<=b.visibleCount;i++){
   const id='XI-GB-U'+String(u.unit).padStart(2,'0')+'-'+b.id+'-Q'+String(i).padStart(3,'0');
   assert.ok(!ids.has(id));ids.add(id);
   details.set(id,{unit:u.unit,kind:b.kind,block:b.id,printed:String(b.visiblePrintedNumbers?.[i-1]??i)});
  }
 }
 for(const s of u.scenarioSets){
  assert.ok(/^S\d\d$/.test(s.id)&&s.visibleCount===4&&s.printedPages&&s.scanSpread,'Guidebook scenario requires exactly four linked questions');
  for(let i=1;i<=4;i++){
   const id='XI-GB-U'+String(u.unit).padStart(2,'0')+'-'+s.id+'-Q'+String(i).padStart(2,'0');
   assert.ok(!ids.has(id));ids.add(id);
   details.set(id,{unit:u.unit,kind:'scenario',block:s.id,printed:String(i)});
  }
 }
 blocks.set(u.unit,{straight,scenario});
}
assert.equal(ids.size,318,'Every visible question slot must have exactly one stable ID');
// Crosswalk intentionally stores question locator fields only, not copyrighted question text/answers.
function parseCsv(line){
 const fields=[];let value='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++}else quoted=!quoted;}
  else if(c===','&&!quoted){fields.push(value);value='';}else value+=c;
 }
 fields.push(value);assert.equal(quoted,false,'unclosed CSV quote');return fields;
}
const lines=csv.trimEnd().replace(/\r/g,'').split('\n');
const fields=parseCsv(lines.shift()),idx=Object.fromEntries(fields.map((f,i)=>[f,i]));
const required=['source_id','grade','unit','kind','block_id','topic_or_scenario','printed_pages','scan_spread','printed_question_number','transcription_status','portal_match_status','portal_question_id','answer_qc_status','teacher_signoff_status','review_note'];
assert.deepEqual(fields,required,'Source crosswalk has a stable schema');
const seen=new Set(),unitCounts=new Map(),unmatched=new Map();let visuallyIndexed=0;
for(const line of lines){
 const row=parseCsv(line);assert.equal(row.length,fields.length,'Malformed source CSV row');
 const id=row[idx.source_id],known=details.get(id);
 assert.ok(known,'Crosswalk source ID must exist in the scanned-block ledger: '+id);
 assert.ok(!seen.has(id),'Duplicate guidebook slot: '+id);seen.add(id);
 const u=Number(row[idx.unit]);
 assert.equal(u,known.unit);assert.equal(Number(row[idx.grade]),11);
 assert.equal(row[idx.kind],known.kind);assert.equal(row[idx.block_id],known.block);
 assert.equal(row[idx.printed_question_number],known.printed);
 const transcription=row[idx.transcription_status],match=row[idx.portal_match_status];
 assert.ok(['not-transcribed','visual-indexed'].includes(transcription),'Unknown source review status');
 if(transcription==='not-transcribed'){
  assert.equal(match,'not-audited','Unaudited source may not claim a portal match');
 }else{
  visuallyIndexed++;
  assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(match),'First-pass review is not exact, certified publisher import');
 }
 assert.notEqual(match,'verified-exact','No unverified exact source import is allowed');
 assert.equal(row[idx.portal_question_id],'','Do not guess a portal ID');
 assert.equal(row[idx.answer_qc_status],'not-reviewed','No academic review was conducted on these source slots');
 assert.equal(row[idx.teacher_signoff_status],'not-signed','No human teacher certification was given');
 unitCounts.set(u,(unitCounts.get(u)||0)+1);
 unmatched.set(u,(unmatched.get(u)||0)+1);
}
assert.equal(seen.size,ids.size,'Some guidebook source IDs were lost');
assert.deepEqual([...unitCounts].sort((a,b)=>a[0]-b[0]),[[7,117],[8,201]]);
assert.deepEqual([...unmatched].sort((a,b)=>a[0]-b[0]),[[7,117],[8,201]]);
const m7=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===7);
const m8=grade.provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
assert.equal(m7.originalNbfEndExerciseStillHeld,34);
assert.equal(m7.sourceTopicMcqRemainingHeldCount,240-m7.liveMcqCount);
assert.equal(m8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(m8.independentTeacherAlternativesHeldCount,14);
for(const m of [m7,m8]){
 assert.equal(m.schoolScoredEligible,false);
 assert.equal(m.cloudResultSaving,false);
 assert.equal(m.individualSloVerifiedCount,0);
 assert.equal(m.officialSummativeCountCertified,0);
}
assert.ok(page.includes('Master Production Dashboard'));
assert.ok(page.includes('../../question-bank/manifest.json')&&page.includes('../../portal/learning-catalog.json'));
assert.ok(page.includes('./guidebook-source-blocks-v344.json')&&page.includes('./guidebook-crosswalk-v344.csv'));
assert.ok(page.includes('Source count ≠ imported count'));
assert.ok(page.includes('Grade IX'));
assert.ok(page.includes('not audited'));
assert.ok(page.includes('Not connected'));
assert.ok(page.includes('for(let i=0;i<4;i++)addCell(tr,'));
assert.equal((page.match(/<script\s+src=/g)||[]).length,1,'Dashboard should load exactly one approved sitewide print source');
assert.ok(page.includes('src="../../shared/sitewide-science-print-v112.js?v=112"'),'Dashboard must keep trusted sitewide print/science formatting loader');
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/i.test(page),'This editorial dashboard must never read or write private learner data');
console.log('V344 STATIC PASS: Grade XI '+grade.totalPublicBrowserPracticeMcqCount+' manifest-derived MCQs, 318 corrected preliminary guidebook source slots, '+visuallyIndexed+' first-pass visual indices, zero false imported IDs and no student data or human approval.');
