/* Run with the repository's Playwright setup. Writes review artifacts only to the chosen directory. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');
const root = path.resolve(__dirname,'../..');
const out = path.resolve(process.argv[2] || require('node:os').tmpdir()+'/math-foundation-evidence');
const route = '/local-dev/math-foundation/';
const files = new Set(['index.html','math.js','catalog.js','models.js','model-views.js','demo.js','lab.css'].map(f=>route+f));
for (const file of ['/shared/sitewide-science-print-v112.js','/shared/sitewide-science-print-v112.css',
  '/shared/print-watermark-v70.css','/portal/assets/physics-with-sir-najam-official-logo.png']) files.add(file);
const mime = {'.png':'image/png','.js':'text/javascript','.css':'text/css','.html':'text/html'};
const server = http.createServer((req,res)=>{
  const pathname = new URL(req.url,'http://localhost').pathname;
  if (!files.has(pathname)) {res.writeHead(404).end(); return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(pathname)]});
  fs.createReadStream(path.join(root,pathname)).pipe(res);
});
async function run() {
  fs.mkdirSync(out,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath: process.env.PSN_CHROMIUM_EXECUTABLE_PATH});
  try {
    const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
    const external=[], errors=[];
    await context.route('**/*',route=>{
      if(new URL(route.request().url()).origin===origin) return route.continue();
      external.push(route.request().url());return route.abort();
    });
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin+route+'index.html');
    const get=id=>page.locator('#'+id);
    const result=()=>get('result').textContent();
    assert.equal(await result(),'10.8 J');
    assert.equal(await page.locator('#library math').count(),14);
    assert.equal(await get('graph').locator('path.reference-line').count(),1);
    assert.equal(await get('graph').locator('rect.reference-marker').count(),1);
    const initialReference = await get('graph').locator('path.reference-line').getAttribute('d');
    await get('mass').fill('4.8');
    assert.match(await get('observation').textContent(),/21.6 J.*10.8 J.*2 times/);
    assert.equal(await get('graph').locator('path.reference-line').getAttribute('d'),initialReference);
    assert.deepEqual(await get('rows').locator('tr').nth(1).locator('td').allTextContents(),
      ['3','21.6','10.8']);
    await get('fixed-scale').uncheck();
    assert.match(await get('observation').textContent(),/vertical scale adjusts/);
    assert.notEqual(await get('graph').locator('path.reference-line').getAttribute('d'),initialReference);
    await get('speed').fill('0');
    assert.match(await get('observation').textContent(),/Both energies are zero, so the ratio is undefined/);
    assert.equal(await result(),'0 J');
    await get('reset').click();
    assert.equal(await get('fixed-scale').isChecked(),true);
    assert.equal(await page.locator('.psn-print-watermark').count(),1);
    // Each formula has exactly one exposed representation; inspect the actual Chromium accessibility tree.
    const cdp=await context.newCDPSession(page);
    const ax=async()=> (await cdp.send('Accessibility.getFullAXTree')).nodes.filter(n=>!n.ignored);
    assert.equal((await ax()).filter(n=>['math','MathMLMath'].includes(n.role.value)).length,17);
    await page.reload();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),'#notation');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.matches(':focus-visible')),true);
    await get('text-mode').check();
    assert.equal(await page.locator('math').count(),0);
    assert.match(await get('symbol').innerText(),/one half times mass/);
    assert.ok((await ax()).some(n=>n.name?.value.includes('one half times mass')));
    await get('text-mode').uncheck();
    assert.equal(await page.locator('annotation,iframe,object').count(),0);
    const rejected=await page.evaluate(()=>{
      const el=document.createElement('div');
      const bad=[['unreviewed',1,{}],['energy',2,{}],['energy',1,{extra:3}],
        ['subEnergy',1,{speed:{value:3,unit:'kg'},mass:{value:2,unit:'kg'}}],
        ['subEnergy',1,{speed:{value:NaN,unit:'m/s'},mass:{value:2,unit:'kg'}}]];
      return bad.every(args=>{try{LabMath.render(el,...args);return false;}catch{return !el.childNodes.length;}});
    });
    assert.equal(rejected,true);
    await context.setOffline(true);
    await get('mass').fill('4');
    const duration=await page.evaluate(()=>{
      const start=performance.now();
      const input=document.querySelector('#speed');
      for(let i=1;i<=80;i++){input.value=i/10;input.dispatchEvent(new Event('input'));}
      return performance.now()-start;
    });
    assert.equal(await result(),'128 J');
    assert.match(await get('intermediate').innerText(),/64 m²\/s²/);
    assert.match(await get('substitution').textContent(),/8\s*m\/s/);
    assert.match(await get('chart-summary').textContent(),/128 J/);
    assert.ok((await get('rows').textContent()).includes('8128'));
    await get('speed').fill('');
    assert.equal(await result(),'Unavailable');
    assert.equal(await get('graph').locator('circle').count(),0);
    await get('reset').click();
    assert.equal(await result(),'10.8 J');
    await page.getByRole('slider',{name:'Speed slider (m/s)'}).focus();
    await page.keyboard.press('ArrowRight');
    assert.ok(Number(await get('speed').inputValue())>3);
    await get('reset').click();
    for(const [width,height] of [[1280,900],[320,740],[390,844],[768,1024],[844,390],[1600,900]]){
      await page.setViewportSize({width,height});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      const fraction=await page.locator('#symbol mfrac').boundingBox();
      assert.ok(fraction.width>0 && fraction.height>15);
      const dimensions=await page.locator('[data-formula=fractions] mfrac').first().evaluate(f=>{
        const [a,b]=[...f.children].map(x=>x.getBoundingClientRect());
        return [a.bottom,b.top];
      });
      assert.ok(dimensions[0]<=dimensions[1]+1);
      if(width===1280 || width===390) {
        await get('reset').blur();
        await get('mass').fill('4.8');
        await page.screenshot({path:path.join(out,width===1280?'desktop.png':'mobile.png'),fullPage:true});
        await get('reset').click();
      }
    }
    await page.setViewportSize({width:390,height:844});
    await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
    assert.equal(await page.evaluate(()=>visualViewport.scale),2);
    await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
    await page.addStyleTag({content:':root{font-size:200%}'});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.locator('style').last().evaluate(el=>el.remove());
    await get('uncertainty').click();
    await get('current').fill('2.5');await get('spread').fill('0.15');
    assert.equal(await result(),'37.5 W');
    assert.match(await get('observation').textContent(),/33.135 W to 42.135 W/);
    assert.match(await get('intermediate').textContent(),/6 %/);
    assert.equal(await get('graph').locator('rect.endpoint-marker').count(),2);
    assert.equal(await get('graph').locator('circle.nominal').count(),1);
    assert.equal(await get('intermediate').locator('mfrac').count(),2);
    assert.equal(await get('ref-head').isVisible(),false);
    await get('spread').fill('0.251');
    assert.match(await get('intermediate').textContent(),/Outside the 10%/);
    await get('current').fill('0.1');
    assert.equal(await result(),'Unavailable');
    await get('reset').click();await get('current').fill('2.5');await get('spread').fill('0.15');
    await page.setViewportSize({width:1280,height:900});
    // Freeze the already rendered snapshot; browser restoration resynchronizes a later edit.
    await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
    await get('current').fill('3');
    assert.equal(await result(),'37.5 W');
    await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
    assert.equal(await result(),'54 W');
    await get('current').fill('2.5');
    for(const printBackground of [false,true]){
      const file=path.join(out,printBackground?'print-backgrounds-on.pdf':'print-backgrounds-off.pdf');
      await page.pdf({path:file,format:'A4',printBackground,preferCSSPageSize:true});
      const text=execFileSync('pdftotext',['-layout',file,'-'],{encoding:'utf8'});
      assert.match(text,/37\.5 W/);assert.match(text,/33\.135/);assert.match(text,/42\.135/);
      assert.match(text,/Given and conditions/);
      assert.match(text,/Current 2\.5 A ± 0\.15 A/);
      assert.match(text,/fixed resistance 6 Ω/);
      assert.equal(text.split('\f').filter(p=>p.trim()).length,2);
      assert.match(text,/Nested ratios/);assert.match(text,/Matrix and determinant/);
      assert.ok(!text.includes('SLOT'));
      assert.equal(await get('data').evaluate(el=>el.open),false);
    }
    const timing=await page.evaluate(()=>({loadMs:performance.getEntriesByType('navigation')[0].loadEventEnd,
      resourceBytes:performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.decodedBodySize,0)}));
    await context.setOffline(false);
    // Simulate a browser without MathML layout by suppressing the feature probe's measured height.
    const fallback=await context.newPage();
    await fallback.addInitScript(()=>{
      const original=Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect=function(){
        return this.localName==='mspace'?new DOMRect():original.call(this);
      };
    });
    await fallback.goto(origin+route+'index.html');
    assert.equal(await fallback.locator('math').count(),0);
    assert.match(await fallback.locator('#symbol').innerText(),/mass times speed/);
    assert.equal(await fallback.locator('#text-mode').isDisabled(),true);
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    console.log(JSON.stringify({browser:browser.version(),...timing,rapid80EditsMs:duration,
      offlineAfterLoad:true,externalRequests:external.length,evidence:out}));
  } finally {await browser.close();server.close();}
}
run().catch(error=>{console.error(error);server.close();process.exitCode=1;});
