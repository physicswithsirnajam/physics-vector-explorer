'use strict';
// Read the canonical active inventory, not an obsolete historic total.
// Independently check arithmetic against registered per-unit counts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const g=JSON.parse(fs.readFileSync(path.join(root,'question-bank/manifest.json'),'utf8')).grades.find(x=>x.grade===11);
const registered=[...g.units,...g.provisionalBrowserPracticeAdditions,...g.liveEarlyAccessOverlays];
const counts=new Map(registered.map(x=>[x.unit,x.liveMcqCount]));
assert.equal(counts.size,registered.length,'Unit inventory duplicates');
assert.ok([...counts.values()].every(n=>Number.isInteger(n)&&n>0));
assert.deepEqual([...counts.keys()].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9]);
const total=[...counts.values()].reduce((a,b)=>a+b,0);
assert.equal(total,g.currentLiveBrowserPracticeMcqCount,'Canonical total must match independent per-unit sum');
const course=JSON.parse(fs.readFileSync(path.join(root,'portal/learning-catalog.json'),'utf8')).grades.find(x=>x.grade===11);
for(const n of [6,7,8,9])assert.equal(course.units.find(x=>x.unit===n).partialTestBuilderMcqCount,counts.get(n),'Catalogue count disagreement for unit '+n);
module.exports={total,counts};
