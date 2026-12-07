'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const root = fs.realpathSync(process.argv[2]);
const prefix = '/physics-vector-explorer/';
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'};
const server = http.createServer((request,response)=>{
  const pathname = new URL(request.url,'http://localhost').pathname;
  const file = path.resolve(root,pathname.slice(prefix.length)+(pathname.endsWith('/')?'index.html':''));
  if (!pathname.startsWith(prefix) || !file.startsWith(root+path.sep) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(response);
});

async function main() {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+prefix;
  const lab=base+'numerical-laboratory/interface/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage({viewport:{width:390,height:850}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>route.request().url().startsWith(base) ? route.continue() : route.abort());
    await page.goto(base+'portal/unit-02.html');
    await page.getByRole('link',{name:'Open the Numerical Laboratory',exact:true}).click();
    await expect(page).toHaveURL(lab+'?unit=2');
    await expect(page.locator('#match-count')).toHaveText('2 activities');
    await expect(page.locator('#activity-title')).toHaveText('Synthetic displacement resolution');
    await expect(page.locator('#result')).toContainText('(−5, 8.6603) m');
    await expect(page.locator('#symbol math')).toBeVisible();
    await expect(page.locator('#diagram .schematic')).toBeHidden();
    await page.locator('#text-mode').check();
    await expect(page.locator('#symbol math')).toHaveCount(0);
    await expect(page.locator('#symbol')).toContainText('cosine');
    await page.getByRole('button',{name:'Explore',exact:true}).click();
    await page.locator('#direction').fill('270');
    await expect(page.locator('#result')).toContainText('(0, −10) m');
    await expect(page.locator('#graph desc')).toHaveText('Selected (0, −10) m; original (−5, 8.6603) m.');
    await page.locator('#magnitude').fill('101');
    await expect(page.locator('#magnitude')).toHaveAttribute('aria-invalid','true');
    await expect(page.locator('#result')).toHaveText('Unavailable');
    await page.locator('#magnitude').fill('10');
    await page.locator('#direction').fill('361');
    await expect(page.locator('#result')).toHaveText('Unavailable');
    await expect(page.locator('#print')).toBeDisabled();
    await page.locator('#reset').click();
    await expect(page.locator('#result')).toContainText('(−5, 8.6603) m');
    await page.getByRole('link',{name:'Return to Unit Learning Desk'}).click();
    await expect(page).toHaveURL(base+'portal/unit-02.html');
    await page.goto(lab+'#lab-phys11-u02-ex98');
    await expect(page.locator('#activity-title')).toHaveText('Synthetic displacement addition');
    await page.getByRole('button',{name:'Explore',exact:true}).click();
    await page.locator('#bx').fill('-3');
    await page.locator('#by').fill('-4');
    await expect(page.locator('#result')).toContainText('Direction undefined for a zero vector');
    await expect(page.locator('#rows')).toContainText('Selected');
    await page.getByRole('button',{name:'Presentation view'}).click();
    await expect(page.locator('#psn-global-nav')).toBeHidden();
    await page.getByRole('button',{name:'Exit presentation'}).click();
    await page.emulateMedia({media:'print'});
    await expect(page.locator('.psn-print-watermark')).toHaveCount(1);
    await page.emulateMedia({media:'screen'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    await page.setViewportSize({width:1440,height:900});
    await page.goto(lab+'#lab-phys11-u01-ex01');
    await expect(page.locator('#source-line')).toContainText('PHYS11-U01-EX01');
    await expect(page.getByRole('link',{name:'Return to Unit Learning Desk'})).toHaveAttribute('href',/unit-01\.html$/);
    assert.deepEqual(errors,[]);
    console.log('PASS cumulative browser: desk and bookmarks, scoped catalogue, Learn/Explore and reset, signed SVG and accessible output, print and presentation.');
  } finally {
    await browser.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
