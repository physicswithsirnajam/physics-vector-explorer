'use strict';
// Exact protected predecessor with only the locally reviewed navigation layer.
// The test serves loopback. It does not use production authentication.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const {chromium}=require('playwright');
const signed=path.resolve(process.env.PSN_BASELINE_SITE);
const candidate=path.resolve(process.env.PSN_CANDIDATE);
const routes=['portal/slo-study-finder.html','portal/descriptive-answer-finder.html','portal/exam-quick-access.html'];
const shared=new Set(['shared/navigation.css','shared/navigation.js']);
const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',png:'image/png',svg:'image/svg+xml',mjs:'text/javascript'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  const rel=url.pathname.replace(/^\//,'')+(url.pathname.endsWith('/')?'index.html':'');
  try{
    let data=fs.readFileSync(path.resolve(shared.has(rel)?candidate:signed,rel));
    if(routes.includes(rel)){
      const source=data.toString();
      const patched=source.replace(/navigation\.js\?v=68" defer/,'navigation.js?v=71" data-psn-study-navigation defer')
        .replace(/navigation\.css\?v=(?:58|69)"/,'navigation.css?v=20261220-workspace"');
      assert.notEqual(patched,source);
      assert.ok(fs.readFileSync(path.resolve(candidate,rel),'utf8').includes('data-psn-study-navigation'));
      data=Buffer.from(patched);
    }
    res.writeHead(200,{'Content-Type':mime[rel.split('.').at(-1)]||'application/octet-stream'});
    res.end(data);
  }catch(e){res.writeHead(404);res.end();}
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
  const primary=['Dashboard','Learning Hub','My Progress','Simulations','Numerical Laboratory','Build a Test','Revision and Challenges'];
  try{
    for(const width of [320,1280]){
      const context=await browser.newContext({viewport:{width,height:780},reducedMotion:'reduce'});
      await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
      const page=await context.newPage();
      page.setDefaultTimeout(5000);
      for(const route of routes){
        assert.equal((await page.goto(origin+'/'+route)).status(),200);
        // Exercise actual resource filters before testing contextual discovery.
        if(route==='portal/exam-quick-access.html'){
          await page.locator('#kind-filter').selectOption('labs');
          await page.locator('#unit-filter').selectOption('6');
          const selected=page.locator('#unit-list [data-unit="6"]');
          assert.equal(await selected.isVisible(),true);
          assert.ok(await selected.locator('a[data-psn-lab-unit="6"]').count());
        }else{
          const unit=route==='portal/descriptive-answer-finder.html'?'1':'6';
          await page.locator('#unit option[value="'+unit+'"]').waitFor({state:'attached'});
          await page.locator('#unit').selectOption(unit);
          assert.equal(await page.locator('#unit').inputValue(),unit);
          await page.waitForFunction(()=>document.getElementById('results').textContent.trim().length>0);
        }
        const open=page.getByRole('button',{name:'Open unit resources menu'});
        const drawer=page.locator('#psn-resource-drawer');
        const browse=drawer.getByText('Browse Units',{exact:true});
        assert.equal(await open.isVisible(),true);
        await open.press('Enter');
        assert.deepEqual(await drawer.getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').allTextContents(),primary);
        assert.equal(await drawer.locator('.psn-workspace-unit-browser').getAttribute('open'),null);
        const links=drawer.locator('.psn-workspace-secondary a');
        for(const name of ['My Profile','Privacy and data']){
          const url=new URL(await links.getByText(name,{exact:true}).getAttribute('href'));
          assert.equal(url.origin,origin);
          assert.equal(url.pathname,'/portal/');
        }
        assert.ok(await links.getByText('Unit 8 · 12 original self-checks (ungraded)',{exact:true}).count());
        if(process.env.PSN_EVIDENCE&&route==='portal/exam-quick-access.html')await page.screenshot({path:path.join(process.env.PSN_EVIDENCE,'Context-menu-'+width+'.png')});
        await browse.press('Enter');
        await drawer.locator('[data-psn-unit="10"]').waitFor({state:'visible'});
        assert.equal(await drawer.locator('.psn-drawer-unit').count(),10);
        assert.equal(await drawer.locator('[data-psn-unit="11"]').count(),0);
        const unit=drawer.locator('[data-psn-unit="6"]');
        const details=unit.locator(':scope > summary');
        if(await unit.getAttribute('open')===null)await details.press('Enter');
        const explore=unit.locator('[data-psn-stage="EXPLORE"]');
        if(await explore.getAttribute('open')===null)await explore.locator(':scope > summary').press('Enter');
        const lab=explore.getByRole('link',{name:/Unit 6 Numerical Laboratory/});
        assert.equal(await lab.count(),1);
        await lab.press('Enter');
        await page.waitForURL('**/portal/unit-06-numerical-laboratory.html');
        assert.ok(await page.locator('a[href*="unit-06-learning-desk-v95a.html"]').count()>0);
        await page.goBack();
        await open.press('Enter'); await page.keyboard.press('Escape');
        assert.equal(await drawer.isHidden(),true);
        assert.equal(await open.evaluate(e=>document.activeElement===e),true);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
        console.log(width+'px '+route+' → canonical Unit 6 Lab → Back, compact hierarchy and focus PASS');
      }
      await context.close();
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
