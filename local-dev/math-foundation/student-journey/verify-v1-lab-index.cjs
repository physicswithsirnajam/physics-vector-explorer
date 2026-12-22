'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const origin=new URL(process.env.PSN_V1_ORIGIN);
 assert.equal(origin.hostname,'127.0.0.1');
 const start=new URL('/local-dev/math-foundation/student-journey/index.html#labs/waves',origin).href;
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try {
  for(const width of [320,1280]){
   const c=await browser.newContext({viewport:{width,height:720},reducedMotion:'reduce',serviceWorkers:'block'});
   const blocked=[],errors=[];
   await c.route('**/*',async route=>{
    if(new URL(route.request().url()).origin===origin.origin)return route.continue();
    blocked.push(route.request().url());return route.abort();
   });
   const p=await c.newPage();
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(start);
   assert.equal(await p.locator('a:visible').count(),0);
   await p.getByRole('button',{name:'Open the synthetic enrolled workspace'}).press('Enter');
   const unit=p.getByLabel('Laboratory unit',{exact:true}), search=p.getByLabel('Search all published activities');
   assert.equal(await unit.inputValue(),'9');
   assert.equal(await unit.locator('option').count(),11);
   assert.equal(await p.locator('[data-v1-published-activity]').count(),6);
   await unit.selectOption('all');
   const values=await p.locator('[data-v1-published-activity]').evaluateAll(items=>items.map(x=>[x.dataset.v1PublishedActivity,x.querySelector('a').href]));
   assert.equal(values.length,112);assert.equal(new Set(values.map(r=>r[0])).size,112);
   assert.ok(values.every(r=>new URL(r[1]).origin===origin.origin));
   await search.fill('lab-phys11-u07-pr01');
   assert.equal(await p.locator('[data-v1-published-activity]').count(),1);
   const result=p.locator('[data-v1-published-activity] a');
   const destination=await result.getAttribute('href');
   await result.press('Enter');
   assert.equal(p.url(),new URL(destination,origin).href);
   await p.goBack();
   // A same-tab browser return either retains the live session (bfcache) or offers a new synthetic entry.
   if(await p.getByRole('heading',{name:'Account entry'}).isVisible())
    await p.getByRole('button',{name:'Open the synthetic enrolled workspace'}).press('Enter');
   await unit.selectOption('all');
   await search.fill('unavailable title');
   assert.equal(await p.locator('#v1-all-lab-catalogue [role="status"]').innerText(),'0 activities');
   await search.fill('');
   await unit.selectOption('8');
   assert.equal(await p.locator('[data-v1-published-activity]').count(),7);
   assert.match(await p.getByRole('link',{name:/finite.temperature cooling/i}).first().locator('..').innerText(),/supplementary/i);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   if(process.env.PSN_EVIDENCE){
    await p.locator('#v1-all-lab-title').scrollIntoViewIfNeeded();
    await p.screenshot({path:path.join(process.env.PSN_EVIDENCE,'All-Labs-Unit8-'+width+'.png')});
   }
   await p.getByRole('link',{name:'Back to the Learning Hub'}).press('Enter');
   await p.getByRole('heading',{name:'Choose a unit'}).waitFor();
   assert.equal(await p.locator('#v1-all-lab-catalogue a').count(),10);
   await p.getByRole('button',{name:'Leave the synthetic workspace'}).press('Enter');
   assert.equal(await p.locator('a:visible').count(),0);
   assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
   assert.deepEqual(await c.cookies(),[]);
   assert.deepEqual(errors,[]);
   // Classic public route may request external optional assets; all requests were blocked in the synthetic run.
   console.log(width+'px: 112 records in ten units; enrolment guard, context, search, actual activity link and return, supplementary label, Hub links, no saved data. Blocked off-origin requests: '+blocked.length);
   await c.close();
  }
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
