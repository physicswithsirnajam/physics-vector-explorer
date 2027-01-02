/* Run against the controlled Pages stager's site directory. Keep approved files local. */
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const {createReadStream, mkdirSync, statSync} = require('node:fs');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');
const {destinations, verifyResponsiveNavigation} = require('./lib/responsive-navigation.cjs');

const [site, screenshots] = process.argv.slice(2);
assert.ok(site, 'Usage: node scripts/test-portal-laboratory-navigation.cjs STAGED_SITE [SCREENSHOTS]');
const root = path.resolve(site);
const project = '/physics-vector-explorer/';
const types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.json':'application/json', '.css':'text/css', '.png':'image/png', '.svg':'image/svg+xml'};
const server = createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = path.resolve(root, pathname.slice(project.length) + (pathname.endsWith('/') ? 'index.html' : ''));
  if (!pathname.startsWith(project) || !file.startsWith(root + path.sep) || !statSync(file, {throwIfNoEntry:false})?.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'});
  createReadStream(file).pipe(response);
});

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const base = origin + project;
  const lab = base + 'numerical-laboratory/interface/';
  const desk = base + 'portal/unit-01.html';
  const activity = lab + '#lab-phys11-u01-ex01';
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const context = await browser.newContext({viewport:{width:1366, height:900}});
    await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const snapshot = async name => {
      if (!screenshots) return;
      mkdirSync(screenshots, {recursive:true});
      await page.screenshot({path:path.join(screenshots, name + '.png')});
    };
    await verifyResponsiveNavigation(page, base, [
      'numerical-laboratory/interface/', 'portal/exam-quick-access.html', 'student-guide.html'
    ], async (surfacePage, surface, width, state) => {
      if (surface==='numerical-laboratory/interface/' && [390,768,1440].includes(width)) {
        await snapshot('responsive-'+width+'-'+state);
      }
    });
    await page.setViewportSize({width:390,height:800});
    for (const [key, destination] of destinations) {
      await page.goto(lab);
      await page.getByRole('button', {name:'Open unit resources menu'}).click();
      await page.locator('#psn-resource-drawer .psn-drawer-tools > summary').click();
      const link = page.locator('#psn-resource-drawer [data-psn-global-destination="'+key+'"]');
      await link.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(base + destination);
      if (key==='progress'||key==='learn') await expect(page.locator('#auth-screen')).toBeVisible();
    }
    await page.goto(base + 'assessment-blueprint/unit-01-tos.html');
    await page.getByRole('button', {name:'Open unit resources menu'}).click();
    await expect(page.locator('#psn-resource-drawer [data-psn-global-destination="blueprint"]')).toHaveAttribute('aria-current','location');
    const resources = [
      'portal/', 'portal/exam-quick-access.html', 'portal/unit-01-descriptive.html', 'portal/unit-01.html',
      'portal/unit-01-study-guide.html', 'portal/unit-01-assignments-v210.html', 'portal/unit-01-numericals.html',
      'portal/textbook-resource-finder.html', 'portal/slo-study-finder.html', 'portal/simulations.html?unit=1', 'student-guide.html'
    ];
    for (const route of resources) {
      await page.goto(base + route);
      const shortcuts = page.locator('a[href*="numerical-laboratory/interface/"]');
      const links = await shortcuts.evaluateAll(nodes => nodes.map(node => [node.href, node.target]));
      assert.ok(links.length, 'Missing Numerical Laboratory link on ' + route);
      assert.ok(links.every(([href, target]) => href.startsWith(lab) && !target), 'Invalid Lab destination on ' + route);
      if (route === 'portal/simulations.html?unit=1') {
        await expect(page.locator('#unit1-next-steps')).toBeVisible();
        await expect(page.locator('#unit1-next-steps')).not.toContainText('No original interactive simulation or enhanced learning lab');
      }
    }
    await page.goto(base + 'portal/exam-quick-access.html');
    await snapshot('exam-quick-access');
    const examLab=page.locator('#unit-list [data-unit="1"]').getByRole('link',{name:'Unit 1 Numerical Laboratory',exact:true});
    await expect(examLab).toHaveCount(1);
    await expect(examLab).toHaveAttribute('href','../numerical-laboratory/interface/');
    await examLab.click();
    await expect(page).toHaveURL(lab);
    assert.equal(context.pages().length, 1);
    await page.goto(activity);
    await expect(page.locator('#source-line')).toContainText('PHYS11-U01-EX01');
    await expect(page.getByRole('navigation', {name:'Breadcrumb'})).toBeVisible();
    const deskReturn=page.getByRole('link', {name:'Return to Unit Learning Desk'});
    await expect(deskReturn).toBeVisible();
    assert.deepEqual(await deskReturn.evaluate(a=>[a.href,a.target]),[desk,''],'Exact same-tab Unit 1 desk destination, regardless of relative or absolute href serialization');
    await snapshot('laboratory-desktop');
    const drawer = page.locator('#psn-resource-drawer');
    const trigger = page.getByRole('button', {name:'Open unit resources menu'});
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(drawer.getByRole('button', {name:'Close unit resources menu'})).toBeFocused();
    const focus = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    assert.notEqual(focus, 'none');
    await expect(drawer.locator('details[data-psn-unit="1"]')).toHaveAttribute('open', '');
    await expect(drawer.locator('[data-psn-unit="1"] a[aria-current="page"]')).toHaveText('Unit 1 Numerical Laboratory');
    const unit1LabLinks=await drawer.locator('a[href]').evaluateAll((links,destination)=>links.filter(a=>a.href===destination).map(a=>a.textContent),lab);
    assert.deepEqual(unit1LabLinks,['Unit 1 Numerical Laboratory'],'Exactly one canonical Unit 1 destination, without affecting other unit-specific Lab routes');
    await snapshot('laboratory-units-menu');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await page.getByRole('button', {name:'Presentation view'}).click();
    await expect(page.locator('#psn-global-nav')).toBeHidden();
    await expect(page.getByRole('link', {name:'Return to Unit Learning Desk'})).toBeVisible();
    await page.getByRole('button', {name:'Exit presentation'}).click();
    await expect(page.locator('#psn-global-nav')).toBeVisible();
    await page.emulateMedia({media:'print'});
    await expect(page.locator('#psn-global-nav')).toBeHidden();
    await expect(page.locator('.lab-portal-context')).toBeHidden();
    await expect(page.locator('.psn-print-watermark')).toHaveCount(1);
    await expect(page.locator('.site-header .brand')).toBeVisible();
    if (screenshots) await page.pdf({path:path.join(screenshots, 'laboratory-print.pdf'), preferCSSPageSize:true});
    await page.emulateMedia({media:'screen'});
    await page.setViewportSize({width:390, height:844});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await expect(trigger.locator('.psn-nav-menu-text')).toBeVisible();
    await snapshot('laboratory-mobile');
    await page.getByRole('link', {name:'Return to Unit Learning Desk'}).click();
    await expect(page).toHaveURL(desk);
    const direct = page.locator('[data-lab-source="PHYS11-U01-EX01"]').first();
    await direct.click();
    await expect(page).toHaveURL(activity);
    // Revisit the project URL in an iframe. The escape preserves the current activity ID.
    await page.route(base + 'embedding-check', route => route.fulfill({
      contentType:'text/html', body:'<iframe title="Activity" src="' + activity + '"></iframe>'
    }));
    await page.goto(base + 'embedding-check');
    const embedded = page.frameLocator('iframe');
    await expect(embedded.locator('#psn-global-nav')).toHaveCount(0);
    const exit = embedded.getByRole('link', {name:'Open full laboratory (new tab)'});
    await expect(exit).toBeVisible();
    assert.equal(await exit.evaluate(link => link.href), activity);

    // Exercise the real Learning Hub renderer against a simulated enrolled view.
    // The page still receives no Firebase session, protected data or network writes.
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
    await expect(hub.locator('#hub-units a[href$="numerical-laboratory/interface/"]')).toHaveAttribute('href', lab);
    await hub.locator('#hub-unit-filter').selectOption('1');
    await hub.locator('#hub-resource-filter').selectOption('EXPLORE');
    await expect(hub.locator('#hub-resources a[href$="numerical-laboratory/interface/"]')).toHaveAttribute('href', lab);

    await page.goto(base + 'portal/simulations.html?unit=6');
    const simulation = page.locator('#cards .go').first();
    const simulationUrl = await simulation.getAttribute('href');
    const popupEvent = page.waitForEvent('popup');
    await simulation.click();
    const simulationPage = await popupEvent;
    await expect(simulationPage).toHaveURL(simulationUrl);
    const libraryReturn = simulationPage.getByRole('link', {name:'Unit 6 Simulations', exact:true});
    await expect(libraryReturn).toBeVisible();
    await libraryReturn.click();
    await expect(simulationPage).toHaveURL(base + 'portal/simulations.html?unit=6');
    await simulationPage.close();

    for (const name of [
      ...Array.from({length:7}, (_, index) => 'unit-06-topic-6' + (index + 1) + '-preview'),
      'unit-06-figure-verification-v91',
      'unit-06-balanced-mcq-v95c1', 'unit-10-ferrofluid-v441'
    ]) {
      await page.goto(base + 'portal/' + name + '.html');
      await expect(page.locator('#psn-global-nav')).toBeVisible();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, name);
    }

    await page.goto(base + 'portal/unit-06-topic-61-preview.html');
    await page.getByRole('button', {name:'Open unit resources menu'}).click();
    await drawer.locator('.psn-drawer-tools > summary').click();
    await drawer.locator('[data-psn-global-destination="revision"]').click();
    await expect(page).toHaveURL(base + 'portal/exam-quick-access.html');

    await page.goto(base + 'build-your-physics-test.html?unit=5');
    await page.locator('#quickStartLink').click();
    await page.locator('#begin').click();
    await expect(page.locator('#quiz')).toBeVisible();
    await page.locator('#choices label').first().click();
    await expect(page.locator('#choices input:checked')).toHaveCount(1);
    const practiceUrl = page.url();
    const navigationPrompt = page.waitForEvent('dialog').then(async dialog => {
      assert.match(dialog.message(), /discard unsaved answers/);
      await dialog.dismiss();
    });
    await page.locator('#psn-global-nav .psn-nav-title').click();
    await navigationPrompt;
    await expect(page).toHaveURL(practiceUrl);
    await expect(page.locator('#choices input:checked')).toHaveCount(1);
    await expect(page.locator('#quiz')).toBeVisible();
    await page.getByRole('button', {name:'Open unit resources menu'}).click();
    await expect(drawer.locator('.psn-drawer-unit[data-psn-unit="1"]')).toHaveCount(1);
    const labUnit=drawer.locator('.psn-drawer-unit[data-psn-unit="1"]');
    if(await labUnit.getAttribute('open')===null)await labUnit.locator(':scope > summary').click();
    const labShortcut = labUnit.locator('a[href*="numerical-laboratory/interface/"]').filter({hasText:'Unit 1 Numerical Laboratory'});
    const labStage=labUnit.locator('.psn-drawer-stage').filter({has:page.locator('a[href*="numerical-laboratory/interface/"]').filter({hasText:'Unit 1 Numerical Laboratory'})});
    await expect(labStage).toHaveCount(1);
    if(await labStage.getAttribute('open')===null)await labStage.locator(':scope > summary').click();
    await expect(labShortcut).toHaveCount(1);
    await expect(labShortcut).toBeVisible();
    const confirm = page.waitForEvent('dialog').then(dialog => dialog.accept());
    await labShortcut.click();
    await confirm;
    await expect(page).toHaveURL(lab);
    console.log('Passed 11 staged discovery routes, emulated Learning Hub, simulation round trip, same-tab navigation, keyboard and focus, mobile width, presentation, print, embedded escape, and active quiz cancel/leave.');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => server.close());
