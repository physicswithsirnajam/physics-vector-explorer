const {chromium,expect} = require('@playwright/test');
const {readFileSync} = require('node:fs');
const assert = require('node:assert/strict');
const reviewedRows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const expectedRecords = JSON.parse(readFileSync(process.argv[3], 'utf8'));
const root = 'https://physicswithsirnajam.github.io/physics-vector-explorer/';
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const blocked=[];
    const errors=[];
    const requested=[];
    page.on('request',request=>requested.push(request.url()));
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>{
      if(route.request().url().startsWith(root) && ['GET','HEAD'].includes(route.request().method())) return route.continue();
      blocked.push(route.request().url());return route.abort();
    });
    await page.goto(root); await page.waitForURL(root+'portal/');
    await page.goto(root+'build-your-physics-test.html?unit=5');
    await expect(page.locator('#availabilityCount')).toContainText('349 eligible MCQ');
    const summary=await page.evaluate(async reviewed=>{
      const a=window.PSNPracticeBankV55;
      const [{questions},{questions:unit1}]=await Promise.all([a.loadBank(5,'question-bank/grade-11/'),a.loadBank(1,'question-bank/grade-11/')]);
      const groups={};
      for(const q of questions) if(q.stimulusSetId) groups[q.stimulusSetId]=(groups[q.stimulusSetId]||0)+1;
      return {count:questions.length,groups:Object.values(groups),feedback:reviewed.filter(row=>questions.some(q=>q.id===row.id&&q.correctOptionId===row.correctOptionId&&q.explanation===row.explanation)).length,mixed:questions.length+unit1.length};
    }, reviewedRows);
    assert.equal(summary.count,349);assert.equal(summary.groups.length,26);
    assert.ok(summary.groups.every(n=>n===4));assert.equal(summary.feedback,32);assert.equal(summary.mixed,624);
    await page.locator('#quickStartLink').click();await page.locator('#begin').click();
    await expect(page.locator('#qcounter')).toContainText('Question 1 of 20');
    await expect(page.locator('#choices label')).toHaveCount(4);
    await page.goto(root+'build-your-physics-test.html?units=1,5');
    await expect(page.locator('#availabilityCount')).toContainText('624 eligible MCQ');
    await page.locator('#quickStartLink').click();
    await expect(page.locator('#setupSummary')).toContainText(/Unit 1.*Unit 5/);
    await page.locator('#begin').click();
    await expect(page.locator('#qcounter')).toContainText('Question 1 of 20');
    page.once('dialog',dialog=>dialog.accept());
    await page.locator('#submit').click();
    await expect(page.locator('#unitStats')).toContainText('Unit 5');
    await expect(page.locator('#unitStats')).toContainText('Unit 1');
    await expect(page.locator('#save-result')).toBeDisabled();
    for(const name of ['unit-05-mcq-practice','unit-05-mcq-set-b','unit-05-descriptive-student','unit-05-work-energy-lab','unit-05-work-study']){
      assert.equal((await page.goto(root+'portal/'+name+'.html')).status(),200);
      await expect(page.locator('h1').first()).toBeVisible();
    }
    const seen=new Set();
    for(const name of ['unit-01','unit-01-study-guide','unit-01-assignments-v210','unit-01-numericals','textbook-exercise-status-v216','textbook-resource-finder','slo-study-finder']){
      await page.goto(root+'portal/'+name+'.html');
      const links=await page.locator('[data-lab-source]').evaluateAll(items=>items.map(item=>[item.dataset.labSource,item.href]));
      assert.ok(links.length);
      for(const [id,href] of links){
        assert.equal(href,root+'numerical-laboratory/interface/#lab-'+id.toLowerCase());
        seen.add(id);
      }
      if(name==='unit-01'){
        await page.locator('button[aria-controls="psn-resource-drawer"]').click();
        await page.locator('.psn-drawer-unit[data-psn-unit="1"] .psn-drawer-stage[data-psn-stage="EXPLORE"] > summary').click();
        await expect(page.locator('.psn-drawer-content').getByRole('link',{name:'Unit 1 Numerical Laboratory'})).toBeVisible();
      }
    }
    assert.equal(seen.size,15);
    for(const id of seen){
      await page.setViewportSize({width:1440,height:900});
      await page.goto(root+'numerical-laboratory/interface/#lab-'+id.toLowerCase());
      await expect(page.locator('#source-line')).toContainText(id);
      await expect(page.locator('#match-count')).toHaveText('15 activities');
      await expect(page.locator('[data-mode=teacher]')).toBeDisabled();
      await expect(page.locator('[data-mode=solve]')).toBeDisabled();
      await expect(page.locator('[data-mode=test]')).toBeDisabled();
      const formula = page.locator('#symbol');
      await expect(formula.locator('math').first()).toBeVisible();
      const equationFallback = page.locator('#text-mode');
      await equationFallback.check();
      await expect(formula.locator('math')).toHaveCount(0);
      assert.ok((await formula.innerText()).trim());
      await equationFallback.uncheck();
      await expect(formula.locator('math').first()).toBeVisible();
      const original = await page.locator('#result').innerText();
      assert.ok(original.trim() && !/NaN|Infinity/.test(original));
      if (id.endsWith('EX01')) assert.match(original, /2[.,]1.*10³|2[ ,]?100/);
      await page.locator('[data-mode=explore]').click();
      const input=page.locator('#inputs input[type=number]').first();
      const initial=await input.inputValue();
      await input.fill('');
      await expect(page.locator('#print')).toBeDisabled();
      const max = await input.getAttribute('max');
      await input.fill(Number(initial) === Number(max) ? await input.getAttribute('min') : max);
      await expect(page.locator('#print')).toBeEnabled();
      const recalculated = await page.locator('#result').innerText();
      assert.ok(recalculated.trim() && recalculated !== original && !/NaN|Infinity/.test(recalculated), id);
      if (id.endsWith('EX01')) assert.match(recalculated, /4[ ,]?500|4[.,]5.*10³/);
      await page.locator('#reset').click();
      await expect(input).toHaveValue(initial);
      await page.locator('[data-mode=learn]').click();
      assert.equal(await page.locator('#result').innerText(), original);
      for (const width of [390, 1440]) {
        await page.setViewportSize({width, height:900});
        await expect(page.locator('#result')).toBeVisible();
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), id+' overflow');
      }
    }
    assert.deepEqual(await page.evaluate(()=>globalThis.PSNApprovedActivities), expectedRecords);
    assert.equal(await page.evaluate(()=>globalThis.PSNAcademicOnly && globalThis.PSNStudentRelease), true);
    assert.deepEqual(errors,[]);
    for(const name of ['course-lesson','secure-lesson']){
      await page.goto(root+'portal/'+name+'.html');
      await expect(page.locator('#resource')).toBeHidden();
      assert.equal((await page.locator('#resource-body, #lesson-body').textContent()).trim(),'');
    }
    assert.ok(blocked.length);
    console.log('Live public routes, Unit 5 349/26 and 32 exact feedback rows, mixed 624 quiz with saving disabled, 15 approved records and links, Learn/Explore calculations, validation/reset, MathML/text, 390/1440 px and both protected shells passed.');
  }finally{
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
