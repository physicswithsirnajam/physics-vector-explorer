'use strict';
const assert=require('node:assert/strict');
const {specs}=require('../local-dev/math-foundation/unit6-review/method-physics.js');
const g=9.81;
const n=(id,inputs,index=0)=>Number.parseFloat(specs[id].solve(inputs).results[index][1]);
const near=(actual,exact)=>assert.ok(Math.abs(actual-exact)<=Math.max(1e-7,Math.abs(exact)*6e-5),actual+' vs '+exact);
const fail=(id,inputs,message)=>assert.throws(()=>specs[id].solve(inputs),message);

const panel={front:2.4,back:1.2,area:.25};
near(n('panel-force',panel,1),300);
near(n('panel-force',{...panel,front:panel.back,back:panel.front},1),-300);
near(n('panel-force',{...panel,front:1.2},1),0);
near(n('panel-force',{...panel,front:5.4,back:4.2},1),300);
fail('panel-force',{...panel,area:0},/area/i);
fail('panel-force',{...panel,area:''},/area/i);

const airflow={slow:2,fast:4,density:1.2,area:.5};
near(n('paired-streams',airflow,0),7.2);
near(n('paired-streams',airflow,1),3.6);
near(n('paired-streams',{...airflow,slow:4,fast:2},1),-3.6);

const inverse={pa:4.5,pb:0,refA:101,refB:101,va:0,vb:3,rise:0};
near(n('inverse-density',inverse,3),1000);
near(n('inverse-density',{...inverse,pa:104.5,refA:1.0+99.0,refB:101,pb:99.0},3),1000);
near(n('inverse-density',{pa:0,pb:4.5,refA:101,refB:101,va:3,vb:0,rise:0},3),1000);
near(n('inverse-density',{...inverse,pa:105.5,refA:0},3),1000);
fail('inverse-density',{...inverse,pa:0,vb:0},/any density/);
fail('inverse-density',{...inverse,vb:0},/inconsistent/);
fail('inverse-density',{...inverse,vb:.2},/near zero/);
fail('inverse-density',{...inverse,pa:.01},/20 Pa/);
fail('inverse-density',{...inverse,pa:-4.5},/positive density/);
fail('inverse-density',{...inverse,refA:3},/60–115/);

near(n('immersed-cylinder',{diameter:10,length:20,liquid:1000},1),1.57079632679*g);
near(n('weight-from-upthrust',{force:10,liquid:1000,solid:2500},1),25);
near(n('gas-payload',{air:1.25,gas:.25,volume:10,structure:2},3),8);
assert.match(specs['gas-payload'].solve({air:1.25,gas:.25,volume:10,structure:15}).results[3][1],/no static lift/);
const neutral=specs['gas-payload'].solve({air:1.2,gas:.2,volume:10,structure:10});
assert.match(neutral.results[3][1],/0 kg.*neutral/);
assert.equal(neutral.graph.marker[1],0);
near(n('branch-speed',{flow:2,share:25,bore:20},2),5/Math.PI);
fail('branch-speed',{flow:20,share:99,bore:8},/share/i);
fail('branch-speed',{flow:20,share:90,bore:8},/teaching range/);
near(n('channel-depth',{width:2,depthA:.5,depthB:.25,discharge:1},1),2);
fail('channel-depth',{width:.25,depthA:.05,depthB:.25,discharge:1},/teaching range/);
near(n('inverse-stokes',{speed:1,viscosity:.4,liquid:1000,solid:2200}),.39103094);
fail('inverse-stokes',{speed:12,viscosity:.05,liquid:1000,solid:1001},/Reynolds/);
fail('inverse-stokes',{speed:1,viscosity:.4,liquid:1000,solid:1000},/denser/);
near(n('equal-pressure-head',{va:4,rise:.5}),Math.sqrt(16-g));
near(n('equal-pressure-head',{va:4,rise:16/(2*g)}),0);
fail('equal-pressure-head',{va:1,rise:1},/head/);
near(n('two-bore-pressure',{flow:2,a:30,b:50,rise:0,liquid:1000},2),
  .5*((.002/(Math.PI*.015**2))**2-(.002/(Math.PI*.025**2))**2));
fail('two-bore-pressure',{flow:20,a:12,b:30,rise:0,liquid:1000},/teaching range/);
console.log('PASS independent fluid-method baselines and signed, zero, invalid/near-zero and domain boundaries for all 11 variants.');
