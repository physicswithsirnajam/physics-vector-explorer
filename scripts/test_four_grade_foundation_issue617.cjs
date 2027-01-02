#!/usr/bin/env node
'use strict';
/* Actual portal entrypoint with local synthetic Firebase SDK. No production access or claims. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.env.PSN_FOUNDATION_SITE||path.join(__dirname,'..'));
const mimes={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);res.end();return;}
 if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.writeHead(200,{'Content-Type':mimes[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);}catch{res.writeHead(404);res.end();}
});
const SDK={
'firebase-app.js':'export const initializeApp=config=>({config}); export const getApps=()=>[{}]; export const getApp=()=>({});',
'firebase-auth.js':`
 const account=(e,v)=>({uid:'synthetic-issue617',email:e,emailVerified:v,getIdToken:async()=>'',getIdTokenResult:async()=>({claims:{}})});
 export const getAuth=()=>({currentUser:null});
 export const GoogleAuthProvider=class {};
 const change=(a,u)=>{a.currentUser=u;a.listener(u);return {user:u}};
 export const onAuthStateChanged=(a,l)=>{a.listener=l;change(a,null)};
 export const signInWithEmailAndPassword=async(a,e)=>change(a,account(e,true));
 export const signInWithPopup=async(a)=>change(a,account('learner@example.invalid',true));
 export const createUserWithEmailAndPassword=async(a,e)=>change(a,account(e,false));
 export const sendEmailVerification=async()=>{};export const sendPasswordResetEmail=async()=>{};export const updateProfile=async(u,p)=>Object.assign(u,p);export const reload=async u=>{u.emailVerified=true};export const signOut=async a=>change(a,null);
`,
'firebase-firestore.js':`
 export const getFirestore=()=>({}); export const doc=(db,kind,uid)=>({kind,uid});export const collection=()=>({});export const query=()=>({});export const orderBy=()=>({});export const limit=()=>({});export const startAfter=()=>({});export const serverTimestamp=()=>0;export const getDocs=async()=>({size:0,docs:[]});
 const snap=data=>({exists:()=>!!data,data:()=>data});export const getDoc=async ref=>snap(ref.kind==='users'?{displayName:'Synthetic learner'}:null);
 let enrollment=null;
 export const setDoc=async(ref,value)=>{if(ref.kind==='academicEnrollments'){if(enrollment)throw Error('create only');if(![9,10,11,12].includes(value.grade))throw Error('bad grade');enrollment=value;window.issue617Enrollment=value;}};
 export const getDocFromServer=async ref=>snap(ref.kind==='academicEnrollments'?enrollment:null);
`};
(async()=>{
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'portal/learning-catalog.json')));
 const expected={9:[1,9,9],10:[10,21,12],11:[1,14,14],12:[15,26,12]};let assertions=0;
 assert.deepEqual(catalog.grades.map(x=>x.grade).sort((a,b)=>a-b),[9,10,11,12]);assertions++;
 for(const g of catalog.grades){const [first,last,count]=expected[g.grade];assert.equal(g.units.length,count);assert.equal(g.units[0].unit,first);assert.equal(g.units.at(-1).unit,last);assert.equal(new Set(g.units.map(x=>x.gradeUnitId)).size,count);assertions+=4;}
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true,executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
 for(const grade of [9,10,11,12]){
  for(const width of [390,1280]){
   const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
   const page=await ctx.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
   await ctx.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.hostname==='www.gstatic.com'){const stub=SDK[path.basename(u.pathname)];if(stub)return route.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:stub});}
    if(u.pathname.endsWith('/recaptcha-enterprise-v100m.mjs'))return route.fulfill({contentType:'application/javascript',body:'export const initializeAppCheckBeforeServices=async()=>null;'});
    if(u.origin!==new URL(base).origin){external.push(u.origin);return route.abort();}
    return route.continue();
   });
   // Mismatching URL grade never grants access.
   await page.goto(base+'portal/?grade='+ (grade===11?9:11)+'&unit=14#learning-hub');
   await page.locator('#panel-login').waitFor();
   assert.equal(await page.locator('#grade-unit-framework').isHidden(),true);assert.equal(await page.locator('#psn-global-nav').isHidden(),true);assertions+=2;
   await page.locator('#login-email').fill('learner@example.invalid');await page.locator('#login-password').fill('synthetic-only-password');await page.getByRole('button',{name:'Sign In',exact:true}).click();
   await page.getByText(/No current grade enrollment yet/).waitFor();
   assert.equal(await page.locator('#grade-unit-framework').isHidden(),true);assert.equal(await page.locator('#psn-global-nav').isHidden(),true);assertions+=2;
   assert.deepEqual(await page.locator('#enrollment-grade option:not([disabled])').evaluateAll(xs=>xs.map(x=>x.value)),['9','10','11','12']);assertions++;
   await page.locator('#enrollment-grade').selectOption(String(grade));await page.locator('#enrollment-submit').click();
   await page.locator('#grade-unit-framework').waitFor({state:'visible',timeout:15000});
   assert.equal(await page.evaluate(()=>window.issue617Enrollment.grade),grade);assert.equal(await page.locator('body').getAttribute('data-psn-enrolled-grade'),String(grade));assertions+=2;
   const expectedUnits=catalog.grades.find(g=>g.grade===grade).units;
   assert.deepEqual(await page.locator('#psn-grade-unit-select option').evaluateAll(xs=>xs.map(x=>x.textContent)),expectedUnits.map(u=>'Unit '+u.unit+' — '+u.title));assertions++;
   assert.equal(await page.locator('#psn-grade-unit-select').inputValue(),String(expectedUnits[0].unit),'foreign URL did not select a foreign grade');assertions++;
   for(const u of expectedUnits){await page.locator('#psn-grade-unit-select').selectOption(String(u.unit));assert.equal(await page.locator('#psn-grade-unit-desk').getAttribute('data-grade-unit-id'),u.gradeUnitId);
    assert.deepEqual(await page.locator('#psn-grade-unit-desk [data-section]').evaluateAll(xs=>xs.map(x=>x.dataset.section)),['learn','solve','explore','practise','revise']);
    assert.equal(await page.locator('#psn-grade-unit-desk [data-slot-id]').count(),32);
    const coming=page.locator('#psn-grade-unit-desk .psn-grade-slot').filter({has:page.locator('[data-status="coming-soon"]')});
    assert.equal(await coming.locator('a').count(),0,'not published slots never link');
    if(grade!==11)assert.equal(await page.locator('#psn-grade-unit-desk a').count(),0);
    else if(u.unit>=11)assert.ok(await page.locator('#psn-grade-unit-desk a[href*="protected=cohorts-v2"]').count()>0);
    assertions+=5;
   }
   await page.getByRole('button',{name:'Open unit resources menu'}).click();
   await page.locator('#psn-resource-drawer').waitFor();
   if(grade!==11){assert.equal(await page.locator('[data-psn-global-destination="builder"]:visible').count(),0);assert.equal(await page.locator('#hub-main').isHidden(),true);assert.equal(await page.locator('#protected-cohort-card').isVisible(),false);assertions+=3;}
   await page.keyboard.press('Escape');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'responsive page does not overflow');assertions++;
   await page.getByRole('button',{name:'Sign out',exact:true}).first().click();await page.locator('#panel-login').waitFor();
   assert.equal(await page.locator('#grade-unit-framework').isHidden(),true);assert.equal(await page.locator('#psn-global-nav').isHidden(),true);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assertions+=4;
   console.log('PASS ordinary synthetic SDK UI',grade,width,'units',expectedUnits.length);await ctx.close();
  }
 }
 console.log('PASS total assertions:',assertions);
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
