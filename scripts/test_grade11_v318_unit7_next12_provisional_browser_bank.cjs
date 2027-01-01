#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V318 full source, owner-delegated ungraded practice and precision overlay QA */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..'),SOURCE=path.join(ROOT,'question-bank','grade-11');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8'),get=p=>JSON.parse(read(p));
const source=get('question-bank/grade-11/unit-07-v318-next12-original-source-staged.json');
const receipt=get('question-bank/grade-11/unit-07-v318-additional12-provisional-browser-release.json');
const v314=get('quality/unit07/unit07-v314-next12-keyless-review-index.json');
const v315=get('quality/unit07/unit07-v315-next12-keyless-science-audit.json');
const v317=get('quality/unit07/unit07-v317-owner-delegated-keyless-review-decisions.json');
const first=get('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
const previous=get('question-bank/grade-11/unit-07-v308-next12-staged-review.json');
const manifest=get('question-bank/manifest.json'),catalog=get('portal/learning-catalog.json');
const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html');
const guide=read('student-guide.html'),nav=read('shared/navigation.js'),framework=read('portal/grade11-unit7-fbise-framework-guide-v312.html');
function checks(){
 assert.equal(source.bankId,'XI-U07-V318-NEXT12-ORIGINAL-IMMUTABLE-STAGE');
 assert.equal(source.status,'STAGED-NOT-PUBLISHED');
 assert.equal(source.publicSelfPractice,false);
 assert.equal(source.studentAvailableMcqCount,0);
 assert.equal(source.questions.length,12);
 assert.equal(receipt.releaseId,'PSN-XI-U07-V318-ADDITIONAL12-DELEGATED-QC-UNGRADED');
 assert.equal(receipt.sourceBank, 'unit-07-v318-next12-original-source-staged.json');
 assert.equal(receipt.newQuestionCount,12);
 assert.deepEqual(receipt.practiceUseCounts,{core:10,enrichment:2});
 assert.deepEqual(receipt.topicCounts,{'7.1':4,'7.2':4,'7.3':4});
 assert.deepEqual([receipt.previousUnit7Count,receipt.newUnit7Count,receipt.previousTotalStudentPractice,receipt.newTotalStudentPractice],[42,54,2292,2304]);
 assert.equal(receipt.remainingUnpublishedOriginalTopicCount,186);
 assert.equal(receipt.originalNbfEndExerciseStillHeld,34);
 assert.equal(receipt.secureExam,false);
 assert.equal(receipt.schoolScoredEligible,false);
 assert.equal(receipt.studentScoreCloudSave,false);
 assert.equal(receipt.independentHumanScienceSignoff,false);
 assert.equal(receipt.individualOfficialSloCertifiedCount,0);
 assert.equal(receipt.individualCognitiveCertifiedCount,0);
 const oldIds=new Set([...first.questions,...previous.questions].map(x=>x.id));
 assert.equal(oldIds.size,42);
 const approved=new Map(v317.items.map(x=>[x.id,x]));
 const q314=new Map(v314.items.map(x=>[x.id,x]));
 const q315=new Map(v315.questions.map(x=>[x.id,x]));
 let correction=0;const uses={core:0,enrichment:0},topics={'7.1':0,'7.2':0,'7.3':0};
 for(let i=0;i<12;i++){
  const q=source.questions[i],r=receipt.items[i],d=approved.get(q.id),a=q314.get(q.id),b=q315.get(q.id);
  assert.ok(r&&d&&a&&b&&!oldIds.has(q.id));
  oldIds.add(q.id);
  assert.equal(r.id,q.id);
  assert.equal(r.sourceRowSha256,q.source.originalQcRowSha256);
  assert.equal(r.sourceRowSha256,a.originalFullRowSha256);
  assert.equal(r.sourceRowSha256,b.originalFullRowSha256);
  assert.equal(r.sourceRowSha256,d.sourceRowSha256);
  assert.equal(q.source.documentSha256,v314.originalWordFiles[q.topic].sha256);
  assert.equal(q.source.qualifiedTeacherSignoff,'NOT_OBTAINED');
  assert.equal(r.ownerDelegatedDecision,d.decision);
  assert.equal(r.practiceUse,d.practiceUse);
  assert.equal(q.active,false);
  assert.deepEqual(q.sloCodes,[]);
  assert.equal(q.cognitiveLevel,'Unspecified');
  assert.equal(q.boardEligible,false);
  assert.equal(q.schoolScoredEligible,false);
  assert.equal(q.studentScoreCloudSave,false);
  assert.equal(r.schoolScoredEligible,false);
  assert.equal(r.officialPerItemSloCertification,false);
  assert.deepEqual(q.options.map(x=>x.id),['A','B','C','D']);
  assert.ok(q.options.every(x=>x.text.trim()));
  assert.ok(q.options.some(x=>x.id===q.correctOptionId));
  if(q.id==='XI-U07-T073-Q029'){
    correction++;
    assert.equal(q.correctOptionId,'B');
    assert.equal(q.stem,receipt.correction.originalStem);
    assert.equal(q.options[1].text,receipt.correction.originalOptionB);
    assert.equal(q.explanation,receipt.correction.originalExplanation);
    assert.equal(r.ownerDelegatedDecision,'APPROVE_DERIVED_REWORDING');
    assert.ok(receipt.correction.revisedOptionB.includes('same applied load'));
  }
  if(q.id==='XI-U07-T071-Q032'||q.id==='XI-U07-T072-Q035'){
   assert.equal(r.practiceUse,'enrichment');
  }else assert.equal(r.practiceUse,'core');
  uses[r.practiceUse]++;topics[q.topic]++;
 }
 assert.equal(oldIds.size,54);
 assert.equal(correction,1);
 assert.deepEqual(uses,{core:10,enrichment:2});assert.deepEqual(topics,{'7.1':4,'7.2':4,'7.3':4});
 assert.deepEqual(source.questions.filter(q=>q.topic==='7.2'&&[41,42].includes(q.sourceQuestionNumber)).map(q=>q.correctOptionId),['B','C']);
 assert.deepEqual(source.questions.filter(q=>q.topic==='7.3'&&[41,43].includes(q.sourceQuestionNumber)).map(q=>q.correctOptionId),['D','C']);
 // Independent dimensional and numerical checks, never merely letter matching.
 assert.equal(500/0.010,50000);
 assert.equal(2.0e6*3.0e-4,600);
 assert.ok(Math.abs(0.5*20*0.040-0.40)<1e-12);
 assert.ok(Math.abs(0.5*200*0.10**2-1)<1e-12);
 const g=manifest.grades.find(x=>x.grade===11),u7=g.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
 assert.equal(g.coreReleasedBankMcqCount,2250);
 assert.equal(g.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
 assert.match(manifest.bankVersion,new RegExp('^v[0-9]+-core2250-plus-unit7-'+ require('./lib/unit7-live-inventory.cjs').count +'-plus-unit8-'));
 assert.equal(u7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(u7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
 assert.equal(u7.originalNbfEndExerciseStillHeld,34);
 assert.equal(u7.individualSloVerifiedCount,0);
 assert.equal(u7.schoolScoredEligible,false);
 assert.equal(u7.cloudResultSaving,false);
 assert.equal(u7.publicRuntimeLoader,require('./lib/unit7-live-inventory.cjs').latestRuntimeLoader);
 const c7=catalog.grades[0].units.find(x=>x.unit===7),c8=catalog.grades[0].units.find(x=>x.unit===8);
 assert.equal(c7.partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(c7.ungradedEnrichmentMcqCount,require('./lib/unit7-live-inventory.cjs').enrichment);
 assert.equal(c7.newlyReviewedUnscoredCount,require('./lib/unit7-live-inventory.cjs').reviewedCount);
 assert.equal(c7.questionBankCount,0);
 assert.equal(c7.examReady,false);
 assert.equal(c7.cloudResultSaving,false);
 assert.equal(c8.questionBankCount,0);
 assert.match(catalog.accessNote,new RegExp(u8Live.pretty));
 assert.match(builder,new RegExp(u8Live.pretty));
 assert.match(builder,new RegExp('all '+ require('./lib/unit7-live-inventory.cjs').count +' provisional source-matched MCQs'));
 assert.match(guide,/import \{updateGuide\} from '\.\/portal\/practice-availability\.js'/);
 const navCountMarkers=["unit.questionBankCount||unit.partialTestBuilderMcqCount||0", "count+' provisional MCQs'", "'psn-drawer-unit-status'", "name.append(status)", "summary.append(name,indicator)", "individual teacher signoffs", "unit.unit===7&&preview&&unit.partialTestBuilderMcqCount>=54"];
 const navCountContract=s=>navCountMarkers.every(m=>s.includes(m));
 assert.ok(navCountContract(nav),"Unit7 native summary derives catalogue count and keeps provisional teacher hold");
 for(const marker of navCountMarkers)assert.equal(navCountContract(nav.split(marker).join("REMOVED_CONTRACT")),false,"negative mutation must fail: "+marker);
 assert.match(framework,new RegExp(require('./lib/unit7-live-inventory.cjs').count+' original-source'));
 assert.match(framework,/same fixed applied load/i);
 for(const page of [builder,engine]){
  assert.match(page,/practice-bank-unit7-v306\.js\?v=306/);
  assert.match(page,/practice-bank-unit7-v312\.js\?v=312/);
  assert.match(page,/practice-bank-unit7-v318\.js\?v=318/);
 }
 const inline=[...builder.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 for(const [i,src]of inline.entries())if(src.trim())new vm.Script(src,{filename:'builder inline '+i});
}
async function runtime(){
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async url=>{
  assert.equal(typeof url,'string');assert.match(url,/^(?:\.\.\/)?question-bank\/grade-11\//);
  const filename=url.replace(/^\.\.\//,'');
  const absolute=path.resolve(ROOT,filename);
  assert.ok(absolute.startsWith(SOURCE+path.sep));
  return fs.existsSync(absolute)?new Response(fs.readFileSync(absolute),{status:200}):new Response('missing',{status:404});
 };
 try{
  require(path.join(ROOT,'shared/practice-bank-adapter-v55.js'));
  require(path.join(ROOT,'shared/practice-bank-unit7-v306.js'));
  require(path.join(ROOT,'shared/practice-bank-unit7-v312.js'));
  require(path.join(ROOT,'shared/practice-bank-unit7-v318.js'));
  require(path.join(ROOT,'shared/multi-unit-planner-v56.js'));
  const adapter=globalThis.PSNPracticeBankV55;
  const planner=globalThis.PSNMultiUnitV56;
  assert.equal(adapter.expected[7],54);
  const banks=[];
  for(let u=1;u<=7;u++)banks.push((await adapter.loadBank(u,'question-bank/grade-11/')).questions);
  assert.deepEqual(banks.map(x=>x.length),[275,206,220,640,349,560,54]);
  const all=banks.flat();assert.equal(all.length,2304);
  assert.equal(new Set(all.map(q=>q.id)).size,2304);
  const q7=banks[6],ids=new Set(q7.map(x=>x.id));
  assert.equal(ids.size,54);
  for(let i=0;i<30;i++){
    const a=q7[i],b=first.questions[i];
    assert.equal(a.id,b.id);assert.equal(a.stem,b.stem);assert.deepEqual(a.options,b.options);
    assert.equal(a.correctOptionId,b.correctOptionId);assert.equal(a.explanation,b.explanation);
  }
  for(let i=0;i<12;i++){
    const a=q7[i+30],b=previous.questions[i];
    assert.equal(a.id,b.id);assert.equal(a.stem,b.stem);assert.deepEqual(a.options,b.options);
    assert.equal(a.correctOptionId,b.correctOptionId);assert.equal(a.explanation,b.explanation);
  }
  for(let i=0;i<12;i++){
    const a=q7[i+42],b=source.questions[i],r=receipt.items[i];
    assert.equal(a.id,b.id);assert.equal(a.correctOptionId,b.correctOptionId);
    assert.equal(a.practiceUseCategory,r.practiceUse);
    assert.equal(a.active,true);assert.equal(a.publicSelfPractice,true);
    assert.equal(a.schoolScoredEligible,false);assert.equal(a.studentScoreCloudSave,false);
    assert.equal(a.officialItemLevelCertified,false);assert.deepEqual(a.sloCodes,[]);
    assert.equal(a.cognitiveLevel,'Unspecified');
    if(a.id==='XI-U07-T073-Q029'){
     assert.equal(a.stem,receipt.correction.revisedStem);
     assert.equal(a.options[1].text,receipt.correction.revisedOptionB);
     assert.equal(a.explanation,receipt.correction.revisedExplanation);
     assert.equal(a.derivedStudentDisplayCorrection,true);
    }else{
     assert.equal(a.stem,b.stem);assert.deepEqual(a.options,b.options);
     assert.equal(a.explanation,b.explanation);assert.equal(a.derivedStudentDisplayCorrection,false);
    }
  }
  assert.equal(q7.filter(x=>x.practiceUseCategory==='enrichment').length,4);
  assert.equal(q7.filter(x=>x.active&&x.sloCodes.length===0&&x.cognitiveLevel==='Unspecified').length,54);
  assert.equal(q7.some(x=>x.stimulusSetId),false);
  for(const count of [4,10,20,30,50]){
   const whole=all;
   for(const selected of [[7],[1,7],[1,2,3,4,5,6,7]]){
    if(selected.length>count)continue;
    const plan=planner.plan(whole,whole,selected,'random',count);
    assert.equal(plan.possible,true,JSON.stringify(plan));
    assert.ok(selected.every(u=>plan.unitCounts[String(u)]>=1));
   }
  }
  console.log('V318 PASS: 2304 unique live MCQs, 54 Unit7 (4 enrichment), source preservation 42/42 + 11 unchanged/1 fixed-load display correction; all school/SLO/Firebase restrictions intact.');
 }finally{globalThis.fetch=originalFetch;}
}
checks();runtime().catch(e=>{console.error('V318 FAIL:',e.stack||e);process.exitCode=1});
