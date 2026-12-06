#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V339: exact Unit 7 + 8 allocation, preserve linked U8 scenarios, zero saved grades. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const sandbox={window:{}};
vm.runInNewContext(read('shared/multi-unit-planner-v56.js'),sandbox,{timeout:10000});
const planner=sandbox.window.PSNMultiUnitV56;
const q=(unit,i,group=null)=>({
 id:'V339-TEST-U'+unit+'-Q'+String(i).padStart(3,'0'),unit,
 stimulusSetId:group,sourceQuestionNumber:i,type:'single_choice',active:true,
 assessmentClassification:'summative-topic-provisional',
 sloCodes:[],cognitiveLevel:'Unspecified',difficulty:'Unspecified'
});
const u7=Array.from({length:require('./lib/unit7-live-inventory.cjs').count},(_,i)=>q(7,i+1));
const u8=Array.from({length:60},(_,i)=>q(8,i+1,i<16?'U8-scenario-'+Math.floor(i/4):null));
const u1=Array.from({length:50},(_,i)=>q(1,i+1));
const all=[...u1,...u7,...u8];
const cases=[
 {units:[7,8],arrangement:'random',count:20,groups:0},
 {units:[7,8],arrangement:'grouped',count:20,groups:1},
 {units:[7,8],arrangement:'grouped',count:10,groups:1},
 {units:[7,8],arrangement:'grouped',count:4,groups:0},
 {units:[7,8],arrangement:'random',count:4,groups:0},
 {units:[7,8],arrangement:'grouped',count:60,groups:1},
 {units:[1,7,8],arrangement:'grouped',count:30,groups:1},
 {units:[1,7,8],arrangement:'random',count:20,groups:0},
 {units:[7,8],arrangement:'random',count:60,groups:0}
];
for(const {units,arrangement,count,groups} of cases){
 assert.equal(planner.isValidUnits(units),true);
 const plan=planner.plan(all,all,units,arrangement,count);
 assert.equal(plan.possible,true,'Must allow valid '+units+' '+arrangement+' '+count+': '+plan.reason);
 assert.equal(plan.allocations.length,units.length);
 assert.equal(plan.allocations.reduce((s,x)=>s+x.count,0),count);
 assert.equal(Object.values(plan.unitCounts).reduce((x,n)=>x+n,0),count);
 assert.ok(plan.allocations.every(x=>x.count>=1),'Every selected unit contributes');
 assert.equal(new Set(plan.allocations.map(x=>x.unit)).size,units.length);
 if(arrangement==='random')assert.equal(plan.groupCount,0);
 if(arrangement==='grouped'&&groups===0)assert.equal(plan.groupCount,0,'4 MCQ quick-check cannot force Unit8 full four-set with Unit7 coverage');
 if(arrangement==='grouped'&&groups===1&&count>=10)assert.ok(plan.groupCount>=1,'Prefer complete U8 scenarios when there is room');
 for(const a of plan.allocations){
  assert.ok(a.groups.every(group=>group.length===4&&group.every(q=>q.unit===8)),'Never divide or misattribute U8 scenario');
  assert.ok(a.groups.every(group=>new Set(group.map(q=>q.stimulusSetId)).size===1));
 }
 const counts=Object.values(plan.unitCounts);
 assert.ok(Math.max(...counts)-Math.min(...counts)<=4,'Balanced allocation should not starve one unit');
}
let u7only=planner.plan(all,all,[7],'grouped',20);
assert.equal(u7only.possible,true,'Grouped single Unit7 should gracefully use independent questions');
assert.equal(u7only.groupCount,0);
let bad=planner.plan(all,all,[7,8],'scenario',20);
assert.equal(bad.possible,false,'Scenario-only cannot pretend Unit7 has linked scenarios');
assert.match(bad.reason,/Unit 7.*no complete eligible scenario group/);
assert.match(bad.reason,/Ordinary random MCQs or Mixed practice/);
assert.equal(planner.isValidUnits([7,7]),false);
assert.equal(planner.isValidUnits([7,9]),true,'New Unit9 may mix with existing Unit7'); assert.equal(planner.isValidUnits([7,10]),false,'Unit10 remains excluded without its release overlay');
const builder=read('build-your-physics-test.html'),engine=read('practice-engine/index.html');
assert.match(builder,/id="mixU7U8"/);
assert.match(builder,/\$\('mixU7U8'\)\.addEventListener\('click'/);
assert.match(builder,/el\.checked=el\.value==='7'\|\|el\.value==='8'/);
assert.match(builder,/\$\('mode-practice'\)\.checked=true/);
assert.match(builder,/const n=i\+1,live=n<=10/);
assert.match(builder,new RegExp("n===7\\?'"+require('./lib/unit7-live-inventory.cjs').count+' provisional MCQs'));
assert.match(builder,new RegExp("n===8\\?'"+u8Live.count+" provisional MCQs"));
assert.match(engine,/cfg\.units\.some\(u=>u>=7\)/);
assert.match(engine,/PSNMultiUnitV56\.plan\(bank\.questions,eligible,cfg\.units,cfg\.arrangement,cfg\.count/);
assert.match(engine,/!cfg\.units\.every\(u=>test\.some\(q=>q\.unit===u\)\)/);
for(const src of [builder,engine])assert.match(src,/arrangement==='scenario'\?n>0&&n===count/,'Scenario-only exclusion of zero group must persist');
const meta=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
assert.equal(meta.coreReleasedBankMcqCount,2250);
assert.equal(meta.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const m7=meta.provisionalBrowserPracticeAdditions.find(u=>u.unit===7),m8=meta.provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
assert.equal(m7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(m8.liveMcqCount,u8Live.count);
const catalog=json('portal/learning-catalog.json').grades.find(g=>g.grade===11).units;
for(const u of [7,8]){
 const row=catalog.find(x=>x.unit===u);
 assert.equal(row.questionBankCount,0);assert.equal(row.assessmentStatus,'not-published');
 assert.equal(row.examReady,false);assert.equal(row.cloudResultSaving,false);
}
const original=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const alternative=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
assert.equal(original.length,51);assert.equal(alternative.length,15);
assert.ok(original.slice(1).every(line=>line.endsWith(',HOLD')));
assert.ok(alternative.slice(1).every(line=>line.includes(',NO,NO,HOLD,')));
console.log('V339 STATIC PASS: 7+8 allocations 4/10/20/60, grouped/random/quick, mixed 1+7+8, intact U8 stimulus sets, strict scenario-only Unit7 error, score/hold and 2352/54/48 inventories unchanged.');
