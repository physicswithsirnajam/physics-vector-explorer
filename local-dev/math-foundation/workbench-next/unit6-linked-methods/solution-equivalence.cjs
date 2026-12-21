'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const original='/workspace/shared/psn-unit6-v1-qc/unit6-models.presentation.js';
const candidate='unit6-models.variants.js';
const load=f=>{
 const sandbox={module:{}};
 vm.runInNewContext(fs.readFileSync(f,'utf8')+'\nglobalThis.defaults=Unit6VariantDefaults;',sandbox);
 return sandbox;
};
const B=load(original),C=load(candidate);
a.equal(JSON.stringify(B.defaults),JSON.stringify(C.defaults));
const keyList=Object.keys(B.module.exports.specs);
a.deepEqual(keyList,Object.keys(C.module.exports.specs));
a.equal(keyList.length,11);
const alternate={
 'immersed-cylinder':[{diameter:16.8,length:27}],
 'weight-from-upthrust':[{force:11.7}],
 'gas-payload':[{structure:80},{air:1.2,gas:.2,volume:30,structure:30},{air:.8,gas:1.2}],
 'branch-speed':[{share:62},{flow:20,share:98,bore:8}],
 'channel-depth':[{depthB:.68},{depthA:.05,width:.25,discharge:6}],
 'panel-force':[{front:1.87},{back:4.1}],
 'inverse-stokes':[{speed:8},{solid:600,liquid:1250},{speed:12,solid:5000,liquid:500,viscosity:.05}],
 'equal-pressure-head':[{rise:-.2},{rise:2},{va:0}],
 'two-bore-pressure':[{flow:5.76},{a:43,b:43},{a:12,b:140,flow:20}],
 'inverse-density':[{pa:113.42,pb:112.572,refA:0,refB:0},{refA:59},{pa:12,pb:12,va:1,vb:1,rise:0},{pa:11,pb:12,va:1,vb:1,rise:0},{pa:12,pb:12,va:1,vb:2,rise:0},{pa:12,pb:12.01,va:1,vb:2,rise:0},{pa:11,pb:12,va:1,vb:2,rise:0}],
 'paired-streams':[{fast:1.4},{fast:1}],
};
const rounded = n=>Number(n.toPrecision(5));
const oracles={
 'immersed-cylinder':x=>{const V=Math.PI*(x.diameter/200)**2*(x.length/100);return [V,x.liquid*9.81*V]},
 'weight-from-upthrust':x=>[x.force/(x.liquid*9.81),x.force*x.solid/x.liquid],
 'gas-payload':x=>[x.air*x.volume*9.81,x.gas*x.volume*9.81,((x.air-x.gas)*x.volume-x.structure)*9.81],
 'branch-speed':x=>{const q=x.flow*x.share/100;return[q,x.flow-q,q*1e-3/(Math.PI*(x.bore/2000)**2)]},
 'channel-depth':x=>[x.discharge/(x.width*x.depthA),x.discharge/(x.width*x.depthB)],
 'panel-force':x=>[x.front-x.back,(x.front-x.back)*x.area*1e3],
 'inverse-stokes':x=>{const v=x.speed/1000,r=Math.sqrt(9*x.viscosity*v/(2*9.81*(x.solid-x.liquid)));return[r*1000,2*r*1000,2*r*x.liquid*v/x.viscosity]},
 'equal-pressure-head':x=>[Math.sqrt(x.va**2-2*9.81*x.rise),x.rise],
 'two-bore-pressure':x=>{const v=d=>x.flow/1000/(Math.PI*(d/2000)**2),va=v(x.a),vb=v(x.b);return [va,vb,-x.liquid*(.5*(vb**2-va**2)+9.81*x.rise)/1e3]},
 'inverse-density':x=>{const A=x.pa+x.refA,B=x.pb+x.refB,S=.5*(x.vb**2-x.va**2)+9.81*x.rise;return[A,B,S,(A-B)*1e3/S]},
 'paired-streams':x=>{const p=.5*x.density*(x.fast**2-x.slow**2);return[p,p*x.area]},
};
let accepted=0,denied=0,assertions=0;
for(const k of keyList){
 const baseline=B.defaults[k];
 const baseSpec=B.module.exports.specs[k],candidateSpec=C.module.exports.specs[k];
 a.equal(JSON.stringify([baseSpec.title,baseSpec.premise,baseSpec.fields,baseSpec.model]),JSON.stringify([candidateSpec.title,candidateSpec.premise,candidateSpec.fields,candidateSpec.model]));
 let defaultsOutput;
 for(const [i,delta] of [{},...alternate[k]].entries()){
  const x={...baseline,...delta};
  let bs;
  try{bs=baseSpec.solve(x);}catch(e){
   a.throws(()=>candidateSpec.solve(x),m=>m.name===e.name&&m.message===e.message);
   denied++; console.log(JSON.stringify({method:k,mode:'Explore',changed:delta,rejected:e.message}));continue;
  }
  const cs=candidateSpec.solve(x);
  const view=m=>JSON.stringify([m.equation,m.results,m.graph.xLabel,m.graph.yLabel,m.graph.points,m.graph.marker]);
  a.equal(view(bs),view(cs));
  a.ok(cs.steps.length>=3 && cs.steps.every(x=>x.length>40&&/\d|positive|negative|zero/.test(x)));
  a.ok(cs.graph.interpretation.length>=100);
  if(i===0)defaultsOutput=JSON.stringify(cs.steps);
  else a.notEqual(JSON.stringify(cs.steps),defaultsOutput);
  for(const [i,n] of oracles[k](x).entries()){
   const y=Number.parseFloat(cs.results[i][1]);a.ok(Math.abs(y-n)<=Math.max(1e-9,Math.abs(n)*6e-5),JSON.stringify({k,x,n,y}));
   assertions++;
  }
  accepted++; console.log(JSON.stringify({method:k,mode:i===0?'Learn':'Explore',changed:delta,results:cs.results,graphMarker:cs.graph.marker,steps:cs.steps,interpretation:cs.graph.interpretation}));
 }
}
console.error(JSON.stringify({methods:keyList.length,accepted,denied,numericalOracles:assertions,physicsAndGuardsPreserved:true}));
