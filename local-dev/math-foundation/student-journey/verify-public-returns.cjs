'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const routes=Object.keys(require('./public-simulation-return-pins.json'));
const root=new URL(process.env.PSN_V1_ORIGIN).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
  const records=[];
  try{
    await Promise.all([320,1280].map(async width=>{
      const page=await browser.newPage({viewport:{width,height:720}});
      await page.route('**/*',r=>new URL(r.request().url()).origin===root?r.continue():r.abort());
      for(const path of routes){
        const response=await page.goto(root+path,{waitUntil:'domcontentloaded'});
        assert.equal(response.status(),200,path);
        const nav=page.getByRole('navigation',{name:'Simulation return'});
        if(path==='/vector-explorer.html'){
          assert.equal(await nav.count(),0);
          assert.ok(await page.locator('a[href*="portal/"]').count(),path);
        } else {
          assert.equal(await nav.count(),1,path);
          const all=nav.getByRole('link');
          assert.deepEqual(await all.evaluateAll(a=>a.map(x=>[x.textContent,x.pathname])),[['Simulation Library','/portal/simulations.html'],['Portal entry','/portal/']],path);
          await all.first().focus();
          await page.keyboard.press('Tab');
          assert.ok(await all.last().evaluate(e=>e===document.activeElement),path);
          const box=await nav.boundingBox();
          assert.ok(box && box.x>=0 && box.x+box.width<=width+1,path+JSON.stringify(box));
        }
        assert.equal(await page.locator('[data-psn-v1-context],.psn-preview-notice').count(),0,path);
        records.push({path,width,native:path==='/vector-explorer.html'});
      }
      await page.goto(root+'/circular-motion.html');await page.getByRole('link',{name:'Simulation Library',exact:true}).press('Enter');
      await page.waitForURL('**/portal/simulations.html');
      await page.goto(root+'/circular-motion.html');await page.getByRole('link',{name:'Portal entry',exact:true}).press('Enter');
      await page.waitForURL('**/portal/');
      await page.close();
    }));
  }finally{await browser.close()}
  assert.equal(records.length,62);
  console.log(JSON.stringify(records));
})().catch(e=>{console.error(e);process.exitCode=1});
