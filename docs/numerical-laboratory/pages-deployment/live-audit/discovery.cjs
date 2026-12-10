const assert=require('node:assert/strict');
const {chromium,expect}=require('playwright/test');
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
    body:`import {initLearningHub} from './learning-hub.js';
      for (const id of ['dashboard-screen','enrolled-learner-content','learning-hub']) {
        const node = document.getElementById(id);
        if (node) node.hidden = false;
      }
      initLearningHub();`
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

(async()=>{
  const base=process.env.PSN_AUDIT_URL || 'https://physicswithsirnajam.github.io/physics-vector-explorer/';
  const browser=await chromium.launch({channel:process.env.CHROMIUM_PATH ? undefined : 'chrome',executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage({viewport:{width:390,height:850}});
    await page.route('**/*',route=>route.request().url().startsWith(base) ? route.continue() : route.abort());
    await verifyDiscovery(page,base,base+'numerical-laboratory/interface/');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
