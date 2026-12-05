#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V387: real browser smoke for Unit9 source-independent early access.
// Test remains local/ungraded: no Firebase credentials or student data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const liveCount=JSON.parse(fs.readFileSync(path.join(root,'question-bank/manifest.json'),'utf8')).grades.find(g=>g.grade===11).liveEarlyAccessOverlays.find(u=>u.unit===9).liveMcqCount;
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png',
 '.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  let file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep))throw Error('Outside repository');
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('not found');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end('not found')}
});
async function waitLive(page){
 await page.waitForFunction(n=>document.querySelector('#unit9-live-status')?.textContent.includes(n+' live independently authored provisional MCQs'),liveCount,{timeout:90000});
}
async function setCount(page,count){await page.locator('#quantity').selectOption(String(count));}
// Check actual page reflow at every practice step; print actionable evidence on failure.
async function assertViewport(page,stage,refs=[]){
 const geometry=await page.evaluate(()=>{
  const width=document.documentElement.clientWidth,overflow=document.documentElement.scrollWidth-width;
  const offenders=overflow>5?Array.from(document.querySelectorAll('body *')).filter(e=>{
   const r=e.getBoundingClientRect();
   if(r.width===0||r.height===0||r.right<=width+5)return false;
   // Ignore descendants of intentional, locally scrollable math/text regions.
   return !e.parentElement?.closest('.qstem,.option-txt,.hint,.feedback,.review-item>strong,.review-item>p,.psn-nav-links');
  }).slice(0,12).map(e=>({tag:e.tagName,id:e.id,className:typeof e.className==='string'?e.className:'',right:Math.round(e.getBoundingClientRect().right),text:e.textContent.trim().slice(0,100)})):[];
  return {width,overflow,offenders};
 });
 assert.ok(geometry.overflow<=5,'Mobile overflow in practice '+stage+': '+JSON.stringify(geometry)+'; question refs '+refs.join(', '));
}
async function smokeOne(browser,base,units,arrangement,count,width=390){
 const page=await browser.newPage({viewport:{width,height:850}});
 const jsErrors=[];page.on('pageerror',e=>jsErrors.push(e.message));
 await page.addInitScript(()=>{window.__uploaded=0;window.addEventListener('psn:practice-finished',()=>window.__uploaded++);});
 try{
  await page.goto(base+'practice-engine/index.html?units='+units.join(',')+'&count='+count+'&arrangement='+arrangement+'&scope=all',{waitUntil:'domcontentloaded'});
  await page.locator('#start:not(.hidden)').waitFor({timeout:90000});
  const summary=await page.locator('#setupSummary').innerText();
  assert.match(summary,new RegExp(count+' MCQs'));
  for(const u of units)assert.ok(summary.includes('Unit '+u),'Missing unit '+u+' in practice setup');
  await page.locator('#begin').click();
  await page.locator('#quiz:not(.hidden)').waitFor({timeout:30000});
  const selected=new Set(),cases=new Map(),refs=[];
  await assertViewport(page,'initial question');
  for(let i=0;i<count;i++){
   const label=await page.locator('#tags').innerText(),m=label.match(/Unit (\d+)/);
   assert.ok(m,'Question unit tag missing');selected.add(Number(m[1]));
   assert.equal(await page.locator('#choices label').count(),4,'Always four answer options');
   const counter=await page.locator('#qcounter').innerText();
   const match=counter.match(/Scenario (\d+) \((\d+)\/(\d+)\)/);
   if(match){
    const key=match[1];
    if(!cases.has(key))cases.set(key,[]);
    cases.get(key).push(Number(match[2]));
    assert.equal(Number(match[3]),4);
    assert.equal(await page.locator('#stimulusPanel').isVisible(),true);
   }
   refs.push((await page.locator('#question-reference').innerText()).trim());
   await assertViewport(page,'question '+(i+1),refs.slice(-1));
   if(i<count-1)await page.locator('#next').click();
  }
  assert.deepEqual([...selected].sort((a,b)=>a-b),units,'Every selected unit must contribute to the completed test');
  if(arrangement==='scenario')assert.ok(cases.size>=1,'Scenario-only must retain a full source context');
  for(const items of cases.values())assert.deepEqual(items,[1,2,3,4],'No split or reordered scenario');
  // Every unattempted practice test requests confirmation; accept that dialog
  // rather than having Playwright silently dismiss it and skip the result view.
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#submit').click();
  await page.locator('#result:not(.hidden)').waitFor({timeout:30000});
  assert.equal(await page.locator('#save-result').isDisabled(),true,'Unit9 and mixed ungraded grades must never upload');
  assert.equal(await page.evaluate(()=>window.__uploaded),0,'Never emit cloud result saving event');
  assert.deepEqual(jsErrors,[],'JS errors in live Unit9 engine');
  await assertViewport(page,'completed review',refs);
  assert.equal(await page.locator('#review .review-item').count(),count,'All solutions must remain rendered');
  // Verify that a deliberately long unbroken expression is not silently clipped.
  // This is a separate CSS stress fixture, after actual-question checks, not a bank item.
  if(width===320){
   const stress=await page.evaluate(()=>{
    const p=document.createElement('p'),token='E=I×A×t×0.80×0.25×'.repeat(20)+'60J';
    p.textContent=token;document.querySelector('#review .review-item').append(p);
    const complete=p.textContent===token,style=getComputedStyle(p);
    return {complete,wrap:style.overflowWrap,overflowX:style.overflowX};
   });
   assert.equal(stress.complete,true);assert.equal(stress.wrap,'anywhere');assert.equal(stress.overflowX,'auto');
   await assertViewport(page,'long-expression stress fixture',refs);
  }
  return {units,count,arrangement,width,scenarios:cases.size};
 }finally{await page.close()}
}
(async()=>{
 await new Promise((ok,fail)=>server.listen(0,'127.0.0.1',e=>e?fail(e):ok()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.goto(base+'build-your-physics-test.html?unit=9',{waitUntil:'domcontentloaded'});
    await waitLive(page);
    assert.equal(await page.locator('input[name="unit"][value="9"]').isChecked(),true);
    assert.equal(await page.locator('input[name="unit"][value="9"]').isEnabled(),true);
    assert.match(await page.locator('#availabilityCount').innerText(),new RegExp(liveCount+' eligible MCQ'));
    assert.equal(await page.locator('#quickStartLink').isVisible(),true,'20 Unit9 MCQs must be selectable');
    for(const count of [4,10,20,30,40,60]){
     await setCount(page,count);
     assert.equal(await page.locator('#quickStartLink').isVisible(),count<=liveCount,
      'Real available length required: Unit9 '+count);
    }
    await setCount(page,20);
    await page.locator('#allUnits').click();
    assert.equal(await page.locator('input[name="unit"]:checked').count(),10);
    await setCount(page,4);
    assert.equal(await page.locator('#quickStartLink').isVisible(),false,'4 questions cannot cover 10 selected units');
    await setCount(page,10);
    assert.equal(await page.locator('#quickStartLink').isVisible(),true,'10 questions can cover 10 units');
    await page.goto(base+'build-your-physics-test.html?units=6,8,9',{waitUntil:'domcontentloaded'});
    await waitLive(page);
    assert.deepEqual(await page.locator('input[name="unit"]:checked').evaluateAll(xs=>xs.map(x=>Number(x.value))),[6,8,9]);
    // A mixed test is not ready until all three independently fetched unit banks resolve.
    await page.waitForFunction(n=>document.getElementById('availabilityCount')?.textContent.includes(n+' eligible MCQ'),560+u8Live.count+liveCount,{timeout:90000});
    await page.locator('#quickStartLink').waitFor({state:'visible',timeout:15000});
    assert.equal(await page.locator('#quickStartLink').isVisible(),true,'Mix Unit6 + 8 + 9 at 20 MCQs');
    await page.locator('#arrangement').selectOption('grouped');
    assert.equal(await page.locator('#quickStartLink').isVisible(),true,'Mixed intact scenarios must be available');
    await page.locator('#arrangement').selectOption('scenario');
    assert.equal(await page.locator('#quickStartLink').isVisible(),false,'Unit6 has no scenario groups: reject with reason');
    assert.match(await page.locator('#availabilityNote').innerText(),/Unit 6.*no complete eligible scenario group/);
    assert.deepEqual(errors,[]);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow<=5,'Test Builder horizontal overflow '+width+': '+overflow);
   }finally{await page.close()}
  }
  const outcomes=[
   await smokeOne(browser,base,[9],'scenario',4),
   await smokeOne(browser,base,[9],'grouped',20),
   await smokeOne(browser,base,[6,8,9],'grouped',20),
   await smokeOne(browser,base,[6,8,9],'grouped',20,320)
  ];
  const page=await browser.newPage({viewport:{width:400,height:900}});
  try{
   await page.goto(base+'portal/exam-quick-access.html?unit=9',{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('#unit-filter').inputValue(),'9');
   assert.equal(await page.locator('details.unit[data-unit="9"]').count(),1);
   assert.ok((await page.locator('details.unit[data-unit="9"]').innerText()).includes(String(liveCount)));
   await page.goto(base+'portal/unit-09-learning-desk-v387.html',{waitUntil:'domcontentloaded'});
   assert.match(await page.locator('h1').innerText(),/Waves/);
   assert.ok((await page.locator('body').innerText()).includes(liveCount+' original provisional'));
  }finally{await page.close()}
  console.log('V387 BROWSER PASS: mobile+desktop Unit9 manifest-derived availability and honest capacity, all ten-unit selection, Unit6/8/9 mixed 20, two scenario/solo tests, no grade uploads, Exam Quick Access and Waves learning desk. '+JSON.stringify(outcomes));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
})().catch(err=>{console.error(err);process.exitCode=1});
