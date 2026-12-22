'use strict';
const {chromium}=require('playwright');const a=require('node:assert/strict');
const origin=new URL(process.env.PSN_V1_ORIGIN);a.equal(origin.hostname,'127.0.0.1');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{for(const width of [320,1280]) for(const p of ['unit-03-mcq-full80','unit-04-mcq-full80','unit-05-mcq-set-b']){
 const page=await browser.newPage({viewport:{width,height:800}});
 await page.route('**/*',r=>new URL(r.request().url()).origin===origin.origin?r.continue():r.abort());
 await page.goto(new URL('/portal/'+p+'.html',origin).href);
 const button=page.locator('#psn-global-nav .psn-nav-menu-button');
 const destination=page.locator('#psn-resource-drawer').getByRole('link',{name:'Learning Hub',exact:true});
 const bubbles=page.locator(p.endsWith('set-b')?'#questionRows button.choice':'#questionArea input[type=radio]');
 await bubbles.first().waitFor();
 if(p.endsWith('set-b'))await bubbles.first().press('Enter');else await bubbles.first().check();
 const selected=()=>p.endsWith('set-b')?bubbles.first().getAttribute('aria-pressed').then(v=>v==='true'):bubbles.first().isChecked();
 const expectDialog=async approve=>{
  const d=page.waitForEvent('dialog',{timeout:4000}).then(async d=>{a.match(d.message(),/unsaved answers/);await (approve?d.accept():d.dismiss());});
  await Promise.all([d,destination.press('Enter')]);
 };
 await button.press('Enter');await expectDialog(false);
 a.match(page.url(),new RegExp(p));a.equal(await selected(),true);
 if(!await destination.isVisible())await button.press('Enter');
 await expectDialog(true);await page.waitForURL('**/portal/#learning-hub');
 console.log(JSON.stringify({page:p,width,unsavedCancellationRetainsMark:true,approvedExit:true}));await page.close();
}}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
