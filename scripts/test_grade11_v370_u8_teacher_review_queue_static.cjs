#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V370 teacher science review queue is evidence and a BLOCK list only:
 * NO approval, auto-fix, publisher source import or student result storage. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const queue=json('quality/master-progress/v370-u8-teacher-science-priority-queue.json');
const guide=read('quality/master-progress/v370-u8-teacher-science-review-guide.md');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(x=>x.grade===11);
const sha='343d17c7e6a6ec5991bc786fb6276c3df6e95bf2d27e8cf887cd9540682709e3';
assert.equal(queue.schemaVersion,1);
assert.equal(queue.batchId,'V370-U08-TEACHER-SCIENCE-QUEUE');
assert.equal(queue.sourceSourceCount,318);
assert.equal(queue.unit7VisualIndexCount,117);
assert.equal(queue.unit8VisualIndexCount,201);
assert.equal(queue.currentPublicProvisionalGrade11McqCount,2364);
assert.equal(queue.currentPublicProvisionalUnit8McqCount,60);
assert.equal(queue.queueCount,34);
assert.deepEqual(queue.countByPriority,{P0:22,P1:12});
assert.equal(queue.issues.length,34);
assert.equal(queue.approvalPolicy.sourceKeyCertification,'qualified-human-teacher-required');
assert.equal(queue.approvalPolicy.officialSloAndCognitiveCertification,'verify-against-current-official-FBISE-assessment-framework');
assert.equal(queue.approvalPolicy.sourceReproduction,'rights-clearance-required-for-any-quoted-publisher-original');
for(const k of ['schoolScoredEligibility','automaticPublication','automaticAnswerKeyRewriting','automaticHumanSignoff','studentResultCloudWrite'])
 assert.equal(queue.approvalPolicy[k],false,'Do not auto-enable '+k);
assert.ok(queue.teacherDecisionProtocol.length>=5);
assert.ok(queue.teacherDecisionProtocol.some(s=>s.includes('REWRITE-INDEPENDENTLY')));
assert.ok(queue.teacherDecisionProtocol.some(s=>s.includes('summative/theory SLO')));
assert.ok(queue.teacherDecisionProtocol.some(s=>s.includes('permissions')));
assert.ok(guide.includes('teacher review required'));
assert.ok(guide.includes('not an approved question bank'));
assert.ok(guide.includes('FBISE summative versus formative/PBA SLO'));
const sourceUnits=ledger.units;
assert.equal(sourceUnits.find(u=>u.unit===7).categoryTally.total,117);
const u8=sourceUnits.find(u=>u.unit===8);
assert.equal(u8.categoryTally.total,201);
assert.equal(u8.localSourceSha256,sha);
assert.equal(sourceUnits.reduce((s,u)=>s+u.categoryTally.total,0),318);
assert.equal(u8.blocks.length,18);
assert.equal(u8.scenarioSets.length,13);
for(const b of u8.blocks){
 assert.equal(b.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(b.scienceKeyQcStatus,'pending');
 assert.equal(b.teacherApprovalStatus,'pending');
 assert.equal(b.exactImportedQuestionCount,0);
}
for(const s of u8.scenarioSets){
 assert.equal(s.visibleCount,4);
 assert.equal(s.sourceVisualIndexStatus,'visual-indexed-only');
 assert.equal(s.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(s.portalScenarioMatchStatus,'not-published');
 assert.equal(s.scienceKeyQcStatus,'pending');
 assert.equal(s.teacherApprovalStatus,'pending');
 assert.equal(s.exactImportedQuestionCount,0);
}
function csv(line){
 const a=[];let value='',quote=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quote&&line[i+1]==='"'){value+='"';i++}else quote=!quote;}
  else if(c===','&&!quote){a.push(value);value='';}
  else value+=c;
 }
 a.push(value);assert.equal(quote,false,'Unclosed CSV source quoted field');return a;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=csv(lines.shift()),idx=Object.fromEntries(header.map((v,i)=>[v,i]));
