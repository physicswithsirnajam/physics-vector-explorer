'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const origin=new URL(process.env.PSN_REVIEW_ORIGIN).origin;
assert.equal(new URL(origin).hostname,'127.0.0.1');
const cases=[
 ['01',[4,10.8,10.8],{a:0,t:5},[1.4,7,7]],
 ['02',[1.5,-2.5,5.3125],{t:6.25},[2.5,0,7.8125]],
 ['06',[196/12,196/22],{first:11,speed:10},[100/22,100/22]],
 ['08',[18/7,18*18/14,25-18*18/14],{speed:14,available:14},[2,14,0]],
];
const numbers=async page=>page.locator('#rows tr').evaluateAll(rows=>rows.map(r=>parseFloat(r.children[1].textContent.replace('−','-'))));
const compare=(actual,wanted)=>{assert.equal(actual.length,wanted.length);wanted.forEach((n,i)=>assert.ok(Math.abs(n-actual[i])<.001,JSON.stringify({actual,wanted,i})));};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
  for(const width of [320,1280]){
   const p=await b.newPage({viewport:{width,height:720}});const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   await p.goto(origin+'/numerical-laboratory/interface/#lab-phys11-u03-original-alt01');
   for(const [n,learn,inputs,explore] of cases){
    const id='lab-phys11-u03-original-alt'+n;
    await p.evaluate(id=>{location.hash=id;},id);
    await p.waitForFunction(id=>location.hash.slice(1)===id&&document.querySelector('#rows tr')?.children[1]?.textContent,id);
    await p.getByRole('button',{name:'Learn',exact:true}).press('Enter');
    compare(await numbers(p),learn);
    await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
    for(const [key,value] of Object.entries(inputs)){
      const input=p.locator('#'+key);
      assert.ok(await input.isEditable());
      assert.ok(await input.evaluate(el=>el.labels?.length||el.getAttribute('aria-label')));
      await input.fill(String(value));
    }
    compare(await numbers(p),explore);
    assert.ok(await p.locator('#graph').isVisible());
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    if(width===1280){
     const button=p.locator('#presentation');await button.press('Enter');
     await p.waitForFunction(()=>document.querySelector('#diagram').dataset.psnPositionOwner==='unit3');
     await p.keyboard.press('Escape');
     assert.equal(await button.textContent(),'Presentation view');
     assert.ok(await button.evaluate(el=>document.activeElement===el));
     if(n==='02'&&process.env.PSN_REVIEW_EVIDENCE){
       const f=join(process.env.PSN_REVIEW_EVIDENCE,'unit3-alt02-integrated-explore-A4.pdf');
       await p.pdf({path:f,preferCSSPageSize:true,printBackground:true});
       const info=execFileSync('pdfinfo',[f],{encoding:'utf8'});
       assert.match(info,/Pages:\s+1\b/);assert.match(info,/Page size:.*\(A4\)/);
       assert.match(execFileSync('pdftotext',[f,'-'],{encoding:'utf8'}),/7\.8125/);
     }
    }
    console.log(JSON.stringify({id,width,learn,explore,pass:true}));
   }
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
