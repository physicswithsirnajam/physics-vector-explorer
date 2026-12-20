'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const origin=new URL(process.env.PSN_V1_ORIGIN);
 assert.equal(origin.hostname,'127.0.0.1');
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:320,height:720}});
  await p.route('**/*',r=>new URL(r.request().url()).origin===origin.origin?r.continue():r.abort());
  const result=()=>p.locator('#result').innerText();
  const open=async id=>p.goto(new URL('/numerical-laboratory/interface/#lab-phys11-u06-'+id,origin).href);
  await open('pr01-v2');
  assert.match(await result(),/2\.5 m\/s.*0\.0045 m³\/s.*4\.5 L\/s/);
  const graph=p.locator('#graph');
  await p.locator('[data-mode=explore]').press('Enter');
  const original=await graph.innerHTML();
  await p.locator('#v1').fill('-1.25');
  assert.match(await result(),/[-−]2\.5 m\/s.*[-−]0\.0045/);
  assert.match(await p.locator('#observation').innerText(),/right to left/);
  assert.notEqual(await graph.innerHTML(),original);
  await p.locator('#v1').fill('0');
  assert.match(await result(),/0 m\/s.*0 m³\/s/);
  await p.locator('#v1').fill('3');
  assert.match(await p.locator('#error').innerText(),/teaching range/);
  assert.ok(await graph.isHidden());
  await open('pr02-v2');
  assert.match(await result(),/125\.5/);
  await p.locator('[data-mode=explore]').press('Enter');
  await p.locator('#depth').fill('0');
  assert.match(await result(),/101/);
  await p.locator('#surface').fill('110');
  assert.match(await result(),/110/);
  await p.locator('#depth').fill('2.5');
  assert.match(await result(),/134\.5/);
  assert.ok(await graph.isVisible());
  console.log('Unit 6 signed continuity and hydrostatic pressure: independent defaults, valid reverse/zero, area-bound denial, and zero-depth/non-atmospheric surface pressure.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
