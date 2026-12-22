'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const o=new URL(process.env.PSN_V1_ORIGIN);
assert.equal(o.hostname,'127.0.0.1','Review must stay on the synthetic loopback server');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try {
  for(const w of [320,1280]){
   const ctx=await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce',serviceWorkers:'block'});
   const denied=[];
   await ctx.route('**/*',r=>new URL(r.request().url()).origin===o.origin?r.continue():(denied.push(r.request().url()),r.abort()));
   const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(o.href);
   assert.equal(await p.getByRole('link',{name:'Browse Numerical Laboratories'}).count(),0);
   await p.getByRole('button',{name:'Open the synthetic enrolled workspace'}).press('Enter');
   await p.locator('.workspace-resume').waitFor();
   assert.match(await p.locator('.workspace-resume').innerText(),/fictional starter answers/);
   assert.match(await p.locator('.workspace-evidence').innerText(),/0 of 3 steps demonstrated/);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   if(process.env.PSN_EVIDENCE)await p.screenshot({path:process.env.PSN_EVIDENCE+'/Dashboard-V1-'+w+'.png',fullPage:true});
   await p.getByRole('link',{name:'Browse Numerical Laboratories'}).press('Enter');
   await p.getByRole('heading',{name:'Numerical Laboratory',exact:true}).waitFor();
   await p.goBack();await p.locator('.workspace-feature').waitFor();
   await p.getByRole('link',{name:'See why and choose revision'}).press('Enter');
   await p.getByRole('heading',{name:'Choose what to revise'}).waitFor();
   if(await p.locator('#menu').isHidden())await p.getByRole('button',{name:'Workspace menu'}).press('Enter');
   await p.getByRole('link',{name:'Dashboard',exact:true}).press('Enter');
   await p.getByRole('link',{name:'Try a challenge',exact:true}).press('Enter');
   await p.getByRole('heading',{name:/Predict/}).first().waitFor();
   await p.getByRole('button',{name:'Leave the synthetic workspace'}).press('Enter');
   await p.getByRole('heading',{name:'Account entry'}).waitFor();
   assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,'']);
   assert.deepEqual(denied,[]);assert.deepEqual(errors,[]);
   console.log(w+': keyboard Dashboard → Labs → Back → Revision → Challenge → sign-out; no external requests or storage');
   await ctx.close();
  }
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
