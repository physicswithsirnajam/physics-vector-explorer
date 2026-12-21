const assert = require('node:assert/strict');

const destinations = [
  ['portal','portal/'], ['progress','portal/#my-progress'], ['builder','build-your-physics-test.html'],
  ['revision','portal/exam-quick-access.html'], ['learn','portal/#learning-hub'],
  ['guide','student-guide.html'], ['simulations','portal/simulations.html'], ['blueprint','assessment-blueprint/'],
];
const widths = [320,375,390,768,900,1024,1200,1280,1440,1920];

async function assertVisibleFocus(page) {
  const focus = await page.evaluate(() => {
    const node = document.activeElement;
    const rect = node.getBoundingClientRect();
    const holder = node.closest('#psn-resource-drawer') || node.closest('#psn-global-nav');
    const container = holder?.getBoundingClientRect();
    const style = getComputedStyle(node);
    return {label:node.textContent.trim(), inNav:!!holder,
      inside:!!container && rect.width > 0 && rect.height > 0 &&
        rect.left >= container.left - 1 && rect.right <= container.right + 1 &&
        rect.top >= container.top - 1 && rect.bottom <= container.bottom + 1 &&
        rect.left >= -1 && rect.right <= innerWidth + 1 && rect.top >= -1 && rect.bottom <= innerHeight + 1,
      visible:node.matches(':focus-visible') && style.outlineStyle !== 'none'};
  });
  assert.ok(focus.inNav && focus.inside && focus.visible, JSON.stringify(focus));
}

async function assertCompactStudyMenu(page,base,width){
  const header=page.locator('#psn-global-nav');
  const trigger=header.locator('.psn-nav-menu-button');
  const drawer=page.locator('#psn-resource-drawer');
  const primary=drawer.getByRole('navigation',{name:'Primary learning destinations'});
  const expected=[
    ['Dashboard','portal/'],['Learning Hub','portal/#learning-hub'],
    ['My Progress','portal/#my-progress'],['Simulations','portal/simulations.html'],
    ['Numerical Laboratory','numerical-laboratory/interface/'],
    ['Build a Test','build-your-physics-test.html'],
    ['Revision and Challenges','portal/#revision-and-challenges'],
  ];
  assert.equal(await header.locator('[data-psn-global-destination]').count(),0,'no second primary menu');
  await trigger.press('Enter');
  await assertVisibleFocus(page);
  const links=primary.getByRole('link');
  assert.deepEqual(await links.evaluateAll(nodes=>nodes.map(e=>[e.textContent,e.href,e.target])),
    expected.map(([label,route])=>[label,base+route,'']));
  const browse=drawer.locator('.psn-workspace-unit-browser > summary');
  assert.equal(await browse.evaluate(el=>el.parentElement.open),false);
  for(let i=0;i<expected.length;i++){
    await page.keyboard.press('Tab');
    assert.equal(await links.nth(i).evaluate(el=>el===document.activeElement),true);
    await assertVisibleFocus(page);
  }
  await page.keyboard.press('Tab');
  assert.equal(await browse.evaluate(el=>el===document.activeElement),true);
  await assertVisibleFocus(page);
  await page.keyboard.press('Enter');
  await drawer.locator('[data-psn-unit="10"]').waitFor({state:'visible'});
  assert.equal(await drawer.locator('.psn-drawer-unit').count(),10);
  assert.equal(await drawer.locator('.psn-drawer-future a').count(),0);
  const exam=drawer.locator('[data-psn-global-destination="revision"]');
  assert.equal(await exam.getAttribute('aria-current'),'page');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,width+'px page overflow');
}

