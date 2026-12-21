'use strict';
const {chromium}=require('playwright'),a=require('node:assert/strict');
(async()=>{
 const origin=new URL(process.env.PSN_V1_ORIGIN);
 a.equal(origin.hostname,'127.0.0.1');
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
  const catalog=await fetch(new URL('/portal/learning-catalog.json',origin)).then(r=>r.json());
  const grade=catalog.grades.find(g=>g.grade===11);
  const records=new Map(catalog.resources.map(r=>[r.id,r]));
  const routes=grade.units.filter(u=>u.unit<=10).flatMap(u=>{
   const n=u.unit;
   const lab=records.get('numerical-lab-unit'+n);
   a.ok(lab?.public&&!lab.external);
   return [[n,'desk',u.landingHref],[n,'lab',lab.href]];
  });
  a.equal(routes.length,20);
  const results=[];
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:800}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>new URL(r.request().url()).origin===origin.origin?r.continue():r.abort());
   for(const [unit,scope,path] of routes){
    const addr=new URL(path,new URL('/portal/',origin));
    a.equal((await page.goto(addr.href)).status(),200);
    const menu=page.locator('#psn-global-nav .psn-nav-menu-button');
    await menu.press('Enter');
    const drawer=page.locator('#psn-resource-drawer');
    a.equal(await drawer.getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').count(),7);
    await drawer.getByText('Browse Units',{exact:true}).first().press('Enter');
    const active=drawer.locator('[data-psn-unit="'+unit+'"]');
    await active.waitFor({state:'visible'});
    a.equal(await active.getAttribute('open'),'');
    a.equal(await drawer.locator('a[href*="protected-lesson.html"]').count(),0);
    a.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,addr.href);
    await page.keyboard.press('Escape');await page.keyboard.press('Escape');
    await drawer.waitFor({state:'hidden'});
    a.ok(await menu.evaluate(el=>el===document.activeElement));
    a.ok(await page.locator('script[src*="sitewide-science-print-v112.js"]').count()<=1,addr.href);
    results.push({width,unit,scope,path:addr.pathname+addr.search});
   }
   a.deepEqual(errors,[]);await page.close();
  }
  console.log(JSON.stringify({total:results.length,results}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
