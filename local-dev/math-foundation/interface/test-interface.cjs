/* Run with the repository Playwright setup. Review files go outside the repository. */
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {chromium} = require('playwright');
const {createPreview, route} = require('./preview.cjs');

const destination = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'numerical-v1.2-evidence'));
const executablePath = process.env.PSN_CHROMIUM_EXECUTABLE_PATH;

async function run() {
  fs.mkdirSync(destination, {recursive: true});
  const server = createPreview();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + route;
  const browser = await chromium.launch({executablePath});
  const context = await browser.newContext({viewport: {width: 1440, height: 1050}, reducedMotion: 'reduce'});
  const networkErrors = [], pageErrors = [];
  context.on('response', response => {
    if (!response.ok() && response.status() !== 304) networkErrors.push(response.url());
  });
  await context.route('**/*', route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    networkErrors.push(route.request().url());
    return route.abort();
  });

  try {
    const page = await context.newPage();
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(url);
    const el = id => page.locator('#' + id);
    const result = () => el('result').textContent();
    assert.equal(await result(), '10.8 J');
    assert.ok(await el('inputs').isHidden());
    assert.equal(await page.locator('#modes button:disabled').count(), 3);
    assert.equal(await page.locator('.psn-print-watermark').count(), 1);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#activity');
    assert.equal(await page.evaluate(() => document.activeElement.matches(':focus-visible')), true);
    const original = await el('original-question').textContent();

    await el('search').fill('synthetic-resistor-v1');
    assert.equal(await el('match-count').textContent(), '1 activity');
    await el('kind').selectOption('exercise');
    assert.equal(await el('match-count').textContent(), '0 activities');
    assert.equal(await result(), '10.8 J');
    await el('kind').selectOption('');
    await el('search').clear();
    await page.locator('.filters summary').click();
    await el('topic').selectOption('Kinetic energy');
    assert.equal(await el('match-count').textContent(), '1 activity');
    await el('topic').selectOption('');
    await page.locator('.filters summary').click();
    assert.equal(await el('match-count').textContent(), '2 activities');

    await page.getByRole('button', {name: 'Explore', exact: true}).click();
    const reference = await page.locator('path.reference-line').getAttribute('d');
    const nominal = page.locator('#graph circle.nominal');
    const initialHeight = Number(await nominal.getAttribute('cy'));
    await el('mass').fill('4.8');
    assert.equal(await result(), '21.6 J');
    assert.equal(await el('plot-value').textContent(), '21.6 J');
    assert.ok(Number(await nominal.getAttribute('cy')) < initialHeight);
    assert.match(await el('substitution').textContent(), /4\.8/);
    assert.match(await el('diagram-caption').textContent(), /4\.8 kg.*3 m\/s/);
    assert.equal(await el('original-question').textContent(), original);
    assert.equal(await page.locator('path.reference-line').getAttribute('d'), reference);
    assert.deepEqual(await el('rows').locator('tr').nth(1).locator('td').allTextContents(), ['3', '21.6', '10.8']);
    await el('plot-scale').selectOption('auto');
    assert.notEqual(await page.locator('path.reference-line').getAttribute('d'), reference);
    await page.getByRole('button', {name: 'Learn', exact: true}).click();
    assert.equal(await result(), '10.8 J');
    assert.equal(await page.locator('path.reference-line').getAttribute('d'), reference);
    await page.getByRole('button', {name: 'Explore', exact: true}).click();
    assert.equal(await result(), '21.6 J');
    await el('reset').click();
    assert.equal(await result(), '10.8 J');
    assert.equal(await el('plot-scale').inputValue(), 'fixed');
    const slider = page.getByRole('slider', {name: 'Speed slider (m/s)', exact: true});
    await slider.press('ArrowRight');
    assert.equal(await el('speed').inputValue(), '3.1');
    assert.equal(await result(), '11.532 J');
    assert.equal(await slider.evaluate(node => node.matches(':focus-visible')), true);
    await el('speed').fill('0');
    assert.equal(await result(), '0 J');
    assert.match(await el('observation').textContent(), /ratio is undefined/);
    await el('speed').fill('13');
    assert.equal(await result(), 'Unavailable');
    assert.equal(await el('speed').getAttribute('aria-invalid'), 'true');
    assert.equal(await el('rows').locator('tr').count(), 0);
    assert.ok(await el('graph').isHidden());
    assert.ok(await el('print').isDisabled());
    await el('reset').click();
    await el('mass').fill('4.8');
    await page.screenshot({path: path.join(destination, 'desktop.png'), fullPage: true});

    await el('hint').click();
    assert.equal(await el('hints').locator('li').count(), 1);
    await el('hint').click();
    await el('hint').click();
    assert.ok(await el('hint').isDisabled());
    const cdp = await context.newCDPSession(page);
    const ax = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes.filter(node => !node.ignored);
    assert.ok((await ax()).some(node => ['math', 'MathMLMath'].includes(node.role.value)));
    await el('text-mode').check();
    assert.equal(await page.locator('math').count(), 0);
    assert.ok((await ax()).some(node => node.name?.value.includes('one half times mass')));
    await el('text-mode').uncheck();

    await page.locator('#activities button[data-activity="resistor-power"]').click();
    assert.match(page.url(), /#resistor-power$/);
    assert.equal(await result(), '24 W');
    assert.equal(await el('hints').locator('li').count(), 0);
    await page.getByRole('button', {name: 'Explore', exact: true}).click();
    await el('current').fill('2.5');
    await el('spread').fill('0.15');
    assert.equal(await result(), '37.5 W');
    assert.match(await el('observation').textContent(), /33\.135 W to 42\.135 W/);
    assert.deepEqual(await el('rows').locator('tr').nth(1).locator('td').allTextContents(), ['2.5', '37.5']);
    assert.equal(await page.locator('#graph .endpoint-marker').count(), 2);
    await el('spread').fill('0.3');
    assert.match(await el('intermediate').textContent(), /Outside the 10%/);
    await el('current').fill('0.1');
    assert.match(await el('error').textContent(), /must not exceed/);
    assert.equal(await el('spread').getAttribute('aria-invalid'), 'true');
    await el('current').fill('2.5');
    await el('spread').fill('0.15');

    const pdf = path.join(destination, 'worked-solution.pdf');
    await page.pdf({path: pdf, preferCSSPageSize: true, printBackground: false});
    const text = execFileSync('pdftotext', ['-raw', pdf, '-'], {encoding: 'utf8'});
    const info = execFileSync('pdfinfo', [pdf], {encoding: 'utf8'});
    const sheets = text.split('\f').filter(sheet => sheet.trim());
    assert.match(info, /A4/);
    assert.equal(sheets.length, Number(info.match(/^Pages:\s+(\d+)/m)[1]));
    assert.ok(sheets.every(sheet => (sheet.match(/Physics\s+with\s+Sir\s+Najam/gi) || []).length >= 4));
    for (const expected of ['Original question', '2.5 A', '37.5 W', '33.135 W', '42.135 W', 'Power against current']) {
      assert.ok(text.includes(expected), expected + ' missing in PDF');
    }
    assert.equal(await el('data').getAttribute('open'), null);
    assert.equal(await result(), '37.5 W');

    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({width, height: 950});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), width + ' overflow');
    }
    await page.setViewportSize({width: 390, height: 844});
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    await page.screenshot({path: path.join(destination, 'mobile.png'), fullPage: true});
    await page.setViewportSize({width: 1600, height: 950});
    await el('presentation').click();
    assert.ok(await page.locator('.catalogue').isHidden());
    assert.equal(await el('presentation').getAttribute('aria-pressed'), 'true');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    await page.screenshot({path: path.join(destination, 'classroom.png'), fullPage: true});
    await el('presentation').click();
    assert.ok(await page.locator('.catalogue').isVisible());

    await context.setOffline(true);
    await el('current').fill('3');
    assert.equal(await result(), '54 W');
    await el('reset').click();
    assert.equal(await result(), '24 W');
    await context.setOffline(false);
    await page.goBack();
    assert.equal(await result(), '10.8 J');
    assert.deepEqual(networkErrors, []);
    assert.deepEqual(pageErrors, []);

    const fallback = await context.newPage();
    await fallback.addInitScript(() => {
      const originalRect = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function () {
        if (this.localName === 'mspace') return new DOMRect();
        return originalRect.call(this);
      };
    });
    await fallback.goto(url + '#resistor-power');
    assert.ok(await fallback.locator('#text-mode').isDisabled());
    assert.equal(await fallback.locator('math').count(), 0);
    assert.equal(await fallback.locator('#result').textContent(), '24 W');
    console.log('V1.2 passed: catalogue, modes, inputs, comparison, accessible math, offline, responsive and ' + sheets.length + '-page branded A4 PDF.');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
