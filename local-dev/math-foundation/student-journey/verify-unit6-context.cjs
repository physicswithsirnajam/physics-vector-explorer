'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const origin=process.env.PSN_V1_ORIGIN;
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
  for(const width of [320,390,1280])for(let n=1;n<=7;n++){
   const page=await browser.newPage({viewport:{width,height:800}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   const topic='/portal/unit-06-topic-6'+n+'-study-v95b'+n+'.html#worked';
   assert.equal((await page.goto(origin+topic)).status(),200);
   assert.ok(await page.locator('#worked-title').isVisible());
   const trigger=page.locator('#psn-global-nav .psn-nav-menu-button');
   await trigger.press('Enter');
   const drawer=page.locator('#psn-resource-drawer');
   assert.equal(await drawer.getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').count(),7);
   assert.equal(await page.locator('#psn-global-nav [data-psn-global-destination]').count(),0);
   await drawer.getByText('Browse Units',{exact:true}).first().press('Enter');
   const unit=drawer.locator('[data-psn-unit="6"]');
   await unit.waitFor({state:'visible'});
   assert.equal(await unit.getAttribute('open'),'');
   assert.equal(await drawer.locator('a[href*="protected-lesson.html"]').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
   await page.keyboard.press('Escape');await page.keyboard.press('Escape');
   await drawer.waitFor({state:'hidden'});
   assert.ok(await trigger.evaluate(e=>document.activeElement===e));
   const desk=page.getByRole('navigation',{name:'Lesson navigation'}).getByRole('link',{name:/Unit 6 Desk/i});
   assert.match(await desk.getAttribute('href'),/unit-06-learning-desk-v95a\.html/);
   await desk.click();
   assert.equal(new URL(page.url()).pathname,'/portal/unit-06-learning-desk-v95a.html');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'px 6.'+n+': worked anchor, Grade XI context and keyboard return');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
