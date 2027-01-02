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

async function verifyDiscovery(page, base, lab) {
  const unitLab = lab + '?unit=2';
  for (const route of ['portal/unit-02.html', 'portal/exam-quick-access.html',
    'portal/simulations.html?unit=2', 'portal/unit-02-numericals.html']) {
    await page.goto(base + route);
    if (route.endsWith('exam-quick-access.html')) {
      await page.locator('#unit-list [data-unit="2"] > summary').click();
    }
    const link = page.locator('a[data-lab-unit="2"]');
    await expect(link).toBeVisible();
    assert.equal(await link.evaluate(anchor => anchor.href), unitLab);
    await expect(link).not.toHaveAttribute('target', '_blank');
  }

  await page.goto(base + 'portal/unit-02.html');
  const drawer = page.locator('#psn-resource-drawer');
  const trigger = page.getByRole('button',{name:'Open unit resources menu'});
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(drawer.getByRole('button',{name:'Close unit resources menu'})).toBeFocused();
  const group = drawer.locator('.psn-drawer-unit[data-psn-unit="2"]');
  const explore = group.locator('.psn-drawer-stage[data-psn-stage="EXPLORE"]');
  if ((await explore.getAttribute('open')) === null) await explore.locator('summary').click();
  await expect(group.getByRole('link',{name:'Unit 2 Numerical Laboratory'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();

  // Use the real Hub renderer without authentication, persistence or external requests.
  await page.route('**/portal/app.js?*', route => route.fulfill({
    contentType:'text/javascript',
    body:`import {initLearningHub,setHubEnrollment} from './learning-hub.js';
      for (const id of ['dashboard-screen','enrolled-learner-content','learning-hub']) {
        const node = document.getElementById(id);
        if (node) node.hidden = false;
      }
      document.body.dataset.psnEnrolledGrade='11'; initLearningHub(); setHubEnrollment(11);`
  }));
  await page.goto(base + 'portal/');
  const hub = page.locator('#learning-hub');
  const links = hub.locator('#hub-units a[href$="numerical-laboratory/interface/?unit=2"]');
  await expect(links).toHaveAttribute('href', unitLab);
  await hub.locator('#hub-unit-filter').selectOption('2');
  await hub.locator('#hub-resource-filter').selectOption('EXPLORE');
  await expect(hub.locator('#hub-resources a[href$="numerical-laboratory/interface/?unit=2"]')).toHaveAttribute('href', unitLab);
  console.log('PASS Unit 2 desk, Exam Quick Access, Simulation Library, worked numericals, responsive drawer, and emulated Learning Hub.');
}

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
    if (process.argv.includes('--discovery-only')) {
      await verifyDiscovery(page,base,lab);
      return;
    }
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
    await verifyDiscovery(page,base,lab);
    console.log('PASS cumulative browser: desk and bookmarks, scoped catalogue, Learn/Explore and reset, signed SVG and accessible output, print and presentation.');
  } finally {
    await browser.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
