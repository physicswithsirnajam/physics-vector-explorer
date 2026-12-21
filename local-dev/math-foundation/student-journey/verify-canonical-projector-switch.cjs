'use strict';
const {chromium}=require('playwright'),a=require('node:assert/strict');
(async()=>{
 const origin=new URL(process.env.PSN_V1_ORIGIN);
 a.equal(origin.hostname,'127.0.0.1');
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin.origin?r.continue():r.abort());
  const base=new URL('/numerical-laboratory/interface/',origin).href;
  await page.goto(base+'#lab-phys11-u03-original-alt10');
  a.equal(await page.locator('script[src="/private-review/unit3-collisions/projector.js"]').count(),1);
  const toggle=page.locator('#presentation');
  for(const [activity,hasProjection] of [
    ['u03-original-alt10','unit3-collision'],['u02-np03','unit2-products'],['u02-ex03','unit2-final'],['u02-ex01','unit2-components'],
    ['u03-original-alt05','unit3-collision'],['u02-np04','unit2-products'],['u03-original-alt16','unit3-collision'],['u03-original-alt15','unit3-collision'],['u01-ex03','unit1-uncertainty'],['u01-np04','unit1-dimensions'],['u03-original-alt17','unit3-collision'],['u01-np08','unit1-uncertainty'],['u01-np05','unit1-dimensions'],['u01-ex01',false],
  ]){
   await page.evaluate(x=>{location.hash='lab-phys11-'+x},activity);
   await page.waitForFunction(x=>location.hash.endsWith(x)&&!!document.querySelector('#result').textContent.trim(),activity);
   await page.locator('body:not(.presentation)').waitFor();
   await toggle.press('Enter');
   if(hasProjection){
    await page.waitForFunction(owner=>document.querySelector('.comparison #diagram')?.dataset.psnPositionOwner===owner,hasProjection);
    await page.keyboard.press('Escape');
   }else{
    a.equal(await page.locator('.comparison #diagram').count(),0);
    await toggle.press('Enter');
   }
   await page.locator('.setup #diagram').waitFor({state:'attached'});
   a.equal(await page.locator('.comparison #diagram').count(),0);
   a.equal(await page.locator('body.presentation').count(),0);
  }
  a.deepEqual(errors,[]);
  console.log('Same-document projectile and collision/Unit 1 workbench switches: one owner, restored diagram and focus, no browser errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
