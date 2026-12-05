#!/usr/bin/env node
'use strict';
/* V343: real multi-unit UI/engine coverage. No Firebase credentials or learner data. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'question-bank/manifest.json'),'utf8'));
const total=manifest.grades.find(g=>g.grade===11).currentLiveBrowserPracticeMcqCount; // Current manifest total; historical V343 eight-unit subsets remain tested.
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg',
 '.svg':'image/svg+xml','.woff2':'font/woff2','.b64':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  let file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep))throw Error('outside repository');
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('not found');return}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end('not found')}
});
async function ready(page){
 await page.waitForFunction(n=>document.querySelector('#availabilityCount')?.textContent.includes(n+' eligible MCQ'),
  total,{timeout:90000});
}
async function setUnits(page,units){
 await page.evaluate(list=>{
  const allowed=new Set(list);
  for(const input of document.querySelectorAll('input[name="unit"]')){
   input.checked=allowed.has(Number(input.value))&&!input.disabled;
  }
  document.querySelector('input[name="unit"]')?.dispatchEvent(new Event('change',{bubbles:true}));
 },units);
 assert.deepEqual((await page.locator('input[name="unit"]:checked').evaluateAll(xs=>xs.map(x=>Number(x.value)))).sort((a,b)=>a-b),units);
}
async function questionCount(page,expected){
 await page.waitForFunction(n=>document.querySelector('#availabilityCount')?.textContent.includes(n+' eligible MCQ'),
  expected,{timeout:30000});
}
async function runStudentTest(browser,base,units,arrangement,count){
 const page=await browser.newPage({viewport:{width:390,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.addInitScript(()=>{window.__provisionalSaved=0;window.addEventListener('psn:practice-finished',()=>window.__provisionalSaved++)});
 try{
  await page.goto(base+'build-your-physics-test.html?units='+units.join(','),
    {waitUntil:'domcontentloaded'});
  await page.waitForFunction(list=>list.every(u=>{
   const value=document.querySelector('#availabilityCount')?.textContent||'';
   return !value.includes('Checking');
  }),units,{timeout:90000});
  await page.locator('#mode-practice').check({force:true});
  await page.locator('#scope').selectOption('all');
  await page.locator('#quantity').selectOption(String(count));
  await page.locator('#arrangement').selectOption(arrangement);
  assert.equal(await page.locator('#quickStartLink').isVisible(),true,
   'Student must be able to launch Units '+units+' '+count+' '+arrangement+': '+await page.locator('#availabilityNote').innerText());
  const href=await page.locator('#quickStartLink').getAttribute('href');
  assert.match(href,/(?:\?|&)count=/);
  await page.locator('#quickStartLink').click();
  await page.locator('#start:not(.hidden)').waitFor({timeout:90000});
  const setup=await page.locator('#setupSummary').innerText();
  assert.match(setup,new RegExp(count+' MCQs'));
  for(const unit of units)assert.match(setup,new RegExp('Unit '+unit));
  assert.equal(await page.locator('#save-result').isDisabled(),true,'Mixed tests must not bypass result-save protections');
  await page.locator('#begin').click();
  await page.locator('#quiz:not(.hidden)').waitFor({timeout:30000});
  const observed=new Set(),groups=new Map(),seen=new Set();
  for(let i=0;i<count;i++){
   const txt=await page.locator('#tags').innerText(),m=txt.match(/Unit (\d+)/);
   assert.ok(m,'Missing unit tag at '+i);const unit=Number(m[1]);observed.add(unit);
   const ref=await page.locator('#question-reference').innerText();
   assert.ok(!seen.has(ref),'Question repeated within one test: '+ref);seen.add(ref);
   assert.equal(await page.locator('#choices label').count(),4);
   const counter=await page.locator('#qcounter').innerText(),g=counter.match(/Scenario (\d+) \((\d+)\/(\d+)\)/);
   if(g){
    assert.ok(unit!==6&&unit!==7,'Unit 6/7 has no released scenario groups');
    const key=String(g[1]);if(!groups.has(key))groups.set(key,{positions:[],size:Number(g[3])});
    assert.equal(groups.get(key).size,Number(g[3]),'Inconsistent group size');
    groups.get(key).positions.push(Number(g[2]));
    assert.equal(await page.locator('#stimulusPanel').isVisible(),true,'Source scenario is missing');
    assert.ok(Number(g[3])>=2&&Number(g[3])<=5,'Original scenario length must remain intact');
   }
   if(i<count-1)await page.locator('#next').click();
  }
  assert.deepEqual([...observed].sort((a,b)=>a-b),units,'Every selected unit contributes to launched test');
  for(const [key,g] of groups)assert.deepEqual(g.positions,Array.from({length:g.size},(_,i)=>i+1),'Broken source scenario '+key);
  await page.locator('#submit').click();
  await page.locator('#result:not(.hidden)').waitFor({timeout:30000});
  const summary=await page.locator('#unitStats').innerText();
  for(const unit of units)assert.match(summary,new RegExp('Unit '+unit+':'));
  assert.equal(await page.locator('#save-result').isDisabled(),true);
  if(units.some(u=>u>=7))assert.equal(await page.evaluate(()=>window.__provisionalSaved),0);
  assert.deepEqual(errors,[],'No browser JS errors');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(overflow<=5,'Mobile UI must not overflow '+overflow);
  return {units,count,arrangement,groups:groups.size};
 }finally{await page.close()}
}
(async()=>{
 await new Promise((done,fail)=>server.listen(0,'127.0.0.1',err=>err?fail(err):done()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errs=[];page.on('pageerror',err=>errs.push(err.message));
   try{
    await page.goto(base+'build-your-physics-test.html',{waitUntil:'domcontentloaded'});
    await page.locator('#allUnits').click();await ready(page);
    assert.equal(await page.locator('input[name="unit"]:checked').count(),10); // V437 includes the newly released Unit10 bank
    // Use actual fetched banks, rather than only the synthetic planner fixture.
    const stats=await page.evaluate(()=>{
     const questions=Object.values(liveBanks).flatMap(bank=>bank.questions);
     const planner=PSNMultiUnitV56;
     let cases=0,unit6Cases=0,scenariosRejected=0;
     const failures=[];
     for(let mask=1;mask<256;mask++){
      const units=[1,2,3,4,5,6,7,8].filter((u,i)=>mask&(1<<i));
      for(const mode of ['random','grouped']){
       const test=planner.plan(questions,questions,units,mode,20);
       cases++;
       if(!test.possible||test.allocations.length!==units.length||test.allocations.reduce((n,a)=>n+a.count,0)!==20)
        failures.push(units+':'+mode+':20:'+test.reason);
      }
      if(units.includes(6)){
       for(const count of [4,10,20,30,40,60]){
        const test=planner.plan(questions,questions,units,'grouped',count);
        unit6Cases++;
        if(test.possible!==(count>=units.length))
         failures.push(units+':grouped:'+count+':'+test.reason);
       }
       const s=planner.plan(questions,questions,units,'scenario',20);
       if(s.possible||!String(s.reason).includes('Unit 6'))failures.push(units+':scenario-invalid');
       scenariosRejected++;
      }
     }
     return {sourceQuestions:questions.length,cases,unit6Cases,scenariosRejected,failures};
    });
    assert.equal(stats.sourceQuestions,total);
    assert.equal(stats.cases,510);assert.equal(stats.unit6Cases,768);assert.equal(stats.scenariosRejected,128);
    assert.deepEqual(stats.failures,[],'Real-bank planner must support every permitted Unit6 mixture');
    for(const units of [[6],[1,6],[3,6,8],[1,2,3,4,5,6,7,8]]){
     await setUnits(page,units);
     await page.locator('#arrangement').selectOption('random');
     for(const count of [4,10,20,30,40,60]){
      await page.locator('#quantity').selectOption(String(count));
      assert.equal(await page.locator('#quickStartLink').isVisible(),count>=units.length,
       'Short-to-long mode '+count+' with '+units.join(',')+' at '+width);
     }
     await page.locator('#quantity').selectOption('20');
     await page.locator('#arrangement').selectOption('grouped');
     assert.equal(await page.locator('#quickStartLink').isVisible(),true);
    }
    await setUnits(page,[6,8]);
    await page.locator('#arrangement').selectOption('scenario');
    assert.equal(await page.locator('#quickStartLink').isVisible(),false,'Scenario-only must not fabricate Unit6 linked groups');
    assert.match(await page.locator('#availabilityNote').innerText(),/Unit 6.*no complete eligible scenario group/);
    await page.locator('#arrangement').selectOption('grouped');
    assert.equal(await page.locator('#quickStartLink').isVisible(),true,'Grouped must remain available without Unit6 scenario groups');
    assert.deepEqual(errs,[]);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow<=5,'Builder horizontal overflow '+width+'px: '+overflow);
    console.log('V343 real-bank '+width+'px PASS: 510 combinations, 768 Unit6 grouped counts, 128 honest scenario-only rejections');
   }finally{await page.close()}
  }
  for(const args of [
   [[6],'grouped',20],[[1,6],'random',20],[[3,6,8],'grouped',20],
   [[1,2,3,4,5,6,7,8],'grouped',20],[[10],'scenario',4],[[9,10],'grouped',20],[[1,2,3,4,5,6,7,8,9,10],'grouped',20]
  ])console.log('V343 student flow PASS '+JSON.stringify(await runStudentTest(browser,base,...args)));
  console.log('V343 browser PASS: actual source banks, unit6 solo/combination, full 4–60 count selection, ungraded student reports');
 }finally{if(browser)await browser.close();await new Promise(done=>server.close(done))}
})().catch(err=>{console.error('V343 BROWSER FAIL',err.stack||err);process.exitCode=1;try{server.close()}catch{}});
