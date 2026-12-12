'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const context = vm.createContext();
vm.runInContext('globalThis.window = globalThis;',context);
for (const name of ['portal/unit-03-motion-engine.js','portal/unit-03-collision-engine.js',
  'local-dev/math-foundation/motion-review.js']) vm.runInContext(read(name),context,{filename:name});
const model = vm.runInContext('LabMotionReview.models',context);
const evaluate = (id, v) => model[id].calculate(v);
const near = (actual, expected) => assert.ok(Math.abs(actual-expected)<1e-8);
const a = evaluate('motion-constant',{u:4,a:-2,t:4});
assert.equal(a.s,0);
assert.equal(a.distance,8);
assert.equal(a.v,-4);
assert.equal(a.turnTime,2);
assert.equal(evaluate('motion-constant',{u:0,a:0,t:0}).distance,0);
assert.throws(()=>evaluate('motion-constant',{u:0,a:21,t:1}), /finite number/);
const p = [30,60].map(angle=>evaluate('motion-projectile',{speed:20,angle,gravity:10}));
near(p[0].range,p[1].range);
near(p[0].maxHeight,5);
near(p[0].flightTime,2);
assert.throws(()=>evaluate('motion-projectile',{speed:20,angle:30,gravity:0}), /finite number/);
const c = evaluate('motion-collision',{m1:5,m2:10,u1:10,u2:5});
near(c.v1,10/3);
near(c.v2,25/3);
near(c.momentumBefore,c.momentumAfter);
near(c.kineticBefore,c.kineticAfter);
assert.throws(()=>evaluate('motion-collision',{m1:5,m2:10,u1:5,u2:5}), /approach and collide/);
const jump = evaluate('jump',{h:5,g:10});
near(jump.results[1][1],2);
assert.match(jump.substitution,/10 × 5/);
const launch = evaluate('horizontal',{h:20,u:6,g:10});
near(launch.results[0][1],12);
assert.match(launch.substitution,/6 × 2/);
const pair = evaluate('paired-kinematics',{u:72,v:36,a:2,carInitial:4,carFinal:8,carDistance:24});
for (const [index, expected] of [5,1,4].entries()) near(pair.results[index][1],expected);
assert.match(pair.intermediate,/10 m\/s.*6 m\/s/);
assert.throws(()=>evaluate('paired-kinematics',{u:0,v:1,a:2,carInitial:4,carFinal:8,carDistance:24}),{name:'RangeError'});
const drop = evaluate('drop',{t:3,g:10});
near(drop.results[1][1],-30);
assert.match(drop.substitution,/−10 × 3/);
const sticking = evaluate('motion-sticking',{m1:2,m2:3,u1:5,u2:0});
near(sticking.v1,2);
near(sticking.v2,2);
assert.ok(sticking.kineticAfter < sticking.kineticBefore);

const units = require('../local-dev/math-foundation/interface/units.cjs');
const {assembleOverlay} = require('../local-dev/math-foundation/interface/release-overlay.cjs');
assert.ok(units[3].originalPractice);
assert.equal(Object.keys(units[3].models).length,16);
assert.deepEqual(Object.keys(units[3].models),Object.keys(units[3].approvedRecordSha256));
const reversal = evaluate('motion-constant',{u:-2.5,a:.8,t:5});
near(reversal.s,-2.5);
near(reversal.distance,5.3125);
for (const [speed,angle,time,peak,range] of [
  [8,55,1.336027799,2.188819806,6.130512511],
  [16,40,2.096758768,5.391082225,25.699366439],
  [11,25,.947767763,1.101495903,9.448662346]]) {
  const result = evaluate('motion-projectile',{speed,angle,gravity:9.81});
  near(result.flightTime,time);
  near(result.maxHeight,peak);
  near(result.range,range);
}
assert.throws(()=>assembleOverlay([],read,[{unit:units[3],records:[]}]),/held for private review/);
console.log('PASS Unit 3 shared-adapter oracles, signed reversal, complementary range, momentum/energy, invalid domains and private-only boundary.');
