'use strict';
const assert=require('node:assert/strict'),path=require('node:path'), {chromium}=require('playwright');
const groups=[
 ['pv','unit-08-lab-pv-paths.html','',/750\s+1,575\s+2,325/,'#p2','200',/600\s+1,200\s+1,800/],
 ['gas','unit-08-lab-gas-energy.html','gas',/Pressure:\s+149\.223 kPa/,'#T','400',/192\.545 kPa/],
 ['transfer','unit-08-lab-gas-energy.html','stir',/Internal-energy change:\s+-680 J/,'#stirIn','1200',/Internal-energy change:\s+220 J/],
 ['engine','unit-08-lab-thermal-cycles.html','engine',/Work out\s+350 J/,'#f-heatInJ','1000',/Work out\s+400 J/],
 ['cop','unit-08-lab-thermal-cycles.html','refrigerator',/Cooling COP\s+4\s+Heating COP\s+5/,'#f-workInJ','100',/Heat delivered\s+500 J/],
 ['entropy','unit-08-lab-thermal-cycles.html','isothermal',/Sample entropy change\s+-1\.5 J\/K/,'#f-heatIntoSystemJ','480',/1\.5 J\/K/],
 ['extra','unit-08-lab-thermal-cycles.html','sensible',/Sample entropy change\s+-13\.674\d* J\/K/,'#f-finalK','360',/Sample entropy change\s+0 J\/K/],
];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{for(const width of [320,1280]){
  const c=await b.newContext({viewport:{width,height:880},serviceWorkers:'block',reducedMotion:'reduce'}),origin=new URL(process.env.PSN_ORIGIN);
  const off=[],err=[];await c.route('**/*',async route=>{if(new URL(route.request().url()).origin===origin.origin)return route.continue();off.push(route.request().url());return route.abort()});
  const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
  const key=async (locator,k='Enter')=>{await locator.focus();await p.keyboard.press(k);};
  const fieldType=async(field,value)=>{await field.focus();await p.keyboard.press('Control+a');await p.keyboard.type(value)};
  const visibleButton=n=>p.getByRole('button',{name:n,exact:true});
  const root=new URL('/local-dev/math-foundation/student-journey/index.html#labs/waves',origin).href;
  for(const [id,file,hash,base,field,input,changed] of groups){
   await p.goto(root);
   const grant=visibleButton('Open the synthetic enrolled workspace');
   await grant.waitFor();assert.equal(await p.locator('a:visible').count(),0);
   await key(grant);const units=p.getByLabel('Laboratory unit',{exact:true});
   await units.selectOption('8');assert.equal(await p.locator('[data-v1-published-activity]').count(),7);
   const record=p.locator('[data-v1-published-activity="lab-phys11-u08-'+id+'"]');
   if(id==='extra')assert.match(await record.innerText(),/supplementary/i);
   await key(record.locator('a'));await p.waitForURL('**/portal/unit-08-numerical-laboratory.html#'+id);
   const link=p.locator('a[href="'+file+(hash?'#'+hash:'')+'"]');await key(link);
   await p.waitForURL('**/portal/'+file+(hash?'#'+hash:''));
   const answer=p.locator(file.includes('thermal-cycles')?'#rows':'#results');
   assert.match(await answer.innerText(),base);
   const figure=p.locator('#graph');assert.equal(await figure.getAttribute('role'),'img');
   const svg=await figure.innerHTML();assert.ok(svg.length>160);
   assert.ok(await figure.getAttribute('aria-label')||await figure.getAttribute('aria-labelledby'));
   if(id!=='pv'){
    const review=p.getByRole('complementary',{name:'Laboratory review tools'});
    await key(review.getByText('Show step-by-step hints',{exact:true}),'Space');
    assert.match(await review.innerText(),/Common mistake/);
    if(id==='extra')assert.match(await review.innerText(),/Supplementary only/);
    if(process.env.PSN_FIXED&&width===320){
     const zoom=visibleButton('Enlarge graph labels');await key(zoom);
     const large=p.getByRole('region',{name:/Enlarged graph/});assert.equal(await large.evaluate(e=>e===document.activeElement),true);
     if(width===320){await p.keyboard.press('ArrowRight');assert.ok(await large.evaluate(e=>e.scrollLeft)>0);}
     await p.keyboard.press('Escape');assert.equal(await zoom.evaluate(e=>e===document.activeElement),true);
    }
   } else {
    assert.equal(await p.locator('#cohort-worked').isVisible(),true);
   }
   await key(visibleButton('Explore'));await fieldType(p.locator(field),input);assert.match(await answer.innerText(),changed);
   if(id==='gas'){
    await key(visibleButton('Classroom view'));await fieldType(p.locator('#T'),'0');await p.getByRole('alert').waitFor();
    const review=p.locator('.psn-private-tools');
    if(process.env.PSN_FIXED){
     const jump=visibleButton('Jump to model and graph'),project=visibleButton('Classroom view'),print=visibleButton('Print model and solution');
     assert.equal(await review.isVisible(),true);
     assert.equal(await jump.isDisabled(),true);
     assert.equal(await project.isDisabled(),true);
     assert.equal(await print.isDisabled(),true);
     assert.equal(await project.getAttribute('aria-pressed'),'false');
     if(!await review.locator('details').evaluate(e=>e.open))await key(review.getByText('Show step-by-step hints',{exact:true}),'Space');
     assert.match(await review.innerText(),/absolute temperature/i);
    }else assert.equal(await review.isVisible(),false);
    await fieldType(p.locator('#T'),'400');
    assert.equal(await visibleButton('Jump to model and graph').isEnabled(),true);
   }
   await key(visibleButton('Learn'));assert.match(await answer.innerText(),base);assert.equal(await figure.innerHTML(),svg);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
   if(process.env.PSN_EVIDENCE){
    const art=p.locator(id==='pv'?'#graph':'.psn-private-model');
    await art.screenshot({path:path.join(process.env.PSN_EVIDENCE,id+'-'+width+'.png')});
   }
   await key(p.getByRole('link',{name:/Back to Unit 8 Numerical Laboratory/}));await p.waitForURL('**/portal/unit-08-numerical-laboratory.html');
   console.log(width+'px '+id+' PASS: account guard→catalogue→canonical anchor→exact model; original and changed numerical value, graph/accessible text, keyboard Learn restoration, return'+(id==='gas'?(process.env.PSN_FIXED?'; invalid data keeps hints accessible and disables unavailable actions':' ; defect reproduced: invalid data hides hints and all actions'):''));
  }
  assert.deepEqual(err,[]);assert.deepEqual(off,[]);assert.deepEqual(await c.cookies(),[]);
  await c.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
