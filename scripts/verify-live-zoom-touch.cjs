/* Run against the controlled Pages stager's site directory. Keep approved files local. */
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const fs = require('node:fs');
const os = require('node:os');
const {assertVisibleFocus} = require('./lib/responsive-navigation.cjs');
async function main() {
  const base='https://physicswithsirnajam.github.io/physics-vector-explorer/';
  const opts={channel:'chrome'};
  for(const factor of [1,1.25,1.5,2]) {
    const profile=fs.mkdtempSync(path.join(os.tmpdir(),'psn-zoom-profile-'));
    fs.mkdirSync(path.join(profile,'Default'));
    const level=Math.log(factor)/Math.log(1.2);
    fs.writeFileSync(path.join(profile,'Default','Preferences'),JSON.stringify({
      partition:{default_zoom_level:{x:level,'0':level}}
    }));
    const zoomCtx=await chromium.launchPersistentContext(profile,{...opts,headless:true,viewport:{width:1440,height:950}});
    try {
      await zoomCtx.route('**/*',r=>r.request().url().startsWith(base) && ['GET','HEAD'].includes(r.request().method()) ? r.continue() : r.abort());
      const tab=zoomCtx.pages()[0];
      for(const route of ['numerical-laboratory/interface/','portal/exam-quick-access.html','student-guide.html']) {
        await tab.goto(base+route);
        await expect.poll(()=>tab.evaluate(()=>innerWidth),{timeout:3000}).toBe(Math.round(1440/factor));
        await expect.poll(()=>tab.evaluate(()=>devicePixelRatio)).toBeCloseTo(factor);
        const menu=tab.locator('#psn-global-nav .psn-nav-menu-button');
        const row=tab.locator('#psn-global-nav .psn-nav-links');
        if(factor===1) await expect(row).toBeVisible(); else await expect(row).toBeHidden();
        await menu.focus(); await tab.keyboard.press('Enter');
        const drawer=tab.locator('#psn-resource-drawer');
        await expect(drawer).toBeVisible();
        await assertVisibleFocus(tab);
        await tab.keyboard.press('Shift+Tab'); await assertVisibleFocus(tab);
        await tab.keyboard.press('Tab'); await assertVisibleFocus(tab);
        await tab.keyboard.press('Escape'); await expect(menu).toBeFocused();
        await assertVisibleFocus(tab);
        assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        console.log('Real Chromium '+Math.round(factor*100)+'% zoom passed '+route);
      }
    } finally { await zoomCtx.close(); }
  }
  const browser=await chromium.launch(opts);
  try {
    for(const [width,route] of [[320,'numerical-laboratory/interface/'],[390,'numerical-laboratory/interface/'],[768,'portal/exam-quick-access.html']]){
      const context=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
      await context.route('**/*',r=>r.request().url().startsWith(base) && ['GET','HEAD'].includes(r.request().method()) ? r.continue() : r.abort());
      const tab=await context.newPage();
      await tab.goto(base+route);
      const drawer=tab.locator('#psn-resource-drawer');
      const menu=tab.locator('#psn-global-nav .psn-nav-menu-button');
      await menu.tap();
      await expect(drawer).toBeVisible();
      const box=await drawer.boundingBox();
      const cdp=await context.newCDPSession(tab);
      const x=Math.round(box.x+box.width/2);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:650}]});
      for(let i=1;i<=8;i++) {
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:650-i*55}]});
        await new Promise(r=>setTimeout(r,25));
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await expect.poll(()=>drawer.evaluate(node=>node.scrollTop)).toBeGreaterThan(100);
      await drawer.locator('.psn-drawer-close').tap();
      await expect(drawer).toBeHidden();
      await menu.tap();
      await expect.poll(()=>drawer.evaluate(node=>node.scrollTop)).toBe(0);
      await drawer.locator('[data-psn-global-destination="learn"]').tap();
      await expect(tab).toHaveURL(base+'portal/#learning-hub');
      console.log('Touch open, swipe, close, reset and Learning Hub at '+width+'px');
      await context.close();
    }
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
