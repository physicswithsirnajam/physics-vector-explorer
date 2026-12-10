'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const cases = [
  [[/43\.3013/,/25/],'magnitude','44.7'],
  [[/Power = 16 W/],'ax','5.7'],
  [[/Area = 50\.4579 m²/,/28, 9, -41/],'az','1.42'],
  [[/magnitude 13 N/],'ax','-12.7'],
  [[/3\.1305/,/2\.74563/],'ax','-5.7'],
  [[/14\.4107/],'angleB','22.4'],
  [[/^60°$/],'ratio','1'],
  [[/23\.094/],'component','26.2'],
  [[/8\.08878/,/22\.2237/],'angleB','170.4'],
  [[/^30° or 150°$/],'dotMagnitude','0'],
  [[/173\.205/,/100/],'direction','220.7']
];

async function main() {
  const base=process.env.PSN_AUDIT_URL || 'https://physicswithsirnajam.github.io/physics-vector-explorer/';
  const lab=base+'numerical-laboratory/interface/';
  const browser=await chromium.launch({channel:process.env.CHROMIUM_PATH ? undefined : 'chrome',executablePath:process.env.CHROMIUM_PATH});
  const page=await browser.newPage({viewport:{width:390,height:850},hasTouch:true});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',route=>route.request().url().startsWith(base) ? route.continue() : route.abort());
  try {
    await page.goto(lab+'?unit=2');
    await expect(page.locator('#match-count')).toHaveText('11 activities');
    const records=await page.evaluate(()=>globalThis.PSNApprovedActivities.filter(r=>r.unit==='Unit 2'));
    for (const [i, record] of records.entries()) {
      const [checks,key,alternate]=cases[i];
      const control=record.inputs.find(input=>input.id===key);
      await page.goto(lab+'#'+record.id);
      await expect(page.locator('#source-line')).toContainText(record.source.id);
      await expect(page.locator('#source-line')).toContainText('Approved for student practice');
      await expect(page.locator('#original-values-label')).toHaveText('Original givens');
      await expect(page.locator('#assessment-line')).toContainText('Understanding + Application');
      await expect(page.locator('#symbol math')).toBeVisible();
      for (const check of checks) await expect(page.locator('#result')).toHaveText(check);
      await expect(page.locator('#graph desc')).toBeAttached();
      await page.locator('#data summary').click();
      await expect(page.locator('#data')).toContainText('Original');
      await page.locator('#text-mode').check();
      await expect(page.locator('#symbol math')).toHaveCount(0);
      await page.locator('#text-mode').uncheck();
      await page.getByRole('button',{name:'Explore',exact:true}).click();
      await page.locator('#'+key).fill(alternate);
      await expect(page.locator('#'+key)).toHaveValue(alternate);
      const slider=page.locator('input[type=range][aria-label="'+control.label+' slider ('+control.unit+')"]');
      if (await slider.count()) await expect(slider).toHaveValue(alternate);
      await expect(page.locator('#result')).not.toHaveText(checks[0]);
      await page.locator('#'+key).fill(String(control.max+1));
      await expect(page.locator('#result')).toHaveText('Unavailable');
      await expect(page.locator('#print')).toBeDisabled();
      await page.locator('#reset').click();
      for (const check of checks) await expect(page.locator('#result')).toHaveText(check);
      await page.getByRole('button',{name:'Learn',exact:true}).click();
      for (const check of checks) await expect(page.locator('#result')).toHaveText(check);
      for (const width of [320,390,768,1440]) {
        await page.setViewportSize({width,height:850});
        const dimensions = await page.evaluate(()=>({actual:document.documentElement.scrollWidth, expected:innerWidth}));
        assert.equal(dimensions.actual,dimensions.expected,record.source.id+' at '+width);
      }
      await page.setViewportSize({width:390,height:850});
      console.log('PASS',record.source.id);
    }
    await page.goto(lab+'?unit=2#lab-phys11-u02-np04');
    await expect(page.locator('#match-count')).toHaveText('11 activities');
    await expect(page.getByRole('link',{name:'Return to Unit Learning Desk'})).toHaveAttribute('href',/unit-02\.html$/);
    await page.setViewportSize({width:1440,height:900});
    await page.getByRole('button',{name:'Presentation view'}).click();
    await expect(page.locator('#psn-global-nav')).toBeHidden();
    await page.getByRole('button',{name:'Exit presentation'}).click();
    await page.emulateMedia({media:'print'});
    await expect(page.locator('.psn-print-watermark')).toHaveCount(1);
    await page.emulateMedia({media:'screen'});
    await page.goto(lab+'?unit=1#lab-phys11-u01-ex01');
    await expect(page.locator('#match-count')).toHaveText('15 activities');
    await expect(page.locator('#source-line')).toContainText('Approved for student practice');
    assert.deepEqual(errors,[]);
    console.log('PASS preview bookmark, complete catalogue, approval indicators, presentation, print, and 15 approved Unit 1 records.');
  } finally {
    await browser.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
