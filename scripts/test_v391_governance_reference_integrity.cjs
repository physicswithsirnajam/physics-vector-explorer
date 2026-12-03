#!/usr/bin/env node
'use strict';
/* V391 — governance reference QA, not academic teacher certification. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const names=['README.md','CURRENT_HANDOFF.md','MASTER_ROADMAP.md',
 'DECISIONS_AND_BACKLOG.md','SOURCE_AND_APPROVAL_REGISTER.md','RELEASE_HISTORY.md'];
const directory='quality/governance';
const content=new Map();
for(const n of names){
 const p=path.join(directory,n);
 assert.ok(fs.existsSync(path.join(root,p)),'Missing master governance file '+p);
 const txt=fs.readFileSync(path.join(root,p),'utf8');
 assert.ok(txt.length>600,'Unexpectedly brief governance document '+n);
 content.set(n,txt);
 for(const m of txt.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){
  const link=m[1].split('#')[0];
  if(!link||/^(?:https?:|mailto:)/.test(link))continue;
  assert.ok(fs.existsSync(path.resolve(root,directory,decodeURIComponent(link))),
   'Broken documentation relative path in '+n+': '+link);
 }
}
const handoff=content.get('CURRENT_HANDOFF.md');
const roadmap=content.get('MASTER_ROADMAP.md');
const sources=content.get('SOURCE_AND_APPROVAL_REGISTER.md');
const releases=content.get('RELEASE_HISTORY.md');
const decisions=content.get('DECISIONS_AND_BACKLOG.md');
for(const term of ['2,388','24 original','16','V390','teacher','not','GitHub']){
 assert.ok(handoff.toLowerCase().includes(term.toLowerCase()),'Missing stable handoff context '+term);
}
assert.match(handoff,/historical verified checkpoint|historical|snapshot/i);
assert.match(handoff,/compulsory/);
assert.match(handoff,/Q32 and Q39/);
assert.match(releases,/\#489/);
assert.match(releases,/V391.*proposal/i);
assert.match(roadmap,/Backlog|backlog/);
assert.match(roadmap,/status|state/i);
assert.match(decisions,/not commitments/i);
assert.match(sources,/Formative/);
assert.match(sources,/P-11-D-10/);
assert.match(sources,/P-11-D-21/);
assert.match(sources,/202/);
assert.match(sources,/11/);
// Live runtime is read-only and must be at least the historical baseline.
// Later approved and merged unit growth must not break an archived V391 audit.
const manifest=JSON.parse(fs.readFileSync(path.join(root,'question-bank/manifest.json'),'utf8'));
const grade=manifest.grades.find(x=>x.grade===11);
assert.ok(grade?.currentLiveBrowserPracticeMcqCount>=2388);
const overlay=grade.liveEarlyAccessOverlays.find(x=>x.unit===9);
assert.ok(overlay?.liveMcqCount>=24);
const held=JSON.parse(fs.readFileSync(path.join(root,
 'quality/master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json'),'utf8'));
const review=JSON.parse(fs.readFileSync(path.join(root,
 'quality/master-progress/v390-u9-v389-16-question-science-review-decision-matrix.json'),'utf8'));
assert.equal(held.questions.length,16);
assert.equal(review.questionReviews.length,16);
assert.equal(held.studentBankImportAllowed,false);
assert.equal(held.schoolScoredEligible,false);
assert.equal(held.studentScoreCloudSave,false);
// Human approval is not inferred from the original review version.
// If later updated via a separate immutable source/version, readers reverify.
assert.equal(review.humanQualifiedReviewComplete,false);
assert.equal(review.automaticStudentReleaseAllowed,false);
console.log('V391 governance PASS: six versioned master references, valid relative links, retained source/CI/teacher holds, historic counts non-regressing. No user-facing application changes.');
