#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const ROOT=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const stage=read('question-bank/grade-11/unit-07-v308-next12-staged-review.json');
const register=read('quality/unit07/unit07-v309-next12-science-teacher-decision-register.json');
const validator=require('./grade11_unit07_v311_validate_teacher_draft.cjs');
function draft(){
 return {packetVersion:'V310',status:'DRAFT_REVIEW_INPUT_ONLY_NOT_APPROVAL',
  sourceStagedBank:'unit-07-v308-next12-staged-review.json',
  sourceReviewRegister:'unit07-v309-next12-science-teacher-decision-register.json',
  reviewerName:'',reviewerDate:'',reviewedCount:0,total:12,
  independentScienceSignoffVerified:false,officialFbiseSloCertificationVerified:false,
  newStudentReleaseAuthorized:false,schoolScoredReleaseAuthorized:false,
  rows:stage.questions.map(q=>({
   id:q.id,sourceRowFingerprint:q.source.originalQcRowSha256,scienceDecision:'',
   scopeRecommendation:'',cognitiveLevelProposal:'',sloProposal:'',teacherNote:''
  }))
 };
}
const baseline=draft();
const empty=validator.validateDraft(baseline);
assert.equal(empty.structuralValidity,'VALID','V310 permits an empty reviewer name/date for an unfinished draft');
assert.equal(empty.readiness,'NOT_READY_FOR_INDEPENDENT_HUMAN_VERIFICATION');
assert.equal(empty.counts.completeDecisions,0);
assert.equal(empty.counts.missingScienceOrScope,12);
assert.equal(empty.counts.reviewerIdentityMissing,true);
assert.equal(empty.counts.reviewDateMissing,true);
assert.equal(empty.itemIssues.length,12);
assert.equal(empty.ownerNewStudentReleaseAuthorized,false);
assert.equal(empty.independentTeacherScienceSignoffVerified,false);
assert.equal(empty.schoolScoredReleaseAuthorized,false);
assert.equal(empty.studentBankMcqsAfter,2280);
assert.equal(empty.unit7StudentMcqs,30);
assert.equal(empty.unit8StudentMcqs,0);
const test=structuredClone(baseline);
test.reviewerName='Synthetic CI Example — Not an Actual Teacher';
test.reviewerDate='2026-11-29';
test.rows.forEach(r=>{
 r.scienceDecision='source-key-supported';r.scopeRecommendation='core';
 r.cognitiveLevelProposal='Understanding';r.teacherNote='CI-only synthetic test. Requires real human review.';
});
test.reviewedCount=12;
const all=validator.validateDraft(test);
assert.equal(all.structuralValidity,'VALID');
assert.equal(all.readiness,'READY_FOR_INDEPENDENT_HUMAN_VERIFICATION_NOT_APPROVED');
assert.equal(all.counts.completeDecisions,12);
assert.equal(all.counts.readyForHumanVerification,12);
assert.equal(all.ownerNewStudentReleaseAuthorized,false);
assert.equal(all.officialFbiseSloCognitiveCertificationVerified,false);
assert.equal(all.schoolScoredReleaseAuthorized,false);
assert.ok(!JSON.stringify(all).includes(test.reviewerName),'Report must not disclose reviewer name');
assert.ok(!JSON.stringify(all).includes('Synthetic CI Example'),'Never echo private decision notes');
const mutated=(fn)=>{const copy=structuredClone(test);fn(copy);return validator.validateDraft(copy)};
assert.equal(mutated(x=>x.rows[0].sourceRowFingerprint='0'.repeat(64)).structuralValidity,'INVALID');
assert.ok(mutated(x=>x.rows[0].sourceRowFingerprint='0'.repeat(64)).structuralErrorCodes.includes('SOURCE_FINGERPRINT_MISMATCH'));
assert.ok(mutated(x=>x.rows[0].id=x.rows[1].id).structuralErrorCodes.includes('DUPLICATE_SOURCE_ID'));
assert.ok(mutated(x=>x.rows[0].id='XI-U07-FAKE-Q099').structuralErrorCodes.includes('UNKNOWN_SOURCE_ID'));
assert.ok(mutated(x=>x.rows.pop()).structuralErrorCodes.includes('EXPECTED_EXACTLY_12_ROWS'));
assert.ok(mutated(x=>x.rows[0].scienceDecision='approved').structuralErrorCodes.includes('INVALID_SCIENCE_DECISION'));
assert.ok(mutated(x=>x.rows[0].scopeRecommendation='student-exam').structuralErrorCodes.includes('INVALID_SCOPE_RECOMMENDATION'));
assert.ok(mutated(x=>x.rows[0].cognitiveLevelProposal='certified-by-CI').structuralErrorCodes.includes('INVALID_COGNITIVE_PROPOSAL'));
assert.ok(mutated(x=>x.rows[0].teacherNote={user:'bad-type'}).structuralErrorCodes.includes('INVALID_OR_OVERSIZED_REVIEW_FIELD'));
assert.ok(mutated(x=>x.rows[0].teacherNote='x'.repeat(5001)).structuralErrorCodes.includes('INVALID_OR_OVERSIZED_REVIEW_FIELD'));
assert.ok(mutated(x=>{x.rows[0].teacherNote='x';x.rows[0].futureRole='admin';}).structuralErrorCodes.includes('UNRECOGNIZED_ROW_FIELD'));
assert.ok(mutated(x=>x.schoolScoredReleaseAuthorized=true).structuralErrorCodes.includes('FORBIDDEN_APPROVAL_OR_RELEASE_CLAIM'));
assert.ok(mutated(x=>x.independentScienceSignoffVerified=true).structuralErrorCodes.includes('FORBIDDEN_APPROVAL_OR_RELEASE_CLAIM'));
assert.ok(mutated(x=>x.newStudentReleaseAuthorized=true).structuralErrorCodes.includes('FORBIDDEN_APPROVAL_OR_RELEASE_CLAIM'));
assert.ok(mutated(x=>x.officialFbiseSloCertificationVerified=true).structuralErrorCodes.includes('FORBIDDEN_APPROVAL_OR_RELEASE_CLAIM'));
assert.ok(mutated(x=>x.status='TEACHER_APPROVED').structuralErrorCodes.includes('ATTEMPT_TO_CLAIM_SIGNOFF'));
assert.ok(mutated(x=>x.reviewedCount=11).structuralErrorCodes.includes('REVIEWED_COUNT_MISMATCH'));
assert.ok(mutated(x=>x.total=13).structuralErrorCodes.includes('TOTAL_MUST_BE_12'));
assert.ok(mutated(x=>x.reviewerDate='2026-02-30').structuralErrorCodes.includes('INVALID_REVIEWER_DATE'));
const held=mutated(x=>{x.rows[0].scienceDecision='needs-correction';x.rows[0].teacherNote='Original source key must be checked against NBF page.';});
assert.equal(held.structuralValidity,'VALID');
assert.equal(held.readiness,'NOT_READY_FOR_INDEPENDENT_HUMAN_VERIFICATION');
assert.equal(held.counts.correctionRequests,1);
assert.ok(held.itemIssues.some(x=>x.code==='CORRECTION_REQUIRED'));
const deferred=mutated(x=>{x.rows[0].scopeRecommendation='defer';x.rows[0].teacherNote='Out of source coverage';});
assert.equal(deferred.counts.holdOrDefer,1);
const noNote=mutated(x=>x.rows.find(r=>r.id==='XI-U07-T073-Q026').teacherNote='');
assert.equal(noNote.counts.figureCautionsNeedingTeacherNote,1);
assert.equal(noNote.readiness,'NOT_READY_FOR_INDEPENDENT_HUMAN_VERIFICATION');
const partial=mutated(x=>{x.rows[0].scienceDecision='';x.reviewedCount=11;});
assert.equal(partial.structuralValidity,'VALID');
assert.equal(partial.counts.missingScienceOrScope,1);
const emptyName=mutated(x=>x.reviewerName='');
assert.equal(emptyName.structuralValidity,'VALID');
assert.equal(emptyName.readiness,'NOT_READY_FOR_INDEPENDENT_HUMAN_VERIFICATION');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'v311-teacher-validation-'));
try{
 const input=path.join(temp,'teacher-draft.json'),output=path.join(temp,'draft-check.json');
 fs.writeFileSync(input,JSON.stringify(test));
 const cmd=path.join(ROOT,'scripts/grade11_unit07_v311_validate_teacher_draft.cjs');
 const ok=cp.spawnSync(process.execPath,[cmd,'--input',input,'--output',output],{encoding:'utf8'});
 assert.equal(ok.status,0,ok.stderr||ok.stdout);
 assert.equal(readFrom(output).readiness,'READY_FOR_INDEPENDENT_HUMAN_VERIFICATION_NOT_APPROVED');
 const overwrite=cp.spawnSync(process.execPath,[cmd,'--input',input,'--output',output],{encoding:'utf8'});
 assert.notEqual(overwrite.status,0,'Must not overwrite the teacher audit report');
 const illegal=path.join(ROOT,'scripts','__v311_FORBIDDEN_AUDIT.json');
 const blocked=cp.spawnSync(process.execPath,[cmd,'--input',input,'--output',illegal],{encoding:'utf8'});
 assert.notEqual(blocked.status,0,'Output must never be stored in public site checkout');
 assert.ok(!fs.existsSync(illegal));
 const tamper=path.join(temp,'tampered.json'),tamperReport=path.join(temp,'tamper-report.json');
 fs.writeFileSync(tamper,JSON.stringify({...test,schoolScoredReleaseAuthorized:true}));
 const failed=cp.spawnSync(process.execPath,[cmd,'--input',tamper,'--output',tamperReport],{encoding:'utf8'});
 assert.equal(failed.status,2,'Tampered approval claim must exit nonzero');
 assert.equal(readFrom(tamperReport).structuralValidity,'INVALID');
 const oversized=path.join(temp,'oversized.json');
 fs.writeFileSync(oversized,JSON.stringify({...test,extra:'x'.repeat(260000)}));
 const rejectSize=cp.spawnSync(process.execPath,[cmd,'--input',oversized,'--output',path.join(temp,'oversize-result.json')],{encoding:'utf8'});
 assert.equal(rejectSize.status,2);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
function readFrom(p){return JSON.parse(fs.readFileSync(p,'utf8'))}
const g=read('question-bank/manifest.json').grades.find(g=>g.grade===11);
assert.equal(g.totalPublicBrowserPracticeMcqCount,2280);
assert.equal(g.provisionalBrowserPracticeAdditions[0].liveMcqCount,30);
const u=read('portal/learning-catalog.json').grades.find(g=>g.grade===11).units;
assert.equal(u.find(x=>x.unit===8).questionBankCount,0);
console.log('V311 PASS: authentic source-ID/fingerprint validator, incomplete drafts accepted as drafts, tampered signoff rejected, keyless local report, 2,280 public MCQs unchanged.');
