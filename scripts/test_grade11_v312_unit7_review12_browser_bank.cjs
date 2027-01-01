#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V312: end-to-end source, release, FBISE and ungraded bank integration.
 * Does not certify item SLOs, score school tests or read any private teacher draft.
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..'),SOURCE=path.join(ROOT,'question-bank','grade-11');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8'),json=p=>JSON.parse(read(p));
const old=json('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
const stage=json('question-bank/grade-11/unit-07-v308-next12-staged-review.json');
const receipt=json('question-bank/grade-11/unit-07-v312-additional12-browser-practice-release.json');
const manifest=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html');
const guide=read('student-guide.html'),nav=read('shared/navigation.js'),af=read('portal/grade11-unit7-fbise-framework-guide-v312.html');
async function run(){
 assert.equal(old.questions.length,30);
 assert.equal(stage.questions.length,12);assert.equal(stage.status,'STAGED-NOT-PUBLISHED');
 assert.equal(stage.studentAvailableMcqCount,0);assert.equal(stage.publicSelfPractice,false);
 assert.equal(receipt.sourceBankId,stage.bankId);
 assert.equal(receipt.status,'provisional-browser-only-self-practice');
 assert.equal(receipt.newQuestionCount,12);assert.equal(receipt.newUnit7Count,42);
 assert.equal(receipt.practiceUseCounts.core,10);assert.equal(receipt.practiceUseCounts.enrichment,2);
 assert.equal(receipt.newTotalStudentPractice,2292);
 assert.equal(receipt.officialFramework.sourcePdfSha256,'b32750bffe85fb1515ab88c97def4bea78a3a5993294bb20c47d266521c05950');
 assert.deepEqual(receipt.officialFramework.frameworkPdfPages,[10,11]);
 assert.equal(receipt.officialFramework.sectionAQuestions,80);
 assert.equal(receipt.officialFramework.sectionAMarks,40);
 assert.equal(receipt.officialFramework.mcqMarkEach,0.5);
 assert.equal(receipt.officialFramework.unit7AllTheseAreSummativeTheory,true);
 assert.equal(receipt.individualSloCertifiedCount,0);
 assert.equal(receipt.cognitiveCertifiedCount,0);
 assert.equal(receipt.schoolScoredEligible,false);
 assert.equal(receipt.studentScoreCloudSave,false);
 assert.equal(receipt.officialPerItemSloCognitiveCertification,false);
 assert.equal(receipt.independentQualifiedTeacherScienceCertification,false);
 assert.equal(receipt.items.length,12);assert.equal(new Set(receipt.sourceIds).size,12);
 const map=new Map(receipt.items.map(i=>[i.id,i]));
 const orig=new Set(old.questions.map(q=>q.id));
 assert.equal(orig.size,30);
 const cats={core:0,enrichment:0},topics={'7.1':0,'7.2':0,'7.3':0};
 for(const q of stage.questions){
  const i=map.get(q.id);assert.ok(i);
  assert.equal(i.sourceRowSha256,q.source.originalQcRowSha256);
  assert.equal(i.topic,q.topic);assert.equal(orig.has(q.id),false);
  cats[i.practiceUse]++;topics[q.topic]++;
  assert.equal(i.studentSloFilterEligible,false);
  assert.equal(i.studentCognitiveFilterEligible,false);
  assert.equal(i.officialPerItemSloCertification,false);
  assert.equal(i.schoolScoredEligible,false);
  assert.deepEqual(q.sloCodes,[]);
  assert.equal(q.cognitiveLevel,'Unspecified');
  assert.equal(q.active,false);
  assert.equal(q.schoolScoredEligible,false);
 }
 assert.deepEqual(cats,{core:10,enrichment:2});
 assert.deepEqual(topics,{'7.1':4,'7.2':4,'7.3':4});
 assert.equal(map.get('XI-U07-T073-Q026').proposedSlo,null);
 assert.equal(map.get('XI-U07-T073-Q026').practiceUse,'enrichment');
 assert.equal(map.get('XI-U07-T073-Q027').proposedItemCognitive,'Understanding');
 assert.equal(map.get('XI-U07-T073-Q027').frameworkParentCognitive,'Application');
 const g=manifest.grades.find(g=>g.grade===11);
 assert.equal(g.coreReleasedBankMcqCount,2250);
 assert.equal(g.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
 const u7=g.provisionalBrowserPracticeAdditions.find(x=>x.unit===7);
 assert.equal(u7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(u7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
 assert.equal(u7.originalNbfEndExerciseStillHeld,34);
 assert.equal(u7.individualSloVerifiedCount,0);
 assert.equal(u7.cloudResultSaving,false);
 const c7=catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===7);
 const c8=catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===8);
 assert.equal(c7.partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(c7.questionBankCount,0);
 assert.equal(c7.examReady,false);assert.equal(c7.cloudResultSaving,false);
 assert.equal(c7.newlyReviewedUnscoredCount,require('./lib/unit7-live-inventory.cjs').reviewedCount);assert.equal(c7.ungradedEnrichmentMcqCount,require('./lib/unit7-live-inventory.cjs').enrichment);
 assert.equal(c8.questionBankCount,0);
 // V313: prevent stale post-merge public counts while preserving 0 school-scored Unit 7/8 items.
 assert.match(manifest.bankVersion,new RegExp('^v[0-9]+-core2250-plus-unit7-'+ require('./lib/unit7-live-inventory.cjs').count +'-plus-unit8-'));
 assert.equal(catalog.catalogVersion,'pilot-v342-unit8-60-independent-provisional-browser-practice-preserve-50-14-held');
 assert.match(catalog.accessNote,new RegExp(require('./lib/unit7-live-inventory.cjs').count+' source-matched provisional Unit 7 MCQs'));
 assert.match(catalog.accessNote,new RegExp(u8Live.pretty+' provisional browser practice questions total'));
 assert.doesNotMatch(catalog.accessNote,/30 owner-authorized, source-matched Unit 7 MCQs/);
 assert.match(builder,new RegExp('Unit 7 caution:</strong> all '+ require('./lib/unit7-live-inventory.cjs').count +' provisional source-matched MCQs'));
 assert.doesNotMatch(builder,/Unit 7 caution:<\/strong> all 30 provisional/);
 assert.match(builder,/Unit 7 cannot launch in Class Test mode or as a secure\/scored exam/);
 assert.match(builder,new RegExp('Unit 8 now offers '+u8Live.count+' original provisional questions'));assert.equal(c8.partialTestBuilderMcqCount,u8Live.count);assert.equal(c8.questionBankCount,0);
 assert.equal(c7.assessmentStatus,'not-published');
 assert.equal(c7.practiceStatus,'provisional-browser-only-not-school-scored');
 for(const page of [builder,engine]){assert.match(page,/practice-bank-unit7-v306\.js\?v=306/);assert.match(page,/practice-bank-unit7-v312\.js\?v=312/);assert.match(page,/practice-bank-unit7-v318\.js\?v=318/);}
 assert.match(builder,new RegExp(u8Live.pretty));assert.match(guide,/import \{updateGuide\} from '\.\/portal\/practice-availability\.js'/);
 const navCountMarkers=["unit.questionBankCount||unit.partialTestBuilderMcqCount||0", "count+' provisional MCQs'", "'psn-drawer-unit-status'", "name.append(status)", "summary.append(name,indicator)", "individual teacher signoffs", "unit.unit===7&&preview&&unit.partialTestBuilderMcqCount>=54"];
 const navCountContract=s=>navCountMarkers.every(m=>s.includes(m));
 assert.ok(navCountContract(nav),"Unit7 native summary derives catalogue count and keeps provisional teacher hold");
 for(const marker of navCountMarkers)assert.equal(navCountContract(nav.split(marker).join("REMOVED_CONTRACT")),false,"negative mutation must fail: "+marker);
 assert.match(engine,/figure714TeachingCaution/);
 assert.match(engine,/unit7SloAuditNote/);
 assert.match(af,/P-11-B-22/);assert.match(af,/P-11-B-28/);assert.match(af,/50% MCQ marks and 50% descriptive marks/);
 assert.match(af,/Q26/);assert.match(af,/Q27/);
 const scripts=[...builder.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]),
 engineScripts=[...engine.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 for(const [i,s] of scripts.entries())if(s.trim())new vm.Script(s,{filename:'builder inline '+i});
 for(const [i,s] of engineScripts.entries())if(s.trim()&&!s.includes('await import('))new vm.Script(s,{filename:'engine inline '+i});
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
  const adapter=globalThis.PSNPracticeBankV55,planner=globalThis.PSNMultiUnitV56;
  assert.equal(adapter.expected[7],54);
  const byUnit={};
  for(let u=1;u<=7;u++)byUnit[u]=(await adapter.loadBank(u,'question-bank/grade-11/')).questions;
  assert.deepEqual(Object.values(byUnit).map(q=>q.length),[275,206,220,640,349,560,54]);
  const all=Object.values(byUnit).flat();
  assert.equal(all.length,2304);
  assert.equal(new Set(all.map(q=>q.id)).size,2304);
  for(let i=0;i<30;i++){
   const x=byUnit[7][i],q=old.questions[i];
   assert.equal(x.id,q.id);assert.equal(x.stem,q.stem);
   assert.deepEqual(x.options,q.options);assert.equal(x.correctOptionId,q.correctOptionId);
   assert.equal(x.explanation,q.explanation);
  }
  for(let i=0;i<12;i++){
   const x=byUnit[7][30+i],q=stage.questions[i],r=map.get(q.id);
   assert.equal(x.id,q.id);assert.equal(x.stem,q.stem);
   assert.deepEqual(x.options,q.options);assert.equal(x.correctOptionId,q.correctOptionId);
   assert.equal(x.explanation,q.explanation);
   assert.equal(x.practiceUseCategory,r.practiceUse);
   assert.equal(x.active,true);
   assert.deepEqual(x.sloCodes,[]);
   assert.equal(x.cognitiveLevel,'Unspecified');
   assert.equal(x.officialItemLevelCertified,false);
   assert.equal(x.schoolScoredEligible,false);
   assert.equal(x.studentScoreCloudSave,false);
  }
  const eligible=byUnit[7].filter(q=>q.active&&q.assessmentClassification==='summative-topic-provisional'&&q.cognitiveLevel==='Unspecified'&&q.sloCodes.length===0);
  assert.equal(eligible.length,54);
  for(const count of [4,10,20,30,40]){
   assert.ok(eligible.length>=count);
   for(const selected of [[1,7],[1,2,3,4,5,6,7]]){
    if(selected.length>count)continue;
    const whole=selected.flatMap(u=>byUnit[u]);
    const p=planner.plan(whole,whole,selected,'random',count);
    assert.equal(p.possible,true,JSON.stringify({selected,count,reason:p.reason}));
    assert.equal(Object.values(p.unitCounts).reduce((a,b)=>a+b,0),count);
    assert.ok(selected.every(u=>p.unitCounts[String(u)]>=1));
   }
  }
  assert.equal(byUnit[7].some(q=>q.stimulusSetId),false);
  console.log('V312 historical regression PASS: original V306 30 + V312 12 unchanged; V318 adds 12 with 54 Unit7 / 2304 total; named SLO, secure grades, Firebase and Unit8 remain held.');
 }finally{globalThis.fetch=originalFetch;}
}
run().catch(e=>{console.error('V312 FAIL: '+e.stack);process.exitCode=1});
