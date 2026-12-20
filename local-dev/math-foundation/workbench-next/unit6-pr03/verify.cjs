const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const origin='http://127.0.0.1:38167', route='/numerical-laboratory/interface/', pr='lab-phys11-u06-pr03-d1';
const type={'.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.html':'text/html'};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROME,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{for(const width of [320,1280]){
  const c=await b.newContext({viewport:{width,height:840},offline:true}),p=await c.newPage(),failed=[];
  p.on('pageerror',e=>failed.push(e.message));
  await c.route('**/*',async r=>{
   const u=new URL(r.request().url());
   const f=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname;
   if(u.origin===origin&&['/review/placement.js','/review/placement.css'].includes(f))return r.fulfill({body:fs.readFileSync(path.basename(f)),contentType:type[path.extname(f)]});
   const filename=path.join(process.env.PSN_SITE,f);
   if(u.origin!==origin||!fs.existsSync(filename)){
    if(r.request().resourceType()!=='image')failed.push(u.pathname);
    return r.abort();
   }
   return r.fulfill({body:fs.readFileSync(filename),contentType:type[path.extname(f)]||'text/plain'});
  });
  await p.goto(origin+route+'#'+pr);
  const explore=p.getByRole('button',{name:'Explore',exact:true});
  await explore.focus();await p.keyboard.press('Enter');
  const plot=p.locator('.plot.comparison'),graph=p.locator('#graph'),setup=p.locator('.setup');
  await graph.locator('title').first().waitFor({state:'attached'});
  const top=()=>plot.evaluate(e=>e.getBoundingClientRect().y+scrollY);
  const oldTop=await top();
  if(process.env.PSN_EVIDENCE)await p.locator('.workspace').screenshot({path:process.env.PSN_EVIDENCE+'/pr03-before-'+width+'.png'});
  const baseline=await p.locator('#result').innerText(), oldGraph=await graph.innerHTML();
  a.ok(baseline.trim().length>0);
  await p.addStyleTag({url:origin+'/review/placement.css'});await p.addScriptTag({url:origin+'/review/placement.js'});
  // A wrong/missing grade does not change layout.
  await p.evaluate(()=>{document.documentElement.dataset.psnPrivateEnrolledGrade='9'});
  a.equal(await setup.locator('#graph').count(),0);
  a.equal(await top(),oldTop);
  await p.evaluate(()=>{document.documentElement.dataset.psnPrivateEnrolledGrade='11'});
  await setup.locator('#graph').waitFor();
  const newTop=await top();
  a.ok(newTop<oldTop,'Place graph '+newTop+' above its old '+oldTop);
  a.equal(await p.locator('#result').innerText(),baseline);
  a.equal(await graph.innerHTML(),oldGraph);
  if(process.env.PSN_EVIDENCE)await setup.screenshot({path:process.env.PSN_EVIDENCE+'/pr03-after-'+width+'.png'});
  // Existing controls must still drive numeric output and SVG without race.
  const input=setup.locator('#inputs input[type=number]').first();
  await input.waitFor();
  const before=Number(await input.inputValue()),step=Number(await input.getAttribute('step'))||1;
  await input.focus();await p.keyboard.press('ArrowDown');
  a.ok(Number(await input.inputValue())<before);
  await p.waitForFunction(s=>document.querySelector('#result').innerText!==s,baseline);
  a.notEqual(await graph.innerHTML(),oldGraph);
  await p.evaluate(()=>dispatchEvent(new Event('beforeprint')));
  a.equal(await setup.locator('#graph').count(),0);
  await p.evaluate(()=>dispatchEvent(new Event('afterprint')));
  a.equal(await setup.locator('#graph').count(),1);
  await p.getByRole('button',{name:'Learn',exact:true}).click();
  a.equal(await setup.locator('#graph').count(),0);
  await explore.click();await setup.locator('#graph').waitFor();
  await p.evaluate(()=>{location.hash='#lab-phys11-u06-pr04-d1'});
  await setup.locator('#graph').waitFor({state:'detached'});
  a.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  a.deepEqual(failed,[]);
  console.log(width+'px baseline '+baseline+' graph y '+oldTop.toFixed(1)+' → '+newTop.toFixed(1)+': numeric/SVG unchanged by placement; keyboard input live; Learn/print/sibling original; missing grade denied');
  await c.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
