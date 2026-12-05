#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V314: KEYLESS teacher-review-only gate; no student release, no keyed answers. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const file=p=>fs.readFileSync(path.join(ROOT,p),'utf8'), json=p=>JSON.parse(file(p));
const index=json('quality/unit07/unit07-v314-next12-keyless-review-index.json');
const old=json('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
const recent=json('question-bank/grade-11/unit-07-v308-next12-staged-review.json');
const manifest=json('question-bank/manifest.json'),cat=json('portal/learning-catalog.json');
const qcs={
 '7.1':json('quality/unit07/topic71-v154-80-source-bound-teacher-decision-queue.json'),
 '7.2':json('quality/unit07/topic72-v168-all80-consolidated-academic-qc-no-keys.json'),
 '7.3':json('quality/unit07/topic73-v173-all80-consolidated-academic-qc-no-keys.json')
};
function main(){
 assert.equal(index.schemaVersion,1);
 assert.equal(index.reviewId,'PSN-XI-U07-V314-NEXT12-PUBLIC-KEYLESS-SOURCE-INDEX');
 assert.equal(index.status,'TEACHER-REVIEW-ONLY-UNRELEASED');
 assert.equal(index.publicSelfPractice,false);
 assert.equal(index.ownerPublicSelfPracticePermissionForThese12,false);
 assert.equal(index.teacherIndependentScienceApproval,false);
 assert.equal(index.officialPerItemSloAndCognitiveApproval,false);
 assert.equal(index.studentMcqCountAdded,0);
 assert.equal(index.studentScoredReleaseCount,0);
 assert.equal(index.examEligible,false);assert.equal(index.studentScoreCloudSave,false);
 assert.equal(index.officialFrameworkSourceSha256,'b32750bffe85fb1515ab88c97def4bea78a3a5993294bb20c47d266521c05950');
 const baseline=index.existingPublishedPracticeBaseline;
 assert.deepEqual(baseline,{units1to6:2250,unit7:42,total:2292,unit8:0});
 assert.equal(manifest.grades[0].totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
 assert.equal(manifest.grades[0].provisionalBrowserPracticeAdditions.find(x=>x.unit===7).liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(cat.grades[0].units.find(x=>x.unit===7).partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(cat.grades[0].units.find(x=>x.unit===8).questionBankCount,0);
 const existing=new Set([...old.questions.map(q=>q.id),...recent.questions.map(q=>q.id)]);
 assert.equal(existing.size,42);assert.equal(index.items.length,12);
 const seen=new Set(), counts={'7.1':0,'7.2':0,'7.3':0};
 for(const x of index.items){
  assert.ok(!seen.has(x.id)&&!existing.has(x.id),'original question already in student practice');
  seen.add(x.id);assert.ok(Object.hasOwn(counts,x.topic));counts[x.topic]++;
  assert.match(x.id,new RegExp('^XI-U07-T0'+x.topic.replace('.','')+'-Q\\d{3}$'));
  const qc=qcs[x.topic];
  let src,hashed,priority,slo;
  if(x.topic==='7.1'){
    src=qc.entries.find(v=>v.sourceNumber===x.originalSourceNumber);
    hashed=src?.originalFullRowSha256;priority=src?.reviewQueuePriority;
    assert.equal(priority,'STANDARD_PER_ITEM_TEACHER_REVIEW');
    assert.equal(src?.sourceExplanationCorrectionRequired,false);
    slo=src?.officialSlo;
  }else if(x.topic==='7.2'){
    src=qc.canonicalSourceRows.find(v=>v.sourceNumber===x.originalSourceNumber);
    hashed=src?.sha256;priority=src?.firstPassIssue;
    assert.equal(priority,'none');
    assert.ok(!qc.hardStandAloneStimulusOrRewriteBeforeScoredNumbers.includes(x.originalSourceNumber));
    slo=src?.originalMappedSlo;
  }else{
    src=qc.originalRowSourceRegistry.find(v=>v.number===x.originalSourceNumber);
    hashed=src?.originalPrivateFullRowSha256;priority=src?.previousReviewPriority;
    assert.equal(priority,'none');
    assert.ok(!qc.sourceMissingIndependentStimulus.includes(x.originalSourceNumber));
    slo=src?.sourceMappedSlo;
  }
  assert.equal(x.originalFullRowSha256,hashed);
  assert.equal(x.sourceAuthorProposedSlo,slo);
  assert.match(x.originalFullRowSha256,/^[a-f0-9]{64}$/);
  assert.equal(x.sourceTextAndAnswerKey,'PRIVATE-DOCX-NOT-IN-THIS-REPOSITORY');
  assert.equal(x.teacherScienceSignoff,'PENDING');
  assert.equal(x.teacherCognitiveSignoff,'PENDING');
  assert.equal(x.officialPerItemSloCertified,false);
  assert.equal(x.publicPracticeEligible,false);
  assert.equal(x.schoolScoredEligible,false);
  assert.ok(!Object.hasOwn(x,'correctOptionId'));
  assert.ok(!Object.hasOwn(x,'stem'));
  assert.ok(!Object.hasOwn(x,'options'));
  assert.ok(!Object.hasOwn(x,'explanation'));
 }
 assert.deepEqual(counts,index.reviewTopicCounts);
 assert.equal(index.originalTopicUniverse.total,240);
 assert.equal(index.originalTopicUniverse.notYetPublic,198);
 assert.equal(index.originalTopicUniverse.stillNotPublicAfterThisReview,198);
 assert.equal(index.originalTopicUniverse.distinctOriginalNbfEndExerciseHeld,34);
 assert.equal(index.originalWordFiles['7.1'].sha256,qcs['7.1'].sourceOriginalOwnerDocxSha256);
 assert.equal(index.originalWordFiles['7.2'].sha256,qcs['7.2'].sourceOriginalPrivateDocxSha256);
 assert.equal(index.originalWordFiles['7.3'].sha256,qcs['7.3'].originalPrivateWordSha256);
 const builder=file('build-your-physics-test.html'),engine=file('practice-engine/index.html');
 assert.doesNotMatch(builder,/unit07-v314-next12|unit7-v314-next12|unit-07-v314/);
 assert.doesNotMatch(engine,/unit07-v314-next12|unit7-v314-next12|unit-07-v314/);
 assert.match(builder,new RegExp(u8Live.pretty));
 console.log('V314 historical audit PASS: 12 original keyless source review IDs; prior 42/2292 baseline preserved; subsequent V318 live bank 54/2304 and Unit8 held.');
}
main();
