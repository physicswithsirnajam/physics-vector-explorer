#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V342 public Test Builder -> Engine real Chromium journey, ungraded Set4 integration. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
 '.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let f=path.resolve(root,'.'+pathname);
  if(!f.startsWith(root+path.sep))throw Error('outside repo');
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end('Not found');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404);res.end('Not found')}
});
const ensureReady=async page=>{
 await page.waitForFunction(n=>document.querySelector('#availabilityCount')?.textContent?.includes(n+' eligible MCQ')&&
  document.querySelector('#pilotAvailability')?.textContent?.includes('Ready:'),u8Live.count,{timeout:60000});
};
(async()=>{
 await new Promise((res,rej)=>server.listen(0,'127.0.0.1',err=>err?rej(err):res()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:860}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
   await page.addInitScript(()=>{window.__v342FinishedEvents=0;window.addEventListener('psn:practice-finished',()=>window.__v342FinishedEvents++)});
   try{
    await page.goto(base+'build-your-physics-test.html?unit=8',{waitUntil:'domcontentloaded'});
    await ensureReady(page);
    assert.equal(await page.locator('input[name="unit"][value="8"]').isChecked(),true);
    assert.match(await page.locator('.unit-option').nth(7).innerText(),new RegExp(u8Live.count+' provisional MCQs'));
    const result=await page.evaluate(async()=>{
     const b=await window.PSNPracticeBankV55.loadBank(8,'question-bank/grade-11/');
     const ids=b.questions.map(q=>q.id);
     return {
      id:b.bankId, count:b.questions.length,unique:new Set(ids).size,
      set3:ids.filter(x=>x.startsWith('XI-U08-V332-GUIDE-SC')).length,
      set4:ids.filter(x=>x.startsWith('XI-U08-V337-SET4-SC')).length,
      scenario:b.questions.filter(q=>q.stimulusSetId).length,
      groups:new Set(b.questions.filter(q=>q.stimulusSetId).map(q=>q.stimulusSetId)).size,
      keys:b.questions.filter(q=>q.id.startsWith('XI-U08-V337-SET4-SC')&&q.explanationHtml?.includes('Step 2.')).length,
      score:b.schoolScoredEligible,cloud:b.studentScoreCloudSave,secure:b.secureExam
     };
    });
    assert.deepEqual(result,{id:'PSN-XI-U08-ADD-ORIGINAL-PROVISIONAL-UNSCORED',
     count:u8Live.count,unique:u8Live.count,set3:12,set4:12,scenario:u8Live.scenario,groups:u8Live.groups,keys:12,score:false,cloud:false,secure:false});
    assert.ok(await page.locator('#quickStartLink').isVisible(),'Student-facing primary test link must be visible');
    const builderOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(builderOverflow<=4,'Builder overflow '+width);
    await page.goto(base+'practice-engine/index.html?unit=8&count=16&scope=all&arrangement=scenario&feedback=end&timer=0',{waitUntil:'domcontentloaded'});
    await page.locator('#start:not(.hidden)').waitFor({timeout:60000});
    assert.match(await page.locator('#setupSummary').innerText(),/16 MCQs.*Unit 8/);
    assert.equal(await page.locator('#save-result').isDisabled(),true);
    await page.locator('#begin').click();
    await page.locator('#quiz:not(.hidden)').waitFor({timeout:25000});
    const groups=new Map();
    for(let k=0;k<16;k++){
     const tag=await page.locator('#tags').innerText();
     assert.match(tag,/Unit 8/);
     const label=await page.locator('#qcounter').innerText();
     const m=label.match(/Scenario (\d+) \((\d+)\/(\d+)\)/);
     assert.ok(m,'All 16 questions must have intact scenario context: '+label);
     assert.equal(Number(m[3]),4);
     assert.equal(await page.locator('#stimulusPanel').isVisible(),true);
     if(!groups.has(m[1]))groups.set(m[1],[]);
     groups.get(m[1]).push(Number(m[2]));
     if(k<15)await page.locator('#next').click();
    }
    assert.equal(groups.size,4);
    for(const [name,seq] of groups)assert.deepEqual(seq,[1,2,3,4],'Broken group '+name);
    await page.locator('#submit').click();
    await page.locator('#result:not(.hidden)').waitFor({timeout:18000});
    const stats=await page.locator('#unitStats').innerText();
    assert.match(stats,/Unit 8:/);
    assert.match(stats,/\/16 correct/);
    assert.equal(await page.locator('#save-result').isDisabled(),true);
    assert.equal(await page.evaluate(()=>window.__v342FinishedEvents),0,'Provisional results must not trigger Firebase save event');
    const reportOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(reportOverflow<=4,'Results overflow '+width);
    assert.deepEqual(errors,[],'Browser errors '+width);
    console.log('V342 CHROMIUM '+width+'px PASS: real 60-item Unit8 bank, 16 linked scenario MCQs in four complete sets, no grade event/saving');
   }finally{await page.close()}
  }
  const page=await browser.newPage({viewport:{width:390,height:820}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  try{
   await page.goto(base+'practice-engine/index.html?unit=8&count=60&scope=all&arrangement=grouped&feedback=end&timer=0',{waitUntil:'domcontentloaded'});
   await page.locator('#start:not(.hidden)').waitFor({timeout:60000});
   assert.match(await page.locator('#setupSummary').innerText(),/60 MCQs/);
   await page.locator('#begin').click();
   await page.locator('#quiz:not(.hidden)').waitFor();
   const questions=new Set(),scenarios=new Map();
   for(let k=0;k<60;k++){
    const id=await page.locator('#question-reference').innerText();
    assert.ok(id.trim(),'Question reference missing at index '+k);
    questions.add(id.trim());
    const label=await page.locator('#qcounter').innerText();
    const m=label.match(/Scenario (\d+) \((\d+)\/(\d+)\)/);
    if(m){
     assert.equal(Number(m[3]),4);
     if(!scenarios.has(m[1]))scenarios.set(m[1],[]);
     scenarios.get(m[1]).push(Number(m[2]));
    }
    if(k<59)await page.locator('#next').click();
   }
   assert.equal(questions.size,60,'Every selected Unit8 question must appear exactly once in a 60-item test');
   assert.ok(scenarios.size>=1&&scenarios.size<=u8Live.groups);
   for(const vals of scenarios.values())assert.deepEqual(vals,[1,2,3,4]);
   assert.deepEqual(errors,[]);
   console.log('V342 CHROMIUM 60-item full grouped practice PASS: all unique originals and four complete scenario sets');
   await page.goto(base+'portal/unit-08-v337-topic82-83-set4-selfcheck.html',{waitUntil:'domcontentloaded'});
   await page.locator('#sc-content:not([hidden])').waitFor({timeout:30000});
   assert.match(await page.locator('body').innerText(),/also included/);
   console.log('V342 Set4 standalone remains accessible and correctly identifies overlap with central 60');
  }finally{await page.close()}
  console.log('V342 LIVE BROWSER PASS: four scenarios, both desktop/mobile and full 60-item set, no cloud grades.');
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(err=>{console.error('V342 LIVE BROWSER FAIL',err.stack||err);process.exitCode=1;try{server.close()}catch{}});
