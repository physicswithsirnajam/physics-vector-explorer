'use strict';
// Loopback rendering test of only the ten changed records, with the unmodified Laboratory UI.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium,expect}=require('playwright/test');
const {selected}=require('./profile.cjs');
const {runtimeAssets,deskNavigation}=require('./render.cjs');
const {createReview}=require('../unit5-review/preview.cjs');

async function run() {
  const selection=selected();
  const original=createReview();
  const previous=original.listeners('request')[0];
  const lab='/numerical-laboratory/interface/';
  const root=path.resolve(__dirname,'../../..');
  const assets=runtimeAssets(name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8'));
  const prior='<nav aria-label="Unit 5 Laboratory activities"><ul>'+
    ['01','02'].map(n=>'<li><a href="../numerical-laboratory/interface/?unit=5#lab-phys11-u05-original-alt'+n+'">Original practice '+n+'</a></li>').join('')+'</ul></nav>';
  const desk=deskNavigation(fs.readFileSync(path.join(root,'portal/unit-05.html'),'utf8').replace('</h1>','</h1>'+prior),selection);
  const server=createServer((req,res)=>{
    const key=new URL(req.url,'http://localhost').pathname;
    if(key==='/portal/unit-05.html') return res.writeHead(200,{'Content-Type':'text/html'}).end(desk);
    if(key===lab+'private-activity.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(
      'globalThis.PSNAcademicOnly=true;globalThis.PSNStudentRelease=true;globalThis.PSNApprovedActivities='+JSON.stringify(selection.map(r=>r.runtime))+';');
    if(assets.has(key.slice(1))) return res.writeHead(200,{'Content-Type':key.endsWith('.css')?'text/css':'text/javascript'}).end(assets.get(key.slice(1)));
    return previous(req,res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
    const base='http://127.0.0.1:'+server.address().port;
    for (const width of [320,390,1440]) {
      const page=await browser.newPage({viewport:{width,height:880}});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
      for(const {id,scope,runtime} of selection) {
        await page.goto(base+'/portal/unit-05.html');
        const group=page.getByRole('navigation',{name:scope==='supplementary-teaching'?'Supplementary Unit 5 practice':'Unit 5 Laboratory activities'});
        const link=group.getByRole('link',{name:runtime.title,exact:true});
        await link.focus();await link.press('Enter');
        await expect(page.locator('#activity-title')).toHaveText(runtime.title);
        const item=await page.evaluate(()=>LabCatalogue.records.find(r=>location.hash==='#'+r.id));
        assert.deepEqual(item,runtime);
        const label=await page.locator('#assessment-line').innerText();
        assert.ok(label.includes('Ungraded') && !label.includes('undefined'));
        if(runtime.source.slo.length) assert.ok(label.includes(runtime.source.slo[0]));
        else assert.ok(label.includes(runtime.source.assessment) && !label.includes('FBISE outcome'));
        assert.ok(page.url().endsWith('?unit=5#'+id));
        await expect(page.locator('#physical-setup')).toBeVisible();
        await expect(page.locator('#symbol math')).toHaveCount(1);
        await expect(page.getByRole('button',{name:'Explore',exact:true})).toBeEnabled();
        await page.getByRole('button',{name:'Explore',exact:true}).press('Enter');
        const input=page.locator('#inputs input[type=number]').first();
        await input.fill(String(Number(await input.getAttribute('max'))+1));
        await expect(page.locator('#result')).toHaveText('Unavailable');
        await page.locator('#reset').press('Enter');
        await expect(page.locator('#result')).not.toHaveText('Unavailable');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'px PASS: ten exact normalized records, grouped desk links, scope labels, Learn/Explore, invalid inputs and reset.');
    }
  } finally {if(browser) await browser.close();await new Promise(resolve=>server.close(resolve));}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
