'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const origin=new URL(process.env.PSN_REVIEW_ORIGIN).origin;
assert.equal(new URL(origin).hostname,'127.0.0.1');
const labels={
  'lab-phys11-u04-original-alt09':/Limiting speed.*4.94975 m\/s.*Contact normal.*3.72 N/,
  'lab-phys11-u05-original-alt08':/Net work 9 J/,
  'lab-phys11-u01-ex01':/2.1 × 10³ J/,
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
 for(const width of [320,1280]){
  const page=await browser.newPage({viewport:{width,height:720}});const errors=[];
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  page.on('pageerror',e=>errors.push(e.message));
  const ids=Object.keys(labels);
  const goto=async id=>{
   await page.evaluate(id=>{location.hash=id;},id);
   await page.waitForFunction(regex=>new RegExp(regex).test(document.querySelector('#result').textContent),labels[id].source);
  };
  await page.goto(origin+'/numerical-laboratory/interface/#'+ids[0]);
  await goto(ids[0]);
  assert.equal(await page.locator('script[src="/_psn-v1-a4.js"]').count(),1);
  for(const id of [ids[0],ids[1],ids[0],ids[1]]){
   await goto(id);
   await page.getByRole('button',{name:'Explore',exact:true}).press('Enter');
   if(width===1280){
    const projector=page.locator('#presentation');
    if(await projector.textContent()==='Presentation view')await projector.press('Enter');
    const owner=id===ids[0]?'unit4':'unit5';
    await page.waitForFunction(owner=>document.querySelector('#diagram')?.dataset.psnPositionOwner===owner,owner);
    assert.equal(await page.locator('.comparison #diagram').count(),1);
    const boxes=await page.locator('#physical-setup,#graph,#inputs,#result,#symbol').evaluateAll(nodes=>nodes.map(n=>[n.id,n.getBoundingClientRect().bottom]));
    assert.ok(boxes.every(([,bottom])=>bottom<=720),JSON.stringify({id,boxes}));
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  }
  if(width===1280){
   await page.keyboard.press('Escape');
   const projector=page.locator('#presentation');
   assert.equal(await projector.textContent(),'Presentation view');
   assert.ok(await projector.evaluate(node=>document.activeElement===node));
   await page.getByRole('button',{name:'Learn',exact:true}).press('Enter');
   const out=process.env.PSN_REVIEW_EVIDENCE;
   if(out){
    for(const [id,pages] of [[ids[0],1],[ids[1],2]]){
     await goto(id);
     const name=join(out,id+'-combined-A4.pdf');
     await page.pdf({path:name,preferCSSPageSize:true,printBackground:true});
     const info=execFileSync('pdfinfo',[name],{encoding:'utf8'});
     assert.match(info,/Page size:.*\(A4\)/);
     assert.match(info,new RegExp('Pages:\\s+'+pages+'\\b'));
     assert.match(execFileSync('pdftotext',[name,'-'],{encoding:'utf8'}),/Work|Contact/);
     console.log('A4 pages',id,pages);
    }
   }
  }
  await goto(ids[2]); // Unselected activity still opens on its original model.
  assert.equal(await page.locator('#diagram[data-psn-position-owner]').count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Canonical cross-cohort journeys passed at',width);
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
