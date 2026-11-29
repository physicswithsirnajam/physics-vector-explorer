#!/usr/bin/env node
'use strict';
/* Real offline Chromium test of held-original Unit8 teacher review draft only. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=path.resolve(__dirname,'../quality/unit08/unit08-v325-five-original-mcqs-offline-teacher-review.html');
const url='file://'+html;
async function run(browser,width){
 const page=await browser.newPage({viewport:{width,height:820},acceptDownloads:true});
 const errors=[],network=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith('file://')&&!r.url().startsWith('blob:'))network.push(r.url());});
 try{
  await page.goto(url,{waitUntil:'load'});
  assert.equal(await page.locator('article.item').count(),5);
  assert.equal(await page.locator('article.item input[type="checkbox"]').count(),20);
  assert.equal(await page.locator('article.item select').count(),5);
  assert.equal(await page.locator('article.item textarea').count(),5);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(overflow<=3,'horizontal overflow at '+width+'px: '+overflow);
  const first=page.locator('article.item').first();
  await first.locator('input[data-field="sourceImageSeen"]').check();
  await first.locator('select').selectOption('KEEP_AS_REVIEW_CANDIDATE');
  await first.locator('textarea').fill('Printed p.150 evidence reviewed; draft only; further key/SLO checks pending.');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#export').click();
  const download=await downloadPromise;
  assert.equal(download.suggestedFilename(),'unit08-v325-five-original-mcq-teacher-draft.json');
  const saved=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  assert.equal(saved.packet,'U08-V325-P3-FIVE-ORIGINAL-MCQ-TEACHER-DRAFT');
  assert.equal(saved.documentStatus,'DRAFT_REVIEW_INPUT_ONLY_NOT_APPROVAL');
  for(const key of ['schoolScoredReleaseAuthorized','studentPracticeReleaseAuthorized','independentTeacherScienceSignoffVerified','officialFbiseItemLevelCertificationVerified'])
   assert.equal(saved[key],false);
  assert.deepEqual(saved.items.map(x=>x.originalId),['mcq:1','mcq:4','mcq:5','mcq:6','mcq:16']);
  assert.equal(saved.items[0].evidence.sourceImageSeen,true);
  assert.equal(saved.items[0].evidence.optionsExact,false);
  assert.equal(saved.items[0].disposition,'KEEP_AS_REVIEW_CANDIDATE');
  assert.ok(!Object.keys(saved.items[0]).some(k=>/answer|correctoption|key/i.test(k)),'draft cannot export publisher keys');
  await first.locator('input[data-field="sourceImageSeen"]').uncheck();
  await first.locator('select').selectOption('HOLD_FOR_REVIEW');
  await first.locator('textarea').fill('');
  await page.locator('#import').setInputFiles({name:'teacher-draft.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
  await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Local draft restored'));
  assert.equal(await first.locator('input[data-field="sourceImageSeen"]').isChecked(),true);
  assert.equal(await first.locator('select').inputValue(),'KEEP_AS_REVIEW_CANDIDATE');
  const reimport=await first.locator('textarea').inputValue();
  assert.match(reimport,/draft only/);
  const poisoned=structuredClone(saved);
  poisoned.schoolScoredReleaseAuthorized=true;
  await page.locator('#import').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(poisoned))});
  await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Import rejected'));
  assert.equal(await first.locator('input[data-field="sourceImageSeen"]').isChecked(),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(network,[]);
  return {width,originalItems:5,sourceTextAndKeysEmbedded:false,draftExport:true,draftImport:true,rejectScoredClaim:true,offlineNetwork:false};
 }finally{await page.close();}
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const findings=[];
  for(const width of [1280,390,320])findings.push(await run(browser,width));
  console.log('V325 Chromium PASS:',JSON.stringify(findings));
 }finally{await browser.close();}
})().catch(e=>{console.error('V325 Chromium FAIL:',e.stack||e);process.exitCode=1;});
