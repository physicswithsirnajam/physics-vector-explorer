'use strict';
const assert=require('node:assert/strict');
const {chromium,expect}=require('playwright/test');
const {createServer}=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=fs.realpathSync(process.argv[2]);
const approvedParent=fs.readFileSync(process.argv[3]);
const {readApprovedRuntime}=require('../local-dev/math-foundation/unit6-successor/retained-prefix.cjs');
const candidate=process.argv.includes('--candidate');
const variants=process.argv.includes('--variants');
const methods=require('../local-dev/math-foundation/unit6-review/method-physics.js');
const old=readApprovedRuntime(approvedParent,false);
const expectedDirs=['/numerical-laboratory/','/portal/','/shared/'];
const mime={'.json':'application/json','.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const restricted=[
 'question-bank/grade-11/unit-05-v50-16-teacher-key.json','question-bank/grade-11/unit-05-v51-16-teacher-key-b.json',
 'question-bank/grade-11/unit-05-v52-descriptive-teacher-key.json','portal/unit-05-mcq-key.html','portal/unit-05-mcq-key.js',
 'portal/unit-05-mcq-set-b-key.html','portal/unit-05-mcq-set-b-key.js','portal/unit-05-descriptive-teacher.html',
 'portal/unit-05-descriptive-teacher.js','portal/unit-05-projector-discussion.html','portal/unit-05-projector-discussion-v53.js',
 'portal/unit-05-projector-discussion-v53.css','portal/unit-07-original-exercise-teacher-worklist-v218.html'];
