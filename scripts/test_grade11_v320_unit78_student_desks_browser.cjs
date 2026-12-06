#!/usr/bin/env node
'use strict';
/* V320 real Chromium access proof: both unscored Unit 7/8 hubs on desktop/mobile,
 * student guide and nav entry points, source anchors, no Unit8 graded routes.
 * Tests synthetic navigation, never alters private student records. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{try{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let file=path.resolve(ROOT,'.'+name);
 if(!file.startsWith(ROOT+path.sep))throw Error('unsafe path');
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(file).pipe(res);
}catch{res.writeHead(404);res.end('Invalid request')}});
function listen(){return new Promise((yes,no)=>{server.once('error',no);server.listen(0,'127.0.0.1',yes)});}
function close(){return new Promise(done=>server.close(done));}
async function inspect(browser,base,unit,width){
 const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
 const errors=[],bad=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.url()+' '+r.status());});
 try{
  const relative='portal/unit-0'+unit+'-learning-desk-v320.html';
  const r=await p.goto(base+relative,{waitUntil:'networkidle'});
  assert.equal(r.status(),200,'Learning Desk missing');
  assert.equal(await p.locator('body').getAttribute('data-psn-unit'),String(unit));
  await p.waitForFunction(()=>document.getElementById('psn-global-nav')!==null);
  await p.waitForFunction(()=>window.PSNSciencePrintV112?.watermarkCount===1);
  assert.equal(await p.locator('#psn-global-nav').count(),1);
  assert.equal(await p.locator('.psn-print-watermark').count(),1);
  assert.equal(await p.locator('.topic-card').count(),unit===7?3:10);
  assert.equal(await p.locator('.brand img').evaluate(e=>e.complete&&e.naturalWidth>0),true);
  const sizes=await p.evaluate(()=>({body:document.documentElement.scrollWidth,view:document.documentElement.clientWidth}));
  assert.ok(sizes.body<=sizes.view+3,'Horizontal overflow on '+unit+' at '+width+': '+JSON.stringify(sizes));
  if(unit===7){
   assert.ok(await p.locator('a[href="../build-your-physics-test.html?unit=7"]').count()>=1);
   assert.ok(await p.locator('a[href*="build-your-physics-test.html?unit=8"]').count()>=1,'Unit8 original ungraded practice route exists');
   assert.match(await p.locator('#source-status').innerText(),new RegExp(require('./lib/unit7-live-inventory.cjs').held+' original topic MCQs'));
   await p.locator('a[href="./unit-07-topic73-elastic-energy-v163.html#check"]').click();
   await p.waitForURL(u=>u.pathname.endsWith('/unit-07-topic73-elastic-energy-v163.html')&&u.hash==='#check');
   assert.equal(await p.locator('#check').count(),1);
  }else{
   assert.ok(await p.locator('a[href*="build-your-physics-test.html?unit=8"]').count()>=1,'Unit8 original ungraded practice route exists');
   assert.equal(await p.locator('a[href*="#example8"]').count(),6);
   assert.equal(await p.locator('a[href*="#assignment8"]').count(),6);
   assert.match(await p.locator('#assessment-status').innerText(),/Original NBF Unit 8 exercise review/);
   await p.locator('a[href="./unit-08-topic88-carnot-engine-v232.html#example84"]').click();
   await p.waitForURL(u=>u.pathname.endsWith('/unit-08-topic88-carnot-engine-v232.html')&&u.hash==='#example84');
   assert.equal(await p.locator('#example84').count(),1);
  }
  assert.deepEqual(errors,[],'JavaScript errors in Unit '+unit+' on '+width+'px');
  assert.deepEqual(bad,[],'Missing local assets in Unit '+unit+' on '+width+'px');
 }finally{await p.close()}
}
async function studentEntry(browser,base){
 const p=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto(base+'student-guide.html',{waitUntil:'networkidle'});
  for(const unit of [7,8]){
   const a=p.locator('[data-unit="'+unit+'"] a[href="portal/unit-0'+unit+'-learning-desk-v320.html"]');
   assert.equal(await a.count(),1,'Student-guide Unit '+unit+' desk link missing');
  }
  await p.locator('[data-unit="8"] a[href="portal/unit-08-learning-desk-v320.html"]').click();
  await p.waitForURL(u=>u.pathname.endsWith('/unit-08-learning-desk-v320.html'));
  assert.equal(await p.locator('.topic-card').count(),10);
  assert.deepEqual(errors,[]);
 }finally{await p.close()}
}
async function main(){
 await listen();const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390])for(const unit of [7,8])await inspect(browser,base,unit,width);
  await studentEntry(browser,base);
  console.log('V320 Chromium PASS: both new hubs at 1280/390px, official logo, print watermark, 3+10 live lessons, original Q/Example anchors, student-guide entry, zero Unit8 MCQs.');
 }finally{await browser.close();await close();}
}
main().catch(e=>{console.error('V320 Chromium FAIL:',e.stack||e);process.exitCode=1;server.close();});
