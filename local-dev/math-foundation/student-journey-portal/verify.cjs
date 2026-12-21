const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const site=path.resolve(process.env.PSN_BASELINE_SITE), candidate=path.resolve(process.env.PSN_CANDIDATE), out=path.resolve(process.env.PSN_REVIEW_OVERLAY);
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');let file=u.pathname;if(file.endsWith('/'))file+='index.html';
 const tree=file==='/portal/index.html'||file.startsWith('/local-dev/math-foundation/student-journey-portal/')?out:['/shared/navigation.js','/shared/navigation.css','/portal/app.js','/portal/workspace-tabs.js','/portal/workspace-tabs.css'].includes(file)?candidate:site;
 try{const data=fs.readFileSync(path.join(tree,file));const type={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',png:'image/png',svg:'image/svg+xml'}[file.split('.').at(-1)];if(type)res.setHeader('Content-Type',type);res.end(data);}catch{res.writeHead(404);res.end();}
});
const stub=(name,mode)=>{
 if(name==='app')return 'export const initializeApp=()=>({});';
 if(name==='auth')return `let cb;const user={uid:'local-fixture',displayName:'Local fixture',email:'local@example.invalid',emailVerified:true,getIdTokenResult:async()=>({claims:{}})};
 const a={currentUser:${mode==='signedOut'?'null':'user'}};export const getAuth=()=>a,onAuthStateChanged=(a,notify)=>{cb=notify;queueMicrotask(()=>notify(a.currentUser));};
 export const signOut=async()=>{a.currentUser=null;cb(null);},GoogleAuthProvider=class{},signInWithPopup=()=>{},createUserWithEmailAndPassword=()=>{},signInWithEmailAndPassword=()=>{},sendEmailVerification=()=>{},sendPasswordResetEmail=()=>{},updateProfile=()=>{},reload=()=>{};`;
 if(name==='firestore')return `export const getFirestore=()=>({}),doc=(...p)=>p,getDoc=async()=>({exists:()=>true,data:()=>({displayName:'Local fixture'})});
 export const getDocFromServer=async()=>({exists:()=>${mode==='enrolled'},data:()=>({uid:'local-fixture',grade:11,board:'fbise',status:'active',type:'independent'})});
 export const setDoc=()=>{throw Error('Writes are not permitted')},getDocs=async()=>({docs:[],empty:true}),serverTimestamp=()=>null,collection=()=>null,query=()=>null,orderBy=()=>null,limit=()=>null,startAfter=()=>null;`;
 return 'export const initializeAppCheck=()=>({}),ReCaptchaEnterpriseProvider=class{};';
};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const [mode,width] of [['signedOut',320],['unenrolled',320],['enrolled',320],['enrolled',1280],['enrolled',1024]]){
  const page=await browser.newPage({viewport:{width,height:width===1024?768:840}});page.setDefaultTimeout(4500);
  const errors=[],writes=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());if(route.request().method()!=='GET')writes.push(u.href);
   if(u.origin===base)return route.continue();
   const hit=/^\/firebasejs\/13\.1\.0\/firebase-([a-z-]+)\.js$/.exec(u.pathname);
   if(u.hostname==='www.gstatic.com'&&hit)return route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:stub(hit[1],mode)});
   return route.abort();
  });
  await page.goto(base+'/portal/'+(mode==='enrolled'?'':'#revision-and-challenges'));
  const mount=page.locator('#psn-journey-session');
  if(mode!=='enrolled'){
   await page.locator(mode==='signedOut'?'#login-form':'#enrollment-gate').waitFor({state:'visible'});
   assert.equal(await mount.isVisible(),false);assert.equal(await mount.locator('button').count(),0);
   assert.equal(await page.locator('[data-psn-session-pathway] a').count(),0);
  }else{
   const click=async locator=>{await locator.waitFor({state:'visible'});await locator.press('Enter');};
   const step=n=>mount.locator(`[data-v1-stage-index="${n}"]`);
   const dashboardPath=page.locator('[data-psn-session-pathway=dashboard]');
   const hubPath=page.locator('[data-psn-session-pathway=hub]');
   await click(dashboardPath.getByRole('link',{name:'Start an ungraded challenge'}));
   await page.waitForURL("**/#revision-and-challenges");
   await mount.waitFor({state:'visible'});
   const storage=()=>page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]);
   const before=await storage();
   await click(step(2));await mount.locator('#v1-solve-value').fill('2.4');
   await click(mount.getByRole('button',{name:'Check this calculation'}));
   assert.match(await mount.locator('#v1-feedback').innerText(),/before solving/);
   await click(step(0));await click(mount.locator('[data-v1-predict=right]'));await click(step(1));
   const slider=mount.locator('#psn-session-frequency');
   await slider.press('ArrowRight');await slider.press('ArrowRight');await slider.press('ArrowRight');
   assert.match(await mount.locator('#v1-observation').innerText(),/6 and 3 m/);
   if(width===1024){
    const mode=mount.getByRole('button',{name:'Classroom view'});await click(mode);
    const bounds=await mount.locator('#psn-session-model').boundingBox();
    assert.ok(bounds.y>=0&&bounds.y+bounds.height<=768,'Waves formula and result visible at 1024x768: '+JSON.stringify(bounds));
    await page.screenshot({path:path.join(out,'journey-waves-classroom-1024.png')});
    await mode.press('Escape');assert.equal(await mode.getAttribute('aria-pressed'),'false');
   }

   await click(step(2));await click(mount.getByRole('button',{name:'Check this calculation'}));
   assert.match(await mount.locator('#v1-feedback').innerText(),/Correct/);
   await click(mount.getByRole('link',{name:'Browse revision topics'}));
   await hubPath.waitFor({state:'visible'});
   assert.match(await hubPath.innerText(),/Waves · Continue at Explain/);
   await click(hubPath.getByRole('link',{name:'Continue this challenge'}));
   await mount.waitFor({state:'visible'});
   assert.equal(await step(3).getAttribute('aria-current'),'step');
   assert.match(await mount.locator('#v1-check-count').innerText(),/^1 of 3/);
   await click(step(3));await mount.locator('input[name=why][value=correct]').check();
   await click(mount.getByRole('button',{name:'Check my explanation'}));await click(step(4));
   await mount.locator('#v1-transfer-value').fill('2');
   await mount.locator('input[name=v1-condition][value=wrong]').check();
   await click(mount.getByRole('button',{name:'Check the new case'}));
   assert.match(await mount.locator('#v1-feedback').innerText(),/number is not enough/);
   assert.equal(await mount.locator('#v1-note').isEnabled(),false);
   await mount.locator('input[name=v1-condition][value=right]').check();
   await mount.locator('#v1-celebrate-opt').check();
   await click(mount.getByRole('button',{name:'Check the new case'}));
   assert.equal(await mount.locator('#v1-celebration').isVisible(),true);
   await click(mount.locator('#v1-note'));
   assert.match(await mount.locator('#psn-session-note').innerText(),/not a grade, certificate or saved achievement/);
   assert.match(await mount.locator('#psn-session-revision').innerText(),/stationary boundary/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.deepEqual(await storage(),before);
   await page.screenshot({path:path.join(out,`journey-${width}.png`)});
   const picker=mount.getByLabel('Choose an ungraded challenge');
   await picker.press('End');
   assert.equal(await picker.inputValue(),'energy');
   assert.match(await mount.locator('#psn-session-title').innerText(),/Kinetic energy/);
   assert.match(await mount.locator('#v1-check-count').innerText(),/^0 of 3/);
   await click(step(0));await click(mount.locator('[data-v1-predict=right]'));
   await click(step(1));await slider.press('ArrowRight');
   assert.match(await mount.locator('#psn-session-model').innerText(),/\b4 J\./);
   await slider.press('ArrowRight');await slider.press('ArrowRight');
   assert.match(await mount.locator('#psn-session-model').innerText(),/\b16 J\./);
   assert.match(await mount.locator('#v1-observation').innerText(),/4 and 16 J/);
   await page.screenshot({path:path.join(out,`journey-energy-explore-${width}.png`)});
   if(width===1024){
    const mode=mount.getByRole('button',{name:'Classroom view'});
    const baseSize=await mount.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    await click(mode);
    assert.equal(await mode.getAttribute('aria-pressed'),'true');
    assert.equal(await mount.locator('.psn-session-recognition').isVisible(),false);
    assert.ok(await mount.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>baseSize);
    const bounds=await mount.locator('#psn-session-model').boundingBox();
    assert.ok(bounds.y>=0&&bounds.y+bounds.height<=768,'formula and result visible at 1024x768: '+JSON.stringify(bounds));
    await page.screenshot({path:path.join(out,'journey-energy-classroom-1024.png')});
    await slider.press('Escape');assert.equal(await mode.getAttribute('aria-pressed'),'false');
    assert.equal(await mode.evaluate(el=>el===document.activeElement),true);
   }

   await click(step(2));await mount.locator('#v1-solve-value').fill('6');
   await click(mount.getByRole('button',{name:'Check this calculation'}));
   assert.match(await mount.locator('#v1-feedback').innerText(),/Try again/);
   await mount.locator('#v1-solve-value').fill('9');
   await click(mount.getByRole('button',{name:'Check this calculation'}));
   assert.match(await mount.locator('#v1-feedback').innerText(),/Correct/);
   await click(step(3));await mount.locator('input[name=why][value=correct]').check();
   await click(mount.getByRole('button',{name:'Check my explanation'}));await click(step(4));
   await mount.locator('#v1-transfer-value').fill('18');
   await mount.locator('input[name=v1-condition][value=wrong]').check();
   await click(mount.getByRole('button',{name:'Check the new case'}));
   assert.match(await mount.locator('#v1-feedback').innerText(),/number is not enough/);
   assert.equal(await mount.locator('#v1-note').isEnabled(),false);
   await mount.locator('input[name=v1-condition][value=right]').check();
   await click(mount.getByRole('button',{name:'Check the new case'}));
   assert.equal(await mount.locator('#v1-celebration').isVisible(),false);
   assert.equal(await mount.getByRole('progressbar').getAttribute('value'),'3');
   assert.equal(await mount.locator('.psn-session-earned').count(),1);
   await click(mount.locator('#v1-note'));
   assert.match(await mount.locator('#psn-session-note').innerText(),/new mass at fixed speed/);
   assert.match(await mount.locator('#psn-session-revision').innerText(),/doubling mass at fixed speed/);
   await page.screenshot({path:path.join(out,`journey-energy-note-${width}.png`)});
   await picker.press('Home');
   assert.equal(await picker.inputValue(),'waves');
   assert.match(await mount.locator('#v1-check-count').innerText(),/^3 of 3/);
   await picker.press('End');
   assert.match(await mount.locator('#v1-check-count').innerText(),/^3 of 3/);
   await picker.selectOption('fluids');
   await click(step(0));await click(mount.locator('[data-v1-predict=right]'));
   await click(step(1));await slider.press('ArrowRight');
   assert.match(await mount.locator('#psn-session-model').innerText(),/0\.012 m³\/s ÷ 0\.02 m² = 0\.6 m\/s/);
   await slider.press('ArrowRight');await slider.press('ArrowRight');
   assert.match(await mount.locator('#v1-observation').innerText(),/0\.6 and 0\.3 m\/s/);
   await click(step(2));await mount.locator('#v1-solve-value').fill('0.04');
   await click(mount.getByRole('button',{name:'Check this calculation'}));
   assert.match(await mount.locator('#v1-feedback').innerText(),/0\.012 m³\/s/);
   await mount.locator('#v1-solve-value').fill('0.4');
   await click(mount.getByRole('button',{name:'Check this calculation'}));
   await click(step(3));await mount.locator('input[name=why][value=correct]').check();
   await click(mount.getByRole('button',{name:'Check my explanation'}));await click(step(4));
   await mount.locator('#v1-transfer-value').fill('0.6');
   await mount.locator('input[name=v1-condition][value=right]').check();
   await click(mount.getByRole('button',{name:'Check the new case'}));
   assert.match(await mount.locator('#v1-check-count').innerText(),/^3 of 3/);
   assert.match(await mount.locator('#psn-session-revision').innerText(),/fixed area/);
   await click(mount.getByText('Skills demonstrated this session',{exact:true}));
   assert.deepEqual(await mount.locator('#v1-skill-map meter').evaluateAll(e=>e.map(x=>[x.getAttribute('aria-label'),x.value])),
    [['Calculation',3],['Reasoning',3],['Application',3]]);
   await click(mount.getByText('Skills demonstrated this session',{exact:true}));
   const shelf=mount.locator('.v1-badge-shelf:not(.v1-skill-map) summary');
   await click(shelf);
   assert.deepEqual(await mount.locator('.v1-transfer-badge.is-earned small').allTextContents(),
    Array(3).fill('Transfer demonstrated'));
   assert.equal(await mount.locator('.v1-transfer-badge svg[aria-hidden=true]').count(),3);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await mount.locator('.v1-badge-shelf:not(.v1-skill-map)').scrollIntoViewIfNeeded();
   await page.screenshot({path:path.join(out,`journey-session-badges-${width}.png`)});

   await page.evaluate(()=>{window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});
   assert.match(await mount.locator('#v1-check-count').innerText(),/^0 of 3/);
   await picker.press('End');assert.match(await mount.locator('#v1-check-count').innerText(),/^0 of 3/);
   await click(step(0));await click(mount.locator('[data-v1-predict=right]'));
   await picker.press('Home');await click(step(0));await click(mount.locator('[data-v1-predict=right]'));
   await click(mount.getByRole('button',{name:'Clear session challenges'}));
   for(const key of ['Home','ArrowDown','End']){
    await picker.press(key);
    assert.match(await mount.locator('#v1-step-status').textContent(),/Predict: not yet/);
    assert.equal(await mount.locator('.v1-transfer-badge.is-earned').count(),0);
    assert.deepEqual(await mount.locator('#v1-skill-map meter').evaluateAll(e=>e.map(x=>x.value)),[0,0,0]);
   }
   assert.deepEqual(await storage(),before);
   await page.locator('#signout').click();await page.locator('#login-form').waitFor({state:'visible'});
   assert.equal(await mount.locator('button').count(),0);
   assert.equal(await page.locator('[data-psn-session-pathway] a').count(),0);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  console.log(mode,width,'passed (exact actual markup and account scripts, synthetic SDK)');
  await page.close();
 }} finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
