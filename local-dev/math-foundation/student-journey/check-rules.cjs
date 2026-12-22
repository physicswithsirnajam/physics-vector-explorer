const test=require('node:test'),assert=require('node:assert/strict');
const r=require('./learning-rules.js');
const items=['a','b','c'].map(id=>({id}));
const h=(id,ok,unit='energy')=>({id,ok,unit,seed:false});
test('One response is not a strength, weakness or active suggestion',()=>{
 const history=[h('a',false),h('b',true,'waves')];
 assert.deepEqual(r.practiceStatus(history,'energy'),{rows:[history[0]],n:1,c:0,label:'Insufficient evidence'});
 assert.equal(r.suggestedUnit(['energy','waves'],history,new Set()),undefined);
});
test('Latest response per item, true distinct denominator and no in-place mutation',()=>{
 const history=[h('a',true),h('b',false),h('a',false)];Object.freeze(history);
 const result=r.practiceStatus(history,'energy');
 assert.deepEqual([result.n,result.c,result.label],[2,0,'Review suggested']);
 assert.equal(result.rows[0].ok,false);
 result.rows[0].ok=true;assert.equal(history[2].ok,false);
 assert.equal(r.practiceStatus([...history,h('b',true),h('a',true)],'energy').label,'Promising practice evidence');
});
test('Dismissed suggestion does not mutate evidence, and another skill remains eligible',()=>{
 const history=[h('a',false),h('b',true),h('c',true,'waves'),h('d',false,'waves')];
 assert.equal(r.suggestedUnit(['energy','waves'],history,new Set()),'energy');
 assert.equal(r.suggestedUnit(['energy','waves'],history,new Set(['energy'])),'waves');
 assert.equal(r.practiceStatus(history,'energy').n,2);
});
test('Unseen items, then least recent, excluding current prompt',()=>{
 assert.equal(r.nextPrompt(items,[h('a',false),h('b',false)]).id,'c');
 assert.equal(r.nextPrompt(items,[h('a',false),h('b',false),h('c',true),h('a',true)],'c').id,'b');
 assert.equal(r.nextPrompt([items[0]],[],'a'),undefined);
});
test('Challenge refuses observation before prediction and only accepts distinct 2 and 4 settings',()=>{
 const before=new Set(), settings=new Set();
 assert.deepEqual(r.observe(before,settings,2),{evidence:before,settings});
 const pred=r.predict(before); assert.equal(before.size,0);
 const seen=r.observe(pred,settings,2);
 assert.equal(r.achievement(r.observe(seen.evidence,seen.settings,2).evidence).points,1);
 assert.equal(r.achievement(r.observe(seen.evidence,seen.settings,3).evidence).points,1);
 assert.equal(r.achievement(r.observe(seen.evidence,seen.settings,4).evidence).points,2);
});
test('Penalty-free retry, badges only at gated thresholds, no repeated point award',()=>{
 const blank=new Set();assert.equal(r.explain(blank,true).code,'prediction-required');
 assert.equal(r.achievement(new Set(['explain','transfer'])).model,false);
 const pred=r.predict(blank);assert.equal(r.explain(pred,true).code,'comparison-required');
 const a=r.observe(pred,blank,4), both=r.observe(a.evidence,a.settings,2);
 assert.equal(r.transfer(both.evidence,true).code,'explanation-required');
 assert.equal(r.explain(both.evidence,false).evidence,both.evidence);
 const model=r.explain(both.evidence,true).evidence;
 assert.deepEqual(r.achievement(model),{points:4,model:true,applied:false,milestone:'Model explanation earned'});
 assert.equal(r.transfer(model,false).evidence,model);
 const t=r.transfer(model,true);assert.equal(t.first,true);
 assert.equal(r.transfer(t.evidence,true).first,false);
 assert.equal(r.achievement(r.transfer(t.evidence,true).evidence).points,6);
 assert.equal(r.achievement(t.evidence).applied,true);
 assert.equal(r.achievement(model).applied,false);
});
