'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const o=new URL(process.env.PSN_V1_ORIGIN);
assert.equal(o.hostname,'127.0.0.1');
const base=o.origin;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try {
 for(const width of [320,1280]){
  const page=await browser.newPage({viewport:{width,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  await page.goto(base);const menu=page.locator('#menu'), button=page.locator('#v1-mobile-menu');
  assert.equal(await button.isVisible(),false);
  await page.locator('#fixture-grant').press('Enter');
  assert.equal(await menu.isVisible(),false);
  await button.press('Enter');
  assert.equal(await page.locator('header nav:visible').count(),1);
  assert.deepEqual(await menu.locator(':scope > .v1-menu-groups:first-child a').allTextContents(),['Dashboard','Learning Hub','My Progress','Simulations','Numerical Laboratory','Build a Test','Revision and Challenges']);
  const units=menu.locator('.v1-unit-menu');
  await units.locator(':scope > summary').press('Enter');
  assert.equal(await units.locator('details').count(),10);
  assert.match(await units.innerText(),/Planned units: 11, 12, 13, 14/);
  const paths=[];
  for(let n=1;n<=10;n++){
   const group=units.locator('details[data-unit="'+n+'"]');
   await group.locator('summary').press('Enter');
   assert.equal(await units.locator('details[open]').count(),1);
   for(const label of ['Learning Desk','Numerical Laboratory'])assert.equal(await group.getByRole('link',{name:label,exact:true}).count(),1);
   paths.push(...await group.locator('a').evaluateAll(els=>els.map(e=>e.href)));
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  if(process.env.PSN_EVIDENCE)await page.screenshot({path:path.join(process.env.PSN_EVIDENCE,'Navigation-Open-'+width+'.png')});
  await units.locator('details[open] summary').press('Escape');
  assert.equal(await units.locator('details[open]').count(),0);
  await page.keyboard.press('Escape');assert.equal(await units.getAttribute('open'),null);
  await page.keyboard.press('Escape');assert.equal(await menu.isVisible(),false);
  assert.equal(await button.evaluate(e=>e===document.activeElement),true);
  await button.press('Enter');await menu.getByRole('link',{name:'Learning Hub',exact:true}).press('Enter');
  await page.waitForURL(/#hub/);await page.getByRole('heading',{name:'Choose a unit',exact:true}).waitFor();assert.equal(await menu.isVisible(),false);
  assert.equal(await page.locator('#heading').evaluate(e=>e===document.activeElement),true);
  for(const href of new Set(paths)){
   const url=new URL(href);assert.equal(url.origin,base);assert.ok(!/secure-lesson|course-lesson/.test(url.pathname));
   assert.equal((await page.request.get(href)).status(),200,href);
  }
  await page.getByRole('button',{name:'Leave the synthetic workspace'}).press('Enter');
  await page.getByRole('heading',{name:'Account entry',exact:true}).waitFor();
  assert.equal(await button.isVisible(),false);
  assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,'']);
  assert.deepEqual(errors,[]);
  console.log(width+'px: single compact menu, keyboard open/Escape/Hub focus, 10 units and '+new Set(paths).size+' local destinations, planned no links, no overflow');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