const denied=[...restricted,'portal/unit-06-private-review.html','numerical-laboratory/interface/unit6-review-overlay.js'];
let port;
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.headers.host!=='127.0.0.1:'+port)return res.writeHead(400).end();
 try {
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.lstatSync(file,{throwIfNoEntry:false})?.isFile()||fs.realpathSync(file)!==file)
   return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Robots-Tag':'noindex,nofollow',
    'Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'});
  fs.createReadStream(file).pipe(res);
 } catch {res.writeHead(400).end()}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 port=server.address().port;
 const base='http://127.0.0.1:'+port+'/';
 const lab=base+'numerical-laboratory/interface/';
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  const page=await browser.newPage({viewport:{width:390,height:840},serviceWorkers:'block'});
  const errors=[], assetErrors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{if(r.status()>=400&&expectedDirs.some(d=>new URL(r.url()).pathname.startsWith(d)))assetErrors.push(r.url())});
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await page.goto(lab);
  const records=await page.evaluate(()=>LabCatalogue.records);
  assert.equal(records.length,candidate?88:81);
  assert.deepEqual(records.slice(0,81),old);
  const counts=Object.fromEntries([...new Set(records.map(r=>r.unit))].map(u=>[u,records.filter(r=>r.unit===u).length]));
  assert.deepEqual(counts,{'Unit 1':15,'Unit 2':11,'Unit 3':18,'Unit 4':25,'Unit 5':12,...(candidate?{'Unit 6':7}:{})});
  for(const file of denied){const response=await page.request.get(base+file);assert.equal(response.status(),404,file);}
  if(candidate){
   const unit=base+'portal/unit-06-learning-desk-v95a.html',desk=base+'portal/unit-06-numerical-laboratory.html';
   await page.goto(unit);
   const link=page.locator('a[href$="unit-06-numerical-laboratory.html"]');
   assert.ok(await link.count()>=1,'Unit 6 learning desk has no Lab link');
   await page.goto(desk);
   const deskIds=await page.locator('a[href*="#lab-phys11-u06-"]').evaluateAll(a=>a.map(x=>new URL(x.href).hash.slice(1)));
   assert.deepEqual(deskIds.slice().sort(),records.slice(81).map(r=>r.id).sort());
   const supplements=page.getByRole('navigation',{name:/supplement/i});
   await expect(supplements).toHaveCount(1);
   assert.deepEqual(await supplements.getByRole('link').evaluateAll(a=>a.map(x=>new URL(x.href).hash.slice(1)).sort()),
     ['lab-phys11-u06-pr02-v2','lab-phys11-u06-pr04-d1']);
   if(variants){
    const panel=page.locator('[data-unit6-variants]');
    await expect(panel.locator('option')).toHaveCount(11);
    assert.deepEqual(await panel.locator('option').evaluateAll(o=>o.map(x=>x.value).sort()),Object.keys(methods.specs).sort());
    for(const [key,model] of Object.entries(methods.specs)){
     await page.goto(desk+'?method='+key+'#method-variants');
     await expect(panel.locator('h3').first()).toHaveText(model.title);
     const result=panel.locator('#unit6-method-output dl');
     await expect(result).toBeVisible();
     await expect(panel.getByRole('img')).toHaveCount(['panel-force','paired-streams','inverse-density'].includes(key)?2:1);
     await expect(panel.locator('figcaption').last()).toContainText('Horizontal axis:');
     await panel.getByText('Show graph values',{exact:true}).click();
     await expect(panel.getByRole('table',{name:'Calculated graph values'})).toBeVisible();
     const baseline=await result.innerText();
     const input=panel.locator('input').first();
     await expect(input).toHaveJSProperty('readOnly',true);
     await panel.getByRole('button',{name:'Explore',exact:true}).click();
     assert.equal(await panel.locator('input').evaluateAll(inputs=>inputs.every(i=>i.validity.valid)),true,key+' defaults are not on their numeric steps');
     await expect(input).toHaveJSProperty('readOnly',false);
     await input.fill('');
     await expect(panel.getByRole('alert')).not.toBeEmpty();
     await expect(result).toHaveCount(0);
     await expect(panel.getByRole('img')).toHaveCount(0);
     await input.fill(String(Number(await input.getAttribute('max'))+100));
     await expect(result).toHaveCount(0);
     await panel.getByRole('button',{name:'Reset to Learn values'}).click();
     await expect(result).toHaveText(baseline,{useInnerText:true});
     await panel.getByRole('button',{name:'Learn',exact:true}).click();
     await expect(input).toHaveJSProperty('readOnly',true);
     await page.setViewportSize({width:320,height:840});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),key+' mobile overflow');
     await page.emulateMedia({media:'print'});
     await expect(panel.locator('h3').first()).toBeVisible();
     await page.emulateMedia({media:null});
     await page.setViewportSize({width:390,height:840});
    }
    console.log('PASS 11 linked Learn/Explore method routes, guarded edits, reset, accessible plots and values, 320px and print.');
   }
  }
  for(const [index,item] of records.entries()){
   if(process.argv.includes('--new-only')&&index<81)continue;
   await page.goto(lab+'?unit='+item.unit.at(-1)+'#'+item.id);
   await expect(page.locator('#activity-title')).toHaveText(item.title);
   const result=page.locator('#result');
   const learn=(await result.innerText()).trim();
   assert.ok(learn&&learn!=='Unavailable',item.id+' Learn baseline');
   await expect(page.locator('#diagram')).toBeVisible();
   await expect(page.locator('#symbol math')).toHaveCount(1);
   if(index>=81){
    await expect(page.locator('#physical-setup desc')).not.toBeEmpty();
    await expect(page.locator('#graph')).toBeVisible();
    await expect(page.locator('#chart-summary')).not.toBeEmpty();
    await expect(page.locator('#context')).toContainText(item.source.alignment==='supplementary'?/supplement/i:/independent/i);
    await expect(page.locator('#context')).not.toContainText('End-of-unit numerical');
    await expect(page.locator('#assessment-line')).toHaveText('Ungraded Learn and Explore · Not an assessed outcome');
    const back=page.getByRole('link',{name:'Return to Unit Learning Desk'});
    await expect(back).toHaveAttribute('href',/unit-06-numerical-laboratory\.html$/);
    assert.deepEqual(item.modes,['learn','explore']); assert.deepEqual(item.source.slo,[]);
    assert.equal(item.source.strictSummativeEligible,false);
    if(variants){
     if(process.argv.includes('--reviewed-content')&&item.id.endsWith('pr02-v2')){
      await expect(page.locator('#activity-title')).toHaveText('Pressure below a liquid surface');
     }
     const related=Object.entries(methods.specs).filter(([,m])=>item.id.split('-').at(-2)===m.model);
     const links=await page.locator('#source-line a').evaluateAll(a=>a.map(x=>new URL(x.href).searchParams.get('method')));
     assert.deepEqual(links,related.map(([key])=>key));
     if(item.id.endsWith('pr07-d1')){
      await expect(page.locator('#physical-setup desc')).toContainText('not the circular area');
      await expect(page.locator('#physical-setup')).toContainText('Liquid free surface');
     }
    }
   }
   await page.getByRole('button',{name:'Explore',exact:true}).click();
   const before=await result.innerText();
   const input=page.locator('#inputs input[type=number]').first();
   await input.fill(String(Number(await input.getAttribute('max'))+100));
   await expect(result).toHaveText('Unavailable');
   await page.locator('#reset').click();
   await expect(result).toHaveText(before,{useInnerText:true});
   if(index>=81){
    await page.setViewportSize({width:320,height:840});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),item.id+' mobile overflow');
    await page.setViewportSize({width:1440,height:900});
    await page.getByRole('button',{name:'Presentation view'}).click();
    await expect(page.locator('#diagram')).toBeVisible();
    await page.getByRole('button',{name:'Exit presentation'}).click();
    await page.emulateMedia({media:'print'});
    await expect(page.locator('#activity-title')).toBeVisible();
    await page.emulateMedia({media:null});
    await page.setViewportSize({width:390,height:840});
   }
  }
  assert.deepEqual(errors,[]);
  assert.ok(!assetErrors.some(url=>url.includes('/numerical-laboratory/')),JSON.stringify(assetErrors));
  console.log('PASS',process.argv.includes('--new-only')?7:records.length,'exact browser routes, Learn, Explore, invalid/reset, retained prefix and denied paths.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
