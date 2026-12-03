#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),{buildPlan}=require('./prepare_grade11_v400_original_release.cjs');
const ROOT=path.resolve(__dirname,'..'),p=buildPlan({testOnly:true}),mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2'};
// Keep the historic 84-question fixture and exact source fingerprints intact.
 // Rehearse that fixture with the same current responsive CSS as production.
 for(const [file,cls] of [['practice-engine/index.html','psn-practice-reflow'],['portal/unit-09-learning-desk-v387.html','psn-waves-desk-reflow']]){
  const html=p.map.get(file);A.ok(html.includes('<body>')&&html.includes('</head>'));
  p.map.set(file,html.replace('<body>','<body class="'+cls+'">').replace('</head>','<link rel="stylesheet" href="../shared/practice-waves-reflow-v403.css?v=403b"></head>'));
 }

const live=JSON.parse(fs.readFileSync(path.join(ROOT,'question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json'),'utf8')).questions;
const key=new Map([...live,...p.qs].map(q=>[q.id,q]));
const server=http.createServer((req,res)=>{try{let name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/+/,'');let file=path.resolve(ROOT,name);if(!file.startsWith(ROOT+path.sep)&&file!==ROOT)throw Error('outside');if(p.map.has(name)){res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'text/plain','Cache-Control':'no-store'});return res.end(p.map.get(name));}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file)||!fs.statSync(file).isFile())throw Error('not found');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end('not found');}});
async function overflow(page){
 const g=await page.evaluate(()=>{
  const width=document.documentElement.clientWidth,extra=document.documentElement.scrollWidth-width;
  return {width,extra,offenders:extra>5?Array.from(document.querySelectorAll('body *')).filter(e=>{
   const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.right>width+5&&!e.parentElement?.closest('.qstem,.option-txt,.hint,.feedback,.review-item>strong,.review-item>p,.psn-nav-links');
  }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,className:typeof e.className==='string'?e.className:'',right:Math.round(e.getBoundingClientRect().right),text:e.textContent.trim().slice(0,90)})):[]};
 });
 A.ok(g.extra<=5,'horizontal overflow '+page.url()+': '+JSON.stringify(g));
}
(async()=>{await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',e=>e?reject(e):resolve()));let browser;try{
 const base='http://127.0.0.1:'+server.address().port+'/';browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const width of [390,1280]){const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));try{
  await page.goto(base+'build-your-physics-test.html?unit=9',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#unit9-live-status')?.textContent.includes('84 live independently authored provisional MCQs'),null,{timeout:90000});
  A.match(await page.locator('#availabilityCount').innerText(),/84 eligible MCQ/);A.equal(await page.locator('input[name="unit"][value="9"]').isChecked(),true);
  for(const n of [4,10,20,30,40,60]){await page.locator('#quantity').selectOption(String(n));A.equal(await page.locator('#quickStartLink').isVisible(),true);}
  await page.locator('#allUnits').click();await page.locator('#quantity').selectOption('4');A.equal(await page.locator('#quickStartLink').isVisible(),false);
  await page.goto(base+'build-your-physics-test.html?units=6,8,9',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('availabilityCount')?.textContent.includes('704 eligible MCQ'),null,{timeout:90000});A.deepEqual(await page.locator('input[name="unit"]:checked').evaluateAll(xs=>xs.map(x=>Number(x.value))),[6,8,9]);
  await page.locator('#arrangement').selectOption('scenario');A.equal(await page.locator('#quickStartLink').isVisible(),false);A.match(await page.locator('#availabilityNote').innerText(),/Unit 6.*no complete eligible scenario/);await page.locator('#arrangement').selectOption('grouped');A.equal(await page.locator('#quickStartLink').isVisible(),true);await overflow(page);A.deepEqual(errors,[]);
 }finally{await page.close();}}
 for(const [units,count,arrangement] of [[[9],28,'scenario'],[[9],60,'grouped'],[[6,8,9],20,'grouped'],[[1,4,9],20,'grouped']]){
  const page=await browser.newPage({viewport:{width:390,height:850}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.__cloudEvents=0;window.addEventListener('psn:practice-finished',()=>window.__cloudEvents++);});
  try{await page.goto(base+'practice-engine/index.html?units='+units.join(',')+'&count='+count+'&arrangement='+arrangement+'&scope=all&feedback=instant&shuffle=true',{waitUntil:'domcontentloaded'});await page.locator('#start:not(.hidden)').waitFor({timeout:90000});await page.locator('#begin').click();await page.locator('#quiz:not(.hidden)').waitFor();const seen=new Set(),used=new Set(),groups=new Map();let answered=0;
   for(let i=0;i<count;i++){const id=(await page.locator('#question-reference').innerText()).replace('Question reference: ','').trim(),tag=await page.locator('#tags').innerText(),unit=Number(tag.match(/Unit (\d+)/)[1]);A.ok(!seen.has(id));seen.add(id);used.add(unit);A.equal(await page.locator('#choices label').count(),4);
    const counter=await page.locator('#qcounter').innerText(),m=counter.match(/Scenario (\d+) \((\d+)\/(\d+)\)/);
    if(m){if(!groups.has(m[1]))groups.set(m[1],{items:[],size:Number(m[3])});groups.get(m[1]).items.push(Number(m[2]));A.equal(await page.locator('#stimulusPanel').isVisible(),true);}
    if(unit===9){const q=key.get(id);A.ok(q,'unapproved identity surfaced '+id);const choice=page.locator('#choices input[value="'+q.correctOptionId+'"]');await choice.check();await page.locator('#check').click();A.match(await page.locator('#feedbackBox').innerText(),/Correct/);answered++;}
    if(i<count-1)await page.locator('#next').click();
   }A.deepEqual([...used].sort((a,b)=>a-b),units);for(const g of groups.values())A.deepEqual(g.items,Array.from({length:g.size},(_,i)=>i+1));if(arrangement==='scenario'){A.equal(groups.size,7);A.equal(seen.size,28);}
   if(answered!==count)page.once('dialog',d=>d.accept());await page.locator('#submit').click();await page.locator('#result:not(.hidden)').waitFor();A.equal(await page.locator('#save-result').isDisabled(),true);A.equal(await page.evaluate(()=>window.__cloudEvents),0);if(answered===count)A.match(await page.locator('#stats').innerText(),/100%/);A.deepEqual(errors,[]);await overflow(page);
  }finally{await page.close();}
 }
 for(const width of [320,390]){const page=await browser.newPage({viewport:{width,height:850}});try{await page.goto(base+'portal/exam-quick-access.html?unit=9');A.match(await page.locator('details.unit[data-unit="9"]').innerText(),/84 original ungraded MCQs/);await page.goto(base+'portal/unit-09-learning-desk-v387.html');A.match(await page.locator('body').innerText(),/84 original provisional questions/);await page.locator('#psn-global-nav').waitFor({state:'visible'});A.equal(await page.locator('body').evaluate(e=>e.classList.contains('psn-waves-desk-reflow')),true);A.equal(await page.locator('.topic').count(),10);A.ok(await page.locator('.hero .action').first().isVisible());await overflow(page);console.log('Waves desk mobile reflow PASS at '+width+'px');}finally{await page.close();}}
 console.log('V400 BROWSER PASS: loopback-only exact 84-question rehearsal; 390/1280 widths, 4–60 capacity, 28 all-scenario items, 60 grouped, arbitrary mixed 6/8/9 and 1/4/9, shuffled correct option feedback, no cloud events, discovery counts.');
}finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}})().catch(e=>{console.error(e);process.exitCode=1;});
