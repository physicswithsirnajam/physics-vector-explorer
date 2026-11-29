#!/usr/bin/env node
'use strict';
/* V316 Chromium offline I/O QA. Synthetic answer/content only; no private packet required. */
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const index=JSON.parse(fs.readFileSync(path.join(ROOT,'quality/unit07/unit07-v314-next12-keyless-review-index.json'),'utf8'));
const packet={
 schemaVersion:1,packetId:'PSN-U07-V315-PRIVATE-TEACHER-SCIENCE-DECISIONS',
 doNotUploadToPublicGitHub:true,privateOnlyKeysAndExplanationsPresent:true,
 existingPublicUnit7Count:42,existingAllUnitsTotal:2292,
 originalSourceSha256:Object.fromEntries(Object.entries(index.originalWordFiles).map(([k,v])=>[k,v.sha256])),
 items:index.items.map(x=>({
  id:x.id,topic:x.topic,originalNumber:x.originalSourceNumber,
  originalQuestion:'Synthetic question for offline test only — '+x.id,
  originalOptions:{A:'Synthetic A',B:'Synthetic B',C:'Synthetic C',D:'Synthetic D'},
  originalSourceKey:'C',originalSourceExplanation:'Synthetic explanation only',
  sourceSloClaim:'TEST',sourceCognitiveClaim:'Unclassified',
  findings:[],teacherDecision:'PENDING',teacherComment:''
 }))
};
async function run(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({acceptDownloads:true});
  const page=await context.newPage(),remote=[],errs=[];
  page.on('request',r=>{if(!r.url().startsWith('file:'))remote.push(r.url());});
  page.on('pageerror',e=>errs.push(String(e)));
  const url=pathToFileURL(path.join(ROOT,'tools/grade11-unit7-v316-offline-teacher-review.html')).href;
  await page.goto(url,{waitUntil:'load'});
  await page.locator('#filePicker').setInputFiles({name:'offline-private-teacher-review-synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});
  await page.locator('#workspace').waitFor({state:'visible'});
  assert.equal(await page.locator('#total').innerText(),'12');
  assert.equal(await page.locator('#pending').innerText(),'12');
  assert.match(await page.locator('#question').innerText(),/Synthetic question/);
  assert.equal(await page.locator('.option.key').count(),1);
  assert.match(await page.locator('.option.key').innerText(),/C\./);
  await page.locator('#decision').selectOption('KEEP_UNCHANGED');
  await page.locator('#comment').fill('Synthetic reviewer note in local memory');
  await page.locator('#itemSelect').selectOption('8');
  assert.equal(await page.locator('#decision').inputValue(),'PENDING');
  await page.locator('#decision').selectOption('HOLD_FOR_REVISION');
  await page.locator('#comment').fill('Must clarify repeated measurements at the same applied load.');
  assert.equal(await page.locator('#compulsory').innerText(),'0');
  await page.locator('#itemSelect').selectOption('0');
  assert.equal(await page.locator('#decision').inputValue(),'KEEP_UNCHANGED');
  assert.equal(await page.locator('#comment').inputValue(),'Synthetic reviewer note in local memory');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#export').click();
  const download=await downloadPromise;
  assert.equal(download.suggestedFilename(),'unit07-v315-private-teacher-science-decisions-reviewed.json');
  const exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  assert.equal(exported.items.length,12);
  assert.equal(exported.items[0].teacherDecision,'KEEP_UNCHANGED');
  assert.equal(exported.items[0].teacherComment,'Synthetic reviewer note in local memory');
  assert.equal(exported.items[8].teacherDecision,'HOLD_FOR_REVISION');
  assert.ok(exported.items[8].teacherComment.includes('same applied load'));
  assert.equal(exported.items[11].teacherDecision,'PENDING');
  assert.deepEqual(remote,[]);
  assert.deepEqual(errs,[]);
  await context.close();
  console.log('V316 Chromium PASS: local A–D JSON imported, decision edits persisted, critical hold marked, private JSON downloaded; no network requests.');
 }finally{await browser.close();}
}
run().catch(e=>{console.error('V316 Chromium FAIL: '+e.stack);process.exitCode=1;});
