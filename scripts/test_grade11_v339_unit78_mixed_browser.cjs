#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V339 browser proof of exact Unit7+Unit8 combined Test Builder → Practice Engine
 * → 20/4-question quiz → per-unit result, no school-scored cloud saving.
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.b64':'text/plain','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
});
const waitBuilder=async p=>{
 await p.waitForFunction(n=>{
  const s=document.getElementById('availabilityCount')?.textContent||'';
  return s.includes(n+' eligible MCQ')&&document.getElementById('pilotAvailability')?.textContent?.includes('Ready:');
 },require('./lib/unit7-live-inventory.cjs').count+u8Live.count,{timeout:60000});
 assert.equal(await p.locator('input[name="unit"]:checked').count(),2);
 for(const u of [7,8])assert.equal(await p.locator('input[name="unit"][value="'+u+'"]').isChecked(),true);
 assert.equal(await p.locator('#quickStartLink').isVisible(),true);
 const href=await p.locator('#quickStartLink').getAttribute('href');
 const u=new URL(href,'http://localhost');
 assert.equal(u.searchParams.get('units'),'7,8');
 assert.equal(u.searchParams.get('scope'),'all');
 assert.equal(u.searchParams.get('count'),'20');
 assert.equal(u.searchParams.get('selection'),'balanced');
};
(async()=>{
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',e=>e?reject(e):resolve()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:860}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('dialog',d=>d.accept());
   await page.addInitScript(()=>{window.__provisionalFinishedEvents=0;window.addEventListener('psn:practice-finished',()=>window.__provisionalFinishedEvents++);});
   try{
    await page.goto(base+'build-your-physics-test.html?units=7%2C8',{waitUntil:'domcontentloaded'});
    await waitBuilder(page);
    assert.equal(await page.locator('#arrangement').inputValue(),'random');
    await page.locator('#mixU7U8').click();
    await waitBuilder(page);
    assert.equal(await page.locator('#arrangement').inputValue(),'grouped');
    assert.equal(await page.locator('input[name="mode"]:checked').inputValue(),'practice');
    assert.equal(await page.locator('#difficulty').inputValue(),'balanced');
    assert.equal(await page.locator('#scope').inputValue(),'all');
    assert.equal(await page.locator('#slo').inputValue(),'');
    assert.equal(await page.locator('input[name="cognitive"]:checked').count(),4);
    assert.match(await page.locator('#pilotAvailability').innerText(),/U7:.*U8:/);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow<=4,'Builder horizontal overflow at '+width+': '+overflow);
    await page.locator('#quickStartLink').click();
    await page.waitForURL(/practice-engine\/index\.html\?/);
    await page.locator('#start:not(.hidden)').waitFor({timeout:60000});
    assert.match(await page.locator('#setupSummary').innerText(),/20 MCQs.*Unit 7.*Unit 8/);
    assert.match(await page.locator('#setupSummary').innerText(),/mixed MCQs with intact stimulus sets/);
    assert.equal(await page.locator('#save-result').isDisabled(),true);
    await page.locator('#begin').click();
    await page.locator('#quiz:not(.hidden)').waitFor({timeout:25000});
    const labels=new Map([[7,0],[8,0]]),groups=new Map();
    for(let k=0;k<20;k++){
      const text=await page.locator('#tags').innerText(),counter=await page.locator('#qcounter').innerText();
      const matched=text.match(/Unit ([78])/);
      assert.ok(matched,'Wrong unit '+k+' '+text);
      const unit=Number(matched[1]);labels.set(unit,labels.get(unit)+1);
      const g=counter.match(/Scenario (\d+) \((\d+)\/(\d+)\)/);
      if(g){
        assert.equal(unit,8,'Only Unit8 contains complete published scenarios');
        assert.equal(Number(g[3]),4,'Scenario must always have 4 questions');
        assert.equal(await page.locator('#stimulusPanel').isVisible(),true);
        const id=Number(g[1]);
        if(!groups.has(id))groups.set(id,[]);
        groups.get(id).push(Number(g[2]));
      }
      if(k<19)await page.locator('#next').click();
    }
    assert.ok(labels.get(7)>=1&&labels.get(8)>=1,'Both units must be represented');
    assert.ok(groups.size>=1,'20-question grouped mix should include a complete U8 scenario');
    for(const [id,positions] of groups)assert.deepEqual(positions,[1,2,3,4],'Scenario broken '+id);
    await page.locator('#submit').click();
    await page.locator('#result:not(.hidden)').waitFor();
    const report=await page.locator('#unitStats .slo-chip').allTextContents();
    assert.equal(report.length,2,'Both units appear in the final report');
    assert.ok(report[0].startsWith('Unit 7:')&&report[1].startsWith('Unit 8:'));
    const breakdown=report.map(line=>Number(line.match(/\/(\d+) correct/)[1]));
    assert.equal(breakdown.reduce((s,x)=>s+x,0),20);
    assert.equal(await page.locator('#save-result').isDisabled(),true,'Provisional results must never be cloud-saved');
    assert.equal(await page.evaluate(()=>window.__provisionalFinishedEvents),0,'No provisional score-save event');
    const reportOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(reportOverflow<=4,'Report horizontal overflow at '+width+': '+reportOverflow);
    assert.deepEqual(errors,[],'Browser runtime errors '+width);
    console.log('V339 combined U7+U8 grouped journey PASS at '+width+'px: '+report.join(' | '));
   }finally{await page.close();}
  }
  const page=await browser.newPage({viewport:{width:390,height:840}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   // Four-question grouped quick checks may have NO scenario, since a four-item
   // group would leave no room for the mandatory Unit7 contribution.
   await page.goto(base+'build-your-physics-test.html?units=7%2C8',{waitUntil:'domcontentloaded'});
   await waitBuilder(page);
   await page.locator('#arrangement').selectOption('grouped');
   await page.locator('#quantity').selectOption('4');
   await page.waitForFunction(()=>document.getElementById('pilotAvailability')?.textContent?.includes('Ready: 4 MCQs'));
   assert.equal(await page.locator('#quickStartLink').isVisible(),true);
   await page.locator('#quickStartLink').click();
   await page.locator('#start:not(.hidden)').waitFor({timeout:60000});
   await page.locator('#begin').click();
   await page.locator('#quiz:not(.hidden)').waitFor();
   const seen=new Set();
   for(let k=0;k<4;k++){
    const text=await page.locator('#tags').innerText();
    const found=text.match(/Unit ([78])/);assert.ok(found);
    seen.add(Number(found[1]));
    assert.doesNotMatch(await page.locator('#qcounter').innerText(),/Scenario/,'4-item grouped quick check must not use partial scenario');
    if(k<3)await page.locator('#next').click();
   }
   assert.deepEqual([...seen].sort(),[7,8]);
   // Scenario-only is intentionally ineligible for Unit7 and must say why.
   await page.goto(base+'build-your-physics-test.html?units=7%2C8',{waitUntil:'domcontentloaded'});
   await waitBuilder(page);
   await page.locator('#arrangement').selectOption('scenario');
   assert.equal(await page.locator('#quickStartLink').isVisible(),false);
   assert.match(await page.locator('#availabilityNote').innerText(),/Unit 7.*no complete eligible scenario group/);
   assert.match(await page.locator('#availabilityNote').innerText(),/Ordinary random MCQs or Mixed practice/);
   // Unit7 ALONE also supports grouped mode using its independent questions.
   await page.goto(base+'build-your-physics-test.html?unit=7',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.getElementById('pilotAvailability')?.textContent?.includes('Ready:'));
   await page.locator('#arrangement').selectOption('grouped');
   assert.equal(await page.locator('#quickStartLink').isVisible(),true);
   await page.locator('#quickStartLink').click();
   await page.locator('#start:not(.hidden)').waitFor({timeout:60000});
   await page.locator('#begin').click();
   await page.locator('#quiz:not(.hidden)').waitFor();
   assert.match(await page.locator('#tags').innerText(),/Unit 7/);
   assert.deepEqual(errors,[],'Quick/grouped/scenario mode browser errors');
   console.log('V339 four-question mix + strict scenario-only + Unit7 grouped-alone PASS');
  }finally{await page.close();}
  const wider=await browser.newPage({viewport:{width:1280,height:850}});
  try{
   await wider.goto(base+'build-your-physics-test.html?units=1%2C7%2C8',{waitUntil:'domcontentloaded'});
   await wider.waitForFunction(()=>document.getElementById('pilotAvailability')?.textContent?.includes('Ready:'),null,{timeout:60000});
   const count=await wider.locator('input[name="unit"]:checked').count();
   assert.equal(count,3);
   await wider.locator('#quickStartLink').click();
   await wider.locator('#start:not(.hidden)').waitFor({timeout:60000});
   assert.match(await wider.locator('#setupSummary').innerText(),/Unit 1.*Unit 7.*Unit 8/);
   console.log('V339 mixed U1+U7+U8 additional compatibility PASS');
  }finally{await wider.close();}
  console.log('V339 CHROMIUM PASS: both units selectable together at desktop/390/320, 20 MCQs and complete U8 scenarios, 4-item mixed, Unit7 standalone grouped, blocked scenario-only, no grades/cloud-score event.');
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error('V339 CHROMIUM FAIL:',e.stack||e);process.exitCode=1;try{server.close()}catch{}});
