const {chromium,expect} = require('@playwright/test');
const {readFileSync} = require('node:fs');
const assert = require('node:assert/strict');
const reviewedRows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const root = 'https://physicswithsirnajam.github.io/physics-vector-explorer/';
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const blocked=[];
    const errors=[];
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
    for(const name of ['unit-01','unit-01-study-guide','unit-01-assignments-v210','unit-01-numericals','textbook-exercise-status-v216','textbook-resource-finder','slo-study-finder']){
      assert.equal((await page.goto(root+'portal/'+name+'.html')).status(),200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('[data-lab-source]')).toHaveCount(0);
    }
    assert.deepEqual(errors,[]);
    for(const name of ['course-lesson','secure-lesson']){
      await page.goto(root+'portal/'+name+'.html');
      await expect(page.locator('#resource')).toBeHidden();
      assert.equal((await page.locator('#resource-body, #lesson-body').textContent()).trim(),'');
    }
    assert.ok(blocked.length);
    console.log('Live project redirect, 349 Unit 5 questions and 26 complete groups, all 32 exact feedback rows, mixed 624 and both browser quizzes, student routes, a simulation, and two protected shells passed.');
  }finally{
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
