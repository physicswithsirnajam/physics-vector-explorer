#!/usr/bin/env node
'use strict';
/* V343: fail-closed EVERY-unit-combination planner coverage, including Unit 6.
 * Synthetic source-shape fixture tests a planner invariant, NOT science keys. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const manifest=JSON.parse(read('question-bank/manifest.json')).grades.find(g=>g.grade===11);
const catalog=JSON.parse(read('portal/learning-catalog.json')).grades.find(g=>g.grade===11);
const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html');
const adapter=read('shared/practice-bank-adapter-v55.js');
const plannerSource=read('shared/multi-unit-planner-v56.js');
const context={PSNPracticeBankV55:{expected:{10:manifest.liveEarlyAccessOverlays.find(x=>x.unit===10).liveMcqCount}}};vm.runInNewContext(plannerSource,context,{filename:'shared/multi-unit-planner-v56.js',timeout:10000});
const planner=context.PSNMultiUnitV56;
assert.ok(planner&&typeof planner.plan==='function');
const core=[275,206,220,640,349,560];
assert.equal(manifest.coreReleasedBankMcqCount,core.reduce((a,b)=>a+b,0));
assert.match(adapter,/6:\['unit-06-topic-61-v76-80-source\.json'/);
assert.match(adapter,/6:560/);
const published=new Map(core.map((count,i)=>[i+1,count]));
for(const u of manifest.provisionalBrowserPracticeAdditions){
 assert.ok(Number.isInteger(u.unit)&&u.unit>=7&&u.liveMcqCount>0);
 published.set(u.unit,u.liveMcqCount);
 assert.ok(builder.includes('practice-bank-unit'+u.unit+'-')&&engine.includes('practice-bank-unit'+u.unit+'-'),
  'Newly published Unit '+u.unit+' must be loaded by BOTH builder and engine');
 assert.equal(catalog.units.find(x=>x.unit===u.unit)?.partialTestBuilderMcqCount,u.liveMcqCount,
  'Published Unit '+u.unit+' must have matching Learning Hub count');
}
assert.equal(manifest.totalPublicBrowserPracticeMcqCount,[...published.values()].reduce((a,b)=>a+b,0));
assert.deepEqual([...published.keys()],[1,2,3,4,5,6,7,8],'Every live unit must be explicitly activated in builder and engine; expand versioned registry before adding a ninth');
assert.match(builder,/n===6\?'Topics 6\.1–6\.7 ONLY · 560 public provisional MCQs/);
assert.match(builder,/value="4"/);for(const count of [10,20,30,40,60])assert.ok(builder.includes('value="'+count+'"'));
assert.match(builder,/value="full"/);
const all=[];
for(const [unit,count] of published){
 for(let i=0;i<count;i++){
  const group=(unit!==6&&unit!==7&&i<24)?'u'+unit+'-scenario-'+Math.floor(i/4):null;
  all.push({id:'synthetic-u'+unit+'-'+i,unit,active:true,type:'single_choice',
    sourceQuestionNumber:i+1,stimulusSetId:group});
 }
}
let randomChecks=0,groupedChecks=0,shortChecks=0;
for(let mask=1;mask<256;mask++){
 const units=[1,2,3,4,5,6,7,8].filter((u,i)=>mask&(1<<i));
 assert.equal(planner.isValidUnits(units),true);
 for(const arrangement of ['random','grouped']){
  const p=planner.plan(all,all,units,arrangement,20);
  assert.equal(p.possible,true,units.join(',')+' '+arrangement+' 20: '+p.reason);
  assert.deepEqual(Object.keys(p.unitCounts).map(Number).sort((a,b)=>a-b),units,'All units must contribute');
  assert.equal(Object.values(p.unitCounts).reduce((a,b)=>a+b,0),20);
  assert.ok(p.allocations.every(a=>a.count>0));
  for(const allocation of p.allocations){
   for(const group of allocation.groups||[]){
    assert.equal(group.length,4);
    assert.ok(group.every(q=>q.unit===allocation.unit));
   }
  }
  if(arrangement==='random')randomChecks++;else groupedChecks++;
 }
 // Test every supported short-to-long count for every Unit 6 combination.
 if(units.includes(6))for(const count of [4,10,20,30,40,60]){
  for(const arrangement of ['random','grouped']){
   const p=planner.plan(all,all,units,arrangement,count);
   if(count<units.length){
    assert.equal(p.possible,false,'Cannot represent '+units.length+' units with '+count+' questions');
   }else{
    assert.equal(p.possible,true,units.join(',')+' '+arrangement+' '+count+': '+p.reason);
    assert.ok(p.allocations.every(a=>a.count>=1));
    assert.equal(p.allocations.reduce((n,a)=>n+a.count,0),count);
    assert.equal((p.allocations.find(a=>a.unit===6).groups||[]).length,0,'Unit6 has no published linked scenarios');
   }
   shortChecks++;
  }
 }
}
for(const units of [[6],[1,6],[6,8],[6,7],[1,2,6,8]]){
 const p=planner.plan(all,all,units,'scenario',20);
 assert.equal(p.possible,false,'Scenario-only cannot silently invent Unit6 linked sets');
 assert.match(p.reason,/Unit 6.*no complete eligible scenario group/);
}
for(const arrangement of ['random','grouped']){
 const withoutUnit6=all.filter(q=>q.unit!==6);
 const p=planner.plan(all,withoutUnit6,[1,6],arrangement,20);
 assert.equal(p.possible,false,'Never silently drop selected Unit6 when filters exclude its questions');
 assert.match(p.reason,/Unit 6 has no eligible MCQs/);
}
assert.equal(planner.isValidUnits([6,6]),false);
// V387: original V343 source-bank fixture remains eight units, but the live
// planner now allows Unit9 once its independent 24-question starter bank loads.
assert.equal(planner.isValidUnits([6,9]),true);
assert.equal(planner.isValidUnits([6,10]),true);
assert.equal(planner.isValidUnits([6,11]),false);
assert.match(engine,/PSNMultiUnitV56\.plan\(bank\.questions,eligible,cfg\.units,cfg\.arrangement,cfg\.count/);
assert.match(engine,/!cfg\.units\.every\(u=>test\.some\(q=>q\.unit===u\)\)/);
assert.match(engine,/cfg\.units\.some\(u=>u>=7\)/,'Any provisional Unit7–10 result must never trigger school-result saving');
console.log('V343 STATIC PASS: '+randomChecks+' random + '+groupedChecks+' grouped 20-MCQ subset combinations; '+shortChecks+' Unit6 count/mode cases; strict scenario-only rejection, complete groups, 8 historical baseline activation checks (V387 Waves overlay separately tested), inventory '+manifest.totalPublicBrowserPracticeMcqCount+'.');
