'use strict';
const A=require('node:assert/strict');
const {LIMIT,scenarioGroups,firstScenarioCount,remainingScenarioBatches,assertScenarioCoverage,shuffleDraws,assertTargetGroups}=require('./lib/unit9-scenario-browser-sessions.cjs');
function fixture(n){return {groups:n,scenarioCount:n*4,qs:Array.from({length:n*4},(_,i)=>({id:'q'+i,stimulusSetId:'g'+Math.floor(i/4)}))};}
for(const n of [1,15,16,31,61]){
 const inv=fixture(n),first=firstScenarioCount(inv),seen=new Set(inv.qs.slice(0,first).map(q=>q.id));
 A.equal(first,Math.min(60,n*4));const batches=remainingScenarioBatches(inv,seen);
 for(const batch of batches){A.ok(batch.count<=LIMIT);A.equal(batch.count,batch.groupIds.length*4);
  const order=[...scenarioGroups(inv).keys()],draws=shuffleDraws(order,batch.groupIds),permuted=order.slice();
  for(let i=permuted.length-1;i>0;i--){const j=draws[permuted.length-1-i];A.ok(j>=0&&j<=i);[permuted[i],permuted[j]]=[permuted[j],permuted[i]];}
  A.deepEqual(permuted.slice(0,batch.groupIds.length),batch.groupIds);
  assertTargetGroups(new Set(permuted.slice(0,batch.groupIds.length)),batch.groupIds);
  for(const q of inv.qs.filter(q=>batch.groupIds.includes(q.stimulusSetId))){A.ok(!seen.has(q.id));seen.add(q.id);}
 }assertScenarioCoverage(inv,seen);A.equal(seen.size,n*4);
}
A.throws(()=>remainingScenarioBatches(fixture(16),new Set(['q0'])),/Partial scenario/);
A.throws(()=>assertScenarioCoverage(fixture(16),new Set(fixture(16).qs.slice(0,60).map(q=>q.id))),/Incomplete scenario coverage/);
A.throws(()=>remainingScenarioBatches(fixture(1),new Set(['unapproved'])),/Unexpected scenario ID/);
A.throws(()=>assertTargetGroups(new Set(['g0']),['g1']),/Unexpected targeted/);
const actual=require('./lib/unit9-approved-release-inventory.cjs');
A.equal(scenarioGroups(actual).size,actual.groups);
console.log('Unit 9 scenario capacity PASS: 4/60/64/124/244 MCQs; capped batches, full union, deterministic group selection, partial/duplicate/unapproved rejection.');
