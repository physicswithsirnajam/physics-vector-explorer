#!/usr/bin/env node
'use strict';
/* V317: source-linked, keyless owner-delegated review. ZERO student release. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const get=p=>JSON.parse(read(p));
const src=get('quality/unit07/unit07-v314-next12-keyless-review-index.json');
const audit=get('quality/unit07/unit07-v315-next12-keyless-science-audit.json');
const dec=get('quality/unit07/unit07-v317-owner-delegated-keyless-review-decisions.json');
const manifest=get('question-bank/manifest.json');
const cat=get('portal/learning-catalog.json');
const old=get('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
const next=get('question-bank/grade-11/unit-07-v308-next12-staged-review.json');
assert.equal(dec.schemaVersion,1);
assert.equal(dec.reviewId,'PSN-XI-U07-V317-OWNER-DELEGATED-AI-QC-DECISIONS');
assert.equal(dec.status,'RELEASE-PLANNING-ONLY_NOT_PUBLIC');
assert.equal(dec.browserPracticeScopeAuthorizedByOwner,true);
assert.equal(dec.isQualifiedTeacherApproval,false);
assert.equal(dec.isOfficialFbiseIndividualSloApproval,false);
assert.equal(dec.schoolScoredExamAuthorized,false);
assert.equal(dec.newlyPublicMcqsInThisChange,0);
assert.equal(dec.noSourceAnswerLettersOrQuestionStemsCommitted,true);
assert.equal(dec.teacherDecisionHumanSignoffCount,0);
assert.equal(dec.provisionalItemLevelCertifiedCount,0);
assert.deepEqual(dec.baselineAtThisChange,{units1to6:2250,unit7:42,total:2292,unit8:0});
assert.deepEqual(dec.reviewDecisions,{KEEP_UNCHANGED:9,KEEP_AS_ENRICHMENT:2,APPROVE_DERIVED_REWORDING:1});
assert.deepEqual(dec.practiceUse,{core:10,enrichment:2});
assert.equal(src.items.length,12);
assert.equal(dec.items.length,12);
assert.equal(audit.questions.length,12);
const already=new Set([...old.questions.map(x=>x.id),...next.questions.map(x=>x.id)]);
assert.equal(already.size,42);
const source=new Map(src.items.map(x=>[x.id,x]));
const q315=new Map(audit.questions.map(x=>[x.id,x]));
const seen=new Set(),byDecision={},byUse={},perTopic={'7.1':0,'7.2':0,'7.3':0};
for(const x of dec.items){
 assert.ok(source.has(x.id)&&q315.has(x.id)&&!already.has(x.id)&&!seen.has(x.id),'duplicate or unreviewed source item '+String(x.id));
 seen.add(x.id);
 const a=source.get(x.id),b=q315.get(x.id);
 assert.equal(x.sourceRowSha256,a.originalFullRowSha256);
 assert.equal(x.sourceRowSha256,b.originalFullRowSha256);
 assert.equal(x.sourceOriginalDocumentSha256,src.originalWordFiles[x.topic].sha256);
 assert.equal(x.sourceOriginalNumber,a.originalSourceNumber);
 assert.equal(x.originalSourceQuestionAndKeyUnchanged,true);
 assert.equal(x.qualifiedIndependentHumanTeacherCertification,false);
 assert.equal(x.schoolScoredEligible,false);
 assert.equal(x.cloudGradeSaving,false);
 assert.equal(x.proposedParentSloNotCertified,true);
 assert.deepEqual(x.individualOfficialSloCodes,[]);
 assert.equal(x.individualCognitive,'Unspecified');
 assert.match(x.decisionMaker,/OWNER_DELEGATION_NOT_INDEPENDENT_HUMAN_REVIEWER/);
 assert.ok(['KEEP_UNCHANGED','KEEP_AS_ENRICHMENT','APPROVE_DERIVED_REWORDING'].includes(x.decision));
 assert.ok(['core','enrichment'].includes(x.practiceUse));
 for(const forbidden of ['stem','originalQuestion','originalOptions','correctOptionId','sourceKey','answerKey','answerLetter','explanation','teacherComment'])
  assert.equal(Object.hasOwn(x,forbidden),false,'Private owner source field accidentally published: '+x.id+' '+forbidden);
 if(x.practiceUse==='enrichment')assert.equal(x.decision,'KEEP_AS_ENRICHMENT');
 else assert.notEqual(x.decision,'KEEP_AS_ENRICHMENT');
 if(x.id==='XI-U07-T073-Q029'){
  assert.equal(x.decision,'APPROVE_DERIVED_REWORDING');
  assert.equal(x.derivedPresentationOnly,true);
  assert.match(x.notes,/SAME FIXED APPLIED LOAD/);
 }else assert.equal(x.derivedPresentationOnly,false);
 byDecision[x.decision]=(byDecision[x.decision]||0)+1;
 byUse[x.practiceUse]=(byUse[x.practiceUse]||0)+1;
 perTopic[x.topic]++;
}
assert.equal(seen.size,12);
assert.deepEqual(byDecision,dec.reviewDecisions);assert.deepEqual(byUse,dec.practiceUse);
assert.deepEqual(perTopic,{'7.1':4,'7.2':4,'7.3':4});
assert.equal(dec.compulsoryCorrection.itemId,'XI-U07-T073-Q029');
assert.equal(dec.compulsoryCorrection.sourceOriginalChanged,false);
assert.equal(dec.compulsoryCorrection.reviewedDerivedVersionPublished,false);
assert.equal(dec.remainingOriginalTopicQuestionsHeld,198);
assert.equal(dec.originalNbfEndExerciseHeld,34);
assert.equal(manifest.grades[0].totalPublicBrowserPracticeMcqCount,2292);
assert.equal(manifest.grades[0].provisionalBrowserPracticeAdditions.find(x=>x.unit===7).liveMcqCount,42);
assert.equal(cat.grades[0].units.find(x=>x.unit===7).partialTestBuilderMcqCount,42);
assert.equal(cat.grades[0].units.find(x=>x.unit===8).questionBankCount,0);
for(const file of ['build-your-physics-test.html','practice-engine/index.html']){
 const text=read(file);assert.doesNotMatch(text,/practice-bank-unit7-v317/);
}
const doc=read('quality/unit07/unit07-v317-owner-delegated-academic-handoff.md');
assert.match(doc,/9 KEEP_UNCHANGED/);
assert.match(doc,/2 KEEP_AS_ENRICHMENT/);
assert.match(doc,/1 APPROVE_DERIVED_REWORDING/);
assert.match(doc,/independent qualified human teacher review/i);
console.log('V317 PASS: SHA-verified source-bound 12 keyless delegated decisions (9/2/1), compulsory Q29 display clarification held, no school certification, 42/2292 bank unchanged.');
