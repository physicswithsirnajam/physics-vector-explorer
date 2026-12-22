'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const target=require('./browser-target.cjs');
const site=process.env.PSN_SIGNED_SITE;
if(!site)throw new Error('Use the verified Run14 public fixture.');
const assertLinks=async(page,links)=>{
 for(const a of await page.locator(links).evaluateAll(xs=>xs.map(x=>x.getAttribute('href')))){
  assert.match(a,/^\/(?:portal\/|numerical-laboratory\/|build-your-physics-test\.html$|student-guide\.html$)/);
  const parsed=new URL(a,'https://example.invalid');
  let file=path.join(site,parsed.pathname);
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  const html=fs.readFileSync(file,'utf8');
  if(parsed.hash)assert.ok(html.includes('id="'+parsed.hash.slice(1)+'"'),a);
 }
};
(async()=>{
const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{
 for(const width of [320,1280]){
  const c=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
  const p=await c.newPage(), errors=[];p.on('pageerror',e=>errors.push(e.message));
  const done=await target.setup(c,p,{syntheticEnrollment:false});
  const button=n=>p.getByRole('button',{name:n,exact:true});
  const link=n=>p.getByRole('link',{name:n,exact:true});
  const press=async e=>{await e.focus();await p.keyboard.press('Enter');};
  const go=async n=>{if(await p.locator('#menu').isHidden())await press(p.locator('#v1-mobile-menu'));await press(p.locator('#menu').getByRole('link',{name:n,exact:true}));};
  const title=async n=>{await p.getByRole('heading',{name:n,exact:true}).waitFor();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));};
  await p.goto(target.url()+'#labs/waves');await title('Account entry');
  assert.equal(await p.locator('a:visible').count(),0);
  assert.equal(await p.locator('[data-lab-card]').count(),0);
  await press(button('Open the synthetic enrolled workspace'));await title('Numerical Laboratory');
  await assertLinks(p,'[data-lab-card] a');
  assert.equal(await p.locator('[data-lab-card]:visible').count(),7);
  if(process.env.PSN_COHORT_EVIDENCE) await p.screenshot({path:path.join(process.env.PSN_COHORT_EVIDENCE,'catalogue-'+width+'.png'),fullPage:true});
  const input=p.getByLabel('Search titles or topics');
  await input.fill('cooling');assert.equal(await p.locator('[data-lab-card]:visible').count(),1);
  assert.match(await p.locator('[data-lab-card]:visible').innerText(),/Supplementary/);
  await input.fill('nonsense');assert.equal(await p.locator('#cohort-lab-status').innerText(),'0 activities');
  await press(link('Return to selected unit'));await title('Unit 09 · Waves');
  await press(link('Plan practice for this unit'));await title('Test Builder preview');
  assert.equal(await p.getByLabel('Grade XI unit').inputValue(),'waves');
  await p.getByLabel('Grade XI unit').selectOption('energy');
  await press(button('Preview practice plan'));assert.match(await p.locator('#cohort-builder-result').innerText(),/Work and Energy/);
  await press(link('Try an ungraded example'));await title('Practice · Work and Energy');
  await go('My Progress');await title('My Progress');assert.match(await p.locator('main').innerText(),/Unit 05.*Work and Energy/s);
  if(process.env.PSN_COHORT_EVIDENCE) await p.screenshot({path:path.join(process.env.PSN_COHORT_EVIDENCE,'progress-'+width+'.png'),fullPage:true});
  await press(link('Explain my revision suggestion'));await title('Choose what to revise');
  await go('Guide');await title('Student guide');await assertLinks(p,'a[href="/student-guide.html"]');
  await press(link('See the ungraded practice planner'));await title('Test Builder preview');await assertLinks(p,'a[href="/build-your-physics-test.html"]');
  assert.equal(await p.locator('#cohort-builder-actions a').count(),0);
  await press(button('Leave the synthetic workspace'));await title('Account entry');assert.equal(await p.locator('a:visible').count(),0);
  assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
  assert.deepEqual(await c.cookies(),[]);assert.deepEqual(errors,[]);done();await c.close();
  console.log(width+'px PASS: enrolled deep link, seven canonical Thermodynamics activities + search, selected-unit practice, My Progress/revision, Guide/Test navigation, keyboard, and reset with no storage.');
 }
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
