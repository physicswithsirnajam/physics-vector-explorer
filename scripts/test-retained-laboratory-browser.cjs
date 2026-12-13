'use strict';
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const root = fs.realpathSync(process.argv[2]);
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
    const records=await page.evaluate(()=>PSNApprovedActivities.map(({id,title,unit})=>({id,title,unit})));
    assert.equal(records.length,59);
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
    console.log('PASS all 59 current-head retained-activity routes, setup, math, Explore, invalid control, reset and presentation.');
  } finally {
    await browser.close();
  }
}
main().catch(error=>{
  if (process.env.GITHUB_ACTIONS) console.log('::error::'+activity+' — '+check+': '+String(error.message).split('\n').slice(0,4).join('%0A'));
  console.error(error);process.exitCode=1;
}).finally(()=>server.close());
