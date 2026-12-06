const assert = require('node:assert/strict');
const {energy, power} = require('./models.js');
const {format} = require('./math.js');
const close = (a,b) => assert.ok(Math.abs(a-b) < 1e-10, a+' vs '+b);
close(energy(2.4,3).result,10.8);
close(energy(2.4,6).result,43.2);
close(energy(2.4,0).result,0);
const state=power(2,0.1);
close(state.result,24); close(state.firstOrder,2.4);
close(state.lower,21.66); close(state.upper,26.46); close(state.fraction,0.05);
assert.equal(power(1,0.1).withinLimit,true);
assert.equal(power(1,0.0999).withinLimit,true);
assert.equal(power(1,0.1001).withinLimit,false);
close(power(2,0).lower,power(2,0).upper);
close(power(0.1,0.1).lower,0);
for (const bad of [NaN,Infinity,-Infinity,'',null,false,' ','none',-1]) {
  assert.throws(()=>energy(bad,1)); assert.throws(()=>power(1,bad));
}
assert.throws(()=>power(.1,.2));
assert.throws(()=>energy(1,13));
assert.equal(format(-0,'A',{mode:'decimal',digits:2}).text,'0.00 A');
assert.equal(format(0.00003456,'mA',{digits:3,scientific:true}).text,'≈ 3.46 × 10^(-5) mA');
assert.equal(format(-12.5,'J',{digits:3}).text,'-12.5 J');
assert.equal(format(12.375,'W',{mode:'decimal',digits:2}).text,'≈ 12.38 W');
for (const bad of ['',NaN,Infinity]) assert.throws(()=>format(bad,'kg'));
assert.throws(()=>format(1,'unknown'));
assert.throws(()=>format(1,'kg',{digits:0}));
console.log('PASS: synthetic model oracles, domain boundaries and quantity formatting');
