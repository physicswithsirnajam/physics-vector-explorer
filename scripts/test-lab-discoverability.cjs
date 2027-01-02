#!/usr/bin/env node
'use strict';
// Exact staged student files only: node scripts/test-lab-discoverability.cjs /path/to/site.
// Set PSN_CHROMIUM for a system browser; otherwise uses Playwright Chromium.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const {chromium}=require('playwright');
const root=fs.realpathSync(process.argv[2]||process.env.PSN_STAGE_SITE||'');
const nine=Array.from({length:9},(_,i)=>i+1);
const project=process.env.PSN_RAW_ROOT==='1'?'/':'/physics-vector-explorer/';
const prefix='numerical-laboratory/interface/';
const lab=n=>n===1?prefix:n<=5?prefix+'?unit='+n:'portal/unit-0'+n+'-numerical-laboratory.html';
const desk=n=>'portal/'+(n<=5?'unit-0'+n+'.html':n===6?'unit-06-learning-desk-v95a.html':n<=8?'unit-0'+n+'-learning-desk-v320.html':'unit-09-learning-desk-v387.html');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
 let file;
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(!pathname.startsWith(project))throw Error();
  let rel=pathname.slice(project.length);
  if(!rel||rel.endsWith('/'))rel+='index.html';
  file=fs.realpathSync(path.join(root,rel));
  if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error();
 }catch{res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(file).pipe(res);
});
const fixture=`
import {initLearningHub,setHubEnrollment} from './learning-hub.js';
if(location.search==='?fixture=student'){
 document.body.classList.add('psn-portal-access-approved','psn-portal-enrollment-approved');
 document.body.dataset.psnEnrolledGrade='11';
 document.dispatchEvent(new Event('psn-grade-workspace-changed'));
 document.querySelector('#auth-screen').hidden=true;
 document.querySelector('#dashboard-screen').hidden=false;
 document.querySelector('#enrolled-learner-content').hidden=false;
 initLearningHub();setHubEnrollment(11);
}
`;
(async()=>{
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
 const base='http://127.0.0.1:'+server.address().port+project;
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const width of [320,1280]){
   const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
   // Never start actual portal auth: substitute only its entry script with a no-network
   // fixture that unlocks the DOM enrollment panel and calls the real Learning Hub exports.
   // The shared drawer, workspace navigation, hub, catalogue and target routes are real.
   const blocked=[];
   await ctx.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(!u.href.startsWith(base)){blocked.push(u.origin);return r.abort()}
    if(u.pathname===project+'portal/app.js')return r.fulfill({contentType:'application/javascript',body:fixture});
    return r.continue();
   });
   const p=await ctx.newPage();p.setDefaultTimeout(6500);
   const href=(n)=>base+lab(n);
   const linkAt=(parent,n)=>parent.locator('a').filter({hasText:new RegExp('^Unit '+n+' Numerical Laboratory$')});
   async function checkLink(a,n,label,visible=true){
    assert.equal(await a.count(),1,label+' U'+n);
    if(visible)assert.equal(await a.isVisible(),true,label+' U'+n);
    const info=await a.evaluate(x=>({href:x.href,target:x.target,text:x.textContent.trim()}));
    assert.equal(info.href,href(n),label+' U'+n+' URL');
    assert.ok(!info.target||info.target==='_self',label+' same tab');
    assert.ok(info.text,label+' empty accessible name');
   }
   async function grid(page,scope){
    if(page!==null)assert.equal((await p.goto(base+page)).status(),200,page);
    const panel=p.locator('[data-psn-lab-discovery="'+scope+'"]');
    await panel.waitFor({state:'visible'});
    const entries=panel.locator('a[data-psn-lab-unit]');
    assert.deepEqual(await entries.evaluateAll(xs=>xs.map(x=>Number(x.dataset.psnLabUnit))),nine,scope);
    for(const n of nine)await checkLink(panel.getByRole('link',{name:'Unit '+n+' Numerical Laboratory',exact:true}),n,scope);
    assert.ok(await panel.evaluate(x=>x.scrollWidth<=x.clientWidth+1),scope+' horizontal overflow');
    return panel;
   }
   await p.goto(base+'portal/index.html');
   assert.equal(await p.locator('[data-psn-lab-discovery="public-dashboard"]').count(),0,
    'guest shell must not contain Laboratory entries');
   assert.deepEqual(await p.locator('#auth-screen a[href]').evaluateAll(xs=>[...new Set(xs.map(x=>x.getAttribute('href')))]),
    ['./privacy.html'],'guest shell contains account/privacy destinations only');
   assert.equal(await p.locator('[data-psn-lab-discovery="student-dashboard"]').isVisible(),false,'no student dashboard while signed out');
   await p.goto(base+desk(1));
   const toggle=p.getByRole('button',{name:'Open unit resources menu'});
   await toggle.press('Enter');
   const drawer=p.locator('#psn-resource-drawer');
   await p.waitForFunction(()=>{
    const t=document.querySelector('.psn-drawer-loading')?.textContent||'';
    return t.includes('Unable to load')||(t.includes('units with study or provisional practice')&&document.querySelectorAll('.psn-drawer-unit[data-psn-unit]').length===10);
   });
   // The isolated synthetic fixture has ten available units, nine Lab routes,
   // and deliberately no planned future rows. A fallback does not pass.
   assert.equal(await drawer.locator('.psn-drawer-fallback').count(),0,'drawer must load complete catalogue');
   assert.deepEqual(await drawer.locator('.psn-drawer-unit[data-psn-unit]').evaluateAll(xs=>xs.map(x=>Number(x.dataset.psnUnit))),[...nine,10]);
   assert.equal(await drawer.locator('.psn-drawer-future').count(),0,'fixture contains no future units');
   const quick=drawer.locator('.psn-drawer-quick');
   assert.equal(await quick.getAttribute('aria-label'),'Quick physics learning links');
   assert.equal(await quick.locator('a').filter({hasText:/^Unit \d+ Numerical Laboratory$/}).count(),0,'canonical public Lab links must not be repeated in tools');
   const canonical=drawer.locator('.psn-drawer-unit [data-psn-stage="EXPLORE"] a').filter({hasText:/^Unit \d+ Numerical Laboratory$/});
   assert.equal(await canonical.count(),nine.length,'exactly nine canonical Lab entries');
   assert.deepEqual((await canonical.evaluateAll(xs=>xs.map(a=>[a.href,a.dataset.psnAccess]))).sort(),nine.map(n=>[href(n),'public-link']).sort(),'all nine exact public Lab destinations, no duplicates or access changes');
   for(const n of nine){
    await checkLink(linkAt(drawer,n),n,'canonical drawer',false);
    const unit=p.locator('#psn-resource-drawer [data-psn-unit="'+n+'"]');
    if(!(await unit.evaluate(x=>x.open)))await unit.locator('summary').first().press('Enter');
    const stage=unit.locator('[data-psn-stage="EXPLORE"]');
    if(!(await stage.evaluate(x=>x.open)))await stage.locator('summary').press('Enter');
    await checkLink(linkAt(unit,n),n,'drawer');
    assert.equal(await linkAt(unit,n).getAttribute('data-psn-access'),'public-link','canonical Lab stays public-link');
   }
   assert.equal(await p.locator('#psn-resource-drawer [data-psn-unit="10"]').getByRole('link',{name:/Numerical Laboratory/i}).count(),0);
   await p.locator(".psn-drawer-close").press("Enter");
   await p.goto(base+'portal/index.html?fixture=student');
   const studentPanel=await grid(null,'student-dashboard');
   const first=studentPanel.getByRole('link',{name:'Unit 1 Numerical Laboratory',exact:true});
   await first.focus();
   assert.ok(await first.evaluate(x=>{const c=getComputedStyle(x);return document.activeElement===x&&x.matches(':focus-visible')&&c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0}),'keyboard focus indicator');
   await first.press('Enter');await p.waitForURL(href(1));
   assert.equal(ctx.pages().length,1,'keyboard link opened another tab');
   await p.locator('#activities').waitFor({state:'attached'});
   await p.goto(base+'portal/index.html?fixture=student');
   assert.equal(await p.locator('[data-psn-lab-discovery="public-dashboard"]').isVisible(),false,'fixture shows enrolled view only');
   await p.locator('[data-workspace-tab="learn"]').click();
   await p.locator('#hub-units .hub-unit').first().waitFor({state:'visible'});
   const hub=p.locator('#hub-units .hub-unit a.hub-sim-shortcut').filter({hasText:'Open Numerical Laboratory'});
   assert.deepEqual((await hub.evaluateAll(xs=>xs.map(x=>x.href))).sort(),nine.map(href).sort(),'real Hub lists released labs only');
   await grid('portal/simulations.html','simulations');
   await grid('student-guide.html','student-guide');
   for(const scope of ['textbook-resource-finder','slo-study-finder','descriptive-answer-finder']){
    const panel=await grid('portal/'+scope+'.html',scope);
    assert.match(await panel.innerText(),/ungraded/i,scope+' no implied graded/held material');
   }
   await p.goto(base+'portal/exam-quick-access.html');
   await p.locator('#kind-filter').selectOption('labs');
   for(const n of nine){
    await p.locator('#unit-filter').selectOption(String(n));
    const unit=p.locator('#unit-list [data-unit="'+n+'"]');
    assert.equal(await unit.isVisible(),true,'exam filter opens the chosen unit');
    if(!(await unit.evaluate(x=>x.open)))await unit.locator('summary').press('Enter');
    await checkLink(unit.locator('a[data-psn-lab-unit="'+n+'"]'),n,'exam filtered labs');
   }
   await p.locator('#unit-filter').selectOption('10');
   assert.equal(await p.locator('#unit-list [data-unit="10"] a[data-psn-lab-unit],#unit-list [data-unit="10"] a[data-lab-unit]').count(),0);
   for(const n of nine){
    assert.equal((await p.goto(base+desk(n))).status(),200);
    const deskSelector=n===1?'a[data-unit1-lab]':n<=5?'a[data-lab-unit="'+n+'"]':'a[href="unit-0'+n+'-numerical-laboratory.html"]';
    await checkLink(p.locator(deskSelector).first(),n,'learning desk');
    await p.goto(href(n));
    if(n<=5){
     if(n>1)assert.equal(await p.locator('#unit').inputValue(),'Unit '+n);
     assert.equal(await p.locator('.lab-desk-return').evaluate(a=>a.href),base+desk(n));
    }else{
     const back=p.locator('a[href="'+desk(n).split('/').pop()+'"]').first();
     assert.equal(await back.isVisible(),true,'visible return link U'+n);
     assert.equal(await back.evaluate(a=>a.href),base+desk(n),'back to learning desk U'+n);
    }
    if(n<=3){
     await p.goto(base+'portal/unit-0'+n+'-numericals.html');
     await checkLink(p.locator(deskSelector).first(),n,'worked numericals');
    }
   }
   assert.ok(!blocked.some(u=>/firebase|identitytoolkit|securetoken|firestore/.test(u)),'attempted offsite Firebase or Google API request');
   await ctx.close();
   console.log('PASS '+width+'px: signed-out and fixture student discovery, real drawer/Hub, all public surfaces, keyboard focus, same-tab, nine destinations and desk return links.');
  }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
