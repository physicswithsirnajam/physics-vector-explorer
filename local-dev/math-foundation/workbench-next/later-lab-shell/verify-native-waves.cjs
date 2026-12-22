'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const origin=new URL(process.env.PSN_V1_ORIGIN);
 assert.equal(origin.hostname,'127.0.0.1');
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
  for(const width of [320,1280])for(const mode of ['beats','analyzer']){
   const p=await browser.newPage({viewport:{width,height:720},reducedMotion:'reduce'});
   await p.route('**/*',r=>new URL(r.request().url()).origin===origin.origin?r.continue():r.abort());
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(new URL('/portal/unit-09-lab-beats-and-analyzer.html#'+mode,origin).href);
   const result=p.locator('#results'), words=()=>result.innerText();
   const before=await words();
   assert.match(before,mode==='beats'?/0\.25\s*s[\s\S]*9/:/60\s*°[\s\S]*24/);
   await p.locator('#hint').press('Enter');
   assert.equal(await p.locator('#hintList li').count(),1);
   assert.ok(await p.locator('.m-visual .m-fraction').first().evaluate(e=>e.children[0].getBoundingClientRect().bottom<=e.children[1].getBoundingClientRect().top));
   await p.locator('#explore').press('Enter');
   if(mode==='beats'){
    await p.getByRole('button',{name:'Partial last cycle'}).press('Enter');
    assert.match(await words(),/8\.6[\s\S]*8/);
    await p.getByRole('button',{name:'Equal frequencies'}).press('Enter');
    assert.match(await p.locator('#graphText').innerText(),/constant|no beat|coincide/i);
    await p.locator('#field-f1').fill('199');
    assert.ok((await p.locator('#status').innerText()).includes('200'));
   }else{
    await p.locator('#field-first').selectOption('yes');
    assert.match(await words(),/45\s*°[\s\S]*24/);
    await p.locator('#field-direction').selectOption('forward');
    await p.locator('#field-angle').fill('90');
    assert.match(await words(),/90\s*°[\s\S]*0\s*W/);
    assert.ok(await p.locator('#graph-help').isVisible());
   }
   await p.locator('#reset').press('Enter');
   await p.locator('#learn').press('Enter');
   assert.equal(await words(),before);
   await p.locator('#project').press('Enter');
   assert.ok(await p.locator('body.projector').count());
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+2));
   if(process.env.PSN_EVIDENCE)await p.screenshot({path:path.join(process.env.PSN_EVIDENCE,'native-'+mode+'-'+width+'.png')});
   await p.keyboard.press('Escape');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'project');
   assert.match(await p.locator('.unit-return').getAttribute('href'),/unit-09-numerical-laboratory/);
   assert.match(await p.locator('#source').getAttribute('href'),/classic/);
   assert.deepEqual(errors,[]);
   console.log(width+'px '+mode+': original calculation and visual fraction, directed controls, rerun baseline, hints and classroom return.');
   await p.close();
  }
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
