'use strict';
// Browser QA must respect the existing student-facing 60-MCQ cap.
const LIMIT=60;
function scenarioGroups(inv){
 const map=new Map();
 for(const q of inv.qs){if(!q.stimulusSetId)continue;if(!map.has(q.stimulusSetId))map.set(q.stimulusSetId,[]);map.get(q.stimulusSetId).push(q.id);}
 if(map.size!==inv.groups||[...map.values()].some(ids=>ids.length!==4)||map.size*4!==inv.scenarioCount||new Set([...map.values()].flat()).size!==inv.scenarioCount||!map.size)throw Error('Invalid Unit 9 scenario inventory');
 return map;
}

function firstScenarioCount(inv){scenarioGroups(inv);return Math.min(LIMIT,inv.scenarioCount);}

function remainingScenarioBatches(inv,seen){
 const map=scenarioGroups(inv),all=new Set([...map.values()].flat());
 for(const id of seen)if(!all.has(id))throw Error('Unexpected scenario ID '+id);
 const missing=[];
 for(const [group,ids] of map){const n=ids.filter(id=>seen.has(id)).length;if(n!==0&&n!==ids.length)throw Error('Partial scenario '+group);if(n===0)missing.push(group);}
 const batches=[];for(let i=0;i<missing.length;i+=LIMIT/4){const groupIds=missing.slice(i,i+LIMIT/4);batches.push({groupIds,count:groupIds.length*4});}return batches;
}

function assertScenarioCoverage(inv,seen){const remaining=remainingScenarioBatches(inv,seen);if(remaining.length||seen.size!==inv.scenarioCount)throw Error('Incomplete scenario coverage: '+JSON.stringify(remaining));}

function shuffleDraws(order,target){
 if(new Set(order).size!==order.length||new Set(target).size!==target.length||!target.length||target.some(id=>!order.includes(id)))throw Error('Invalid target group order');
 const desired=[...target,...order.filter(id=>!target.includes(id))],working=order.slice(),draws=[];
 for(let i=working.length-1;i>0;i--){const j=working.indexOf(desired[i]);if(j<0||j>i)throw Error('Invalid shuffle permutation');draws.push(j);[working[i],working[j]]=[working[j],working[i]];}
 if(working.some((v,i)=>v!==desired[i]))throw Error('Shuffle permutation failed');
 return draws;
}

async function beginScenarioSession(page,target){
 if(!target){await page.locator('#begin').click();return;}
 // Read the real planner's group order. For follow-up coverage only, choose a
 // deterministic permutation through the first Fisher-Yates shuffle. All
 // subsequent randomness (including option shuffling) remains untouched.
 const order=await page.evaluate(()=>{const plan=selectionPlan();if(!plan.possible)throw Error('Scenario selection unavailable');return plan.completeGroups.map(g=>g[0].stimulusSetId);});
 const draws=shuffleDraws(order,target);
 await page.evaluate(({order,draws})=>{
  const actual=selectionPlan().completeGroups.map(g=>g[0].stimulusSetId);
  if(JSON.stringify(actual)!==JSON.stringify(order))throw Error('Group order changed before selection');
  const descriptor=Object.getOwnPropertyDescriptor(crypto,'getRandomValues'),original=crypto.getRandomValues;
  const restore=()=>{if(descriptor)Object.defineProperty(crypto,'getRandomValues',descriptor);else delete crypto.getRandomValues;};
  let used=0;
  try{
   if(draws.length)Object.defineProperty(crypto,'getRandomValues',{configurable:true,value:function(array){if(used<draws.length){array[0]=draws[used++];if(used===draws.length)restore();return array;}return original.call(this,array);}});
   document.getElementById('begin').click();
   if(used!==draws.length)throw Error('Expected group shuffle was not exercised');
  }finally{restore();}
 },{order,draws});
}
function assertTargetGroups(actual,target){if(target&&JSON.stringify([...actual].sort())!==JSON.stringify([...target].sort()))throw Error('Unexpected targeted scenario groups: '+JSON.stringify([...actual]));}
module.exports={LIMIT,scenarioGroups,firstScenarioCount,remainingScenarioBatches,assertScenarioCoverage,shuffleDraws,beginScenarioSession,assertTargetGroups};
