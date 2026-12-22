'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const pinned=require('./standalone-navigation-pins.json');
const triage=require('./standalone-context-triage.json');
const additions=Object.entries(triage).filter(([,r])=>(process.env.PSN_NAV_COHORT==='legacy'?['learner_legacy_next','active_practice_unsaved_guard_review']:['compact_existing_study_loader','learner_legacy_next','active_practice_unsaved_guard_review']).includes(r.disposition));
const pins=process.env.PSN_NAV_ONLY_NEW==='1'?{}:{...pinned};
for(const [route,r] of additions){
 assert.ok(!Object.hasOwn(pinned, route), 'Duplicated context: '+route);
 pins[route]={kind:'existing_navigation',sha256:r.sha256};
}
const menuNames=['Dashboard','Learning Hub','My Progress','Simulations','Numerical Laboratory','Build a Test','Revision and Challenges'];
(async()=>{
 const origin=new URL(process.env.PSN_V1_ORIGIN);
 assert.equal(origin.hostname,'127.0.0.1');
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 const cases=[],issues=[];
 try{
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
   page.setDefaultTimeout(5000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).origin===origin.origin?r.continue():r.abort());
   for(const [p,info] of Object.entries(pins)){
    let addr=new URL(p,origin); if(p==='/build-your-physics-test.html')addr.search='?unit=5';
    const unit=Number(p.match(/\/unit-0?(\d+)-/)?.[1] || addr.searchParams.get('unit') || 0);
    const menu=page.locator('#psn-global-nav .psn-nav-menu-button');
    const drawer=page.locator('#psn-resource-drawer');
    errors.length=0;
    try{
     assert.equal((await page.goto(addr.href)).status(),200);
     const scienceCount=await page.locator('script[src*="sitewide-science-print-v112.js"]').count();
     assert.ok(scienceCount<=1,'Duplicate mathematical/print layer');
     await menu.press('Enter');
     assert.deepEqual(await drawer.getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').allTextContents(),menuNames);
     await drawer.getByText('Browse Units',{exact:true}).press('Enter');
     const units=drawer.locator('.psn-drawer-unit');
     await units.first().waitFor();
     assert.equal(await units.count(),10);
     if(unit)assert.equal(await drawer.locator('.psn-drawer-unit[data-psn-unit="'+unit+'"]').getAttribute('open'),'');
     assert.equal(await drawer.locator('a[href*="protected-lesson.html"]').count(),0);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'Page overflows viewport');
     await page.keyboard.press('Escape');await page.keyboard.press('Escape');await drawer.waitFor({state:'hidden'});
     assert.ok(await menu.evaluate(el=>el===document.activeElement),'Focus did not return');
     await page.emulateMedia({media:'print'});
     assert.equal(await menu.isHidden(),true,'Private drawer visible in print');
     await page.emulateMedia({media:'screen'});
     assert.deepEqual(errors,[]);
     cases.push({width,route:p,unit:unit||null,kind:info.kind,scienceLoaders:scienceCount});
    }catch(e){issues.push({width,route:p,why:e.message,errors:[...errors]});await page.emulateMedia({media:'screen'});}
   }
   await page.close();
  }
 }finally{await browser.close();}
 console.log(JSON.stringify({checked:cases.length+issues.length,passed:cases.length,cases,issues},null,2));
 if(issues.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
