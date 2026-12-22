'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const origin=process.env.PSN_V1_ORIGIN;
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [mode,expr] of [['axis',/Eₓ = Σ/],['inverse',/r = \|V\| \/ \|E\|/]]){
   const page=await browser.newPage({viewport:{width:1280,height:720}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   await page.goto(origin+'/portal/unit-10-lab-voltage.html#'+mode);
   await page.locator('#data dd').first().waitFor();
   await page.locator('#explore').press('Enter');
   const presentation=page.getByRole('button',{name:'Presentation view'});
   await presentation.press('Enter');
   assert.match(await page.locator('.u10-project-formula').innerText(),expr);
   const rects=await page.locator('#u10-projection :is(.u10-project-formula,.u10-live-summary,svg,input:visible)').evaluateAll(nodes=>nodes.map(n=>{
    const b=n.getBoundingClientRect();return [n.localName,b.top,b.bottom,b.width];
   }));
   assert.ok(rects.length>=5&&rects.every(([,top,bottom,width])=>top>=0&&bottom<=720&&width>0),JSON.stringify(rects));
   if(process.env.PSN_V1_EVIDENCE)await page.screenshot({path:process.env.PSN_V1_EVIDENCE+'/'+mode+'-projector-formula.png'});
   await page.keyboard.press('Escape');
   assert.ok(await presentation.evaluate(n=>document.activeElement===n));
   assert.equal(await page.locator('#u10-projection').count(),0);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(mode+': first-frame formula, result, labelled inputs, model and graph; Escape focus restored.');
  }
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
