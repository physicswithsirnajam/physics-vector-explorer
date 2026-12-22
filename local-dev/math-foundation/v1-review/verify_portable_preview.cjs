'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const csv=require('node:fs').readFileSync(process.argv[2],'utf8');
const out=process.argv[3];
const routes=csv.trim().split(/\r?\n/).slice(1).map(row=>{const found=row.match(/(?:^|,)(?:")(numerical-laboratory\/[^"]+|portal\/[^"]+)"|(?:^|,)(numerical-laboratory\/[^,]+|portal\/[^,]+)/);assert.ok(found,row.slice(0,100));return [row.split(',')[0],found[1]||found[2]];});
assert.equal(routes.length,112);assert.equal(new Set(routes.map(r=>r[0])).size,112);
const origin=new URL(process.env.PSN_V1_ORIGIN).origin;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
  const results=[];
  await Promise.all([0,1,2,3].map(async n=>{
   const p=await browser.newPage({viewport:{width:1280,height:850}});
   await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   for(const [id,path] of routes.filter((_,i)=>i%4===n)){
    const u=new URL(path.replace(/^\//,''),origin+'/');if(u.hash)u.searchParams.set('v1check',id); const r=await p.goto(u.href,{waitUntil:'domcontentloaded'});assert.equal(r?.status(),200,id+' '+u.href);
    if(u.pathname==='/numerical-laboratory/interface/'){
     try{await p.locator('button[data-activity="'+id+'"][aria-current=true]').waitFor({timeout:4500,state:'attached'});}
     catch(e){throw new Error(id+' '+p.url()+' '+await p.locator('h2').allTextContents(),{cause:e});}
     assert.equal(await p.locator('#result').count(),1,id);
    }else if(u.pathname.endsWith('/unit-08-numerical-laboratory.html')){
     const section=p.locator(u.hash);assert.equal(await section.count(),1,id);
     const href=await section.locator('a[href]').first().getAttribute('href');
     const target=new URL(href,u);assert.equal(target.origin,origin,id);
     const artifact=await p.request.get(target.href);assert.equal(artifact.status(),200,id);
    }else{
     assert.ok((await p.locator('h1').first().textContent()).trim(),id);
     if(u.hash)assert.equal(new URL(p.url()).hash,u.hash,id);
    }
    results.push({id,path});
   }
   await p.close();
  }));
  assert.equal(results.length,112);
  for(const width of [320,1280]){
   const p=await browser.newPage({viewport:{width,height:width===320?760:900}});
   const off=[];
   await p.route('**/*',r=>{const u=new URL(r.request().url()); if(u.origin!==origin){off.push(u.href);return r.abort()}return r.continue()});
   await p.goto(origin+'/portal/');await p.locator('body.psn-portal-enrollment-approved').waitFor();
   const links=p.locator('[data-psn-session-pathway="dashboard"]');
   await links.waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await p.screenshot({path:out+'/dashboard-'+width+'.png'});
   assert.equal(await p.evaluate(()=>Object.keys(localStorage).length+Object.keys(sessionStorage).length),0);
   assert.deepEqual(off,[], 'Enrolled packaged workspace should initiate no off-origin request');
   await p.close();
  }
  console.log(JSON.stringify({routes:results.sort((a,b)=>a.id.localeCompare(b.id)),workspaceWidths:[320,1280]}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
