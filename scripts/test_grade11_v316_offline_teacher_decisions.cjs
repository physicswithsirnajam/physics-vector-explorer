#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const json=p=>JSON.parse(read(p));
const {validate}=require('./validate_grade11_unit7_v316_teacher_packet.cjs');
const src=json('quality/unit07/unit07-v314-next12-keyless-review-index.json');
const audit=json('quality/unit07/unit07-v315-next12-keyless-science-audit.json');
const page=read('tools/grade11-unit7-v316-offline-teacher-review.html');
const manifest=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const v112=read('scripts/test_grade11_v112_universal_science_print.cjs');
// The older watermark audit must exclude ONLY this offline teacher tool, never student routes.
assert.match(v112,/const teacherOnlyOfflineTool='tools\/grade11-unit7-v316-offline-teacher-review\.html'/);
assert.match(v112,/p!==teacherOnlyOfflineTool/);
assert.match(v112,/trackedHtml\.includes\(teacherOnlyOfflineTool\)/);
assert.match(v112,/offline\.includes\("connect-src 'none'"\)/);
assert.equal((v112.match(/p!==teacherOnlyOfflineTool/g)||[]).length,1);
const grade11=manifest.grades.find(g=>g.grade===11);
assert.equal(grade11.totalPublicBrowserPracticeMcqCount,grade11.coreReleasedBankMcqCount+grade11.provisionalBrowserPracticeAdditions.reduce((sum,u)=>sum+u.liveMcqCount,0),'Current practice inventory must equal core plus all provisional additions');
assert.equal(manifest.grades[0].provisionalBrowserPracticeAdditions.find(x=>x.unit===7).liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(catalog.grades[0].units.find(x=>x.unit===7).partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(catalog.grades[0].units.find(x=>x.unit===8).questionBankCount,0);
assert.equal(src.items.length,12);
assert.equal(audit.questions.length,12);
assert.match(page,/Content-Security-Policy/);
assert.match(page,/default-src 'none'/);
assert.match(page,/connect-src 'none'/);
assert.match(page,/script-src 'unsafe-inline'/);
assert.match(page,/No student publication/);
assert.match(page,/textContent/);
assert.match(page,/originalOptions/);
assert.match(page,/Array\.isArray\(opts\)/);
assert.match(page,/Object\.keys\(opts\)\.length!==4/);
assert.match(page,/KEEP_AS_ENRICHMENT/);
assert.match(page,/APPROVE_DERIVED_REWORDING/);
assert.match(page,/unit07-v315-private-teacher-science-decisions-reviewed\.json/);
for(const forbidden of [
 /<script[^>]+src\s*=/i, /<iframe\b/i, /\bfetch\s*\(/i, /XMLHttpRequest/, /WebSocket/,
 /localStorage/, /sessionStorage/, /sendBeacon/, /serviceWorker/, /<form\b/i,
 /https?:\/\//, /<img\b/i
])assert.doesNotMatch(page,forbidden,'Offline reviewer should not include remote I/O, external resources or persistent storage');
const mock={
 schemaVersion:1,
 packetId:'PSN-U07-V315-PRIVATE-TEACHER-SCIENCE-DECISIONS',
 doNotUploadToPublicGitHub:true,
 privateOnlyKeysAndExplanationsPresent:true,
 existingPublicUnit7Count:42,
 existingAllUnitsTotal:2292,
 originalSourceSha256:Object.fromEntries(Object.entries(src.originalWordFiles).map(([topic,v])=>[topic,v.sha256])),
 items:src.items.map(x=>({
  id:x.id,topic:x.topic,originalNumber:x.originalSourceNumber,
  originalQuestion:'Synthetic test placeholder, not original content',
  originalOptions:{A:'Synthetic option one',B:'Synthetic option two',C:'Synthetic option three',D:'Synthetic option four'},
  originalSourceKey:'A',originalSourceExplanation:'Synthetic test explanation.',
  findings:[],teacherDecision:'PENDING',teacherComment:''
 }))
};
const q29=mock.items.find(x=>x.id==='XI-U07-T073-Q029');
assert.ok(q29);
let result=validate(mock);
assert.equal(result.pending,12);assert.equal(result.eligibleForFutureReview,false);
assert.equal(result.studentReleaseAuthorized,false);
assert.equal(result.schoolScoredAuthorized,false);
mock.items.forEach(x=>{x.teacherDecision='KEEP_UNCHANGED';x.teacherComment='Reviewed privately, for synthetic test only.';});
q29.teacherDecision='HOLD_FOR_REVISION';
result=validate(mock);
assert.equal(result.pending,0);assert.equal(result.eligibleForFutureReview,true);
assert.equal(result.compulsoryIssueResolved,true);assert.equal(result.studentReleaseAuthorized,false);
q29.teacherDecision='KEEP_UNCHANGED';
result=validate(mock);assert.equal(result.eligibleForFutureReview,false);assert.equal(result.unsafeQ29Selection,true);
q29.teacherDecision='APPROVE_DERIVED_REWORDING';q29.teacherComment='';
result=validate(mock);assert.equal(result.eligibleForFutureReview,false);
q29.teacherComment='Teacher-authored wording requires subsequent exact-text review.';
result=validate(mock);assert.equal(result.eligibleForFutureReview,true);
const old=mock.items[0].id;mock.items[0].id='XI-U07-T071-Q099';
assert.throws(()=>validate(mock));mock.items[0].id=old;
mock.items[0].originalOptions=['A','B','C','D'];
assert.throws(()=>validate(mock));
console.log('V316 historical offline packet PASS: private 42/2292 baseline preserved, current V318 bank 54/2304, no private keys or cloud writes.');