async function verifyResponsiveNavigation(page, base, surfaces, snapshot=async()=>{}) {
  const header = page.locator('#psn-global-nav');
  const trigger = header.locator('.psn-nav-menu-button');
  const inline = header.locator('[data-psn-global-destination]');
  const drawer = page.locator('#psn-resource-drawer');
  const close = drawer.locator('.psn-drawer-close');
  const drawerLinks = drawer.locator('[data-psn-global-destination]');
  const expected = destinations.map(([key, path])=>[key,base+path,'']);
  const readLinks = links=>links.evaluateAll(items=>items.map(a=>[a.dataset.psnGlobalDestination,a.href,a.target]));

  for (const width of widths) {
    await page.setViewportSize({width,height:800});
    for (const surface of surfaces) {
      await page.goto(base + surface);
      await trigger.waitFor({state:'visible'});
      assert.equal(await header.locator('.psn-nav-menu-text').isVisible(),true);
      // Only the explicitly migrated route uses the compact hierarchy. Do
      // not fall back to legacy checks if its new component is missing.
      if(surface==='portal/exam-quick-access.html'){
        await assertCompactStudyMenu(page,base,width);
        await snapshot(page,surface,width,'drawer');
        await page.keyboard.press('Escape');
        await page.keyboard.press('Escape');
        await drawer.waitFor({state:'hidden'});
        await assertVisibleFocus(page);
        assert.equal(await trigger.evaluate(node=>document.activeElement===node),true);
        console.log('Responsive compact study navigation passed '+width+'px '+surface);
        continue;
      }
      assert.deepEqual(await readLinks(drawerLinks),expected);
      assert.deepEqual(await readLinks(inline),expected);
      const current=surface==='portal/exam-quick-access.html'?'revision':surface==='student-guide.html'?'guide':null;
      const marked=links=>links.evaluateAll(items=>items.filter(a=>a.hasAttribute('aria-current')).map(a=>a.dataset.psnGlobalDestination));
      assert.deepEqual(await marked(drawerLinks),current?[current]:[]);
      assert.deepEqual(await marked(inline),current?[current]:[]);
      assert.equal(await inline.first().isVisible(),width>=1344, width+' '+surface);
      await trigger.focus();
      // A keyboard event establishes the same focus modality as entering the header with Tab.
      await page.keyboard.press('Tab');
      await assertVisibleFocus(page);
      await page.keyboard.press('Shift+Tab');
      await assertVisibleFocus(page);
      assert.equal(await trigger.evaluate(node=>document.activeElement===node),true);
      if(width>=1344){
        await page.keyboard.press('Tab'); // Brand
        for (let i=0;i<expected.length;i++) {
          await page.keyboard.press('Tab');
          assert.equal(await inline.nth(i).evaluate(node=>document.activeElement===node),true);
          await assertVisibleFocus(page);
        }
        await trigger.focus();
      }
      const geometry = await header.evaluate(node=>{
        const inner=node.firstElementChild;
        const controls=[...inner.children].filter(child=>child.getClientRects().length).map(child=>child.getBoundingClientRect());
        return {
          overlaps:controls.some((rect,i)=>i && rect.left < controls[i-1].right-1),
          overflows:inner.scrollWidth>inner.clientWidth+1 ||
            document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
        };
      });
      assert.deepEqual(geometry,{overlaps:false,overflows:false}, width+' '+surface);
      await snapshot(page,surface,width,'header');

      await page.keyboard.press('Enter');
      await close.waitFor({state:'visible'});
      // The legacy drawer fetches and inserts its unit links asynchronously.
      // Assert both focus-wrap directions on the same fully loaded tab order.
      await drawer.locator('[data-psn-unit="10"]').waitFor({state:'visible'});
      await assertVisibleFocus(page);
      assert.equal(await close.evaluate(node=>document.activeElement===node),true);
      await page.keyboard.press('Tab');
      const browse = drawer.getByRole('button',{name:'Browse Grade XI units ↓'});
      assert.equal(await browse.evaluate(node=>document.activeElement===node),true);
      await assertVisibleFocus(page);
      await page.keyboard.press('Enter');
      const units = drawer.getByRole('heading',{name:'Grade XI unit resources',exact:true});
      assert.equal(await units.evaluate(node=>document.activeElement===node),true);
      await assertVisibleFocus(page);
      assert.ok(await drawer.evaluate(node=>node.scrollTop>0));
      await browse.focus();
      for (let i=0;i<expected.length;i++) {
        // A released Laboratory shortcut may precede the global links.
        await page.keyboard.press('Tab');
        if (i===0 && await page.evaluate(()=>document.activeElement.textContent==='Unit 1 Numerical Laboratory')) {
          await assertVisibleFocus(page);
          await page.keyboard.press('Tab');
        }
        assert.equal(await drawerLinks.nth(i).evaluate(node=>document.activeElement===node),true);
        await assertVisibleFocus(page);
      }
      await snapshot(page,surface,width,'drawer');
      await close.focus();
      const last = drawer.locator('button, a[href], summary, input, select, textarea, [tabindex]:not([tabindex="-1"])')
        .filter({visible:true}).last();
      await page.keyboard.press('Shift+Tab');
      assert.equal(await last.evaluate(node=>node===document.activeElement),true,
        width+' '+surface+' Shift+Tab should wrap to the actual last drawer control');
      await assertVisibleFocus(page);
      assert.ok(await drawer.evaluate(node=>node.scrollTop>0),'reverse Tab should scroll to the last drawer control');
      await page.keyboard.press('Tab');
      assert.equal(await close.evaluate(node=>document.activeElement===node),true);
      await assertVisibleFocus(page);
      await page.keyboard.press('Escape');
      await drawer.waitFor({state:'hidden'});
      assert.equal(await trigger.evaluate(node=>document.activeElement===node),true);
      await assertVisibleFocus(page);
      console.log('Responsive navigation passed '+width+'px '+surface);
    }
  }
}

module.exports = {assertVisibleFocus, destinations, verifyResponsiveNavigation};
