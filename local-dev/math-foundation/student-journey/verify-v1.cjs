'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const target=require('./browser-target.cjs');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const width of [320,1280]){
  const c=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  const clean=await target.setup(c,p,{syntheticEnrollment:false});
  const press=async x=>{await x.focus();await p.keyboard.press('Enter');};
  const b=n=>p.getByRole('button',{name:n,exact:true});
  const wait=n=>p.getByRole('heading',{name:n,exact:true}).waitFor();
  await p.goto(target.url()+'#desk/waves');
  await wait('Account entry');assert.equal(await p.locator('nav:visible').count(),0);
  await press(b('Open the synthetic enrolled workspace'));await wait('Unit 09 · Waves');
  await press(p.getByRole('link',{name:'Try the optional challenge'}));await wait('Predict, Explore, Solve, Explain');
  const mobile=p.locator('#v1-mobile-menu'),nav=p.locator('#menu'),score=()=>p.locator('#v1-points').innerText();
  if(width===320){
   assert.equal(await nav.isHidden(),true);
   if(process.env.PSN_V1_EVIDENCE)await p.screenshot({path:path.join(process.env.PSN_V1_EVIDENCE,'compact-mobile.png'),fullPage:false});
   await press(mobile);assert.equal(await mobile.getAttribute('aria-expanded'),'true');
   await nav.getByRole('link',{name:'Learning Challenge'}).focus();await p.keyboard.press('Escape');
   assert.equal(await mobile.getAttribute('aria-expanded'),'false');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'v1-mobile-menu');
  }else{assert.equal(await mobile.isHidden(),true);assert.equal(await nav.isVisible(),true);}
  const solve=p.locator('#v1-solve-value');await solve.fill('2.4');await press(b('Check this calculation'));assert.match(await p.locator('#v1-feedback').innerText(),/compare/i);assert.equal(await score(),'0 of 6');
  await press(b('Record my prediction: It doubles'));await press(b('Record my prediction: It doubles'));assert.equal(await score(),'0 of 6');
  await press(p.getByRole('link',{name:'Open the same unit model'}));await wait('Explore · Waves');
  const slider=p.locator('#slider');await slider.focus();await p.keyboard.press('Home');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');
  assert.equal(await p.getByRole('link',{name:/return to.*challenge/i}).count(),1);
  await press(p.getByRole('link',{name:'Return to V1 challenge'}));await wait('Predict, Explore, Solve, Explain');assert.equal(await score(),'0 of 6');assert.match(await p.locator('#v1-observation').innerText(),/do not support your prediction/);
  await solve.fill('48');await press(b('Check this calculation'));assert.equal(await score(),'0 of 6');assert.match(await p.locator('#v1-feedback').innerText(),/divide/i);
  await solve.fill('2.4');await press(b('Check this calculation'));await press(b('Check this calculation'));assert.equal(await score(),'2 of 6');
  await p.getByRole('radio',{name:/always changes/}).check();await press(b('Check my explanation'));assert.equal(await score(),'2 of 6');
  await p.getByRole('radio',{name:/frequency times wavelength/}).check();await press(b('Check my explanation'));assert.equal(await score(),'4 of 6');
  assert.equal(await p.locator('#v1-celebrate-opt').isChecked(),false);
  assert.equal(await b('Show sample completion note').isDisabled(),true);
  await p.locator('#v1-celebrate-opt').check();
  await p.locator('#v1-transfer-value').fill('3');await press(b('Check the new case'));assert.equal(await score(),'4 of 6');
  await p.locator('#v1-transfer-value').fill('2');await p.getByRole('radio',{name:/frequency halves/}).check();await press(b('Check the new case'));assert.equal(await score(),'4 of 6');
  await p.getByRole('radio',{name:/source remains at 3 Hz/}).check();await press(b('Check the new case'));await press(b('Check the new case'));assert.equal(await score(),'6 of 6');
  assert.equal(await p.locator('#v1-celebration').isVisible(),true);
  assert.equal(await p.locator('#v1-celebration').evaluate(x=>getComputedStyle(x).animationName),'none');
  await press(b('Show sample completion note'));assert.match(await p.locator('#v1-recognition').innerText(),/Not a grade, official certificate/);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  if(process.env.PSN_V1_EVIDENCE)await p.screenshot({path:path.join(process.env.PSN_V1_EVIDENCE,'challenge-'+width+'.png'),fullPage:true});
  const goNav=async(name)=>{if(width===320&&await nav.isHidden())await press(mobile);await press(nav.getByRole('link',{name,exact:true}));};
  await goNav('My Progress');await wait('My Progress');assert.match(await p.locator('main').innerText(),/6 of 6.*Transfer practice badge earned/s);
  await goNav('Revision');await wait('Choose what to revise');await press(p.getByRole('link',{name:'Open Waves challenge'}));await wait('Predict, Explore, Solve, Explain');assert.equal(await score(),'6 of 6');
  await p.goto(target.url()+'#challenge/waves');await wait('Predict, Explore, Solve, Explain');assert.equal(new URL(p.url()).hash,'#v1challenge/waves');
  await press(b('Leave the synthetic workspace'));await wait('Account entry');assert.equal(await p.locator('nav:visible').count(),0);
  await p.goto(target.url()+'#v1challenge/waves');await wait('Account entry');await press(b('Open the synthetic enrolled workspace'));await wait('Predict, Explore, Solve, Explain');assert.equal(await score(),'0 of 6');assert.equal(await b('Show sample completion note').isDisabled(),true);
  assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);assert.deepEqual(await c.cookies(),[]);assert.deepEqual(errors,[]);clean();await c.close();
  console.log(width+'px PASS: sign-in fixture, responsive keyboard menu, meaningful challenges, retry/no repeat points, badge criteria, reduced motion, sample completion and full session reset.');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
