#!/usr/bin/env node
'use strict';
// V310 browser-verifies the locally generated teacher packet, not a student site.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const out=process.argv[2];
 assert.ok(out&&path.isAbsolute(out)&&fs.existsSync(out),'Pass absolute generated review HTML file');
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({acceptDownloads:true,viewport:{width:390,height:820}});
  const page=await context.newPage();
  const errors=[],internet=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(/^https?:/.test(req.url()))internet.push(req.url())});
  await page.goto(pathToFileURL(out).href,{waitUntil:'load'});
  assert.equal(await page.locator('.question').count(),12);
  assert.equal(await page.locator('.source-option').count(),48);
  assert.equal(await page.locator('.figure-warning').count(),2);
  assert.equal(await page.locator('.answer-key:visible').count(),0,'Keys must remain concealed before teacher reveals them');
  assert.match(await page.locator('#progress').innerText(),/Showing 12 of 12/);
  await page.locator('.question').first().locator('.reveal').click();
  assert.equal(await page.locator('.question').first().locator('.answer-key').isVisible(),true);
  assert.match(await page.locator('.question').first().locator('.answer-key').innerText(),/Original author key/);
  await page.locator('.question').first().locator('.reveal').click();
  assert.equal(await page.locator('.question').first().locator('.answer-key').isVisible(),false);
  await page.locator('#filter').selectOption('7.2');
  assert.equal(await page.locator('.question:visible').count(),4);
  await page.locator('#filter').selectOption('all');
  assert.equal(await page.locator('.question:visible').count(),12);
  await page.locator('#reviewer').fill('Offline Test Teacher');
  await page.locator('#review-date').fill('2026-11-29');
  const first=page.locator('.question').first();
  await first.locator('[data-field="science"]').selectOption('source-key-supported');
  await first.locator('[data-field="scope"]').selectOption('core');
  await first.locator('[data-field="cognitive"]').selectOption('Understanding');
  await first.locator('[data-field="slo"]').fill('UNVERIFIED-DRAFT-ONLY');
  await first.locator('[data-field="notes"]').fill('Teacher to confirm original key and source page.');
  assert.match(await page.locator('#progress').innerText(),/1 with preliminary science and scope decisions/);
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
  assert.equal(download.suggestedFilename(),'unit07-v310-teacher-draft-decisions.json');
  const data=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  assert.equal(data.packetVersion,'V310');
  assert.equal(data.status,'DRAFT_REVIEW_INPUT_ONLY_NOT_APPROVAL');
  assert.equal(data.reviewerName,'Offline Test Teacher');
  assert.equal(data.reviewerDate,'2026-11-29');
  assert.equal(data.reviewedCount,1);
  assert.equal(data.rows.length,12);
  assert.equal(data.newStudentReleaseAuthorized,false);
  assert.equal(data.schoolScoredReleaseAuthorized,false);
  assert.equal(data.independentScienceSignoffVerified,false);
  assert.equal(data.officialFbiseSloCertificationVerified,false);
  assert.equal(data.rows[0].scienceDecision,'source-key-supported');
  assert.equal(data.rows[0].scopeRecommendation,'core');
  assert.equal(data.rows[0].cognitiveLevelProposal,'Understanding');
  assert.equal(data.rows[0].sloProposal,'UNVERIFIED-DRAFT-ONLY');
  assert.equal(data.rows.filter(x=>x.scienceDecision).length,1);
  for(const entry of data.rows){
   assert.ok(entry.id.startsWith('XI-U07-'));
   assert.equal(entry.sourceRowFingerprint.length,64);
   assert.equal(Object.hasOwn(entry,'correctOptionId'),false,'No answer keys in exported draft');
   assert.equal(Object.hasOwn(entry,'explanation'),false,'No source explanations in exported draft');
  }
  assert.deepEqual(errors,[],'No interactive review runtime exceptions');
  assert.deepEqual(internet,[],'No network requests, account sync or cloud writes');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(overflow<=3,'Mobile review should have no horizontal overflow: '+overflow);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.question').count(),12,'All source questions included in printable teacher packet');
  assert.equal(await page.locator('#export').isVisible(),false,'No interactive export button on paper');
  await page.emulateMedia({media:'screen'});
  await context.close();
  console.log('V310 Chromium PASS: 12 questions, 48 options, filtered topics, key reveal, actual draft export, no keys exported, no network, mobile and print.');
 }finally{await browser.close()}
})().catch(e=>{console.error('V310 browser HOLD: '+e.stack);process.exitCode=1});
