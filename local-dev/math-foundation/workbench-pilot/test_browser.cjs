const {chromium}=require('playwright'),assert=require('node:assert/strict'),{resolve}=require('node:path'),{pathToFileURL}=require('node:url');
const root=pathToFileURL(resolve(process.argv[2])+'/').href;
const evidence=resolve(process.argv[3]);
const cases=[
 ['unit-07-numerical-laboratory.html','unit-07-lab-stress-energy.html',/5 J/],
 ['unit-07-numerical-laboratory.html','unit-07-lab-two-wires.html',/0.00825 J/],
 ['unit-09-numerical-laboratory.html','unit-09-lab-beats-and-analyzer.html#beats',/Counted peaks\s+9/],
 ['unit-09-numerical-laboratory.html','unit-09-lab-beats-and-analyzer.html#analyzer',/60 °/]
];
(async()=>{const browser=await chromium.launch({executablePath:process.env.PSN_CHROME,args:['--no-sandbox','--disable-gpu']});try{
 for(const width of [320,1280]){
  const context=await browser.newContext({viewport:{width,height:width===320?900:720},offline:true}),p=await context.newPage();
  const errors=[],requests=[];p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  for(let i=0;i<cases.length;i++){
   const [hub,route,answer]=cases[i];await p.goto(root+'portal/'+hub);await p.locator('a[href="'+route+'"]').first().click();
   assert(p.url().endsWith(route),p.url());assert.match(await p.locator('#results').innerText(),answer);
   assert(await p.locator('#source').getAttribute('href').then(s=>s.includes('-classic.html')));
   assert(await p.locator('#substitution .m-fraction').first().evaluate(e=>getComputedStyle(e.querySelector('.m-den')).borderTopWidth!=='0px'));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const classic=await p.locator('#source').getAttribute('href');await p.locator('#source').click();assert(p.url().endsWith(classic.slice(2)));
   await p.goBack();assert(p.url().endsWith(route));
   if(width===1280&&(i===0||i===3)){
    await p.locator('#explore').click();await p.locator('#project').click();
    const boxes=await p.evaluate(()=>['name','controls','substitution','results','diagram','graph'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return[r.top,r.bottom,innerHeight]}));
    assert(boxes.every(([t,b,h])=>t>=0&&b<=h),JSON.stringify(boxes));
    await p.screenshot({path:evidence+'/canonical-projector-'+i+'.png'});
    await p.keyboard.press('Escape');await p.locator('#learn').click();await p.emulateMedia({media:'print'});
    assert.equal(await p.locator('.psn-print-watermark').evaluate(e=>getComputedStyle(e).display),'flex');await p.pdf({path:evidence+'/canonical-print-'+i+'.pdf',preferCSSPageSize:true,printBackground:true});
    await p.emulateMedia({media:'screen'});
   }
   if(width===320&&i===3)await p.locator('#substitution').screenshot({path:evidence+'/canonical-radical-mobile.png'});
   await p.locator('#return').click();assert.equal(await p.locator('#cards article').count(),4);
  }
  await p.goto(root+'portal/unit-09-lab-beats-and-analyzer.html#analyzer');
  await p.locator('#explore').click();
  await p.locator('#field-input').fill('96.25');assert.equal(await p.locator('#range-input').inputValue(),'96.25');
  await p.locator('#field-output').fill('24.125');assert.equal(await p.locator('#range-output').inputValue(),'24.125');
  await p.locator('#field-direction').selectOption('forward');await p.locator('#field-angle').fill('45.5');
  assert.equal(await p.locator('#range-angle').inputValue(),'45.5');
  await p.locator('#range-angle').focus();await p.keyboard.press('ArrowRight');
  assert.equal(await p.locator('#range-angle').inputValue(),await p.locator('#field-angle').inputValue());
  assert(Number(await p.locator('#field-angle').inputValue())>45.5);
  await p.locator('#field-angle').fill('90');
  assert.equal(await p.locator('#diagram [data-extinction]').count(),1);
  await p.goto(root+'portal/unit-09-lab-beats-and-analyzer.html#beats');await p.locator('#explore').click();await p.getByRole('button',{name:'Partial last cycle'}).click();assert.match(await p.locator('#results').innerText(),/Counted peaks\s+8/);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('PASS '+width+'px four unchanged direct canonical routes; classic links, mobile no overflow, math geometry, exact variant models, no remote requests');
  await context.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
