#!/usr/bin/env node
'use strict';
/* V327: user-reported Grade XI Unit7/8 navigation, filter and preview test.
 * Browser-only: no Firebase Auth, result saving or school-scored releases. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.b64':'text/plain','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{try{
 let u=new URL(req.url,'http://localhost'),target=path.resolve(root,'.'+decodeURIComponent(u.pathname));
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile())throw Error('Not found');
 res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(target).pipe(res);
}catch{res.writeHead(404);res.end('Not found');}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const origin='http://127.0.0.1:'+server.address().port+'/';
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:840}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(origin+'portal/exam-quick-access.html?unit=8',{waitUntil:'domcontentloaded'});
   await page.locator('#unit-filter').waitFor();
   assert.deepEqual(await page.locator('#unit-filter option').evaluateAll(a=>a.map(o=>o.value)),['all','1','2','3','4','5','6','7','8','9','10']);
   assert.equal(await page.locator('#unit-filter').inputValue(),'8');
   assert.equal(await page.locator('.unit:not([hidden])').count(),1);
   assert.equal(await page.locator('.unit[data-unit="8"] a[href*="build-your-physics-test.html?unit=8"]').count(),1);
   await page.locator('#kind-filter').selectOption('mcq');
   assert.equal(await page.locator('.unit[data-unit="8"] .resource-group[data-kind="mcq"]').isVisible(),true);
   await page.locator('#unit-filter').selectOption('7');
   assert.equal(await page.locator('.unit:not([hidden])').count(),1);
   assert.equal(await page.locator('.unit[data-unit="7"] a[href*="build-your-physics-test.html?unit=7"]').count(),1);
   await page.locator('#unit-filter').selectOption('8');
   await page.locator('.unit[data-unit="8"] a[href*="build-your-physics-test.html?unit=8"]').click();
   await page.waitForURL(/build-your-physics-test\.html\?unit=8/);
   const unit8=page.locator('input[name="unit"][value="8"]');
   await unit8.waitFor({timeout:15000});
   assert.equal(await unit8.isEnabled(),true);
   assert.equal(await unit8.isChecked(),true);
   await page.locator('#allUnits').click();
   assert.equal(await page.locator('input[name="unit"]:checked').count(),10);
   await page.locator('#clearUnits').click();
   assert.equal(await page.locator('input[name="unit"]:checked').count(),0);
   await page.goto(origin+'student-guide.html',{waitUntil:'domcontentloaded'});
   await page.getByRole('button',{name:'Open unit resources menu'}).click();
   await page.locator('.psn-drawer-unit[data-psn-unit="8"]').waitFor();
   for(const n of [7,8]){
    const card=page.locator('.psn-drawer-unit[data-psn-unit="'+n+'"]');
    assert.equal(await card.count(),1);
    assert.equal(await card.locator('a[href*="build-your-physics-test.html?unit='+n+'"]').count(),1);
   }
   assert.deepEqual(errors,[],'Browser script exceptions width '+width);
   const gap=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
   assert.ok(gap<=4,'Horizontal overflow '+width);
  }finally{await page.close();}
 }
 console.log('V327 PASS: Unit7/8 Exam Quick Access selector and per-unit resources, actual Unit8 Build Your Test, all 10 selection, and sidebar links in desktop/mobile.');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
