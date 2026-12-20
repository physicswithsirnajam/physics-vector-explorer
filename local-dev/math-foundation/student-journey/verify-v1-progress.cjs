const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const url=process.env.PSN_PROGRESS_URL;
const evidence=process.env.PSN_PROGRESS_EVIDENCE;
if(!/^http:\/\/127\.0\.0\.1:\d+\/local-dev\//.test(url))throw new Error('Exact loopback portal fixture only.');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try {
  for(const width of [320,1280]){
   const c=await browser.newContext({viewport:{width,height:width===320?840:850},reducedMotion:'reduce',serviceWorkers:'block'});
   await c.addInitScript(()=>{window.print=()=>{
    document.documentElement.dataset.printIntent=String(document.body.classList.contains('progress-printing'));
   };});
   const p=await c.newPage(),external=[],errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await c.route('**/*',async r=>{
    if(new URL(r.request().url()).origin!==new URL(url).origin){external.push(r.request().url());return r.abort();}
    return r.continue();
   });
   const named=(role,name)=>p.getByRole(role,{name,exact:typeof name==='string'});
   const button=n=>named('button',n);
   const press=async e=>{await e.focus();await p.keyboard.press('Enter');};
   const headline=n=>named('heading',n).waitFor();
   const step=n=>press(named('navigation','Challenge steps').getByRole('button',{name:n,exact:true}));
   const showProgress=async()=>{
    if(width===320&&await p.locator('#menu').isHidden())await press(button('Workspace menu'));
    await press(p.locator('#menu').getByRole('link',{name:'My Progress',exact:true}));
    await headline('My Progress');
   };
   const unitSelected=async unit=>p.locator('.progress-units a[href="#progress/'+unit+'"][aria-current="location"]').waitFor();
   const el=p.locator('.progress-focus');
   const count=async n=>assert.match(await el.innerText(),new RegExp(n+' of 3 evidence steps demonstrated'));
   const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await p.goto(url+'#progress/waves');
   await headline('Account entry');assert.equal(await p.locator('.progress-review').count(),0);
   await press(button('Open the synthetic enrolled workspace'));await headline('My Progress');
   await count(0);
   assert.equal(await p.locator('#progress-recognition-sheet').count(),0);
   assert.equal(await p.locator('.progress-badge').count(),2);
   assert.equal(await p.locator('.progress-emblem svg[aria-hidden=true][focusable=false]').count(),2);
   assert.equal(await p.locator('.progress-ticks').getAttribute('aria-hidden'),'true');
   assert.equal(await named('heading','Badge collection').isVisible(),true);
   await fit();
   if(evidence)await p.screenshot({path:path.join(evidence,'progress-unstarted-'+width+'.png'),fullPage:true});
   await press(named('link','Continue the optional challenge'));await headline('Predict, Explore, Solve, Explain');
   await press(button(/Record my prediction: Wavelength halves/));await step('Explore');
   await press(named('link','Open the same unit model'));await headline('Explore · Waves');
   const slider=p.locator('#slider');await slider.focus();await p.keyboard.press('Home');
   await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');
   await press(named('link','Return to V1 challenge'));await headline('Predict, Explore, Solve, Explain');
   await step('Solve');await p.locator('#v1-solve-value').fill('2.4');await press(button('Check this calculation'));await press(button('Check this calculation'));
   await showProgress();await count(1);
   assert.equal(await p.locator('[data-evidence-complete]').count(),0);assert.equal(await p.locator('#progress-recognition-sheet').count(),0);
   await press(named('link','Continue the optional challenge'));await headline('Predict, Explore, Solve, Explain');
   await step('Explain');await named('radio',/frequency times wavelength/).check();await press(button('Check my explanation'));
   await step('Apply');await p.locator('#v1-transfer-value').fill('2');await p.getByRole('radio',{name:/source remains at 3 Hz/}).check();
   await press(button('Check the new case'));await press(button('Check the new case'));
   await showProgress();await count(3);
   assert.equal(await p.locator('[data-evidence-complete]').count(),1);
   assert.match(await p.locator('[data-evidence-complete]').innerText(),/Waves.*Evidence complete in this tab/s);
   assert.match(await p.locator('.progress-badge:not([data-evidence-complete])').innerText(),/Work and Energy.*Not yet demonstrated/s);
   const detail=button('Show sample completion note');const sheet=p.locator('#progress-recognition-sheet');
   assert.equal(await detail.getAttribute('aria-expanded'),'false');assert.equal(await sheet.isHidden(),true);
   await press(detail);assert.equal(await button('Hide sample completion note').getAttribute('aria-expanded'),'true');
   assert.equal(await sheet.isVisible(),true);assert.match(await sheet.innerText(),/Not a grade, official certificate, or claim of course mastery/);
   assert.ok(await sheet.locator('img').evaluate(x=>x.complete&&x.naturalWidth>1));await fit();
   if(evidence)await p.screenshot({path:path.join(evidence,'progress-complete-'+width+'.png'),fullPage:true});
   await press(button('Print sample note'));
   assert.equal(await p.locator('html').getAttribute('data-print-intent'),'true');
   assert.equal(await p.evaluate(()=>document.body.classList.contains('progress-printing')),false);
   await p.evaluate(()=>document.body.classList.add('progress-printing'));
   await p.emulateMedia({media:'print'});
   assert.equal(await sheet.isVisible(),true);
   assert.equal(await named('heading','Badge collection').isHidden(),true);
   assert.equal(await button('Print sample note').isHidden(),true);
   if(width===1280&&evidence){
    const file=path.join(evidence,'PSN_Progress_Sample_Recognition.pdf');
    await p.pdf({path:file,format:'A4',margin:{top:'16mm',bottom:'16mm',left:'15mm',right:'15mm'}});
    const text=execFileSync('pdftotext',[file,'-'],{encoding:'utf8'});
    for(const fragment of ['Physics with Sir Najam','Practice completion note','Unit 09','Waves','Sample only','Not a grade']){
     assert.match(text,new RegExp(fragment,'i'));
    }
    assert.doesNotMatch(text,/Badge collection|Dashboard|Workspace menu|Print sample note/);
    assert.match(execFileSync('pdfinfo',[file],{encoding:'utf8'}),/Pages:\s+1\b/);
   }
   await p.evaluate(()=>document.body.classList.remove('progress-printing'));
   await p.emulateMedia({media:'screen'});
   await press(named('navigation','Progress unit').getByRole('link',{name:'Work and Energy'}));
   await headline('My Progress');await unitSelected('energy');await count(0);
   assert.equal(await p.locator('#progress-recognition-sheet').count(),0);
   assert.equal(await named('navigation','Progress unit').getByRole('link',{name:'Work and Energy'}).getAttribute('aria-current'),'location');
   await press(button('Leave the synthetic workspace'));await headline('Account entry');
   await p.goto(url+'#progress/waves');await headline('Account entry');
   await press(button('Open the synthetic enrolled workspace'));await headline('My Progress');
   await unitSelected('waves');await count(0);assert.equal(await p.locator('[data-evidence-complete]').count(),0);
   assert.equal(await p.locator('#progress-recognition-sheet').count(),0);
   assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
   assert.deepEqual(await c.cookies(),[]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   console.log(width+'px PASS: enrolled entry, partial evidence without badge, criteria and latest-tab-only badge, keyboard sample and print isolation, other unit separation, sign-out reset, zero data/network.');
   await c.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
