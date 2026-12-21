'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const origin=new URL(process.env.PSN_REVIEW_ORIGIN).origin;
assert.equal(new URL(origin).hostname,'127.0.0.1');
const cases=[
 {u:'04',a:'01',hits:[2.35619],id:'deg',next:'720',after:[4*Math.PI]},
 {u:'04',a:'02',hits:[1.2,1.6],id:'theta',next:'0',after:[0,0]},
 {u:'04',a:'03',hits:[2.8*Math.PI,.7*Math.PI,1.4],id:'rpm',next:'0',after:[0,0,0]},
 {u:'04',a:'06',hits:[1.08,3.78],id:'r1',next:'0.5',after:[4.5,3.78]},
 {u:'05',a:'03',hits:[-16,0,-58.8,58.8,-8,-8],id:'friction',next:'12',after:[-48,0,-58.8,58.8,-24,-24]},
 {u:'05',a:'04',hits:[-20,36,56,11.2],id:'speed',next:'0',after:null},
 {u:'05',a:'06',hits:[6.72,2.7,9.42,6.72,Math.sqrt(7.85),1.92],id:'initial',next:'0',after:[6.72,0,6.72,6.72,Math.sqrt(5.6),1.92]},
];
const table=async p=>p.locator('#rows tr').evaluateAll(rows=>rows.map(r=>parseFloat(r.children[1].textContent.replace('−','-'))));
const compare=(actual,wanted)=>{assert.equal(actual.length,wanted.length);wanted.forEach((n,i)=>assert.ok(Math.abs(n-actual[i])<2e-4,JSON.stringify({actual,wanted,i})));};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
 for(const width of [320,1280]){
  const p=await b.newPage({viewport:{width,height:720}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await p.goto(origin+'/numerical-laboratory/interface/#lab-phys11-u04-original-alt01');
  for(const k of cases){
   const id='lab-phys11-u'+k.u+'-original-alt'+k.a;
   await p.evaluate(id=>location.hash=id,id);
   await p.waitForFunction(id=>location.hash.slice(1)===id&&document.querySelector('#rows tr')?.children[1]?.textContent,id);
   await p.getByRole('button',{name:'Learn',exact:true}).press('Enter');
   compare(await table(p),k.hits);
   assert.ok(await p.locator('#graph').isVisible());
   await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
   const input=p.locator('#'+k.id);
   assert.ok(await input.isEditable());
   assert.ok(await input.evaluate(e=>e.labels?.length||e.getAttribute('aria-label')));
   await input.fill(k.next);
   if(k.after){
    compare(await table(p),k.after);
    assert.ok(await p.locator('#graph').isVisible());
   }else{
    assert.match(await p.locator('#error').innerText(),/between 0.5 and 6/);
    assert.equal(await p.locator('#graph').isHidden(),true);
    assert.equal(await p.locator('#print').isEnabled(),false);
   }
   if(width===1280&&k.after){
    await p.locator('#presentation').press('Enter');
    await p.waitForFunction(owner=>document.querySelector('#diagram').dataset.psnPositionOwner===owner,k.u==='04'?'unit4':'unit5');
    const bounds=await p.locator('#graph,#inputs,#result,#symbol,#physical-setup').evaluateAll(all=>all.map(e=>e.getBoundingClientRect().bottom));
    assert.ok(bounds.every(bottom=>bottom<=720),JSON.stringify({id,bounds}));
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#presentation').textContent(),'Presentation view');
    const dir=process.env.PSN_REVIEW_EVIDENCE;
    if(dir&&['04/06','05/03'].includes(k.u+'/'+k.a)){
     const file=join(dir,id+'-integrated-explore-A4.pdf');
     await p.pdf({path:file,preferCSSPageSize:true,printBackground:true});
     const info=execFileSync('pdfinfo',[file],{encoding:'utf8'});
     assert.match(info,/Page size:.*\(A4\)/);
     assert.match(info,new RegExp('Pages:\\s+'+(k.u==='04'?1:2)+'\\b'));
    }
   }
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   console.log(JSON.stringify({id,width,learn:k.hits,explore:k.after,protectedGuard:k.after===null,pass:true}));
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
