const {chromium,expect} = require('playwright/test');
const {readFileSync,existsSync,statSync,createReadStream} = require('fs');
const path=require('path');
const {createServer}=require('http');
const {execFileSync}=require('child_process');
const assert=require('assert/strict');
const {createHash}=require('crypto');
const root=process.env.PSN_AUDIT_URL || 'https://physicswithsirnajam.github.io/physics-vector-explorer/';
const origin=new URL(root).origin;
const inventory=require('./expected-http.json');
const expectedHashes=require('./approved-record-hashes.json');
const canonical=value=>JSON.stringify(value,(_,current)=>current&&typeof current==='object'&&!Array.isArray(current)?Object.fromEntries(Object.keys(current).sort().map(k=>[k,current[k]])):current);
(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROMIUM_PATH ? undefined : 'chrome',executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const blocked=[];
    const errors=[];
    const requested=[];
    page.on('request',request=>requested.push(request.url()));
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>{
      if(new URL(route.request().url()).origin===origin) return route.continue();
      blocked.push(route.request().url());return route.abort();
    });
    await page.goto(root); await page.waitForURL(root+'portal/');
    await page.goto(root+'build-your-physics-test.html?unit=5');
    await expect(page.locator('#availabilityCount')).toContainText('349 eligible MCQ');
    const reviewedRows=[];
    for(const group of ['a','b']){
      const feedback=await page.request.get(root+'question-bank/grade-11/unit-05-set-'+group+'-student-feedback.json');
      assert.equal(feedback.status(),200);
      reviewedRows.push(...Object.values(await feedback.json()).find(Array.isArray));
    }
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
    const forbidden=inventory.restricted;
    assert.equal(forbidden.length,13);
    for(const name of forbidden){
      assert.equal((await page.request.get(root+name)).status(),404);
      assert.equal(requested.includes(root+name),false);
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
        await expect(page.locator('#psn-resource-drawer .psn-drawer-content').getByRole('link',{name:'Unit 1 Numerical Laboratory'})).toBeVisible();
      }
    }
    assert.equal(seen.size,15);
    for(const id of seen){
      await page.setViewportSize({width:1440,height:900});
      await page.goto(root+'numerical-laboratory/interface/#lab-'+id.toLowerCase());
      await expect(page.locator('#source-line')).toContainText(id);
      await expect(page.locator('#match-count')).toHaveText('26 activities');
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
      for (const width of [390,768,1440]) {
        await page.setViewportSize({width,height:900});
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,id+' viewport');
        await expect(page.getByRole('button',{name:'Open unit resources menu'})).toBeVisible();
        await expect(page.getByRole('link',{name:'Return to Unit Learning Desk'})).toBeVisible();
      }
      const original = await page.locator('#result').innerText();
      assert.ok(original.trim());
      await page.locator('[data-mode=explore]').click();
      const input=page.locator('#inputs input[type=number]').first();
      const initial=await input.inputValue();
      if (id==='PHYS11-U01-EX01') {
        await page.locator('#inputs input[type=number]').nth(1).fill('4');
        await expect(page.locator('#result')).toHaveText('≈ 2800 J');
        await page.locator('#reset').click();
      }
      await input.fill('');
      await expect(page.locator('#print')).toBeDisabled();
      await page.locator('#reset').click();
      await expect(input).toHaveValue(initial);
      await page.locator('[data-mode=learn]').click();
      assert.equal(await page.locator('#result').innerText(), original);
    }
    const records=await page.evaluate(()=>globalThis.PSNApprovedActivities.map(({review,publication,...record})=>record));
    const observed=Object.fromEntries(records.map(r=>[r.id,createHash('sha256').update(canonical(r)).digest('hex')]));
    assert.deepEqual(observed,expectedHashes);
    assert.equal(records.length,26);
    console.log('PASS all 26 normalized approved activity fingerprints.');
    assert.deepEqual(errors,[]);
    for(const name of ['course-lesson','secure-lesson']){
      await page.goto(root+'portal/'+name+'.html');
      await expect(page.locator('#resource')).toBeHidden();
      assert.equal((await page.locator('#resource-body, #lesson-body').textContent()).trim(),'');
    }
    assert.ok(blocked.length);
    assert.ok(!inventory.files['local-dev/math-foundation/interface/release-overlay.cjs']);
    for(const fp of ['shared/navigation.js','portal/course-lesson.html','portal/secure-lesson.html','grade-11/unit-01.json','manifest.json','.nojekyll']){
      assert.ok(Object.hasOwn(inventory.files,fp));
    }
    console.log('Project-prefix redirect, Unit 5 349/26 plus mixed 624, standalone practice and simulation, 13 restricted 404s, 15 exact approved records and direct routes, Learn/Explore validation/reset, MathML and text fallback for all 15, 390/768/1440 px viewports, valid elevation change, and two protected shells passed');
  }finally{
    await browser.close();

  }
})().catch(error=>{console.error(error);process.exitCode=1;});
