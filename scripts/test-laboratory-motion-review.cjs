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
  'local-dev/math-foundation/motion-review.js','local-dev/math-foundation/rotation-practice.js']) vm.runInContext(read(name),context,{filename:name});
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

const values = state => Array.from(state.results, row => row[1]);
for (const w of [0,1,8,30]) {
  const {results}=evaluate('motion-recoil-frames',{M:2.4,m:0.6,w});
  near(2.4*results[0][1]+0.6*results[1][1],0);
  near(2.4*results[2][1]+0.6*results[3][1],0);
  near(results[1][1],w);
  near(results[3][1]-results[2][1],w);
}
for (const [u,v] of [[2,8],[8,2],[4,4],[0,6],[5,0]]) {
  const score=values(evaluate('motion-impulse-rail',{m:3,u,v,s:8}));
  const acceleration=(v*v-u*u)/16, time=16/(u+v);
  [acceleration,time,3*acceleration,3*(v-u),3*u,3*v].forEach((n,i)=>near(score[i],n));
}
assert.throws(()=>evaluate('motion-recoil-frames',{M:0,m:1,w:3}),{name:'RangeError'});
assert.throws(()=>evaluate('motion-impulse-rail',{m:1,u:0,v:0,s:8}),{name:'RangeError'});
for(const h of [0,2,10]) {
  for(const angle of [5,30,45,75,90]) {
    const r=evaluate('reviewRampWorkGraph',{m:1500,h,g:9.8,angle});
    near(r.work,1500*9.8*h);
    near(r.pathLength*Math.sin(angle*Math.PI/180),h);
    near(r.force*r.pathLength,r.work);
    assert.equal(r.pathLength===0,h===0);
  }
}
for(const bad of [{angle:0},{angle:91},{h:-1},{g:0},{m:0},{g:Infinity}]) {
  assert.throws(()=>evaluate('reviewRampWorkGraph',{m:3,h:2,g:9.8,angle:30,...bad}),{name:'RangeError'});
}
const rotation=vm.runInContext('LabRotationPractice.models',context);
const habitat=values(rotation['rotation-habitat'].calculate({a:10,r:40}));
[0.5,4*Math.PI,1/(4*Math.PI),15/Math.PI].forEach((n,i)=>near(habitat[i],n));
const stop=values(rotation['rotation-stop'].calculate({w:12,b:3}));
[24,4,12/Math.PI,1/15].forEach((n,i)=>near(stop[i],n));
near(values(rotation['rotation-rim'].calculate({rpm:120,r:.25}))[2],2);
near(values(rotation['rotation-arc'].calculate({theta:1.2,r:2}))[1],1.2);
const sphere=values(rotation['rotation-sphere'].calculate({m:3,r:2,omega:5}));
[24,4.8,8,40].forEach((n,i)=>near(sphere[i],n));
console.log('PASS retained recoil and impulse, ramp area and invalid domains, and rotation conversion oracles.');

const corrected = evaluate('motion-recoil-frames',{massA:2.4,m:.6,w:5});
assert.deepEqual(values(corrected),values(evaluate('motion-recoil-frames',{M:2.4,m:.6,w:5})));
near(values(rotation['rotation-arc'].calculate({length:3,r:.5}))[1],6);
near(values(rotation['rotation-stop'].calculate({w:10,b:2,r:.2}))[4],5);
near(values(rotation['rotation-stop'].calculate({w:10,elapsed:5}))[2],12.5/Math.PI);
near(values(rotation['rotation-wheel-counts'].calculate({turnsA:11,turnsB:8,elapsed:4}))[0],5.5*Math.PI);
near(values(rotation['rotation-wheel-counts'].calculate({turnsA:11,turnsB:8,elapsed:4}))[1],4*Math.PI);
near(values(rotation['rotation-crest'].calculate({r:9,offset:1,speed:0,m:2,g:10}))[0],10);
near(values(rotation['rotation-torque'].calculate({r:.5,m:4,torque:1,speed:8}))[0],4);
near(values(rotation['rotation-assembly'].calculate({r:.5,otherRadius:1,m:4,otherMass:2,base:1,force:5,lever:.4}))[1],.5);
near(values(rotation['rotation-centrifuge'].calculate({diameter:.6,rpm:120}))[0],.3*(4*Math.PI)**2);
assert.throws(()=>rotation['rotation-wheel-counts'].calculate({turnsA:1,turnsB:2,elapsed:0}),{name:'RangeError'});
assert.throws(()=>rotation['rotation-stop'].calculate({w:1,elapsed:0}),{name:'RangeError'});
console.log('PASS compliant recoil control and explicit Unit 4 method inputs and arithmetic.');

assert.deepEqual(values(evaluate('work-stop-track',{mass:4,speed:3,force:2})),[9,18,-18]);
assert.ok(values(evaluate('work-stop-track',{mass:4,speed:0,force:2})).every(value=>value===0));
assert.throws(()=>evaluate('work-stop-track',{mass:4,speed:3,force:0}),{name:'RangeError'});
