#!/usr/bin/env node
'use strict';
/* V96-C: original five Unit 6 simulation model code is untouched. Tests the
 * runtime return bar using the actual public HTML with a local static server.
 * No student accounts, cookies, Firebase writes, or private data are involved. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const labs=[
 ['archimedes-flotation.html',0x4893744c],
 ['viscosity-terminal-velocity.html',0xc5ffcc6a],
 ['continuity-fluid-flow.html',0x14dbded1],
 ['bernoulli-venturi.html',0xce364515],
 ['superfluidity-explorer.html',0x1d1fb3e7]
];
const cssTag='<link rel="stylesheet" href="shared/simulation-return-v96c.css?v=96c">';
const jsTag='<script src="shared/simulation-return-v96c.js?v=96c"></script>';
const targets=[
 ['Unit 6 Learning Desk','/portal/unit-06-learning-desk-v95a.html'],
 ['Unit 6 Simulations','/portal/simulations.html?unit=6'],
 ['Learning Hub','/portal/#learning-hub'],
 ['Dashboard','/portal/#student-top']
];
function fnv(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h;}
function staticAudit(){
 const css=read('shared/simulation-return-v96c.css');
 const js=read('shared/simulation-return-v96c.js');
 assert.ok(css.includes('@media(max-width:690px)'), 'narrow-screen rules required');
 assert.ok(css.includes('@media print'), 'hide navigation in prints');
 assert.ok(css.includes(':focus-visible'), 'keyboard focus must be visible');
 assert.ok(js.includes("new URL('../',script.src)"),'project-path-safe relative links required');
 assert.ok(js.includes("new URL('portal/assets/physics-with-sir-najam-official-logo.png',repoRoot)"),'official original image must be path-safe');
 assert.ok(js.includes("logo.alt='Physics with Sir Najam official logo'"),'official identity needs accessible image alternative');
 assert.ok(css.includes('.psn-simulation-return-logo'),'dedicated compact official-logo style required');
 assert.ok(js.includes("aria-label','Return to Unit 6 and learning portal'"));
 assert.ok(!/localStorage|sessionStorage|fetch\s*\(|auth\.|database|firestore/i.test(js),'navigation must not read or write accounts');
 assert.ok(read('portal/simulations.html').includes('id="unit"'));
 assert.ok(read('portal/index.html').includes('id="learning-hub"'));
 assert.ok(read('portal/index.html').includes('id="student-top"'));
 assert.ok(read('portal/unit-06-learning-desk-v95a.html').includes('Unit 6'));
 const manifest=JSON.parse(read('question-bank/manifest.json'));
 const u=manifest.grades.find(g=>g.grade===11).units.find(u=>u.unit===6);
 const course=JSON.parse(read('portal/learning-catalog.json')).grades.find(g=>g.grade===11).units.find(u=>u.unit===6);
 assert.equal(u.liveMcqCount,560);
 assert.equal(u.perQuestionSloVerified,false);
 assert.equal(u.exactFbiseModeReady,false);
 assert.equal(course.status,'planned');
 assert.equal(course.assessmentStatus,'not-published');
 assert.equal(course.practicePreviewStatus,'public-provisional');
 assert.equal(JSON.parse(read('quality/grade11-unit06-v94d-signoff-matrix.json')).releaseApproved,false);
 for(const [name,fingerprint] of labs){
  const html=read(name);
  assert.equal(html.split(cssTag).length,2,'one stylesheet tag in '+name);
  assert.equal(html.split(jsTag).length,2,'one script tag in '+name);
  assert.ok(html.indexOf(cssTag)<html.indexOf('</head>'),'CSS must load in head '+name);
  assert.ok(html.indexOf(jsTag)<html.indexOf('</body>'),'Script must load at end '+name);
  const v112Tag='<script src="shared/sitewide-science-print-v112.js?v=112" defer></script>';
  assert.equal(html.split(v112Tag).length,2,'new V112 print/math layer must appear once '+name);
  // The reviewed R6 fallback is one exact additive, relative return link at
  // the document end. Reverse only that literal addition before the original
  // science fingerprint. Any other HTML/model change still fails unchanged.
  const fallback='<nav aria-label="Simulation return"><a href="./portal/">Portal sign-in</a></nav>';
  assert.equal(html.split(fallback).length,2,'one exact R6 relative fallback '+name);
  assert.ok(html.includes(jsTag+fallback+'</body></html>'),'fallback is appended immediately before closing body '+name);
  assert.equal(new URL('./portal/', 'https://example.invalid/physics-vector-explorer/'+name).pathname,'/physics-vector-explorer/portal/','fallback preserves project mount');
  const original=html.replace(fallback,'').replace(v112Tag+'\n','').replace(cssTag,'').replace(jsTag,'');
  assert.equal(fnv(original),fingerprint,'Original lab HTML/science changed beyond the additive V96C/V112 layers '+name);
 }
 const catalog=JSON.parse(read('portal/simulation-catalog.json'));
 const unit6= catalog.simulations.filter(x=>x.unit===6).map(x=>x.file).sort();
 assert.deepEqual(unit6,labs.map(x=>x[0]).sort(),'All five catalog Unit6 models should have bar');
 console.log('V96-C static PASS: five original lab fingerprints unchanged; exact targets; safe relative navigation and formal release gates closed.');
}
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{
  let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(pathname.startsWith('/physics-vector-explorer/'))pathname=pathname.slice('/physics-vector-explorer'.length);
  if(pathname.endsWith('/'))pathname+='index.html';
  const dest=path.resolve(root,'.'+pathname);
  if(!dest.startsWith(root+path.sep)||!fs.existsSync(dest)||!fs.statSync(dest).isFile())throw Error('Not found');
  res.writeHead(200,{'Content-Type':MIME[path.extname(dest)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(dest).pipe(res);
 }catch{res.writeHead(404);res.end('Not found')}
});
async function browserAudit(){
 await new Promise((ok,fail)=>server.listen(0,'127.0.0.1',err=>err?fail(err):ok()));
 let browser;
 const screenshots=path.join(root,'qa-artifacts','unit06-sim-return-v96c');
 fs.mkdirSync(screenshots,{recursive:true});
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const origin='http://127.0.0.1:'+server.address().port;
  const page=await browser.newPage({viewport:{width:1280,height:820}});
  const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
  const nav='#psn-simulation-return-nav';
  for(let i=0;i<labs.length;i++){
   const [file]=labs[i];
   const response=await page.goto(origin+'/'+file,{waitUntil:'domcontentloaded'});
   assert.equal(response.status(),200,'Simulation source should resolve '+file);
   await page.locator(nav).waitFor({state:'visible'});
   assert.equal(await page.locator(nav).count(),1,'Only one return bar');
   assert.equal(await page.locator(nav+' a').count(),4,'All four links');
   assert.equal(await page.locator(nav).getAttribute('aria-label'),'Return to Unit 6 and learning portal');
   const brandLogo=page.locator(nav+' .psn-simulation-return-logo');
   assert.equal(await brandLogo.count(),1,'Exactly one original official logo per simulation bar');
   assert.equal(await brandLogo.getAttribute('alt'),'Physics with Sir Najam official logo');
   assert.equal(await brandLogo.getAttribute('src'),origin+'/portal/assets/physics-with-sir-najam-official-logo.png');
   await page.waitForFunction(()=>{const img=document.querySelector('#psn-simulation-return-nav .psn-simulation-return-logo');return !!(img&&img.complete&&img.naturalWidth>0);});
   assert.equal(await page.locator(nav+' .psn-simulation-return-brand').innerText(),'PHYSICS WITH SIR NAJAM');
   const items=await page.locator(nav+' a').evaluateAll(as=>as.map(a=>({text:a.textContent,href:a.href,target:a.getAttribute('target')})));
   for(let k=0;k<targets.length;k++){
    assert.equal(items[k].text,targets[k][0]);
    assert.equal(items[k].href,origin+targets[k][1]);
    assert.equal(items[k].target,null,'Links should navigate in current tab');
   }
   assert.equal(await page.locator('h1').count()>0,true,'Original simulation heading remains');
   const fallback=page.getByRole('navigation',{name:'Simulation return'}).getByRole('link',{name:'Portal sign-in'});
   assert.equal(await fallback.count(),1,'one actual additive fallback link');
   assert.equal(await fallback.getAttribute('href'),'./portal/','fallback stays project-path relative');
   assert.equal(await fallback.evaluate(a=>a.href),origin+'/portal/','fallback resolves to real portal entry');
   assert.equal((await page.request.get(origin+'/portal/index.html')).status(),200,'fallback target is locally served');
   if(i===0)await page.screenshot({path:path.join(screenshots,'unit6-navigation-desktop.png'),fullPage:false});
   await page.setViewportSize({width:390,height:844});
   const size=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(size.scroll<=size.client+2,file+' causes mobile horizontal overflow '+JSON.stringify(size));
   for(const a of await page.locator(nav+' a').all())assert.equal(await a.isVisible(),true,'All 4 links visible on mobile');
   assert.equal(await brandLogo.isVisible(),true,'Official logo visible on mobile');
   assert.ok((await brandLogo.boundingBox()).width<=38,'Official logo must not dominate the mobile lab');
   if(i===0)await page.screenshot({path:path.join(screenshots,'unit6-navigation-mobile.png'),fullPage:false});
   await page.setViewportSize({width:1280,height:820});
  }
  // Exercise the actual additive fallback at the GitHub Pages mount,
  // where a root-absolute link would incorrectly escape the project.
  const mount='/physics-vector-explorer';
  for(const [file] of labs){
   assert.equal((await page.goto(origin+mount+'/'+file,{waitUntil:'domcontentloaded'})).status(),200);
   const fallback=page.getByRole('navigation',{name:'Simulation return'}).getByRole('link',{name:'Portal sign-in'});
   assert.equal(await fallback.count(),1);
   assert.equal(await fallback.evaluate(a=>a.href),origin+mount+'/portal/','real mounted fallback stays in project '+file);
   assert.equal((await page.request.get(await fallback.evaluate(a=>a.href))).status(),200,'mounted portal destination resolves '+file);
  }
  await page.getByRole('navigation',{name:'Simulation return'}).getByRole('link',{name:'Portal sign-in'}).click();
  await page.waitForURL(url=>url.pathname===mount+'/portal/');
  assert.equal(await page.locator('#auth-screen').count(),1,'fallback opens genuine sign-in shell, no auth bypass');
  await page.goto(origin+'/archimedes-flotation.html',{waitUntil:'domcontentloaded'});
  await page.getByRole('link',{name:'Unit 6 Learning Desk'}).click();
  await page.waitForURL(url=>url.pathname.endsWith('/portal/unit-06-learning-desk-v95a.html'));
  assert.ok((await page.locator('body').innerText()).includes('Unit 6'),'Learning Desk should load in same tab');
  await page.goto(origin+'/archimedes-flotation.html',{waitUntil:'domcontentloaded'});
  await page.getByRole('link',{name:'Unit 6 Simulations'}).click();
  await page.waitForURL(url=>url.pathname==='/portal/simulations.html'&&url.searchParams.get('unit')==='6');
  await page.locator('main').waitFor();
  await page.waitForFunction(()=>document.getElementById('unit')?.value==='6');
  assert.equal(await page.locator('#unit').inputValue(),'6','Simulation library should open prefiltered to Unit6');
  // This is a PUBLIC library. Hub/Dashboard targets intentionally go to the
  // existing portal sign-in shell; we do not bypass authentication in tests.
  assert.deepEqual(pageErrors,[],'Lab navigation must not introduce JavaScript exceptions');
  console.log('V96-E + V96-C browser PASS: 5/5 original labs show official responsive logo, preserve four accessible links, 390px mobile no overflow, real Unit6 desk/library routes, 5 mounted fallback routes, and unchanged science UIs.');
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
}
async function main(){staticAudit();await browserAudit()}
main().catch(err=>{console.error('V96-C FAILED',err);server.close();process.exitCode=1});
