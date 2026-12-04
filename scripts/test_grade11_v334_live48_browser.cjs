#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.b64':'text/plain'};
const server=http.createServer((req,res)=>{
 try{
  let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const f=path.resolve(root,'.'+pathname);
  if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end('Missing');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(f).pipe(res);
 }catch(e){res.writeHead(404);res.end('Missing');}
});
async function run(){
 await new Promise((yes,no)=>server.listen(0,'127.0.0.1',e=>e?no(e):yes()));
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const base='http://127.0.0.1:'+server.address().port+'/';
 try{
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:820}});
   const runtimeErrors=[];page.on('pageerror',e=>runtimeErrors.push(e.message));
   try{
    await page.goto(base+'build-your-physics-test.html?unit=8',{waitUntil:'domcontentloaded'});
    const unit8=page.locator('input[name="unit"][value="8"]');
    await unit8.waitFor();
    const bank=await page.evaluate(async()=>{const x=await window.PSNPracticeBankV55.loadBank(8,'question-bank/grade-11/');return {length:x.questions.length,id:x.bankId,guide:x.questions.filter(q=>q.id.startsWith('XI-U08-V332-GUIDE-SC')).length,scenario:x.questions.filter(q=>q.stimulusSetId).length,set4:x.questions.filter(q=>q.id.startsWith('XI-U08-V337-SET4-SC')).length,steps:x.questions.filter(q=>q.id.startsWith('XI-U08-V332-GUIDE-SC')&&q.explanationHtml?.includes('Step 2.')).length,score:x.schoolScoredEligible,cloud:x.studentScoreCloudSave};});
    assert.deepEqual(bank,{length:u8Live.count,id:'PSN-XI-U08-ADD-ORIGINAL-PROVISIONAL-UNSCORED',guide:12,scenario:u8Live.scenario,set4:12,steps:12,score:false,cloud:false},'Browser must actually compose 36 immutable +12 original guide-topic checks');
    assert.equal(await unit8.isDisabled(),false,'Unit8 checkbox must be enabled for browser self-practice');
    assert.equal(await unit8.isChecked(),true,'Unit8 deep-link must preselect the unit');
    await page.waitForFunction(()=>{
     const a=document.getElementById('pilotStartLink'),note=document.getElementById('pilotAvailability');
     return a&&getComputedStyle(a).display!=='none'&&note&&note.textContent.includes('Ready:');
    },null,{timeout:60000});
    const href=await page.locator('#pilotStartLink').getAttribute('href');
    assert.match(href,/practice-engine\/index\.html\?/);
    assert.match(href,/unit=8/);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(overflow<=4,'builder horizontal overflow '+width);
    assert.deepEqual(runtimeErrors,[],'Builder runtime errors '+width);
   }finally{await page.close();}
  }
  const p=await browser.newPage({viewport:{width:390,height:830}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
   const scenarioItems=Math.min(60,u8Live.scenario);
   await p.goto(base+'practice-engine/index.html?unit=8&count='+scenarioItems+'&scope=all&arrangement=scenario&feedback=end&timer=0',{waitUntil:'domcontentloaded'});
   await p.locator('#start:not(.hidden)').waitFor({timeout:60000});
   const summary=await p.locator('#setupSummary').innerText();
   assert.match(summary,new RegExp(scenarioItems+' MCQs'));
   assert.match(summary,/Unit 8/);
   assert.match(summary,/complete stimulus sets/);
   const save=await p.locator('#save-result').isDisabled();
   assert.equal(save,true,'Unit8 Firebase result saving must be blocked');
   await p.locator('#begin').click();
   await p.locator('#quiz:not(.hidden)').waitFor({timeout:20000});
   assert.equal(await p.locator('#stimulusPanel').isVisible(),true,'scenario stimulus must display for the question');
   // Verify the actual selected source context and every member of each complete group,
   // not a historical title that newly authored scenarios need not repeat.
   const bank=await p.evaluate(async()=>{
    const b=await window.PSNPracticeBankV55.loadBank(8,'../question-bank/grade-11/');
    return b.questions.filter(q=>q.stimulusSetId).map(q=>({id:q.id,group:q.stimulusSetId,html:q.stimulusHtml}));
   });
   const seen=new Set(),groupCounts=new Map();let group=null;
   for(let i=0;i<scenarioItems;i++){
    assert.equal(await p.locator('#stimulusPanel').isVisible(),true,'scenario context must remain visible');
    const id=(await p.locator('#question-reference').innerText()).replace(/^Question reference: /,'').trim();
    const source=bank.find(q=>q.id===id);
    assert.ok(source&&source.html&&!seen.has(id),'unique released scenario question required: '+id);
    seen.add(id);
    if(i%4===0){assert.ok(!groupCounts.has(source.group),'group must not repeat');group=source.group;}
    assert.equal(source.group,group,'all four scenario items must be consecutive');
    groupCounts.set(group,(groupCounts.get(group)||0)+1);
    const context=await p.locator('#stimulusPanel').evaluate((el,html)=>{
     const actual=el.cloneNode(true);actual.querySelector('.scenario-cue')?.remove();
     const expected=document.createElement('div');expected.innerHTML=html;
     const norm=s=>s.replace(/\s+/g,' ').trim();
     return {actual:norm(actual.textContent),expected:norm(expected.textContent)};
    },source.html);
    assert.ok(context.expected.length>0,'source context cannot be empty');
    assert.equal(context.actual,context.expected,'displayed context must match source for '+id);
    assert.match(await p.locator('#stimulusPanel .scenario-cue').innerText(),new RegExp('question '+(i%4+1)+' of 4 in this set'));
    if(i<scenarioItems-1)await p.locator('#next').click();
   }
   assert.equal(groupCounts.size,scenarioItems/4);
   assert.ok([...groupCounts.values()].every(n=>n===4),'all selected groups must be complete');
   assert.equal(await p.locator('#next').isDisabled(),true);
   assert.deepEqual(errors,[],'Practice engine must load 60-item composed bank without JS exceptions');
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
   assert.ok(overflow<=4,'practice engine mobile horizontal overflow');
  }finally{await p.close();}
  console.log('V334 browser PASS: Unit8 enabled in builder at 1280/390/320, actual 48-item runtime (36+12 with two-step explanations), scenario intact, no cloud grades and mobile layout.');
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
}
run().catch(e=>{console.error('V334 browser FAIL:',e.stack||e);process.exitCode=1});
