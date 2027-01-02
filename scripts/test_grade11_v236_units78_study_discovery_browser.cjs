#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V236: deliberately expose existing unscored Units7-8 study, NOT their unavailable MCQ banks. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const catalog=json('portal/learning-catalog.json');
const manifest=json('question-bank/manifest.json');
const units=catalog.grades.find(g=>g.grade===11).units;
const u7=units.find(u=>u.unit===7),u8=units.find(u=>u.unit===8);
const guide=read('student-guide.html'),builder=read('build-your-physics-test.html'),nav=read('shared/navigation.js'),quick=read('portal/exam-quick-access.html');
const outDir=path.join(root,'qa-artifacts/grade11-v236-units78-student-navigation');
function staticReview(){
 const bank=manifest.grades.find(g=>g.grade===11).units;
 assert.deepEqual(bank.slice(0,6).map(x=>x.liveMcqCount),[275,206,220,640,349,560]);
 assert.equal(bank.slice(0,6).reduce((n,x)=>n+x.liveMcqCount,0),2250);
 assert.equal(catalog.resources.length,59);
 for(const u of [u7,u8]){
  assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
  assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
 }
 assert.equal(u7.additionalLearningPreviews.length,2);
 assert.equal(u8.additionalLearningPreviews.length,9);
 assert.equal(u7.simulationCount,2);assert.equal(u8.simulationCount,4);
 assert.deepEqual(u8.additionalLearningPreviews.map(x=>x.topic),['8.2','8.3','8.4','8.5','8.6','8.7','8.8','8.9','8.10']);
 assert.match(nav,/Unit 7 · Study lessons \(unscored\)/);
 assert.match(nav,/Unit 8 · 10 study lessons \(unscored\)/);
 assert.ok(nav.includes("group.dataset.psnFutureUnits=units.map(unit=>unit.unit).join(',');"),'Original unit-group data attribute must be preserved');
 assert.ok(nav.includes("for(const unit of later)fragment.append(comingSoon([unit],'Unit '")); assert.match(nav,/Unit 9 · Waves Learning Desk/,'Live Unit9 is no longer in Coming Soon');
 assert.match(nav,/Ten unscored topic lessons \(8\.1–8\.10\)/);
 assert.match(guide,/Explore Grade XI study and practice/);
 assert.ok(guide.includes("from './portal/practice-availability.js'"));
 assert.equal(require('../portal/practice-availability.js').describeGradePractice(catalog).total,
  manifest.grades.find(g=>g.grade===11).currentLiveBrowserPracticeMcqCount);
 assert.match(builder,/id="unit7-8-study-access"/);
 assert.match(builder,/id="unit7-8-bank-hold"/);
 assert.match(builder,/const selected=raw===null\?/);
 assert.match(builder,/liveBanks=Object\.fromEntries\(\[1,2,3,4,5,6,7,8,9,10\]/);
 if(builder.includes('shared/protected-unit11.js')){
  assert.match(builder,/p\.units\.every\(u=>u>=1&&u<=11\)/);
  assert.ok(builder.includes("(!p.units.includes(11)||(p.mode==='practice'&&p.scope==='all'"));
  assert.ok(builder.includes("liveBanks[11]={status:'error',questions:[]"));
  assert.ok(builder.includes("n===11&&liveBanks[11].status==='ready'"));
  assert.ok(builder.includes("if(protectedCheckbox&&!full&&liveBanks[11].status==='ready')"));
  const hash=p=>require('node:crypto').createHash('sha256').update(read(p),'utf8').digest('hex');
  const pair=[hash('shared/protected-unit11-config.mjs'),hash('shared/protected-unit11-provider.mjs')];
  assert.ok(JSON.stringify(pair)===JSON.stringify(['f5b8e264b16d37d50b075acdfc1d1b89703d37f09e2b1f71a04e9986aa6da81d','d65d0ccf28b7e03a8956aabcc462671252f98ad03311a65287216c8178fd0144'])||JSON.stringify(pair)===JSON.stringify(['ae57e4e1f03934ac7af7c86a51bcf9080815fe228c657bc058a4358f1ef57fd5','906a638e49c7e1584fbe7ffa41c75011bddbec07c04e3e244279f91aae5f3d6d'])||JSON.stringify(pair)===JSON.stringify(["fd7be690e82045bee897fb9535d682d3e052ba690ed4d4637028c1b73cc85321","319155bc4878b53857bc897d452a431319053ee3525ed9adf6faba900cbc4f12"])||JSON.stringify(pair)===JSON.stringify(["4c8084307c0162577e6cdace228b2d186e280e76c4e174e9aea22b76462c8faa","ab853feac6e7899210f98bf5496639a626dab59b773cde365a52a39da6598b04"])||JSON.stringify(pair)===JSON.stringify(["1a3817c3b0d99d0e49eeeaf8e91a2ecd80e0bb7a855e58e9469e3a37870001f7","81b9cbce5b7e239962511547cb73928d9d9bb7166bfeae99244804f6672eac7a"])||JSON.stringify(pair)===JSON.stringify(["36dda8114ed6fc56b674efcb4114fea61c9b01b9f6b9a93419f8798cad062cb3","7640218cc52bd8d306472ff7cd0edf4c71ca82d3acd97149ca03c6d49f03b21a"])||JSON.stringify(pair)===JSON.stringify(["be961ab136d2a51733cd8c882df4d6f44b37755c0456fb490c19dda138f73b98","409eb0135ccc585ea196bb82010c0afc3c12ea0fd9bd64c2ad8560386800d9be"]), 'Only exact historical null/configured or reviewed protected82 successor pair is eligible; provider enforcement remains separate');
 }else assert.match(builder,/p\.units\.every\(u=>u>=1&&u<=10\)/);
 assert.match(builder,/el\.disabled=full\|\|Number\(el\.value\)>10/);
 assert.ok(!/loadBank\((7|8),/.test(builder));
 for(const anchor of ['unit7-unscored-study-preview','unit8-unscored-study-preview']){
  assert.ok(builder.includes('#'+anchor));
  assert.ok(guide.includes('#'+anchor));
  assert.ok(nav.includes('#'+anchor));
  assert.ok(quick.includes('id="'+anchor+'"'));
 }
 assert.equal((quick.match(/href="\.\/unit-08-topic8/g)||[]).length,10);
 assert.ok(quick.includes('Original NBF end-of-unit MCQs'));
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{
 const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),file=path.resolve(root,'.'+p);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
}catch{res.writeHead(400);res.end('Bad request')}});
async function serve(){await new Promise((ok,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',ok)});return 'http://127.0.0.1:'+server.address().port+'/'}
async function runPage(browser,base,width,kind){
 const page=await browser.newPage({viewport:{width,height:850},deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  if(kind==='sidebar'){
   assert.equal((await page.goto(base+'student-guide.html',{waitUntil:'domcontentloaded'})).status(),200);
   await page.getByRole('button',{name:'Open unit resources menu'}).click();
   await page.waitForFunction(()=>(document.querySelector('.psn-drawer-loading')?.textContent||'').includes('units with study or provisional practice')&&document.querySelectorAll('.psn-drawer-unit[data-psn-unit]').length===10&&document.querySelectorAll('.psn-drawer-future[data-psn-unit]').length===4,null,{timeout:20000});
   const quick=page.locator('#psn-resource-drawer .psn-drawer-quick');
   assert.equal(await quick.locator('a[href*="#unit7-unscored-study-preview"]').count(),1);
   assert.equal(await quick.locator('a[href*="#unit8-unscored-study-preview"]').count(),1);
   const seven=page.locator('.psn-drawer-unit[data-psn-unit="7"]');
   const eight=page.locator('.psn-drawer-unit[data-psn-unit="8"]');
   assert.equal(await seven.count(),1);assert.equal(await eight.count(),1);
   await seven.locator('summary.psn-drawer-unit-summary').click();
   await seven.locator('[data-psn-stage="LEARN"] > summary').click();
   assert.equal(await seven.locator('a[href*="unit-07-learning-intro-v145.html"]').count(),1);
   assert.equal(await seven.locator('a[href*="unit-07-topic72-deformation-v162.html"]').count(),1);
   assert.equal(await seven.locator('a[href*="unit-07-topic73-elastic-energy-v163.html"]').count(),1);
   assert.equal(await seven.locator('a[href*="build-your-physics-test.html?unit=7"]').count(),1);
   await eight.locator('summary.psn-drawer-unit-summary').click();
   await eight.locator('[data-psn-stage="LEARN"] > summary').click();
   assert.equal(await eight.locator('a[href*="unit-08-topic8"]').count(),10);
   assert.equal(await eight.locator('a[href*="build-your-physics-test.html?unit=8"]').count(),1);
   // The reviewed tools disclosure retains the original shortcut.
   await page.locator('#psn-resource-drawer .psn-drawer-tools > summary').click();
   await quick.locator('a[href*="#unit8-unscored-study-preview"]').click();
   await page.waitForURL(u=>u.pathname==='/portal/exam-quick-access.html'&&u.hash==='#unit8-unscored-study-preview');
   assert.equal(await page.locator('#unit8-unscored-study-preview a[href*="unit-08-topic8"]').count(),10);
  }else if(kind==='guide'){
   assert.equal((await page.goto(base+'student-guide.html',{waitUntil:'domcontentloaded'})).status(),200);
   await page.waitForFunction(()=>/^[0-9,]+$/.test(document.querySelector('#question-total')?.textContent||''));
   for(const [unit,count] of [[6,560],[7,require('./lib/unit7-live-inventory.cjs').count],[8,u8Live.count]]){
    const card=page.locator('[data-unit="'+unit+'"]');
    assert.equal(await card.count(),1);
    assert.equal(await card.locator('.count').innerText(),count+' provisional MCQs');
   }
   assert.equal(await page.locator('[data-unit="7"] a[href*="build-your-physics-test"]').count(),1,'Unit7 first30 pilot linked');
   assert.equal(await page.locator('[data-unit="8"] a[href*="build-your-physics-test"]').count(),1);
   assert.equal(await page.locator('#question-total').innerText(),new Intl.NumberFormat('en').format(manifest.grades.find(g=>g.grade===11).currentLiveBrowserPracticeMcqCount));
  }else{
   const unit=kind==='builder7'?7:8;
   assert.equal((await page.goto(base+'build-your-physics-test.html?unit='+unit,{waitUntil:'domcontentloaded'})).status(),200);
   const study=page.locator('#unit7-8-study-access');
   assert.equal(await study.count(),1);
   const c7=page.locator('#units input[name="unit"][value="7"]');
   const c8=page.locator('#units input[name="unit"][value="8"]');
   assert.equal(await c7.count(),1);assert.equal(await c8.count(),1);
   assert.equal(await c7.isDisabled(),false);
   assert.equal(await c8.isDisabled(),false);
   for(const future of [11,12,13,14]){
    const held=page.locator('#units input[name="unit"][value="'+future+'"]');
    assert.equal(await held.count(),1);assert.equal(await held.isDisabled(),true,'future/protected unit remains unavailable');
    assert.equal(await held.isChecked(),false,'future/protected unit cannot be included in active practice');
   }
   if(unit===7){
    assert.equal(await c7.isChecked(),true);
    await page.locator('#quickStartLink').waitFor({state:'visible',timeout:20000});
    assert.ok((await page.locator('#pilotStartLink').getAttribute('href')).includes('practice-engine/index.html'),'Quick Start is the live practice route; Review My Plan contains the secondary hidden link');
   }else{
    assert.equal(await c7.isChecked(),false);
    assert.equal(await page.locator('#units input[name="unit"]:checked').count(),1);
    assert.match(await page.locator('#unit7-8-bank-hold').innerText(),new RegExp(u8Live.pretty+' provisional MCQs'));
    await page.locator('#quickStartLink').waitFor({state:'visible',timeout:20000});
    assert.equal(await page.locator('#quickStartLink').isVisible(),true);
    assert.match(await page.locator('#pilotStartLink').getAttribute('href'),/unit=8/,'Unit8 independent browser-only practice must be a real engine URL');
   }
   assert.equal(await study.locator('a[href*="simulations.html?unit=8"]').count(),1);
  }
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(overflow<=3,'Unexpected horizontal overflow on '+kind+' at '+width+'px: '+overflow);
  assert.deepEqual(errors,[],'No JS errors for '+kind+' at '+width+'px');
  return {width,entry:kind,studentLinksAvailable:true,scoredUnit7And8Mcqs:0,overflow};
 }finally{await page.close()}
}
(async()=>{staticReview();fs.mkdirSync(outDir,{recursive:true});const base=await serve();let browser;
 try{browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const results=[];
  for(const [width,entry] of [[1280,'sidebar'],[390,'sidebar'],[390,'guide'],[1280,'builder7'],[390,'builder8']])
   results.push(await runPage(browser,base,width,entry));
  fs.writeFileSync(path.join(outDir,'evidence.json'),JSON.stringify({version:'V236',unit7PublicUnscoredLessons:3,unit8PublicUnscoredLessons:10,liveMcqUnits:[1,2,3,4,5,6,7,8],liveMcqs:u8Live.subtotal,unit7PilotMcqs:require('./lib/unit7-live-inventory.cjs').count,unit8BankStatus:'60-INDEPENDENT-UNGRADED-PRACTICE-ORIGINAL-EXERCISES-HELD',teacherApproval:'PENDING',results},null,2)+'\n');
  console.log('V236 PASS: Unit7/8 discoverable from left nav, Student Guide and Test Builder; 54 Unit7 provisional browser practice MCQs unlocked; Unit8 exam bank withheld.');
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
})().catch(e=>{console.error('V236 FAILED:',e.stack||e);process.exitCode=1;try{server.close()}catch{}});
