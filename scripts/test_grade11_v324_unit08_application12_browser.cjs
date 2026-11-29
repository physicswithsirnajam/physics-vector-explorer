#!/usr/bin/env node
'use strict';
/* V324: real Chromium proof of a no-account, no-score original Unit8 study check. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{
 const n=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 const p=path.resolve(ROOT,'.'+n);
 if(!p.startsWith(ROOT+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end('Missing');return}
 res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(p).pipe(res);
}catch{res.writeHead(404);res.end('Invalid')}});
async function run(browser,base,width){
 const page=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
 const errors=[],missing=[],unsafe=[];
 page.on('pageerror',x=>errors.push(x.message));
 page.on('response',x=>{if(x.url().startsWith(base)&&x.status()>=400)missing.push(x.url()+' '+x.status())});
 page.on('request',x=>{
   if(/firestore|firebaseio|googleapis\.com\/identitytoolkit|save.*result|upload.*result/i.test(x.url()))
    unsafe.push(x.url());
 });
 try{
 const response=await page.goto(base+'portal/unit-08-v324-application-selfcheck.html',{waitUntil:'networkidle'});
 assert.equal(response.status(),200);
 await page.waitForFunction(()=>document.getElementById('sc-content')?.hidden===false,{timeout:12000});
 assert.equal(await page.locator('#sc-loading').isHidden(),true);
 assert.equal(await page.locator('#sc-progress').innerText(),'Self-check 1 of 12');
 assert.equal(await page.locator('input[name="sc-answer"]').count(),4);
 assert.equal(await page.locator('#sc-check').isDisabled(),true);
 assert.equal(await page.locator('#sc-previous').isDisabled(),true);
 assert.match(await page.locator('body').getAttribute('data-school-scored-release'),/^false$/);
 assert.equal(await page.locator('.brand img').evaluate(x=>x.complete&&x.naturalWidth>0),true);
 assert.equal(await page.locator('.psn-print-watermark').count(),1);
 let size=await page.evaluate(()=>({total:document.documentElement.scrollWidth,view:document.documentElement.clientWidth}));
 if(size.total>size.view+3){
  const offenders=await page.evaluate(()=>{
    const view=document.documentElement.clientWidth;
    return [...document.querySelectorAll('body,body *')].map(el=>({
      tag:el.tagName,id:el.id||'',classes:typeof el.className==='string'?el.className.slice(0,90):'',
      right:Math.round(el.getBoundingClientRect().right),
      left:Math.round(el.getBoundingClientRect().left),
      scroll:el.scrollWidth,client:el.clientWidth
    })).filter(x=>x.right>view+3||x.left< -3||x.scroll>x.client+5).slice(0,25);
  });
  console.error('V324 narrow-screen overflow diagnostics:',JSON.stringify(offenders));
 }
 assert.ok(size.total<=size.view+3,'Horizontal overflow at '+width+': '+JSON.stringify(size));
 await page.locator('input[name="sc-answer"][value="B"]').check();
 await page.locator('#sc-check').click();
 assert.match(await page.locator('#sc-feedback').innerText(),/choice is consistent/);
 assert.match(await page.locator('#sc-feedback').innerText(),/isolated system/i);
 assert.equal(await page.locator('#sc-check').isDisabled(),true);
 await page.locator('#sc-next').click();
 assert.equal(await page.locator('#sc-progress').innerText(),'Self-check 2 of 12');
 assert.match(await page.locator('#sc-stem').innerText(),/100 kPa/);
 assert.equal(await page.locator('#sc-feedback').isHidden(),true);
 await page.locator('input[name="sc-answer"][value="A"]').check();
 await page.locator('#sc-check').click();
 assert.match(await page.locator('#sc-feedback').innerText(),/answer is C/);
 assert.match(await page.locator('#sc-feedback').innerText(),/\−200 J/);
 const lesson=await page.locator('#sc-lesson').getAttribute('href');
 assert.equal(lesson,'./unit-08-topic82-kinetic-gases-work-v226.html');
 await page.reload({waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.getElementById('sc-content')?.hidden===false);
 assert.equal(await page.locator('#sc-progress').innerText(),'Self-check 1 of 12');
 assert.equal(await page.locator('input[name="sc-answer"]:checked').count(),0,
   'Local-only choices must reset when page reloads');
 assert.equal(await page.locator('#sc-feedback').isHidden(),true);
 // Only memory-local answering is allowed. An unscored page cannot persist a grade.
 const source=await page.locator('body').innerText();
 assert.match(source,/No personal data or cloud grades collected/);
 assert.deepEqual(unsafe,[],'Self-check made a student identity or cloud-grade request');
 assert.deepEqual(missing,[],'Missing local source, logo or navigation resource');
 assert.deepEqual(errors,[],'JavaScript error on '+width+'px');
 return {viewport:width,unit:8,topics:10,questions:12,sourceLessonVerified:true,wrongAnswerExplained:true,choiceResetOnReload:true,schoolGradeSaved:false};
 }finally{await page.close();}
}
async function main(){
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
 let browser;try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  const evidence=[];
  for(const width of [1280,390,320])evidence.push(await run(browser,base,width));
  console.log('V324 Chromium PASS: desktop/mobile 1280, 390, 320; 12 ungraded Unit8 application checks, correct/incorrect feedback, source lesson route, no grade persistence and intact watermark.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(e=>{console.error('V324 Chromium FAIL:',e.stack||e);process.exitCode=1;try{server.close()}catch{}});
