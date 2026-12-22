#!/usr/bin/env node
'use strict';
/* V337 real-browser standalone Set4, desktop and mobile, explicit no-score/stimulus checks. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const u8Live=require('./lib/unit8-live-inventory.cjs');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
});
(async()=>{
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',e=>e?reject(e):resolve()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:840}});
   const errors=[],writes=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',q=>{if(!['GET','HEAD'].includes(q.method()))writes.push(q.method()+' '+q.url());});
   try{
    await page.goto(base+'portal/unit-08-v337-topic82-83-set4-selfcheck.html',{waitUntil:'domcontentloaded'});
    await page.locator('#sc-content:not([hidden])').waitFor({timeout:25000});
    assert.match(await page.locator('#sc-progress').innerText(),/1 of 12/);
    assert.equal(await page.locator('#sc-choices input[name="sc-answer"]').count(),4);
    assert.equal(await page.locator('#sc-stimulus').isVisible(),false,'First six independent items need no shared scenario');
    assert.match(await page.locator('#sc-topic').innerText(),/Topic 8\.2/);
    assert.equal(await page.locator('#sc-check').isDisabled(),true);
    await page.locator('input[name="sc-answer"][value="B"]').check();
    await page.locator('#sc-check').click();
    await page.locator('#sc-feedback:not([hidden])').waitFor();
    assert.match(await page.locator('#sc-feedback').innerText(),/Correct according to the provisional/);
    assert.equal(await page.locator('#sc-feedback ol.sc-steps li').count(),2);
    assert.match(await page.locator('#sc-feedback').innerText(),/momentum/);
    assert.equal(await page.locator('#sc-choices input:enabled').count(),0,'Completed self-check cannot be changed on page');
    await page.locator('#sc-next').click();
    await page.locator('input[name="sc-answer"][value="A"]').check();
    await page.locator('#sc-check').click();
    assert.match(await page.locator('#sc-feedback').innerText(),/Correct option: C/);
    await page.locator('#sc-previous').click();
    assert.equal(await page.locator('#sc-feedback ol li').count(),2,'Earlier feedback remains in memory on this page');
    for(let i=0;i<3;i++)await page.locator('#sc-next').click();
    assert.match(await page.locator('#sc-progress').innerText(),/4 of 12/);
    await page.locator('input[name="sc-answer"][value="D"]').check();
    await page.locator('#sc-check').click();
    assert.match(await page.locator('#sc-feedback').innerText(),/\+450 J/);
    await page.locator('#sc-next').click();
    await page.locator('input[name="sc-answer"][value="C"]').check();
    await page.locator('#sc-check').click();
    assert.match(await page.locator('#sc-feedback').innerText(),/−240 J/);
    await page.locator('#sc-next').click();
    assert.equal(await page.locator('#sc-stimulus').isVisible(),false);
    await page.locator('#sc-next').click();
    assert.match(await page.locator('#sc-progress').innerText(),/7 of 12/);
    assert.equal(await page.locator('#sc-stimulus').isVisible(),true);
    const stimulus=await page.locator('#sc-stimulus-text').innerText();
    assert.match(stimulus,/120 kPa/);
    assert.match(stimulus,/independent, not consecutive/);
    for(let i=0;i<3;i++){
     await page.locator('#sc-next').click();
     assert.equal(await page.locator('#sc-stimulus').isVisible(),true,'Scenario context must repeat on questions 7–10');
     assert.equal(await page.locator('#sc-stimulus-text').innerText(),stimulus,'All 4 questions must use identical source setup');
    }
    assert.match(await page.locator('#sc-progress').innerText(),/10 of 12/);
    await page.locator('#sc-next').click();
    assert.equal(await page.locator('#sc-stimulus').isVisible(),false,'No scenario should leak into independent item 11');
    await page.locator('#sc-next').click();
    assert.match(await page.locator('#sc-progress').innerText(),/12 of 12/);
    assert.equal(await page.locator('#sc-next').isDisabled(),true);
    assert.equal(await page.locator('#sc-finish').isVisible(),true);
    assert.deepEqual(errors,[],'No browser JavaScript exceptions');
    assert.deepEqual(writes,[],'Standalone practice must not POST student answers');
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow<=4,'Horizontal overflow at width '+width+': '+overflow);
    await page.goto(base+'portal/unit-08-learning-desk-v320.html',{waitUntil:'domcontentloaded'});
    assert.ok(await page.locator('a[href="./unit-08-v337-topic82-83-set4-selfcheck.html"]').count()>=2,'Unit 8 desk route missing');
    await page.goto(base+'portal/exam-quick-access.html?unit=8',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#unit-filter').inputValue(),'8');
    assert.ok(await page.locator('.unit[data-unit="8"] a[href="./unit-08-v337-topic82-83-set4-selfcheck.html"]').count()>=1,'Quick Access Set4 link missing');
    await page.goto(base+'student-guide.html',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('.unit[data-unit="8"] a[href="portal/unit-08-v337-topic82-83-set4-selfcheck.html"]').count(),1,'Student Guide Set4 missing');
    // Guide availability hydrates from the public catalogue after HTML load.
    // Verify the rendered count itself, not the deliberately honest fallback.
    const available=page.locator('.unit[data-unit="8"] .count');
    const expected=new Intl.NumberFormat('en').format(u8Live.count)+' provisional MCQs';
    await page.waitForFunction(label=>document.querySelector('.unit[data-unit="8"] .count')?.textContent.trim()===label,expected);
    assert.equal(await available.innerText(),expected);
   }finally{await page.close();}
  }
  console.log('V337 BROWSER PASS: original 12 Set4 choices, correct/incorrect two-step feedback, negative compression work, identical four-question scenario, last-question completion, mobile 390/320, no POST/grade saving and direct student navigation.');
 }finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(e=>{console.error('V337 BROWSER FAIL:',e.stack||e);process.exitCode=1;try{server.close()}catch{}});
