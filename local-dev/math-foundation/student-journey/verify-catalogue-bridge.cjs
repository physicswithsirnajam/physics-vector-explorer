const {chromium}=require('playwright');
const {strict:a}=require('node:assert');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const target=require('./browser-target.cjs');
require('./catalogue-fixture.js');
const paths=PsnJourneyCatalogue.routes;
const candidates=new Set(Object.values(paths).flatMap(Object.values));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const width of [320,1280]){
   const c=await browser.newContext({viewport:{width,height:900},offline:true,reducedMotion:'reduce'});
   const page=await c.newPage(),unexpected=[],errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await target.setup(c,page);
   const origin=new URL(target.url()).origin;
   await c.route('**/*',async r=>{
    const u=new URL(r.request().url());
    const key=u.pathname+u.search;
    if(u.origin===origin&&candidates.has(key)&&r.request().isNavigationRequest()){
     const file=join(process.env.PSN_SITE,u.pathname,u.pathname.endsWith('/')?'index.html':'');
     return r.fulfill({status:200,contentType:'text/html',body:readFileSync(file),headers:{'Content-Security-Policy':"default-src 'none'"}});
    }
    if(u.origin===origin&&(u.pathname.includes('/student-journey/')||u.pathname.endsWith('/physics-with-sir-najam-logo.png'))) return r.fallback();
    unexpected.push(u.href);return r.abort('blockedbyclient');
   });
   for(const [key,routes] of Object.entries(paths)){
    await page.goto(target.url()+'#desk/'+key);
    const nav=page.getByRole('navigation',{name:'Published learning resources'});
    await nav.waitFor();
    a.equal(await nav.getByRole('link').count(),3);
    a.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    for (const [name,route] of Object.entries(routes)){
     const link=nav.locator('a[href="'+route+'"]');
     await link.focus();
     a.equal(await link.evaluate(l=>document.activeElement===l),true);
     await Promise.all([page.waitForURL(origin+route),page.keyboard.press('Enter')]);
     a.ok((await page.title()).length>0);
     await page.goBack();
     await nav.waitFor();
     a.match(page.url(),new RegExp('#desk/'+key+'$'));
     console.log(width,key,name,route,'keyboard travel and return PASS');
    }
   }
   await page.goto(target.url()+'#desk/unknown');
   a.equal(await page.getByRole('navigation',{name:'Published learning resources'}).count(),0);
   a.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
   a.deepEqual(unexpected,[]);a.deepEqual(errors,[]);
   await c.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
