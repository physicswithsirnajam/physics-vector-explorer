#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V315 keyless quality-control gate: preserve original source and student release hold. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const load=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const src=load('quality/unit07/unit07-v314-next12-keyless-review-index.json');
const audit=load('quality/unit07/unit07-v315-next12-keyless-science-audit.json');
const manifest=load('question-bank/manifest.json');
const catalog=load('portal/learning-catalog.json');
assert.equal(audit.auditId,'PSN-U07-V315-SOURCE-BOUND-KEYLESS-SCIENCE-QC');
assert.equal(audit.status,'ACADEMIC-REVIEW-IN_PROGRESS_NO_PUBLIC_RELEASE');
assert.equal(audit.originalSourceFilesUnmodified,true);
assert.equal(audit.reviewLimitations.includes('not a qualified independent human teacher'),true);
assert.deepEqual(audit.existingPublicPracticeBaseline,{units1to6:2250,unit7:42,total:2292,unit8:0});
assert.deepEqual(audit.sourceFilesWholeByteSha256,Object.fromEntries(Object.entries(src.originalWordFiles).map(([k,v])=>[k,v.sha256])));
assert.deepEqual(audit.auditSummary,{reviewed:12,sourceKeyScienceCheckConsistent:12,recalculatedNumericals:4,compulsoryBeforeStandaloneRelease:1,optionalReviewItems:4,withoutNewFinding:7,teacherScienceSignoffCount:0,certifiedItemSloCount:0,newPublishedStudentItems:0});
assert.equal(audit.questions.length,12);
const indexed=new Map(src.items.map(x=>[x.id,x]));
const IDs=new Set();let compulsory=0,optional=0,clean=0;
for(const q of audit.questions){
 assert.ok(!IDs.has(q.id));IDs.add(q.id);
 const prior=indexed.get(q.id);assert.ok(prior,'Question not selected in V314');
 assert.equal(q.originalFullRowSha256,prior.originalFullRowSha256);
 assert.equal(q.authorProposedParentSlo,prior.sourceAuthorProposedSlo);
 assert.equal(q.studentApproval,'HOLD');
 assert.equal(q.qualifiedTeacherSignoff,'PENDING');
 assert.equal(q.publicPracticeEligible,false);
 assert.equal(q.schoolScoredEligible,false);
 assert.equal(q.perItemSloCertified,false);
 for(const field of ['correctOptionId','correctOption','keyLetter','stem','options','explanation'])assert.ok(!Object.hasOwn(q,field),'private source leaked: '+field);
 if(q.findings.length===0)clean++;else{
   assert.equal(q.findings.length,1);
   const f=q.findings[0];assert.equal(f.keepOriginal,true);
   if(f.priority==='COMPULSORY_BEFORE_PUBLIC_STANDALONE_RELEASE')compulsory++;
   else{assert.ok(f.priority==='OPTIONAL'||f.priority==='OPTIONAL_FOR_UNGRADED_COMPULSORY_BEFORE_SCORED');optional++}
 }
}
assert.equal(IDs.size,12);assert.deepEqual([compulsory,optional,clean],[1,4,7]);
assert.deepEqual(audit.criticalCandidateHold,['XI-U07-T073-Q029']);
assert.equal(manifest.grades[0].totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(manifest.grades[0].provisionalBrowserPracticeAdditions.find(x=>x.unit===7).liveMcqCount,require('./lib/grade11-live-inventory.cjs').counts.get(7));
assert.equal(catalog.grades[0].units.find(x=>x.unit===7).partialTestBuilderMcqCount,require('./lib/grade11-live-inventory.cjs').counts.get(7));
assert.equal(catalog.grades[0].units.find(x=>x.unit===8).questionBankCount,0);
const builder=fs.readFileSync(path.join(ROOT,'build-your-physics-test.html'),'utf8');
assert.doesNotMatch(builder,/practice-bank-unit7-v315\.js|unit07-v315-next12/);
assert.match(builder,new RegExp(u8Live.pretty));
console.log('V315 historical QC PASS: 12 original reviewed (1 required display correction, 4 optional) without exposing private key data; current V318 student practice 54/2304, Unit8 zero.');
