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
      await assertVisibleFocus(page);
      assert.equal(await close.evaluate(node=>document.activeElement===node),true);
      const tools=drawer.locator('.psn-drawer-tools');
      const toolsSummary=tools.locator(':scope > summary');
      await page.waitForFunction(()=>document.querySelectorAll('#psn-resource-drawer .psn-drawer-unit[data-psn-unit]').length===10&&document.querySelectorAll('#psn-resource-drawer .psn-drawer-future[data-psn-unit]').length===4);
      assert.equal(await tools.getAttribute('open'),null,'Tools initially collapsed');
      await page.keyboard.press('Tab');
      assert.equal(await toolsSummary.evaluate(node=>document.activeElement===node),true);
      await assertVisibleFocus(page);
      await page.keyboard.press('Tab');
      const units=drawer.locator('.psn-drawer-unit[data-psn-unit]');
      assert.equal(await units.first().locator(':scope > summary').evaluate(node=>document.activeElement===node),true,'Unit list directly follows collapsed tools');
      await assertVisibleFocus(page);
      await page.keyboard.press('Shift+Tab');
      assert.equal(await toolsSummary.evaluate(node=>document.activeElement===node),true);
      await page.keyboard.press('Enter');
      assert.notEqual(await tools.getAttribute('open'),null);
      const quick=tools.locator('.psn-drawer-quick a[href]');
      assert.deepEqual(await readLinks(drawerLinks),expected);
      for(let i=0;i<await quick.count();i++){
        await page.keyboard.press('Tab');
        assert.equal(await quick.nth(i).evaluate(node=>document.activeElement===node),true);
        await assertVisibleFocus(page);
      }
      const browse=tools.getByRole('button',{name:'Back to unit list ↑'});
      await page.keyboard.press('Tab');
      assert.equal(await browse.evaluate(node=>document.activeElement===node),true);
      await assertVisibleFocus(page);
      await page.keyboard.press('Enter');
      const heading=drawer.getByRole('heading',{name:'Grade XI unit resources',exact:true});
      assert.equal(await heading.evaluate(node=>document.activeElement===node),true);
      assert.equal(await tools.getAttribute('open'),null,'Return closes tools');
      await assertVisibleFocus(page);
      await page.keyboard.press('Tab');
      assert.equal(await units.first().locator(':scope > summary').evaluate(node=>document.activeElement===node),true);
      // The lab route can legitimately auto-open its active Unit 1.
      // Native Enter must toggle in either starting state, not blindly open.
      const firstWasOpen=await units.first().getAttribute('open')!==null;
      await page.keyboard.press('Enter');
      assert.equal(await units.first().getAttribute('open')!==null,!firstWasOpen,'Native Enter toggles an initially open or closed unit');
      if(firstWasOpen){
        await page.keyboard.press('Enter');
        assert.notEqual(await units.first().getAttribute('open'),null,'Second Enter reopens the active unit');
      }
      await units.nth(1).locator(':scope > summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await units.first().getAttribute('open'),null);
      assert.notEqual(await units.nth(1).getAttribute('open'),null);
      // Native toggle dispatch is asynchronous. Require the actual focus to be
      // fully revealed by the next bounded layout opportunity; do not replace
      // the geometry/focus-visible assertion or move focus in the test.
      await page.waitForFunction(()=>{
        const focus=document.activeElement,rect=focus.getBoundingClientRect();
        const drawer=document.getElementById('psn-resource-drawer'),view=drawer.getBoundingClientRect();
        return focus.closest('[data-psn-unit]')?.dataset.psnUnit==='2'&&rect.top>=Math.max(0,view.top)-1&&rect.bottom<=Math.min(innerHeight,view.bottom)+1;
      },null,{timeout:500});
      await assertVisibleFocus(page);
      await page.keyboard.press('Enter');
      await snapshot(page,surface,width,'drawer');
      await close.focus();
      const last=drawer.locator('.psn-drawer-future[data-psn-unit="14"] > summary');
      const beforeLast=await last.evaluate(node=>{
        const d=node.closest('#psn-resource-drawer'),r=node.getBoundingClientRect(),v=d.getBoundingClientRect();
        return {scroll:d.scrollTop,below:r.bottom>Math.min(innerHeight,v.bottom)+1,above:r.top<Math.max(0,v.top)-1};
      });
      await page.keyboard.press('Shift+Tab');
      assert.equal(await last.evaluate(node=>document.activeElement===node),true,'Reverse Tab wraps to the exact last drawer control');
      await assertVisibleFocus(page);
      const afterScroll=await drawer.evaluate(node=>node.scrollTop);
      if(beforeLast.below)assert.ok(afterScroll>beforeLast.scroll,'Reverse Tab must reveal a last control clipped below the drawer');
      if(beforeLast.above)assert.ok(afterScroll<beforeLast.scroll,'Reverse Tab must reveal a last control clipped above the drawer');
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
