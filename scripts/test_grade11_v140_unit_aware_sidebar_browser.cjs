#!/usr/bin/env node
'use strict';
/* V140: actual Chromium unit-aware global drawer regression.
 * Only public navigation metadata is inspected. Auth, teacher permissions,
 * original question data, saved attempts and Firebase remain unchanged.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const nav=fs.readFileSync(path.join(root,'shared/navigation.js'),'utf8');
const css=fs.readFileSync(path.join(root,'shared/navigation.css'),'utf8');
const catalogPath=path.join(root,'portal/learning-catalog.json');
const catalog=JSON.parse(fs.readFileSync(catalogPath,'utf8'));
const output=path.join(root,'qa-artifacts/grade11-v140-unit-sidebar');
const protectedPaths=['shared/navigation.js','shared/navigation.css','portal/learning-catalog.json',
 'question-bank/manifest.json','practice-engine/index.html',
 'server/review-manifests/grade11-approved-public-review-refs-v99i.json',
 'quality/grade11-unit06-v94d-signoff-matrix.json'];
const hash=buf=>crypto.createHash('sha256').update(buf).digest('hex');
const before=Object.fromEntries(protectedPaths.map(p=>[p,hash(fs.readFileSync(path.join(root,p)))]));
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8',
 '.mjs':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8',
 '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png',
 '.b64':'text/plain; charset=utf-8','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 try{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
   res.writeHead(404);res.end('not found');return;
  }
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(400);res.end('bad request')}
});
async function listen(){
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
 return 'http://127.0.0.1:'+server.address().port+'/';
}
const stageKeys=['LEARN','EXPLORE','PRACTISE','PREPARE','TRACK'];
function contracts(){
 assert.ok(nav.includes('function activeUnitNumber()'));
 assert.ok(nav.includes('function syncActiveUnit()'));
 assert.ok(nav.includes('function comingSoon('));
 assert.ok(css.includes('.psn-drawer-stage-summary'));
 assert.ok(css.includes('.psn-drawer-future'));
 assert.ok(!nav.includes('google.com/sites'),'Global drawer must not link back to Google Sites');
 assert.ok(!nav.includes('firebase.firestore'),'Navigation may not read private student data');
 const units=catalog.grades.find(g=>g.grade===11).units;
 assert.deepEqual(units.map(u=>u.unit),Array.from({length:14},(_,i)=>i+1));
 assert.deepEqual(units.filter(u=>u.status==='available').map(u=>u.unit),[1,2,3,4,5]);
 assert.equal(units[5].practicePreviewStatus,'public-provisional');
 assert.ok(units.slice(6).every(u=>u.status==='planned'),'Future units must remain planned');
 assert.ok(catalog.resources.length>=59);
 const ids=new Set(catalog.resources.map(r=>r.id));
 assert.equal(ids.size,catalog.resources.length,'Resource IDs are duplicated');
 const hrefs=[];
 for(let n=1;n<=6;n++){
  const u=units[n-1];
  assert.ok(u.legacyVideoPageCount>0,'Original Unit '+n+' supplementary video metadata missing');
  assert.ok(typeof u.originalReferenceHref==='string','Existing Unit '+n+' video reference href missing');
  hrefs.push(u.originalReferenceHref);
 }
 for(const href of hrefs){
  const url=new URL(href,'http://localhost/portal/');
  assert.equal(url.pathname,'/portal/legacy-hssc-resources.html');
  assert.ok(fs.existsSync(path.join(root,url.pathname.slice(1))),
   'Existing supplementary video directory is missing: '+href);
 }
 // Every displayed public unit link must resolve to an existing local route;
 // a missing file should be fixed or removed before making the sidebar live.
 const visibleRecords=[];
 for(const unit of units.slice(0,6)){
  for(const id of unit.resourceIds||[]){
   if(id==='protected-lesson')continue; // Internal access-test entry never shown.
   const record=catalog.resources.find(r=>r.id===id);
   assert.ok(record,'Missing catalogue resource reference '+id);
   visibleRecords.push(record);
  }
  visibleRecords.push(...(unit.previewResources||[]));
 }
 for(const record of visibleRecords){
  const url=new URL(record.href,'http://localhost/portal/');
  assert.equal(url.origin,'http://localhost','Unexpected external navigation '+record.id);
  const local=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  assert.ok(local.startsWith(root+path.sep)&&fs.existsSync(local),
   'Broken published unit resource link: '+record.id+' -> '+url.pathname);
 }
 assert.ok(!JSON.stringify(catalog).includes('youtube.com/@physicswithsirnajam'),
  'Do not invent the unpublished official YouTube channel address');
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'question-bank/manifest.json'),'utf8'));
 const original=manifest.grades.find(g=>g.grade===11).units;
 assert.deepEqual(original.map(u=>u.liveMcqCount),[275,206,220,640,349,560]);
 const matrix=JSON.parse(fs.readFileSync(path.join(root,'quality/grade11-unit06-v94d-signoff-matrix.json'),'utf8'));
 assert.equal(matrix.releaseApproved,false);
 assert.equal(matrix.teacherSignoff,'pending');
 assert.equal(matrix.studentCourseStatus,'planned');
}
async function openMenu(page){
 await page.getByRole('button',{name:'Open unit resources menu'}).click();
 const browser = page.locator('#psn-resource-drawer .psn-workspace-unit-browser');
 if(await browser.count() && await browser.getAttribute('open')===null){
  // Context menus intentionally start compact. Open the real keyboard-accessible
  // disclosure; do not assert hidden catalogue text or bypass its loading event.
  const summary=browser.locator(':scope > summary');
  assert.equal(await summary.innerText(),'Browse Units');
  await summary.press('Enter');
  assert.equal(await browser.getAttribute('open'),'');
 }
 await page.locator('.psn-drawer-loading').waitFor({state:'visible',timeout:12000});
 await page.waitForFunction(()=>{
  const p=document.querySelector('.psn-drawer-loading')?.textContent||'';
  return p.includes('unit menus')||p.includes('Unable to load');
 },null,{timeout:18000});
 const label=await page.locator('.psn-drawer-loading').innerText();
 assert.ok(label.includes('unit menus'),'Catalog failed to load: '+label);
 assert.equal(await page.locator('#psn-resource-drawer .psn-drawer-unit').count(),10,'Unit10 early-access practice menu complements nine earlier unit menus');
 assert.equal(await page.locator('#psn-resource-drawer .psn-drawer-future').count(),1);
}
async function closeMenu(page){
 const drawer=page.locator('#psn-resource-drawer');
 // Each Escape closes the focused disclosure (stage, unit or Browse Units)
 // before the surrounding dialog, preserving an actual keyboard exit.
 for(let count=0;count<5&&await drawer.isVisible();count++)await page.keyboard.press('Escape');
 assert.equal(await drawer.isVisible(),false);
 assert.ok(await page.getByRole('button',{name:'Open unit resources menu'}).evaluate(el=>document.activeElement===el));
}
async function assertStages(page,unitNumber){
 const unit=page.locator('.psn-drawer-unit[data-psn-unit="'+unitNumber+'"]');
 assert.equal(await unit.locator('.psn-drawer-stage').count(),5);
 assert.deepEqual(await unit.locator('.psn-drawer-stage').evaluateAll(nodes=>nodes.map(x=>x.dataset.psnStage)),stageKeys);
 return unit;
}
async function assertNoDrawerOverflow(page,width){
 const overflow=await page.locator('#psn-resource-drawer').evaluate(el=>({
  scrollWidth:el.scrollWidth,clientWidth:el.clientWidth
 }));
 assert.ok(overflow.scrollWidth<=overflow.clientWidth+2,
  'Navigation drawer horizontal overflow at '+width+'px');
}
async function main(){
 contracts();fs.mkdirSync(output,{recursive:true});
 const base=await listen(),results=[],screenshots=[];
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,headless:true});
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:840},deviceScaleFactor:1});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   assert.equal((await page.goto(base+'student-guide.html',{waitUntil:'domcontentloaded'})).status(),200);
   await page.getByRole('button',{name:'Open unit resources menu'}).waitFor({state:'visible',timeout:10000});
   await openMenu(page);
   const units=page.locator('.psn-drawer-unit');
   for(let n=1;n<=10;n++)await assertStages(page,n);
    for(const n of [7,8]){
      const study=page.locator('.psn-drawer-unit[data-psn-unit="'+n+'"]');
      assert.equal(await study.locator('a[href*="build-your-physics-test.html?unit='+n+'"]').count(),1,'Unit7 54 and Unit8 36 provisional browser self-practice; original textbook and school-scored banks still held');
      assert.ok((await study.locator('a[href*="unit-0'+n+'-topic"]').count())>0,'Existing unscored topic study must be accessible');
    }
   const u6=units.nth(5);
   assert.ok((await u6.textContent()).includes('individual teacher signoffs'));
   const future=page.locator('.psn-drawer-future');
   assert.ok((await future.first().innerText()).includes('11'));
   await future.first().locator('summary').click();
   assert.ok(!(await future.first().innerText()).includes('Unit 9'),'Unit9 now belongs in the playable provisional unit menu');
   assert.ok(!(await future.first().innerText()).includes('Unit 10'),'Unit10 belongs in the live provisional menu');
   assert.ok((await future.first().innerText()).includes('Unit 11'));
   assert.equal(await future.first().getByRole('link',{name:/Build an MCQ Practice Test/}).count(),0,
    'Planned unit cannot show an unpublished MCQ bank');
   assert.ok((await page.locator('.psn-drawer-unit[data-psn-unit="8"] a[href*="simulations.html?unit=8"]').count())>=1,
     'Existing Unit8 simulations remain accessible as study enrichment');
   const u1=await assertStages(page,1);
   await u1.locator('summary.psn-drawer-unit-summary').click();
   assert.ok((await u1.textContent()).includes('Additional Existing Concept Videos'));
   assert.ok((await u1.textContent()).includes('Physics with Sir Najam original video lessons'));
   assert.equal(await page.locator('#psn-resource-drawer a[href*="sites.google.com"]').count(),0);
   assert.equal(await page.locator('#psn-resource-drawer a[href*="protected-lesson.html"]').count(),0,
    'Internal access-test page should not be in learner menu');
   await assertNoDrawerOverflow(page,width);
   await closeMenu(page);
   assert.deepEqual(errors.filter(e=>/navigation|drawer/i.test(e)),[]);
   results.push({width,scenario:'existing public guide',stages:5,availableUnits:10,plannedUnits:4,
    supplementalLinksPresent:true,privateSourceNotUsed:true});
   await page.close();

   const learning=await browser.newPage({viewport:{width,height:840}});
   assert.equal((await learning.goto(base+'portal/unit-03.html',{waitUntil:'domcontentloaded'})).status(),200);
   await openMenu(learning);
   assert.equal(await learning.locator('.psn-drawer-unit[open]').count(),1);
   assert.equal(await learning.locator('.psn-drawer-unit[open]').getAttribute('data-psn-unit'),'3');
   const study=learning.locator('.psn-drawer-unit[data-psn-unit="3"]');
   assert.equal(await study.locator('.psn-drawer-stage[open]').first().getAttribute('data-psn-stage'),'LEARN');
   assert.ok((await study.locator('a[aria-current="page"]').count())>=1);
   await assertNoDrawerOverflow(learning,width);
   if(width!==320){
    const png='unit3-learning-drawer-'+width+'px.png';
    await learning.screenshot({path:path.join(output,png),fullPage:false});
    screenshots.push({width,png,context:'Unit3 learning desk / Learn stage'});
   }
   await learning.close();
   results.push({width,scenario:'Unit3 study page',activeUnit:3,activeStage:'LEARN'});

   const sim=await browser.newPage({viewport:{width,height:840}});
   assert.equal((await sim.goto(base+'portal/simulations.html?unit=6',{waitUntil:'domcontentloaded'})).status(),200);
   await sim.locator('#unit option[value="3"]').waitFor({state:'attached',timeout:16000});
   await openMenu(sim);
   const six=sim.locator('.psn-drawer-unit[data-psn-unit="6"]');
   assert.equal(await six.getAttribute('open'),'');
   assert.equal(await six.locator('.psn-drawer-stage[open]').first().getAttribute('data-psn-stage'),'EXPLORE');
   assert.ok((await six.textContent()).includes('Provisional self-practice only'));
   await assertNoDrawerOverflow(sim,width);
   if(width===390){
    const png='unit6-simulation-drawer-390px.png';
    await sim.screenshot({path:path.join(output,png),fullPage:false});
    screenshots.push({width,png,context:'Unit6 provisional Explore stage'});
   }
   await closeMenu(sim);
   await sim.locator('#unit').selectOption('3');
   await sim.waitForFunction(()=>new URL(location.href).searchParams.get('unit')==='3');
   await openMenu(sim);
   const unit3=sim.locator('.psn-drawer-unit[data-psn-unit="3"]');
   assert.equal(await unit3.getAttribute('open'),'');
   assert.equal(await unit3.locator('.psn-drawer-stage[open]').first().getAttribute('data-psn-stage'),'EXPLORE',
    'Unit selector without reload must keep simulation stage active');
   assert.equal(await sim.locator('.psn-drawer-unit[open]').count(),1);
   await assertNoDrawerOverflow(sim,width);
   await sim.close();
   results.push({width,scenario:'Simulations filter changes without reload',activeUnitAfter:3,activeStage:'EXPLORE'});
   for(const [route,unit,control,result] of [
     ['unit-02-concept-lab.html',2,'#angleRange','#dotValue'],
     ['unit-03-motion-lab.html',3,'#uRange','#motionV'],
     ['unit-03-collision-lab.html',3,'#m1','#momentumValue'],
     ['unit-04-rotation-lab.html',4,'#arcRadius','#arcLength'],
     ['unit-04-centripetal-lab.html',4,'#speed','#fc'],
     ['unit-04-angular-momentum-lab.html',4,'#rotorMass','#moment'],
     ['unit-04-centrifuge-lab.html',4,'#rpm','#ac'],
     ['unit-04-artificial-gravity-lab.html',4,'#stationRPM','#artificialAcceleration'],
     ['unit-05-work-energy-lab.html',5,'#graphDistance','#graphWork'],
   ]){
    const lab=await browser.newPage({viewport:{width,height:840}});
    // Local source fixture must not rely on production telemetry or identity.
    await lab.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    assert.equal((await lab.goto(base+'portal/'+route,{waitUntil:'domcontentloaded'})).status(),200);
    await openMenu(lab);
    const drawer=lab.locator('#psn-resource-drawer');
    assert.equal(await drawer.getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').count(),7);
    assert.equal(await lab.locator('#psn-global-nav [data-psn-global-destination]').count(),0);
    const active=await assertStages(lab,unit);
    assert.equal(await drawer.locator('.psn-drawer-unit[open]').count(),1);
    assert.equal(await active.getAttribute('open'),'');
    assert.equal(await active.locator('a[aria-current="page"]').count(),1);
    assert.equal(await active.locator('a[aria-current="page"]').getAttribute('href'),base+'portal/'+route);
    assert.equal(await drawer.locator('a[href*="protected-lesson.html"]').count(),0);
    await assertNoDrawerOverflow(lab,width);
    await closeMenu(lab);
    // A real keyboard control must still update its visible calculation after exit.
    const value=await lab.locator(result).innerText();
    await lab.locator(control).press('Home');
    await lab.waitForFunction(([selector,initial])=>document.querySelector(selector).textContent.trim()!==initial,[result,value.trim()]);
    const back=lab.locator('header:not(#psn-global-nav) a[href="./unit-0'+unit+'.html"]').first();
    assert.equal(await back.isVisible(),true);
    await back.click();
    assert.equal(new URL(lab.url()).pathname,'/portal/unit-0'+unit+'.html');
    await lab.close();
    results.push({width,scenario:route,activeUnit:unit,interactionAndReturn:true});
   }
   for(const [route,unit,labRoute] of [
     ['unit-03-collision-study.html',3,'unit-03-collision-lab.html'],
     ['unit-03-study-guide.html',3,'unit-03-motion-lab.html'],
     ['unit-04-rotation-study.html',4,'unit-04-rotation-lab.html'],
     ['unit-04-centripetal-study.html',4,'unit-04-centripetal-lab.html'],
     ['unit-04-angular-momentum-study.html',4,'unit-04-angular-momentum-lab.html'],
     ['unit-04-centrifuge-study.html',4,'unit-04-centrifuge-lab.html'],
     ['unit-04-artificial-gravity-study.html',4,'unit-04-artificial-gravity-lab.html'],
     ['unit-05-work-study.html',5,'unit-05-work-energy-lab.html'],
   ]){
    const study=await browser.newPage({viewport:{width,height:840}});
    await study.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    assert.equal((await study.goto(base+'portal/'+route,{waitUntil:'domcontentloaded'})).status(),200);
    await openMenu(study);
    const drawer=study.locator('#psn-resource-drawer');
    assert.equal(await drawer.getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').count(),7);
    assert.equal(await drawer.locator('.psn-drawer-unit[open]').count(),1);
    const active=await assertStages(study,unit);
    assert.equal(await active.getAttribute('open'),'');
    const current=active.locator('a[aria-current="page"]');
    assert.equal(await current.count(),1);
    assert.equal(await current.getAttribute('href'),base+'portal/'+route);
    await assertNoDrawerOverflow(study,width);
    await closeMenu(study);
    const lab=study.locator('main a[href="./'+labRoute+'"], header:not(#psn-global-nav) a[href="./'+labRoute+'"]').first();
    assert.ok(await lab.isVisible(),'Student-facing simulation link is present and visible');
    await lab.click();
    assert.equal(new URL(study.url()).pathname,'/portal/'+labRoute);
    await study.goto(base+'portal/'+route,{waitUntil:'domcontentloaded'});
    const back=study.locator('header:not(#psn-global-nav) a[href="./unit-0'+unit+'.html"], main a[href="./unit-0'+unit+'.html"]').first();
    assert.ok(await back.isVisible(),'Student-facing return link is present and visible');
    await back.click();
    assert.equal(new URL(study.url()).pathname,'/portal/unit-0'+unit+'.html');
    await study.close();
    results.push({width,scenario:route,activeUnit:unit,simulationAndReturn:true});
   }


  }
  const builder=await browser.newPage({viewport:{width:390,height:840}});
  assert.equal((await builder.goto(base+'build-your-physics-test.html?unit=3',{waitUntil:'domcontentloaded'})).status(),200);
  await openMenu(builder);
  const u3=builder.locator('.psn-drawer-unit[data-psn-unit="3"]');
  assert.equal(await u3.getAttribute('open'),'');
  assert.equal(await u3.locator('.psn-drawer-stage[open]').first().getAttribute('data-psn-stage'),'PRACTISE');
  const activeLinks=await u3.locator('a[aria-current="page"]').count();
  assert.ok(activeLinks>=1,'Current Test Builder unit not identified');
  await builder.close();
  results.push({width:390,scenario:'unit-filtered Test Builder deep link',activeUnit:3,activeStage:'PRACTISE'});
 }finally{
  if(browser)await browser.close();
  await new Promise(ok=>server.close(ok));
 }
 assert.equal(results.length,61);
 assert.equal(screenshots.length,3);
 const after=Object.fromEntries(protectedPaths.map(p=>[p,hash(fs.readFileSync(path.join(root,p)))]));
 assert.deepEqual(after,before,'Read-only browser navigation QA mutated protected sources');
 fs.writeFileSync(path.join(output,'review-summary.json'),JSON.stringify({
  version:'V140',source:'existing public Grade XI resource catalog',
  stageOrder:stageKeys,verifiedContexts:results,
  screenshots,liveTeacherAuthTested:false,officialVideosPublished:false,
  grade11Unit6FormalExamReleased:false,originalPublicMCQsUnchanged:true
 },null,2)+'\n');
 console.log('V140 PASS: unit-aware 5-stage drawer, 10 public/provisional units, 4 planned units, supplementary video routes, filter changes, nine standalone Lab and eight linked study journeys, 1280/390/320px and 3 screenshots.');
}
main().catch(err=>{console.error('V140 FAILED:',err.stack||err);process.exitCode=1;try{server.close()}catch{}});
