#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V338 — real 1280/390/320-pixel source-index and latest public Pages release checks. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 try{
  const decoded=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let p=path.resolve(root,'.'+decoded);
  if(!p.startsWith(root+path.sep))throw Error('outside project');
  if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');
  if(!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end('Missing');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(p).pipe(res);
 }catch{res.writeHead(404);res.end('Missing');}
});
(async()=>{
 await new Promise((yes,no)=>server.listen(0,'127.0.0.1',err=>err?no(err):yes()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[],mutations=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',request=>{if(!['GET','HEAD'].includes(request.method()))mutations.push(request.method()+' '+request.url());});
   try{
    await page.goto(base+'portal/textbook-resource-finder.html?unit=8',{waitUntil:'domcontentloaded'});
    await page.locator('#unit78-discovery:not([hidden])').waitFor({timeout:15000});
    assert.equal(await page.locator('#unit').inputValue(),'8');
    assert.equal(await page.locator('#unit option[value="7"]').count(),1);
    assert.equal(await page.locator('#unit option[value="8"]').count(),1);
    assert.ok(await page.locator('#unit78-discovery a[href="./unit-08-learning-desk-v320.html#worked-example-finder"]').count()===1,'Numerical finder must offer real six-example directory');
    assert.ok(await page.locator('#unit78-discovery a[href="./unit-08-topic82-kinetic-gases-work-v226.html#example82"]').count()===1);
    assert.match(await page.locator('#unit78-discovery').innerText(),/NOT a verified original textbook end-exercise answer/);
    await page.locator('#unit').selectOption('7');
    assert.match(await page.locator('#unit78-discovery').innerText(),/stress, strain and elastic-modulus calculator/);
    assert.ok(await page.locator('#unit78-discovery a[href="./unit-07-topic72-deformation-v162.html#calculator"]').count()===1);
    await page.goto(base+'portal/descriptive-answer-finder.html?unit=7',{waitUntil:'domcontentloaded'});
    await page.locator('#unit78-discovery:not([hidden])').waitFor();
    assert.equal(await page.locator('#unit').inputValue(),'7');
    assert.match(await page.locator('#unit78-discovery').innerText(),/NOT verified numbered answers/);
    assert.ok(await page.locator('#unit78-discovery a[href="./unit-07-learning-desk-v320.html#topic-lessons"]').count()===1);
    await page.locator('#unit').selectOption('8');
    assert.ok(await page.locator('#unit78-discovery a[href="./unit-08-topic84-first-law-v228.html"]').count()===1);
    await page.goto(base+'portal/slo-study-finder.html?unit=8',{waitUntil:'domcontentloaded'});
    await page.locator('#unit78-discovery:not([hidden])').waitFor();
    assert.equal(await page.locator('#unit').inputValue(),'8');
    assert.ok(await page.locator('#unit78-discovery a[href="./unit-08-topic810-entropy-v234.html"]').count()===1);
    await page.locator('#kind').selectOption('formulas');
    assert.ok(await page.locator('#unit78-discovery a[href="./unit-08-topic88-carnot-engine-v232.html"]').count()===1);
    await page.goto(base+'build-your-physics-test.html?unit=8',{waitUntil:'domcontentloaded'});
    const option8=page.locator('input[name="unit"][value="8"]'),option7=page.locator('input[name="unit"][value="7"]');
    await option8.waitFor();
    assert.equal(await option8.isDisabled(),false,'Unit8 must be selectable in ordinary ungraded Learn & Practise');
    assert.equal(await option7.isDisabled(),false,'Unit7 must be selectable in ordinary ungraded Learn & Practise');
    assert.equal(await option8.isChecked(),true,'?unit=8 should preselect actual Unit8');
    assert.match(await page.locator('.unit-option').nth(7).innerText(),new RegExp(u8Live.count+' provisional MCQs'));
    await page.goto(base+'portal/exam-quick-access.html?unit=8',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#unit-filter').inputValue(),'8');
    assert.equal(await page.locator('#unit-filter option[value="7"]').count(),1);
    assert.equal(await page.locator('#unit-filter option[value="8"]').count(),1);
    assert.ok(await page.locator('.unit[data-unit="8"] a[href="../build-your-physics-test.html?unit=8"]').count()===1);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow<=4,'Exam Quick Access width '+width+' overflow '+overflow);
    await page.goto(base+'portal/release-check-v338.html',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>[...document.querySelectorAll('#release-results .status')].length===13&&[...document.querySelectorAll('#release-results .status')].every(x=>!x.textContent.includes('Checking')),null,{timeout:18000});
    const report=await page.locator('#release-results .status').allTextContents();
    assert.equal(report.length,13);
    assert.ok(report.every(x=>x==='Latest source detected'),'Release check must verify the current local source: '+report.join(' | '));
    const overflow2=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow2<=4,'Release checker overflow '+width+' '+overflow2);
    assert.deepEqual(mutations,[],'Public Unit7/8 navigation must not submit any student data');
    // The historical app may emit errors on Firebase-gated pages, but these standalone pages must be clean.
    assert.deepEqual(errors,[],'Browser JavaScript exception: '+errors.join(' ; '));
   }finally{await page.close();}
  }
  console.log('V338 CHROMIUM PASS: live Unit7/8 selectable; numerical, descriptive and SLO finders expose real original-source-based ungraded lessons; public release inspector confirms thirteen V338–V342 source fingerprints on 1280/390/320 px; no submission or overflow.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error('V338 CHROMIUM FAIL',e.stack||e);process.exitCode=1;try{server.close()}catch{}});
