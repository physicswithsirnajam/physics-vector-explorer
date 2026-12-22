#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V306 — release-only source and runtime checks; historical V303 staging stays immutable.
// This is NOT independent academic/cognitive/SLO certification.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
const SOURCE=path.join(ROOT,'question-bank','grade-11');
const json=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
async function main(){
 const stage=json('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
 const receipt=json('question-bank/grade-11/unit-07-v306-public-practice-release.json');
 const manifest=json('question-bank/manifest.json');
 const catalog=json('portal/learning-catalog.json');
 const builder=read('build-your-physics-test.html');
 const engine=read('practice-engine/index.html');
 const plannerJs=read('shared/multi-unit-planner-v56.js');
 const wrapperJs=read('shared/practice-bank-unit7-v306.js');
 const uploader=read('portal/attempt-sync.js');
 assert.equal(stage.status,'STAGED-NOT-PUBLISHED');
 assert.equal(stage.publicSelfPractice,false);
 assert.equal(stage.ownerPublicSelfPracticePermission,false);
 assert.equal(stage.studentAvailableMcqCount,0);
 assert.equal(stage.studentScoredReleaseCount,0);
 assert.equal(stage.questions.length,30);
 assert.deepEqual(stage.stagedTopicCounts,{'7.1':10,'7.2':10,'7.3':10});
 assert.ok(stage.questions.every(q=>!q.active&&!q.boardEligible&&!q.schoolScoredEligible&&
  q.sloCodes.length===0&&q.cognitiveLevel==='Unspecified'&&q.source.officialItemLevelCertified===false));
 assert.equal(receipt.status,'provisional-browser-only-self-practice');
 assert.equal(receipt.totalLivePilotQuestions,30);
 assert.equal(receipt.schoolScoredEligible,false);
 assert.equal(receipt.boardEligible,false);
 assert.equal(receipt.studentScoreCloudSave,false);
 assert.equal(receipt.individualSloCertified,false);
 assert.deepEqual(receipt.sourceIds,stage.questions.map(q=>q.id));
 const counts={'7.1':0,'7.2':0,'7.3':0};
 for(const q of stage.questions){
  const t=q.topic.slice(0,3);assert.ok(Object.hasOwn(counts,t));counts[t]++;
  assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);
  assert.ok(q.options.some(o=>o.id===q.correctOptionId));
  assert.ok(q.explanation.length>15);
 }
 assert.deepEqual(counts,{'7.1':10,'7.2':10,'7.3':10});
 const units=manifest.grades.find(g=>g.grade===11).units;
 assert.deepEqual(units.map(u=>u.liveMcqCount),[275,206,220,640,349,560]);
 assert.equal(manifest.grades.find(g=>g.grade===11).coreReleasedBankMcqCount,2250);
 assert.equal(manifest.grades.find(g=>g.grade===11).totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
 assert.equal(manifest.grades.find(g=>g.grade===11).provisionalBrowserPracticeAdditions.length,2);
 assert.equal(manifest.grades.find(g=>g.grade===11).provisionalBrowserPracticeAdditions[0].unit,7);
 assert.equal(manifest.grades.find(g=>g.grade===11).provisionalBrowserPracticeAdditions[0].liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(units.reduce((n,u)=>n+u.liveMcqCount,0),2250);
 const u7=manifest.grades.find(g=>g.grade===11).provisionalBrowserPracticeAdditions[0];
 assert.equal(u7.exactFbiseModeReady,false);assert.equal(u7.schoolScoredEligible,false);
 assert.equal(u7.cloudResultSaving,false);assert.equal(u7.officialSummativeCountCertified,0);
 assert.equal(u7.individualSloVerifiedCount,0);assert.equal(u7.sourceTopicMcqRemainingHeldCount,require('./lib/unit7-live-inventory.cjs').held);
 const cUnits=catalog.grades.find(g=>g.grade===11).units;
 assert.equal(cUnits.find(u=>u.unit===7).questionBankCount,0);
 assert.equal(cUnits.find(u=>u.unit===7).partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
 assert.equal(cUnits.find(u=>u.unit===7).status,'planned');
 assert.equal(cUnits.find(u=>u.unit===7).assessmentStatus,'not-published');
 assert.equal(cUnits.find(u=>u.unit===8).questionBankCount,0);
 assert.equal(cUnits.find(u=>u.unit===7).cloudResultSaving,false);
 assert.equal(catalog.resources.length,59);
 assert.ok(catalog.accessNote.includes(u8Live.pretty+' provisional browser practice questions total'));
 assert.ok(builder.includes('practice-bank-unit7-v306.js?v=306'));
 assert.ok(engine.includes('practice-bank-unit7-v306.js?v=306'));
 assert.ok(builder.includes('Object.fromEntries([1,2,3,4,5,6,7,8,9,10]'));
 assert.ok(builder.includes('await Promise.all([1,2,3,4,5,6,7,8,9,10]'));
 assert.ok(builder.includes("p.mode==='class'&&!p.units.some(u=>u>=7)"));
 assert.ok(builder.includes("const selected=raw===null?[/^(?:[1-9]|10)$/.test(requestedUnit)"));
 assert.ok(builder.includes("n>=1&&n<=10"));
 assert.ok(builder.includes("Number(el.value)>10"));
 // R6 moves detailed academic coverage into a labelled disclosure. Keep
 // exact inventory, ungraded scope, and individual-certification holds explicit.
 const unit7Count=require('./lib/unit7-live-inventory.cjs').count;
 const builderNotice=builder.match(/<details class="psn-builder-support psn-student-disclosure">([\s\S]*?)<\/details>/);
 assert.ok(builderNotice,'Detailed bank coverage must remain discoverable');
 assert.ok(builderNotice[1].includes(unit7Count+' provisional Unit 7 MCQs'),'exact Unit 7 provisional count in coverage notice');
 assert.ok(builderNotice[1].includes('Units 7–10 are for Learn &amp; Practise only, not Class Test or official grading.'));
 const unit7Study=builder.match(/<article><h3>Unit 7 · Physics of Solids<\/h3>([\s\S]*?)<\/article>/);
 assert.ok(unit7Study,'Unit 7 study and practice coverage must remain discoverable');
 assert.ok(unit7Study[1].includes(unit7Count+' provisional MCQs in the Test Builder'));
 assert.ok(unit7Study[1].includes('Individual official FBISE question-level SLO certification and school-scored approval remain pending.'));
 assert.ok(builder.includes('Unit 6 is partial; Units 7–10 are ungraded Learn &amp; Practise only.'),'always-visible practice scope');
 assert.ok(engine.includes("/^(?:[1-9]|10)$/.test(params.get('unit'))"));
 assert.ok(engine.includes("if(!cfg.units.some(u=>u>=7))window.dispatchEvent(new CustomEvent('psn:practice-finished'"),'Unit7 OR Unit8 must both suppress student result-save event');
 assert.ok(engine.includes('<script type="module" src="../portal/attempt-sync.js"></script>'));
 assert.ok(uploader.includes('if(v306ContainsUnit7){updateButton();return;}'));
 assert.ok(engine.includes('unit7SloAuditNote'));
 assert.ok(builder.includes('practice-bank-unit7-v312.js?v=312'));
 assert.ok(engine.includes('practice-bank-unit7-v312.js?v=312'));
 assert.ok(uploader.includes("if(![1,2].includes(payload.unit)||record.grade!==11)"));
 assert.ok(uploader.includes('const v306ContainsUnit7='));
 assert.ok(uploader.includes('if(v306ContainsUnit7||uploading||saved'));
 assert.ok(plannerJs.includes('const MAX_UNIT=root.PSNPracticeBankV55?.expected?.[10]>0?10:9'));
 // Parse inline JS to detect syntax errors without executing browser globals.
 const scripts=[...builder.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 const engineScripts=[...engine.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 for(const [i,s] of scripts.entries())if(s.trim())new vm.Script(s,{filename:'builder inline '+i});
 for(const [i,s] of engineScripts.entries())if(s.trim()&&!s.includes('await import('))new vm.Script(s,{filename:'engine inline '+i});
 // Read the exact shipped original source adapter + V306 overlay, and prohibit network.
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async (url)=>{
  assert.equal(typeof url,'string');
  assert.ok(url.startsWith('../question-bank/grade-11/')||url.startsWith('question-bank/grade-11/'),'No outgoing URLs');
  assert.ok(!url.includes('..','../'.length),'No traversal');
  const filename=url.replace(/^\.\.\//,'');
  const absolute=path.resolve(ROOT,filename);
  assert.ok(absolute.startsWith(SOURCE+path.sep),'Bank root only');
  return fs.existsSync(absolute)?new Response(fs.readFileSync(absolute),{status:200}):new Response('not found',{status:404});
 };
 try{
  require(path.join(ROOT,'shared/practice-bank-adapter-v55.js'));
  require(path.join(ROOT,'shared/practice-bank-unit7-v306.js'));
  require(path.join(ROOT,'shared/multi-unit-planner-v56.js'));
  const adapter=globalThis.PSNPracticeBankV55,planner=globalThis.PSNMultiUnitV56;
  assert.equal(adapter.expected[7],30);
  assert.equal(adapter.expected[6],560);
  assert.equal(planner.isValidUnits([1,2,3,4,5,6,7]),true);
  assert.equal(planner.isValidUnits([8]),true,'V326 allows Unit8 independent ungraded browser practice; V306 adapter still Unit7-only');
  const byUnit={};
  for(let i=1;i<=7;i++)byUnit[i]=(await adapter.loadBank(i,'question-bank/grade-11/')).questions;
  assert.deepEqual(Object.values(byUnit).map(x=>x.length),[275,206,220,640,349,560,30]);
  const all=Object.values(byUnit).flat();
  assert.equal(all.length,2280);
  assert.equal(new Set(all.map(q=>q.id)).size,2280);
  for(let i=0;i<30;i++){
   const actual=byUnit[7][i],original=stage.questions[i];
   assert.equal(actual.id,original.id);
   assert.equal(actual.stem,original.stem);
   assert.deepEqual(actual.options,original.options);
   assert.equal(actual.correctOptionId,original.correctOptionId);
   assert.equal(actual.explanation,original.explanation);
   assert.equal(actual.active,true);
   assert.equal(actual.assessmentClassification,'summative-topic-provisional');
   assert.deepEqual(actual.sloCodes,[]);
   assert.equal(actual.cognitiveLevel,'Unspecified');
   assert.equal(actual.schoolScoredEligible,false);
   assert.equal(actual.studentScoreCloudSave,false);
  }
  const filter=(questions,scope,cognitive,slo)=>questions.filter(q=>q.active&&
   (scope==='all'||q.assessmentClassification===(scope==='formative'?'formative':'summative-theory'))&&
   (!cognitive.length||cognitive.includes(q.cognitiveLevel))&&
   (!slo.length||slo.some(s=>q.sloCodes.includes(s))));
  const eligible7=filter(byUnit[7],'all',['Unspecified'],[]);
  assert.equal(eligible7.length,30);
  assert.equal(filter(byUnit[7],'summative',['Unspecified'],[]).length,0);
  assert.equal(filter(byUnit[7],'formative',['Unspecified'],[]).length,0);
  assert.equal(filter(byUnit[7],'all',['Knowledge','Understanding','Application'],[]).length,0);
  assert.equal(filter(byUnit[7],'all',['Unspecified'],['P-11-B-22']).length,0);
  const cases=[];
  for(const count of [4,10,20,30]){
   assert.ok(eligible7.length>=count);
   const subset=eligible7.slice(0,count);
   assert.equal(new Set(subset.map(x=>x.id)).size,count);
   cases.push('Unit7 only '+count);
   for(const selected of [[1,7],[1,2,3,4,5,6,7]]){
    if(selected.length>count)continue;
    const whole=selected.flatMap(u=>byUnit[u]);
    const eligible=filter(whole,'all',['Knowledge','Understanding','Application','Unspecified'],[]);
    const p=planner.plan(whole,eligible,selected,'random',count);
    assert.equal(p.possible,true,JSON.stringify({selected,count,why:p.reason}));
    assert.equal(Object.values(p.unitCounts).reduce((a,b)=>a+b,0),count);
    assert.ok(selected.every(u=>p.unitCounts[String(u)]>=1));
    cases.push(selected.join('-')+' '+count);
   }
  }
  const all7=planner.plan(byUnit[7],eligible7,[7],'scenario',10);
  assert.equal(all7.possible,false,'No source grouped scenarios in current first30');
  console.log('V306 PASS: historical baseline still 2280 source MCQs, 30 U7 originals unaltered, '+cases.length+' unit/mixed plans, SLO/scoring/cloud hold and browser routes.');
 }finally{globalThis.fetch=originalFetch;}
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
