'use strict';
// Independent risk-based acceptance for the classic Unit 1 energy estimate.
// Source gate is the pinned public catalogue, not private source-rights approval.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
  const origin=new URL(process.env.PSN_V1_ORIGIN);assert.equal(origin.hostname,'127.0.0.1');
  const output=path.resolve(process.env.PSN_EVIDENCE);
  const id='lab-phys11-u01-ex01';
  const baselinePath='/numerical-laboratory/interface/';
  const catalogue=(await (await fetch(new URL(baselinePath+'approved-activities.js',origin))).text());
  const rows=JSON.parse(catalogue.slice(catalogue.indexOf(' = ')+3).split(';globalThis.PSNAcademicOnly')[0]);
  const row=rows.find(x=>x.id===id);
  assert.deepEqual([row.source.id,row.source.assessment,row.source.status],['PHYS11-U01-EX01','Formative','approved_for_publication']);
  assert.match(row.assumptions,/supplies no numerical values/);
  assert.match(row.interpretation,/metabolic energy/);
  const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
  try{
    for(const width of [320,1280]){
      const ctx=await browser.newContext({viewport:{width,height:720},reducedMotion:'reduce'});
      await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin.origin?r.continue():r.abort());
      const page=await ctx.newPage(), errors=[];page.setDefaultTimeout(5000);
      page.on('pageerror',e=>errors.push(e.message));
      const url=new URL(baselinePath+'#'+id,origin);
      assert.equal((await page.goto(url.href)).status(),200);
      const text=s=>page.locator(s).innerText();
      const assertResult=async(m,g,h)=>{
        const display=(await text('#result')).trim().replace(/,/g,'');
        const match=display.match(/([\d.]+)(?:\s*×\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+))?\s*J$/);
        assert.ok(match,display);
        const exponent=match[2]?Number([...match[2]].map(c=>c==='⁻'?'-':String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join('')):0;
        const converted=Number(match[1])*10**exponent;
        const expected=m*g*h;
        assert.ok(Math.abs(converted-expected)<=Math.max(0.015,expected*0.0005),JSON.stringify({m,g,h,display,converted,expected}));
      };
      assert.match(await text('#substitution'),/70[\s\S]*10[\s\S]*3/);
      assert.match(await text('#intermediate'),/700\s*N/);
      assert.match(await text('#diagram-caption'),/vertical/i);
      assert.match(await page.locator('#staircase').getAttribute('aria-label'),/vertical/i);
      assert.ok(await page.locator('#graph').getAttribute('aria-labelledby'));
      assert.match(await page.locator('#chart-name').textContent(),/vertical rise/i);
      await assertResult(70,10,3);
      const given=await text('#original-givens');
      for(let i=1;i<=3;i++){
        await page.locator('#hint').press('Enter');
        assert.equal(await page.locator('#hints li').count(),i);
      }
      await page.locator('#modes [data-mode="explore"]').press('Enter');
      const put=async(id,value)=>page.locator('#inputs input[type=number][id$="'+id+'"]').fill(String(value));
      for(const [m,h,g] of [[30,0,8],[150,8,12],[70,6,10]]){
        await put('mass',m);await put('rise',h);await put('gravity',g);
        await assertResult(m,g,h);
        assert.equal(await text('#original-givens'),given);
      }
      await page.locator('[data-gravity="9.81"]').press('Enter');
      await assertResult(70,9.81,6);
      // Rejected negative rise cannot leave a stale graph, model or result.
      await put('rise',-1);
      assert.equal(await text('#result'),'Unavailable');
      assert.equal(await page.locator('#diagram').isHidden(),true);
      assert.equal(await page.locator('#graph').isHidden(),true);
      await page.locator('#reset').press('Enter');
      await assertResult(70,10,3);
      await page.locator('#modes [data-mode="learn"]').press('Enter');
      assert.equal(await page.locator('#inputs').isHidden(),true);
      assert.match(await text('#substitution'),/70[\s\S]*10[\s\S]*3/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
      await page.locator('#presentation').press('Enter');
      assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('presentation')),true);
      await page.locator('.workspace').evaluate(el=>el.scrollIntoView({block:'start'}));
      await page.screenshot({path:path.join(output,'Unit1-EX01-Classroom-'+width+'.png')});
      await page.locator('#presentation').press('Enter');
      await page.pdf({path:path.join(output,'Unit1-EX01-Learn-'+width+'.pdf'),format:'A4'});
      assert.deepEqual(errors,[]);
      await ctx.close();
      console.log(width+'px: Unit 1 EX01 baseline, zero, maximum, doubling, alternate gravity, invalid/reset, hints, figure and A4 captured.');
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
