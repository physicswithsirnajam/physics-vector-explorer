const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const site=process.env.PSN_BASELINE_SITE, candidate=process.env.PSN_CANDIDATE, evidence=process.env.PSN_EVIDENCE;
for(const [label,dir] of Object.entries({site,candidate,evidence})) assert.ok(dir&&path.isAbsolute(dir), 'Missing absolute directory: '+label);
const writes=[];
const overlay=new Set(['/portal/index.html','/shared/navigation.js','/shared/navigation.css']);
const server=http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname;
 if(file.endsWith('/'))file+='index.html';
 try{const body=fs.readFileSync(path.join(overlay.has(file)?candidate:site,file));res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',png:'image/png',svg:'image/svg+xml'})[file.split('.').at(-1)]||'application/octet-stream');res.end(body);}
 catch{res.writeHead(404);res.end();}
});
const contextStub=(state,source)=>{
 if(source==='firebase-app')return 'export const initializeApp=()=>({});';
 if(source==='firebase-auth')return `
 let listener;const user={uid:'fixture',email:'fictional@example.invalid',displayName:'Fictional learner',emailVerified:true,getIdTokenResult:async()=>({claims:{}})};
 const auth={currentUser:${state==='signed-out'?'null':'user'}};
 export const getAuth=()=>auth,onAuthStateChanged=(a,cb)=>{listener=cb;queueMicrotask(()=>cb(a.currentUser));};
 export const signOut=async()=>{auth.currentUser=null;listener(null);};
 export const GoogleAuthProvider=class{},signInWithPopup=()=>{},createUserWithEmailAndPassword=()=>{},signInWithEmailAndPassword=()=>{},sendEmailVerification=()=>{},sendPasswordResetEmail=()=>{},updateProfile=()=>{},reload=()=>{};`;
 if(source==='firebase-firestore')return `
 export const getFirestore=()=>({}),doc=(...p)=>p,getDoc=async()=>({exists:()=>true,data:()=>({displayName:'Fictional learner'})});
 export const getDocFromServer=async()=>({exists:()=>${state==='enrolled'},data:()=>({uid:'fixture',grade:11,board:'fbise',status:'active',type:'independent'})});
 export const setDoc=()=>{throw Error('No test writes')},getDocs=async()=>({docs:[],empty:true}),serverTimestamp=()=>null,collection=()=>null,query=()=>null,orderBy=()=>null,limit=()=>null,startAfter=()=>null;`;
 return 'export const initializeAppCheck=()=>({}),ReCaptchaEnterpriseProvider=class{};';
};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
 for(const state of ['signed-out','no-enrollment','enrolled']){
 for(const width of [320,1280]){
  const page=await browser.newPage({viewport:{width,height:820}});page.setDefaultTimeout(3500);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin===base)return route.continue();
   const sdk=/^\/firebasejs\/13\.1\.0\/(firebase-[a-z-]+)\.js$/.exec(url.pathname);
   if(url.hostname==='www.gstatic.com'&&sdk)return route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:contextStub(state,sdk[1])});
   if(route.request().method()!=='GET')writes.push(url.pathname);
   return route.abort();
  });
  await page.goto(base+'/portal/'); const trigger=page.getByRole('button',{name:'Open unit resources menu'}),drawer=page.locator('#psn-resource-drawer');
  if(state==='signed-out'){
   await page.locator('#login-form').waitFor({state:'visible'});assert.equal(await trigger.isVisible(),false);
  }else if(state==='no-enrollment'){
   await page.locator('#enrollment-gate').waitFor({state:'visible'});assert.equal(await trigger.isVisible(),false);
  }else{
   await trigger.waitFor({state:'visible'});
   assert.equal(await page.locator('#psn-workspace-nav').isVisible(),false);
   await trigger.press('Enter');
   assert.deepEqual(await drawer.locator('nav[aria-label="Primary learning destinations"] a').allTextContents(),['Dashboard','Learning Hub','My Progress','Simulations','Numerical Laboratory','Build a Test','Revision and Challenges']);
   await page.screenshot({path:path.join(evidence,'workspace-primary-'+width+'.png')});
   assert.equal(await drawer.locator('.psn-workspace-unit-browser').getAttribute('open'),null);
   await page.screenshot({path:path.join(evidence,'Actual-Primary-'+width+'.png')});
   await drawer.getByText('Browse Units',{exact:true}).press('Enter');
   await drawer.locator('details[data-psn-unit="10"]').waitFor({state:'visible'});
   assert.equal(await drawer.locator('details[data-psn-unit]').count(),10);
   const u8=drawer.locator('details[data-psn-unit="8"]');
   await u8.locator(':scope > summary').press('Enter');
   await u8.getByText('03 · Practise',{exact:false}).press('Enter');
   const selfchecks=u8.getByRole('link',{name:'Four ungraded independent self-check sets',exact:true});
   assert.equal(await selfchecks.isVisible(),true);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.screenshot({path:path.join(evidence,'Actual-Unit-Navigation-'+width+'.png')});
   await page.keyboard.press('Escape');await page.keyboard.press('Escape');assert.equal(await u8.getAttribute('open'),null);
   await page.keyboard.press('Escape');await page.keyboard.press('Escape');
   assert.equal(await drawer.isVisible(),false);
   await trigger.press('Enter');await drawer.getByRole('link',{name:'Revision and Challenges',exact:true}).press('Enter');
   await page.waitForFunction(()=>location.hash==='#revision-and-challenges'&&document.activeElement?.id==='revision-and-challenges');
   await trigger.press('Enter');await drawer.getByRole('link',{name:'Numerical Laboratory',exact:true}).press('Enter');
   await page.waitForURL('**/numerical-laboratory/interface/');
   await page.goBack();await trigger.waitFor({state:'visible'});
   await trigger.press('Enter');await drawer.getByText('Browse Units',{exact:true}).press('Enter');
   const u6=drawer.locator('details[data-psn-unit="6"]');await u6.locator(':scope > summary').press('Enter');await u6.getByText('01 · Learn (',{exact:false}).press('Enter');
   await u6.getByRole('link',{name:/Learning Desk \/ Overview/}).press('Enter');
   await page.waitForURL('**/portal/unit-06-learning-desk-v95a.html');
   await page.goBack();await trigger.waitFor({state:'visible'});
   await page.locator('#signout').click();await page.locator('#login-form').waitFor({state:'visible'});
   assert.equal(await trigger.isVisible(),false);assert.equal(await drawer.isVisible(),false);
  }
  assert.deepEqual(errors,[]);
  console.log(state+' '+width+' actual portal route and synthetic SDK gates passed');
  await page.close();
 }}
 assert.deepEqual(writes,[]);
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