assert.equal(header.length,15);
const rows=new Map(),totals={u7:0,u8:0,conceptual:0,exact:0,linked:0,keys:0,signoffs:0};
for(const line of lines){
 const r=csv(line),id=r[idx.source_id];
 assert.equal(r.length,15,'Every source row must retain exactly 15 fields');
 assert.ok(!rows.has(id),'Duplicate source ID '+id);rows.set(id,r);
 assert.equal(r[idx.transcription_status],'visual-indexed');
 assert.ok(['conceptual-candidate','no-identical-stem-observed'].includes(r[idx.portal_match_status]));
 totals.conceptual+=Number(r[idx.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(r[idx.portal_match_status]==='verified-exact');
 totals.linked+=Number(Boolean(r[idx.portal_question_id]));
 totals.keys+=Number(r[idx.answer_qc_status]!=='not-reviewed');
 totals.signoffs+=Number(r[idx.teacher_signoff_status]!=='not-signed');
 if(r[idx.unit]==='7')totals.u7++;
 else {assert.equal(r[idx.unit],'8');totals.u8++;}
}
assert.equal(rows.size,318);
assert.deepEqual(totals,{u7:117,u8:201,conceptual:236,exact:0,linked:0,keys:0,signoffs:0});
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
];
const published=new Set();
for(const f of publicFiles)for(const q of json(f).questions){
 assert.ok(!published.has(q.id),'Existing independent public practice IDs must remain distinct '+q.id);
 published.add(q.id);
}
assert.equal(published.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const pub7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
const pub8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(pub7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(pub8.liveMcqCount,u8Live.count);
assert.equal(pub8.scenarioGroupCount,u8Live.groups);
assert.equal(pub8.verifiedSharedStimulusCount,0);
assert.equal(pub7.originalNbfEndExerciseStillHeld,34);
assert.equal(pub7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
assert.equal(pub8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(pub8.independentTeacherAlternativesHeldCount,14);
for(const p of [pub7,pub8]){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
const evidenceCache=new Map(),ids=new Set(),issueIds=new Set();
let p0=0,p1=0;
for(let i=0;i<queue.issues.length;i++){
 const q=queue.issues[i];
 assert.equal(q.issueId,'XI-U08-QC-'+String(i+1).padStart(3,'0'));
 assert.ok(!issueIds.has(q.issueId),'Duplicate teacher issue '+q.issueId);
 issueIds.add(q.issueId);
 assert.ok(!ids.has(q.sourceId),'Duplicate queue entry for same original source '+q.sourceId);
 ids.add(q.sourceId);
 assert.ok(['P0','P1'].includes(q.priority));
 p0+=Number(q.priority==='P0');p1+=Number(q.priority==='P1');
 assert.ok(['wrong-key','ambiguous-answer','unsupported-model','missing-data','solution-arithmetic',
   'context-conflict','wrong-definition','wrong-condition','editorial','missing-domain',
   'scenario-mismatch','definition-heuristic','apparatus-conflict','missing-conditions'].includes(q.issueType),
   'Unexpected original source issue category '+q.issueType);
 assert.equal(q.status,'awaiting-qualified-teacher-review');
 assert.equal(q.publishingDisposition,'block-original-source-use-and-any-derived-scored-question-until-independent-QC');
 assert.equal(q.qualifiedHumanSignoff,false);
 assert.equal(q.sourceAnswerScientificallyApproved,false);
 assert.equal(q.officialFbiseSummativeSloCertified,false);
 assert.equal(q.originalReproductionRightsCleared,false);
 assert.equal(q.studentPublicationApproved,false);
 assert.ok(q.scienceProblem.length>70,'Meaningful science problem text required '+q.issueId);
 assert.ok(q.requiredTeacherResolution.length>50,'Teacher review action required '+q.issueId);
 assert.ok(guide.includes(q.issueId));
 assert.ok(guide.includes(q.sourceId));
 const row=rows.get(q.sourceId);assert.ok(row,'Queue issue must resolve to unique original source ID '+q.sourceId);
 assert.equal(row[idx.unit],'8');
 assert.equal(row[idx.block_id],q.sourceBlock);
 assert.equal(row[idx.printed_question_number],String(q.printedQuestionNumber));
 assert.equal(row[idx.printed_pages],q.printedPages);
 assert.equal(row[idx.scan_spread],q.scanSpread);
 assert.equal(row[idx.answer_qc_status],'not-reviewed');
 assert.equal(row[idx.teacher_signoff_status],'not-signed');
 assert.equal(row[idx.portal_question_id],'');
 assert.match(q.firstPassEvidencePath,/^quality\/master-progress\/v35\d-|^quality\/master-progress\/v36\d-/);
 if(!evidenceCache.has(q.firstPassEvidencePath))evidenceCache.set(q.firstPassEvidencePath,json(q.firstPassEvidencePath));
 const source=evidenceCache.get(q.firstPassEvidencePath);
 const items=[...(source.reviews||[]),...(source.regularReviews||[]),...(source.scenarioReviews||[])];
 assert.ok(items.some(x=>x.sourceId===q.sourceId),
  'Issue source must be independently documented in first-pass evidence: '+q.sourceId);
}
assert.equal(p0,22);assert.equal(p1,12);
assert.equal(ids.size,34);
assert.equal(evidenceCache.size,8);
const requiredCritical=[
 'XI-GB-U08-B09-Q008','XI-GB-U08-B13-Q001','XI-GB-U08-B13-Q002',
 'XI-GB-U08-B15-Q007','XI-GB-U08-B15-Q012','XI-GB-U08-B17-Q006',
 'XI-GB-U08-B17-Q007','XI-GB-U08-S13-Q04','XI-GB-U08-B18-Q010',
 'XI-GB-U08-B18-Q011','XI-GB-U08-B18-Q012','XI-GB-U08-S04-Q01',
 'XI-GB-U08-S06-Q02','XI-GB-U08-S02-Q02'
];
for(const sourceId of requiredCritical){
 const issue=queue.issues.find(x=>x.sourceId===sourceId);
 assert.ok(issue,'Missing compulsory reviewed original source '+sourceId);
 assert.equal(issue.priority,'P0');
}
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V370 TEACHER QUEUE QC PASS: 34 source-linked original Unit8 issues (22 P0, 12 P1); 8 first-pass evidence files resolved; 318/318 visually indexed, 236 conceptual candidates, ZERO original keys/teacher signoffs/reproduction permissions/new releases; Grade XI 2364 public provisional independent practice items untouched.');
