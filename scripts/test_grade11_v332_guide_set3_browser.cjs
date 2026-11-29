#!/usr/bin/env node
'use strict';
/* Browser journey: real Set 3 independently authored 12-question page,
   source-backed stepwise explanation, next/previous, mobile and menu routes.
   No marks, login or cloud uploads. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Missing');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end('Missing');}
});
(async()=>{
 await new Promise((yes,no)=>server.listen(0,'127.0.0.1',e=>e?no(e):yes()));
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390]){
   const page=await browser.newPage({viewport:{width,height:840}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.goto(base+'portal/unit-08-v332-guide-set3-selfcheck.html',{waitUntil:'domcontentloaded'});
    await page.locator('#sc-content:not([hidden])').waitFor({timeout:20000});
    assert.match(await page.locator('#sc-progress').innerText(),/1 of 12/);
    assert.equal(await page.locator('#sc-choices input[name="sc-answer"]').count(),4);
    assert.match(await page.locator('#sc-topic').innerText(),/Guide p\. 255/);
    assert.equal(await page.locator('#sc-previous').isDisabled(),true);
    assert.equal(await page.locator('#sc-check').isDisabled(),true);
    await page.locator('input[name="sc-answer"][value="B"]').check();
    await page.locator('#sc-check').click();
    await page.locator('#sc-feedback:not([hidden])').waitFor();
    assert.match(await page.locator('#sc-feedback').innerText(),/Correct according to this reviewed study explanation/);
    assert.equal(await page.locator('#sc-feedback ol.sc-steps li').count(),2);
    assert.match(await page.locator('#sc-feedback ol.sc-steps').innerText(),/Zeroth Law/);
    assert.equal(await page.locator('#sc-choices input:enabled').count(),0,'Reveal prevents re-answering');
    await page.locator('#sc-next').click();
    assert.match(await page.locator('#sc-progress').innerText(),/2 of 12/);
    await page.locator('input[name="sc-answer"][value="A"]').check();
    await page.locator('#sc-check').click();
    assert.match(await page.locator('#sc-feedback').innerText(),/Correct option: C/);
    assert.equal(await page.locator('#sc-feedback ol li').count(),2);
    await page.locator('#sc-previous').click();
    assert.match(await page.locator('#sc-progress').innerText(),/1 of 12/);
    assert.equal(await page.locator('#sc-feedback ol li').count(),2,'Previous question remembers explanation on page');
    for(let i=0;i<11;i++)await page.locator('#sc-next').click();
    assert.match(await page.locator('#sc-progress').innerText(),/12 of 12/);
    assert.equal(await page.locator('#sc-next').isDisabled(),true);
    assert.equal(await page.locator('#sc-finish').isVisible(),true);
    assert.deepEqual(errors,[],'Script errors on new self-check '+width);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow<=4,'Horizontal overflow '+width+': '+overflow);
    await page.goto(base+'portal/unit-08-learning-desk-v320.html',{waitUntil:'domcontentloaded'});
    assert.ok(await page.locator('a[href="./unit-08-v332-guide-set3-selfcheck.html"]').count()>=1,'Unit8 desk must link Set3');
    await page.goto(base+'portal/exam-quick-access.html?unit=8',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#unit-filter').inputValue(),'8');
    assert.ok(await page.locator('.unit[data-unit="8"] a[href="./unit-08-v332-guide-set3-selfcheck.html"]').count()>=1);
    await page.goto(base+'student-guide.html',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('.unit[data-unit="8"] a[href="portal/unit-08-v332-guide-set3-selfcheck.html"]').count(),1);
   }finally{await page.close();}
  }
  console.log('V332 browser PASS: 12 original Unit8 guide self-checks, 2-step correct/incorrect feedback, navigation and mobile/desktop Learning Desk / Quick Access / Student Guide routes.');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error('V332 browser FAIL:',e.stack||e);process.exitCode=1});
