'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const [base,overlay,evidence]=process.argv.slice(2).map(p=>path.resolve(p));
const disposition=JSON.parse(fs.readFileSync(path.join(overlay,'dispositions.json')));
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.json':'application/json'};
const server=http.createServer((q,r)=>{
 const u=new URL(q.url,'http://localhost'), f=u.pathname.replace(/^\//,'')+(u.pathname.endsWith('/')?'index.html':'');
 if(f.split('/').includes('..'))return r.writeHead(400).end();
 for(const root of [overlay,base]){
  const p=path.join(root,f);if(fs.existsSync(p)&&fs.statSync(p).isFile())return r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}).end(fs.readFileSync(p));
 }
 return r.writeHead(404).end();
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 fs.mkdirSync(evidence,{recursive:true});
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const unit of [7,9]){
   const name='unit-0'+unit+'-numerical-laboratory.html',url=origin+'/portal/'+name,cards=disposition.filter(x=>x.id.includes('-u0'+unit+'-'));
   for(const width of [320,1280]){
    const page=await browser.newPage({viewport:{width,height:900}}),external=[];
    await page.route('**/*',r=>{if(!r.request().url().startsWith(origin+'/')){external.push(r.request().url());return r.abort();}return r.continue();});
    await page.goto(url);
    assert.equal(await page.locator('[data-card]').count(),cards.length);
    assert.deepEqual(await page.locator('[data-card] h2 a').evaluateAll(links=>links.map(x=>x.getAttribute('href'))),cards.map(x=>x.route.slice(7)));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.equal(await page.locator('header img').evaluate(x=>x.complete&&x.naturalWidth>0),true);
    await page.screenshot({path:path.join(evidence,'unit'+unit+'-'+width+'.png'),fullPage:true});
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.className),'skip');
    await page.locator('#query').focus(); await page.keyboard.type(unit===7?'shear':'analyzer');
    assert.equal(await page.locator('[data-card]:visible').count(),1);
    assert.match(await page.locator('[data-card]:visible .badge').innerText(),unit===7?/Supplementary/:/optional first-polarizer enrichment/);
    assert.equal(await page.locator('#results').innerText(),'1 activity');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'clear');
    await page.keyboard.press('Enter');assert.equal(await page.locator('[data-card]:visible').count(),cards.length);
    await page.locator('#query').fill('unmatched-zzzz');
    assert.match(await page.locator('#results').innerText(),/No activities match/);
    if(width===1280){
      await page.emulateMedia({media:'print'});
      assert.equal(await page.locator('[data-card]:visible').count(),cards.length);
      assert.equal(await page.locator('#filter').isVisible(),false);
      assert.equal(await page.locator('.psn-print-watermark').isVisible(),true);
      await page.pdf({path:path.join(evidence,'unit'+unit+'-print.pdf'),format:'A4'});
    }
    assert.deepEqual(external,[]);await page.close();
   }
   const page=await browser.newPage({javaScriptEnabled:false});
   await page.goto(url);assert.equal(await page.locator('[data-card]:visible').count(),cards.length);
   for(const card of cards){
    await page.goto(origin+'/'+card.route);
    assert.ok(await page.locator('a[href="'+name+'"],a[href="./'+name+'"]').count(),card.id);
    if(card.route.includes('#'))assert.equal(new URL(page.url()).hash,card.route.slice(card.route.indexOf('#')));
   }
   await page.close();
   console.log('PASS Unit '+unit+': '+cards.length+' exact canonical links/returns, static fallback, keyboard search, 320/1280 layouts, local-only, complete print');
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
