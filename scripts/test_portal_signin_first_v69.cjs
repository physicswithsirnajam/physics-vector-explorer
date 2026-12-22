#!/usr/bin/env node
'use strict';
/* V69: sign-in-first portal chrome. All browser auth views are synthetic:
 * NOT a Firebase Auth test, Firestore rules test, or paid-content protection.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const output=path.resolve(process.env.PSN_SIGNIN_EVIDENCE||path.join(root,'qa-artifacts/portal-v69'));
const servedRoot=path.resolve(process.env.PSN_SIGNIN_SITE||root);
fs.mkdirSync(output,{recursive:true});
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 try{
  let file=path.resolve(servedRoot,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(servedRoot+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end('Not found');return;}
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch(err){res.writeHead(500);res.end(String(err));}
});
function audit(){
 const portal=read('portal/index.html'),css=read('shared/navigation.css'),app=read('portal/app.js');
 const nav=read('shared/navigation.js');
 assert.match(portal,/<body class="psn-portal-auth-gated">/);
 assert.match(portal,/href="\.\/" aria-label="Physics with Sir Najam portal home"/);
 assert.match(portal,/id="auth-screen" class="auth-layout"/);
 assert.match(portal,/id="dashboard-screen" class="dashboard" hidden/);
 assert.match(portal,/id="admin-screen"[^>]*hidden/);
 assert.match(portal,/id="panel-login"/);
 assert.match(portal,/id="panel-signup"/);
 assert.match(portal,/id="panel-reset"/);
 assert.match(portal,/id="panel-verify"/);
 assert.ok(portal.includes('./privacy.html'),'privacy route still available from login');
 assert.ok(!portal.includes('public-dashboard'),'historical public Laboratory overlay absent');
 assert.ok(!portal.includes('class="public-demo"'),'raw auth prompt contains no direct study promotions');
 assert.ok(css.includes('body.psn-portal-auth-gated:not(.psn-portal-access-approved) #psn-global-nav'));
 assert.ok(css.includes('body.psn-portal-auth-gated:not(.psn-portal-access-approved) #psn-resource-drawer'));
 assert.ok(css.includes('body.psn-portal-auth-gated:not(.psn-portal-access-approved) .topbar .header-link'));
 assert.ok(css.includes('body.psn-portal-auth-gated:not(.psn-portal-access-approved) .public-demo'));
 assert.ok(app.includes("document.body.classList.toggle('psn-portal-access-approved',name==='dashboard'||name==='admin')"));
 assert.ok(app.includes("getIdTokenResult(true)"),'original claim checking preserved');
 assert.ok(app.includes('if(!user.emailVerified)'), 'verified-email access decision preserved');
 assert.ok(app.includes('readEnrollment(db,user)'), 'academic enrollment check preserved');
 assert.ok(nav.includes('psn-portal-shell-closed'),'drawer must close on logout');
 assert.ok(nav.includes('permitNavigation'),'quiz departure warning preserved');
 assert.equal(JSON.parse(read('portal/simulation-catalog.json')).simulations.length,31);
 const units=JSON.parse(read('question-bank/manifest.json')).grades.find(x=>x.grade===11).units;
 assert.deepEqual(units.slice(0,5).map(x=>x.liveMcqCount),[275,206,220,640,349]);
  assert.equal(units.find(x=>x.unit===6)?.liveMcqCount,560);
 assert.equal(units.slice(0,5).reduce((n,x)=>n+x.liveMcqCount,0),1690);
  assert.equal(units.reduce((n,x)=>n+x.liveMcqCount,0),2250);
 console.log('PASS V69 static: original 1690 MCQs/31 simulations intact; login, signup, reset, email verification and navigation isolation retained');
}
// Run the real UI handlers and enrollment reader with local SDK stubs.
 // Nothing here authenticates to, reads from or writes to Firebase.
const SDK={
 'firebase-app.js':"export const initializeApp=config=>({config});",
 'firebase-auth.js':`
  export const getAuth=()=>({currentUser:null});
  export const GoogleAuthProvider=class {};
  const account=(email,emailVerified)=>({uid:'psn-test-student',email,emailVerified,
   getIdToken:async()=>'',getIdTokenResult:async()=>({claims:{}})});
  const change=(auth,user)=>{auth.currentUser=user;auth.listener(user);return {user}};
  export const onAuthStateChanged=(auth,listener)=>{auth.listener=listener;window.psnAuthCalls=[];change(auth,null)};
  export const signInWithEmailAndPassword=async(auth,email)=>{psnAuthCalls.push('password-signin');return change(auth,account(email,true))};
  export const signInWithPopup=async(auth)=>{psnAuthCalls.push('google-popup');return change(auth,account('learner@example.invalid',true))};
  export const createUserWithEmailAndPassword=async(auth,email)=>{psnAuthCalls.push('signup');return change(auth,account(email,false))};
  export const sendEmailVerification=async()=>psnAuthCalls.push('verification-email');
  export const updateProfile=async(user,props)=>Object.assign(user,props);
  export const sendPasswordResetEmail=async()=>psnAuthCalls.push('password-reset');
  export const reload=async(user)=>{user.emailVerified=true};
  export const signOut=async(auth)=>{psnAuthCalls.push('signout');change(auth,null)};
 `,
 'firebase-firestore.js':`
  export const getFirestore=()=>({});
  export const doc=(db,kind,uid)=>({kind,uid});
  export const collection=()=>({});
  export const query=()=>({});
  export const orderBy=()=>({});
  export const limit=()=>({});
  export const startAfter=()=>({});
  export const serverTimestamp=()=>0;
  export const getDocs=async()=>({size:1,docs:[{id:'fixture-attempt',data:()=>({
   unit:1,questionCount:1,correctCount:0,questionResults:[{id:'q1',answered:true,correct:false,sloCodes:['P-11-A-01']}]
  })}]});
  const snap=data=>({exists:()=>!!data,data:()=>data});
  export const getDoc=async(ref)=>snap(ref.kind==='users' ? {displayName:'Fixture Student'}:null);
  let enrollment=null;
  export const setDoc=async(ref,value)=>{if(ref.kind==='academicEnrollments')enrollment=value};
  export const getDocFromServer=async(ref)=>{
   psnAuthCalls.push('enrollment-read');
   return snap(ref.kind==='academicEnrollments' ? enrollment : null);
  };
 `
};
async function testRealAccountHandlers(browser,base){
 for(const width of [320,1280]){
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
  const page=await context.newPage(),unexpected=[],errors=[];
  let catalogueRequests=0;
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',route=>{
   const address=new URL(route.request().url());
   if(address.protocol==='https:'&&address.hostname==='www.gstatic.com'){
    const stub=SDK[path.basename(address.pathname)];
    if(stub)return route.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:stub});
   }
   if(address.origin!==new URL(base).origin){unexpected.push(address.origin);return route.abort();}
   if(address.pathname.endsWith('/learning-catalog.json'))catalogueRequests++;
   if(address.pathname.endsWith('/recaptcha-enterprise-v100m.mjs'))
    return route.fulfill({contentType:'application/javascript',body:'export const initializeAppCheckBeforeServices=async()=>null;'});
   return route.continue();
  });
  const destination=base+'portal/#learning-hub';
  await page.goto(destination,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Array.isArray(window.psnAuthCalls));
  const none=async()=>{
   assert.equal(await page.locator('#psn-global-nav').isHidden(),true);
   assert.equal(await page.locator('#psn-resource-drawer').isHidden(),true);
   assert.equal(await page.locator('[data-enrolled-navigation]:visible').count(),0);
   assert.equal(await page.locator('#enrolled-learner-content').isHidden(),true);
  };
  await none();
  assert.deepEqual((await page.locator('a[href]:visible').evaluateAll(xs=>[...new Set(xs.map(x=>x.getAttribute('href')))])).sort(),['./','./privacy.html']);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'clean sign-in reflows');
  await page.screenshot({path:path.join(output,`clean-login-${width}.png`),fullPage:true});
  await page.getByRole('button',{name:'Forgot password?'}).click();
  await page.locator('#reset-email').fill('learner@example.invalid');
  await page.getByRole('button',{name:'Request Reset Link'}).click();
  await page.getByText(/^If this address is eligible/).waitFor();
  await page.getByRole('button',{name:'Back to sign in'}).click();
  await page.getByRole('button',{name:'Create an account'}).click();
  await page.locator('#signup-name').fill('Fixture Student');
  await page.locator('#signup-email').fill('learner@example.invalid');
  await page.locator('#signup-password').fill('example-testing-password');
  await page.locator('#signup-confirm').fill('example-testing-password');
  await page.getByRole('button',{name:'Create Student Account'}).click();
  await page.getByRole('heading',{name:'Verify your email'}).waitFor();
  await none();
  assert.equal(catalogueRequests,0,'no Hub catalogue requests before enrollment');
  await page.getByRole('button',{name:"I've Verified My Email"}).click();
  await page.getByText(/No current grade enrollment yet/).waitFor();
  await none();
  assert.equal(catalogueRequests,0,'no Hub catalogue requests when verified but unenrolled');
  await page.getByRole('link',{name:'My Progress',exact:false}).first().click();
  await page.getByText('Grade XI · Unit 1 · 1 MCQs').waitFor();
  assert.equal(await page.locator('#progress-slos a[data-enrolled-navigation], #revision-priorities a[data-enrolled-navigation]').count(),2);
  assert.equal(await page.locator('#my-progress a[data-enrolled-navigation]:visible').count(),0,'history remains visible without practice navigation');
  assert.equal(await page.locator('#download-practice-json').isEnabled(),true,'own history export remains available');
  await page.evaluate(()=>location.hash='#learning-hub');
  await page.waitForFunction(()=>window.PSNWorkspaceTabs.current()==='learn');
  await page.getByRole('button',{name:'Activate my Grade XI Learning Hub'}).click();
  await page.locator('#hub-units .hub-unit').first().waitFor();
  assert.equal(await page.locator('#psn-global-nav').isVisible(),true);
  assert.equal(await page.locator('#learning-hub').isVisible(),true,'enrollment releases the requested deep link');
  assert.equal(catalogueRequests,1,'Hub catalogue initialized once');
  await page.getByRole('button',{name:'Sign out',exact:true}).first().click();
  await page.getByRole('heading',{name:'Sign in to your portal'}).waitFor();
  await none();
  await page.getByRole('button',{name:'Continue with Google'}).click();
  await page.locator('#enrolled-learner-content').waitFor();
  assert.equal(await page.locator('#psn-global-nav').isVisible(),true);
  assert.equal(catalogueRequests,1,'same document does not duplicate Hub initialization');
  await page.getByRole('button',{name:'Sign out',exact:true}).first().click();
  await page.getByRole('heading',{name:'Sign in to your portal'}).waitFor();
  await none();
  await page.locator('#login-email').fill('learner@example.invalid');
  await page.locator('#login-password').fill('example-testing-password');
  await page.getByRole('button',{name:'Sign In',exact:true}).click();
  await page.locator('#enrolled-learner-content').waitFor();
  assert.deepEqual((await page.evaluate(()=>psnAuthCalls)).filter(x=>x!=='enrollment-read'),
   ['password-reset','signup','verification-email','signout','google-popup','signout','password-signin']);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Sign in to your portal'}).waitFor();
  await none();
  assert.deepEqual(unexpected,[],'no authentication, analytics or other network request left the fixture');
  assert.deepEqual(errors,[]);
  console.log(`PASS ${width}px actual portal UI with locally stubbed SDK: signup, verification, recovery, enrollment and no pre-enrollment catalogue, deep link, Google/password, sign-out, reload.`);
  await context.close();
 }
}

async function main(){
 audit();
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',e=>e?reject(e):resolve()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // No real authentication, Firebase calls or personal data are used in CI.
  await page.route('**/portal/app.js*',route=>route.fulfill({status:200,contentType:'application/javascript',body:'/* local anonymous sign-in visual audit; no backend code executed */'}));
  const base='http://127.0.0.1:'+server.address().port+'/';
  await page.goto(base+'portal/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.getElementById('psn-global-nav')&&window.PSNWorkspaceTabs);
  assert.equal(await page.locator('#auth-screen').isVisible(),true);
  assert.equal(await page.locator('#panel-login').isVisible(),true);
  assert.equal(await page.locator('#login-form').isVisible(),true);
  assert.equal(await page.locator('#dashboard-screen').isHidden(),true);
  assert.equal(await page.locator('#admin-screen').isHidden(),true);
  assert.equal(await page.locator('#psn-global-nav').isHidden(),true,'top unit/resource navbar must be invisible to anonymous arrival');
  assert.equal(await page.locator('#psn-resource-drawer').isHidden(),true,'resource drawer must not be available before verified UI session');
  assert.equal(await page.locator('#psn-workspace-nav').isHidden(),true,'private dashboard tabs hidden');
  assert.equal(await page.locator('.topbar .header-link').count(),0,'no topbar educational links in the entry markup');
  assert.equal(await page.locator('.public-demo,.auth-layout [data-psn-lab-discovery]').count(),0,'no signed-out learning promos in markup');
  assert.equal(await page.locator('.auth-card .privacy-inline-note a').first().isVisible(),true);
  await page.screenshot({path:path.join(output,'anonymous-sign-in-desktop.png'),fullPage:false});
  await page.setViewportSize({width:390,height:844});
  const dims=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);
  assert.ok(dims[1]<=dims[0]+2,'anonymous sign-in page overflows mobile');
  assert.equal(await page.locator('#psn-global-nav').isHidden(),true);
  await page.screenshot({path:path.join(output,'anonymous-sign-in-mobile.png'),fullPage:false});
  await page.setViewportSize({width:1280,height:900});
  // Synthetic DOM-only learner screen; production only sets this class after
  // verified email/profile/token checks in portal/app.js, which we inspect above.
  await page.evaluate(()=>{
   document.getElementById('auth-screen').hidden=true;
   document.getElementById('dashboard-screen').hidden=false;
   document.body.classList.add('psn-portal-access-approved');
   document.getElementById('enrolled-learner-content').hidden=true;
   document.getElementById('enrollment-gate').hidden=false;
  });
  assert.equal(await page.locator('#psn-global-nav').isHidden(),true,'verified but unenrolled account must not see shared learning menu');
  assert.equal(await page.locator('#psn-workspace-nav [data-enrolled-navigation]:visible').count(),0);
  await page.evaluate(()=>{
   document.getElementById('enrolled-learner-content').hidden=false;
   document.body.classList.add('psn-portal-enrollment-approved');
   document.getElementById('enrollment-gate').hidden=true;
  });
  assert.equal(await page.locator('#psn-global-nav').isVisible(),true,'navbar should show in the signed-in workspace view');
  assert.equal(await page.locator('#psn-workspace-nav').isHidden(),true,'compact enrolled menu replaces duplicate workspace tabs');
  await page.screenshot({path:path.join(output,'synthetic-signed-in-navigation.png'),fullPage:false});
  await page.locator('#psn-global-nav .psn-nav-menu-button').click();
  assert.equal(await page.locator('#psn-resource-drawer').isVisible(),true);
  assert.deepEqual(await page.locator('#psn-resource-drawer [aria-label="Primary learning destinations"] a').allTextContents(),['Dashboard','Learning Hub','My Progress','Simulations','Numerical Laboratory','Build a Test','Revision and Challenges']);
  const wasOpen=await page.locator('#psn-global-nav .psn-nav-menu-button').getAttribute('aria-expanded');
  assert.equal(wasOpen,'true');
  await page.evaluate(()=>{
   document.body.classList.remove('psn-portal-access-approved','psn-portal-enrollment-approved');
   document.getElementById('dashboard-screen').hidden=true;
   document.getElementById('auth-screen').hidden=false;
   document.dispatchEvent(new Event('psn-portal-shell-closed'));
  });
  assert.equal(await page.locator('#psn-global-nav').isHidden(),true);
  assert.equal(await page.locator('#psn-resource-drawer').isHidden(),true);
  assert.equal(await page.locator('#psn-global-nav .psn-nav-menu-button').getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('#auth-screen').isVisible(),true);
  assert.equal(await page.evaluate(()=>document.body.style.overflow),'','drawer scroll lock not removed at logout');
  // A public static HTML file is still publicly reachable by direct URL!
  // This is intentional: test does NOT claim server-side protected delivery.
  await page.goto(base+'portal/simulations.html',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelectorAll('#cards .card').length===31);
  assert.equal(await page.locator('#psn-global-nav').isVisible(),true,'public simulation pages remain public in this phase');
  assert.deepEqual(errors,[]);
  await testRealAccountHandlers(browser,base);
  console.log('PASS V69 real Chromium: anonymous sign-in only, nav/links hidden, signed-in presentation, signout closes drawer, 390px mobile and public-file limitation visible');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(e=>{console.error('FAIL V69',e);server.close();process.exitCode=1});
