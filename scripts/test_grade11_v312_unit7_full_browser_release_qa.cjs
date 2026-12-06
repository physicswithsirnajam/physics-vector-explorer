#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/*
 * V307: real Chromium end-to-end QA for the OWNER-AUTHORIZED first30 Unit7 pilot.
 * No student accounts, Firestore credentials, source-content mutation, new MCQ
 * release, or academic certification. Only keyless test evidence is archived.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const stage=JSON.parse(read('question-bank/grade-11/unit-07-v303-first30-staged-review.json'));
const release=JSON.parse(read('question-bank/grade-11/unit-07-v306-public-practice-release.json'));
const added=JSON.parse(read('question-bank/grade-11/unit-07-v308-next12-staged-review.json'));
const newRelease=JSON.parse(read('question-bank/grade-11/unit-07-v312-additional12-browser-practice-release.json'));
const v318=JSON.parse(read('question-bank/grade-11/unit-07-v318-next12-original-source-staged.json'));
const currentRelease=JSON.parse(read('question-bank/grade-11/unit-07-v318-additional12-provisional-browser-release.json'));
const v444=JSON.parse(read('question-bank/grade-11/unit-07-v444-30-recovered-original-provisional-ungraded.json'));
const v446=JSON.parse(read('question-bank/grade-11/unit-07-v446-18-reviewed-original-provisional-ungraded.json'));
const original=new Map([...stage.questions,...added.questions,...v318.questions,...v444.questions,...v446.questions].map(q=>[q.id,q]));
const liveUnit7=original.size;
const out=path.join(ROOT,'qa-artifacts/grade11-v312-unit7-real-browser');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8',
 '.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const file=path.resolve(ROOT,'.'+pathname);
  if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
   res.writeHead(404);res.end('Not found');return;
  }
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(400);res.end('Bad request')}
});
async function serve(){await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});return 'http://127.0.0.1:'+server.address().port+'/'}
function sourceGates(){
 assert.equal(release.totalLivePilotQuestions,30);
 assert.equal(added.questions.length,12);
 assert.equal(newRelease.newUnit7Count,42);
 assert.equal(newRelease.newTotalStudentPractice,2292);
 assert.equal(v318.questions.length,12);assert.equal(currentRelease.newUnit7Count,54);assert.equal(currentRelease.newTotalStudentPractice,2304);
 assert.equal(release.studentScoreCloudSave,false);
 assert.equal(release.individualSloCertified,false);
 assert.equal(release.schoolScoredEligible,false);
 assert.equal(stage.questions.length,30);
 assert.equal(stage.questions.length+added.questions.length+v318.questions.length,54);assert.equal(v444.questions.length,30);assert.equal(v446.questions.length,18);assert.equal(liveUnit7,require('./lib/unit7-live-inventory.cjs').count);
 assert.deepEqual(Object.entries(stage.stagedTopicCounts).sort(),[['7.1',10],['7.2',10],['7.3',10]]);
 assert.equal(JSON.parse(read('question-bank/manifest.json')).grades.find(g=>g.grade===11).totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
}
async function pageContext(browser,width){
 const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,acceptDownloads:false});
 await context.addInitScript(()=>{
  window.__v307PracticeFinished=0;
  window.addEventListener('psn:practice-finished',()=>{window.__v307PracticeFinished++});
 });
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 return {page,context,errors};
}
async function builderReady(page,base,units,count){
 const query=units.length===1?'unit='+units[0]:'units='+units.join(',');
 const response=await page.goto(base+'build-your-physics-test.html?'+query,{waitUntil:'domcontentloaded'});
 assert.equal(response.status(),200);
 await page.locator('#quantity').selectOption(String(count));
 await page.waitForFunction(n=>{
  const el=document.getElementById('availabilityCount');
  return el&&el.textContent.includes(n+' eligible MCQ');
 },units.length===1?liveUnit7:units.length===2?275+liveUnit7:2250+liveUnit7,{timeout:30000});
 assert.equal(await page.locator('#units input[name="unit"][value="8"]').isDisabled(),false);
 assert.deepEqual((await page.locator('#units input[name="unit"]:checked').evaluateAll(xs=>xs.map(x=>Number(x.value)))).sort((a,b)=>a-b),units);
 assert.equal(await page.locator('#quickStartLink').isVisible(),true,'Launch must be available for approved ungraded configuration');
 const href=await page.locator('#quickStartLink').getAttribute('href');
 assert.equal(new URL(href,base).pathname,'/practice-engine/index.html','Builder must link to the actual MCQ engine');
 assert.match(href,/scope=all/);
 assert.match(href,/arrangement=random/);
 return href;
}
async function finishAndAudit(page,units,count,instant){
 await page.locator('#begin').click();
 await page.locator('#quiz').waitFor({state:'visible',timeout:20000});
 assert.match(await page.locator('#qcounter').innerText(),new RegExp('Question 1 of '+count));
 assert.equal(await page.locator('#choices label').count(),4);
 const sourceId=(await page.locator('#question-reference').innerText()).replace(/^Question reference:\s*/, '').trim();
 const first=original.get(sourceId);
 assert.equal(units.length===1?Boolean(first):true,true,'Unit7-only question must come from the 102 original source-linked items');
 if(first){
  assert.equal(await page.locator('#stimulusPanel').isVisible(),false,'The 102 released questions are standalone, not fabricated shared scenarios');
  assert.match(await page.locator('#tags').innerText(),/Item-level SLO not independently verified/);
  assert.equal(await page.locator('#choices input').count(),4);
  await page.locator('#choices input[value="'+first.correctOptionId+'"]').check();
  if(instant){
   await page.locator('#check').click();
   assert.equal(await page.locator('#feedbackBox').isVisible(),true);
   assert.match(await page.locator('#feedbackBox').innerText(),/Correct/);
  }
 }
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#submit').click();
 await page.locator('#result').waitFor({state:'visible',timeout:20000});
 assert.equal(await page.locator('#review .review-item').count(),count,'The report must contain every actual source question');
 assert.equal(await page.locator('#unitStats .slo-chip').count(),units.length,'Every requested unit must appear in the report');
 for(const n of units)assert.match(await page.locator('#unitStats').innerText(),new RegExp('Unit '+n+':'));
 assert.equal(await page.locator('#save-result').isDisabled(),true,'Unverified Unit7 sessions cannot be saved as school grades');
 assert.equal(await page.evaluate(()=>window.__v307PracticeFinished),0,'Unit7 sessions must not dispatch cloud-sync completion events');
 assert.equal(await page.locator('#unit7SloAuditNote').isVisible(),true,'Provisional Unit7 science/SLO warning must be shown');
 assert.match(await page.locator('#resultMeta').innerText(),/Self-assessment only/);
 assert.equal(await page.locator('.psn-print-watermark span').count(),8);
 await page.emulateMedia({media:'print'});
 const watermark=await page.locator('.psn-print-watermark').evaluate(el=>getComputedStyle(el).display);
 assert.equal(watermark,'flex','Report print/PDF watermark must be visible in print media');
 await page.emulateMedia({media:'screen'});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 assert.ok(overflow<=3,'Horizontal overflow in practice report: '+overflow+'px');
 return {width:page.viewportSize().width,units,count,sourceFirstQuestionMatched:!!first,ungraded:true,cloudEventCount:0,printWatermarkVisible:true,overflowPx:overflow};
}
async function practiceCase(browser,base,width,units,count,instant){
 const {page,context,errors}=await pageContext(browser,width);
 try{
  await builderReady(page,base,units,count);
  if(instant)await page.locator('#feedback').selectOption('instant');
  await page.locator('#quickStartLink').click();
  await page.waitForURL(u=>u.pathname==='/practice-engine/index.html',{timeout:20000});
  await page.locator('#start').waitFor({state:'visible',timeout:25000});
  assert.match(await page.locator('#setupSummary').innerText(),new RegExp(count+' MCQs'));
  const evidence=await finishAndAudit(page,units,count,instant);
  assert.deepEqual(errors,[],'No student browser runtime exceptions');
  return evidence;
 }finally{await context.close()}
}
async function rejectionCase(browser,base,width){
 const {page,context,errors}=await pageContext(browser,width);
 try{
  await page.goto(base+'build-your-physics-test.html?unit=7',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(n=>document.getElementById('availabilityCount')?.textContent.includes(n+' eligible MCQ'),liveUnit7,{timeout:30000});
  await page.locator('#mode-class').check({force:true});
  assert.equal(await page.locator('#quickStartLink').isVisible(),false,'Unit7 cannot be released as a Class Test');
  await page.locator('#mode-practice').check({force:true});
  await page.locator('#scope').selectOption('summative');
  assert.equal(await page.locator('#quickStartLink').isVisible(),false,'Provisional Unit7 MCQs have no certified summative item tags');
  await page.locator('#scope').selectOption('all');
  await page.locator('#slo').fill('P-11-B-22');
  assert.equal(await page.locator('#quickStartLink').isVisible(),false,'Provisional Unit7 questions have no individually verified SLO');
  await page.locator('#slo').fill('');
  await page.locator('#arrangement').selectOption('scenario');
  assert.equal(await page.locator('#quickStartLink').isVisible(),false,'Unreleased Unit7 shared-scenario sets cannot be invented');
  await page.goto(base+'build-your-physics-test.html?unit=8',{waitUntil:'domcontentloaded'});
  const currentUnit8Count=JSON.parse(read('question-bank/manifest.json')).grades.find(g=>g.grade===11).provisionalBrowserPracticeAdditions.find(u=>u.unit===8).liveMcqCount;
   assert.ok(currentUnit8Count>0,'Unit 8 browser-practice inventory must be present');
   await page.waitForFunction(count=>document.getElementById('availabilityCount')?.textContent.includes(count+' eligible MCQ'),currentUnit8Count,{timeout:30000});
  assert.equal(await page.locator('input[name="unit"][value="8"]').isDisabled(),false);
  assert.equal(await page.locator('input[name="unit"][value="8"]').isChecked(),true);
  assert.equal(await page.locator('#quickStartLink').isVisible(),true,'Unit8 independent ungraded practice is available');
  await page.locator('#mode-class').check({force:true});
  assert.equal(await page.locator('#quickStartLink').isVisible(),false,'Unit8 school-scored examination stays blocked');
  for(const url of [
   'practice-engine/index.html?unit=8&count=4&scope=summative',
   'practice-engine/index.html?unit=7&count=4&scope=summative',
   'practice-engine/index.html?unit=7&count=4&arrangement=scenario',
   'practice-engine/index.html?unit=7&count=100',
   'practice-engine/index.html?unit=7&count=0',
   'practice-engine/index.html?unit=7&count=4.5'
  ]){
   await page.goto(base+url,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.getElementById('loading')?.textContent.includes('Return to')||
     document.getElementById('loading')?.textContent.includes('Unable to load'),null,{timeout:30000});
   assert.equal(await page.locator('#start').isVisible(),false,'Invalid direct URL must fail closed: '+url);
  }
  assert.deepEqual(errors,[],'No runtime errors in blocked configurations');
  return {width,unit8ScoredBankHeld:true,independentUnit8PracticeEnabled:true,classAndSummativeAndSloAndScenarioBlocked:true,directEngineInvalidRoutesBlocked:6};
 }finally{await context.close()}
}
(async()=>{
 sourceGates();
 fs.mkdirSync(out,{recursive:true});
 const base=await serve();let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const results=[];
  for(const count of [4,10,20,30,40,60])results.push(await practiceCase(browser,base,count===30?390:1280,[7],count,count===4));
  results.push(await practiceCase(browser,base,390,[1,7],10,false));
  results.push(await practiceCase(browser,base,1280,[1,2,3,4,5,6,7],20,false));
  const rejected=await rejectionCase(browser,base,390);
  const evidence={version:'V312',kind:'browser-only-ungraded-regression',sourceRelease:'V306+V312+V318+V444+V446',liveUnit7Count:liveUnit7,
   coreEarlierUnitsCount:2250,unreleasedUnit7TopicQuestions:240-liveUnit7,unreleasedNbfExerciseItems:34,
   studentScoresWritten:0,schoolScoredRelease:false,teacherScienceSignoffNotImplied:true,
   results,blockedGates:rejected};
  fs.writeFileSync(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log('V318 backward-compatible browser PASS: Chromium U7 4/10/20/30/40; mixed 1+7 and 1–7; authored answers; print watermark; no grade sync; Unit8 and certified-only gates blocked.');
 }finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error('V307 FAILED:',err.stack||err);process.exitCode=1;try{server.close()}catch{}});
