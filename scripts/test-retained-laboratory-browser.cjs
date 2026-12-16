'use strict';
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const root = fs.realpathSync(process.argv[2]);
const coreMethods=process.argv.includes('--review-79');
const methods = coreMethods || process.argv.includes('--review-81');
const review = methods || process.argv.includes('--review-74');
const candidate = review || process.argv.includes('--candidate');
const unit5Review = (coreMethods ? ['03','04','06','07','08','09','10','11'] : methods ? ['03','04','06','05','07','08','09','10','11','12'] : ['03','04','06']).map(n=>'lab-phys11-u05-original-alt'+n);
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server = createServer((req,res)=>{
  const pathname = new URL(req.url,'http://localhost').pathname;
  const file = path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if (!file.startsWith(root+path.sep) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});

let activity = 'workspace setup';
let check = 'launch browser';
async function main() {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port+'/';
  const lab = base+'numerical-laboratory/interface/';
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:390,height:850}});
    await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(lab);
    const records=await page.evaluate(()=>LabCatalogue.records.map(({id,title,unit})=>({id,title,unit})));
    assert.equal(records.length,coreMethods?79:methods?81:review?74:candidate?71:59);
    if (review) {
      const scope = await page.evaluate(()=>({
        approvedLength:PSNApprovedActivities.length,
        preview: LabCatalogue.records.slice(71).map(r=>[r.id,r.source.status,r.source.teacherReviewRequired,r.publication]),
        retained: JSON.stringify(LabCatalogue.records.slice(0,71))===JSON.stringify(PSNApprovedActivities)
      }));
      assert.equal(scope.approvedLength,71);
      assert.equal(scope.retained,true);
      assert.deepEqual(scope.preview,unit5Review.map(id=>[id,'candidate',true,'Acceptance preview only; not published']));
    }
    if (candidate) {
      check='candidate discovery';
      const pins=require('../local-dev/math-foundation/interface/original-expansion-pins.json');
      for(const unit of [3,4,5]) {
        const desk=unit===3?'unit-03-numericals.html':'unit-0'+unit+'.html';
        await page.goto(base+'portal/'+desk);
        for(const id of Object.keys(pins).filter(id=>id.startsWith('phys11-u0'+unit))) {
          const direct=page.locator('nav[aria-label="Unit '+unit+' Laboratory activities"] a[href$="#lab-'+id+'"]');
          await expect(direct).toBeVisible();
          assert.equal(await direct.evaluate(link=>link.href),lab+'?unit='+unit+'#lab-'+id);
        }
      }
      if (review) {
        await page.goto(base+'portal/unit-05.html');
        const reviewNav=page.getByRole('navigation',{name:'Unit 5 Laboratory review candidates'});
        assert.equal(await reviewNav.getByRole('link').count(),unit5Review.length);
        for (const id of unit5Review) {
          const link=reviewNav.getByRole('link',{name:id});
          await expect(link).toHaveAttribute('href','../numerical-laboratory/interface/?unit=5#'+id);
        }
        for (const file of ['unit-05-mcq-key.html','unit-05-descriptive-teacher.html']) {
          assert.equal((await page.request.get(base+'portal/'+file)).status(),404,file);
        }
      }
      for(const file of ['portal/exam-quick-access.html','portal/simulations.html','portal/index.html']) {
        const response=await page.request.get(base+file);
        assert.ok(response.ok(),file);
        assert.match(await response.text(),/data-lab-unit="5" href="[^"]*\?unit=5"/,file);
      }
      const catalogue=await (await page.request.get(base+'portal/learning-catalog.json')).json();
      const grade=catalogue.grades.find(grade=>grade.grade===11);
      assert.ok(grade.units.find(unit=>unit.unit===5).resourceIds.includes('numerical-lab-unit5'));
    }
    for (const {id,title,unit} of records) {
      activity=id;
      check='route and exact retained title';
      await page.goto(lab+'#'+id);
      await expect(page.locator('#activity-title')).toHaveText(title);
      const result=page.locator('#result');
      const baseline=await result.innerText();
      assert.ok(baseline && baseline!=='Unavailable',id);
      await expect(page.getByRole('link',{name:'Return to Unit Learning Desk'})).toHaveAttribute('href',new RegExp('unit-0'+unit.at(-1)+'\\.html$'));
      check='Model Setup and formula';
      await expect(page.locator('#diagram')).toBeVisible();
      await expect(page.locator('#symbol math')).toHaveCount(1);
      if (review && unit5Review.includes(id)) {
        await expect(page.locator('#graph')).toBeVisible();
        assert.ok(await page.locator('#chart-summary').textContent(),id);
      }
      check='Explore, invalid input and reset';
      await page.getByRole('button',{name:'Explore',exact:true}).click();
      const explorationBaseline=await result.innerText();
      const input=page.locator('#inputs input[type=number]').first();
      await input.fill(String(Number(await input.getAttribute('max'))+1));
      await expect(result).toHaveText('Unavailable');
      await page.locator('#reset').click();
      await expect(result).toHaveText(explorationBaseline,{useInnerText:true});
      check='mobile overflow';
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),id);
      check='presentation';
      await page.setViewportSize({width:1440,height:900});
      await page.getByRole('button',{name:'Presentation view'}).click();
      await expect(page.locator('#diagram')).toBeVisible();
      await page.getByRole('button',{name:'Exit presentation'}).click();
      await page.setViewportSize({width:390,height:850});
    }
    assert.deepEqual(errors,[]);
    console.log('PASS '+records.length+(review?' review-only':' exact')+' activity routes, setup, math, Explore, invalid control, reset and presentation.');
  } finally {
    await browser.close();
  }
}
main().catch(error=>{
  if (process.env.GITHUB_ACTIONS) console.log('::error::'+activity+' — '+check+': '+String(error.message).split('\n').slice(0,4).join('%0A'));
  console.error(error);process.exitCode=1;
}).finally(()=>server.close());
