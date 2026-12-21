'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const cases=[
 ['immersed-cylinder','length','27'],['weight-from-upthrust','force','11.70'],['gas-payload','structure','80'],
 ['branch-speed','share','62'],['channel-depth','depthB','0.68'],['panel-force','front','1.87'],
 ['inverse-stokes','speed','12'],['equal-pressure-head','rise','2',true],['two-bore-pressure','flow','5.76'],
 ['inverse-density','refA','59',true],['paired-streams','fast','1.4']
];
const runtime=process.env.PSN_VARIANT_RUNTIME||path.join(__dirname,'unit6-models.variants.js');
const base=process.env.PSN_LAYOUT_BASE||'http://127.0.0.1:38463';
const dir=process.env.PSN_LAYOUT_EVIDENCE||'evidence';
const readPdf=f=>execFileSync('pdftotext',['-raw',f,'-'],{encoding:'utf8'});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 const results=[];
 try{
 const selected=process.env.PSN_ONLY_METHODS ? cases.filter(c=>process.env.PSN_ONLY_METHODS.split(',').includes(c[0])) : cases;
 for(const [id,field,test,invalid] of selected) {
   const row={id,widths:[],namedImageRoles:[],projector:null,a4:{},holds:[]};
   for(const width of [320,1280]){
     const p=await b.newPage({viewport:{width,height:720}});p.setDefaultTimeout(2800);
     const errors=[];p.on('pageerror',e=>errors.push(e.message));
     await p.route('**/*',r=>{
       const url=new URL(r.request().url());
       if(url.origin!==base)return r.abort();
       if (!process.env.PSN_LAYOUT_ROUTED && url.pathname==='/numerical-laboratory/interface/unit6-models.js') return r.fulfill({path:runtime,contentType:'text/javascript'});
       return r.continue();
     });
     await p.goto(base+'/portal/unit-06-numerical-laboratory.html?method='+id+'#method-variants');
     const method=p.locator('[data-unit6-variants]');
     assert.equal(await method.getByLabel('Choose a method').inputValue(),id);
     const old=await method.locator('#unit6-method-output dl').innerText();
     if(!process.env.PSN_LAYOUT_ROUTED){
       await p.addStyleTag({path:'variant-layout.css'});
       await p.addScriptTag({path:'variant-layout.js'});
     }
     assert.equal(await method.locator('#unit6-method-output dl').innerText(),old,'layout alters content');
     const names=await method.getByRole('img').evaluateAll(list=>list.map(img=>{
       const ids=img.getAttribute('aria-labelledby').split(/\s+/);
       return ids.map(x=>img.ownerDocument.getElementById(x).textContent.trim());
     }));
     assert.ok(names.length>=1&&names.every(k=>k.length===2&&k.every(Boolean)));
     row.namedImageRoles=names.map(x=>x[0]);
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,'horizontal reflow');
     const explore=method.getByRole('button',{name:'Explore',exact:true});
     await explore.press('Enter');
     const input=method.locator('#unit6-method-input-'+field);
     assert.ok(await input.isEditable());
     assert.equal(await input.evaluate(e=>e.labels.length),1);
     await input.fill(test);
     if (invalid) {
       await p.waitForFunction(()=>document.querySelector('[data-unit6-variants] [role=alert]').textContent.trim());
       assert.equal(await method.locator('#unit6-method-output').evaluate(e=>e.childElementCount),0);
     } else {
       assert.notEqual(await method.locator('#unit6-method-output dl').innerText(),old);
     }
     await method.getByRole('button',{name:'Reset to Learn values'}).press('Enter');
     assert.equal(await method.locator('#unit6-method-output dl').innerText(),old);
     const proj=method.getByRole('button',{name:'Presentation view',exact:true});
     await proj.press('Enter');
     const exit=method.getByRole('button',{name:'Exit presentation',exact:true});
     await exit.waitFor();
     const layout=await p.evaluate(()=>{
       const els=['#unit6-method-input-'+document.querySelector('[data-unit6-variants] fieldset input').id.split('unit6-method-input-')[1],
           '.unit6-body-formula','.unit6-body-results','.unit6-body-graph svg'];
       return Object.fromEntries(els.map(k=>{const r=document.querySelector(k).getBoundingClientRect();return[k,{top:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right)}]}));
     });
     if (width===1280){
       const over=Object.entries(layout).filter(([,r])=>r.bottom>720||r.top<0||r.left<0||r.right>width);
       if(over.length)row.holds.push({projector:over});
       row.projector=layout;
       await p.screenshot({path:path.join(dir,id+'-projector.png')});
     }
     await p.keyboard.press('Escape');
     assert.ok(await proj.evaluate(e=>e===document.activeElement));
     if(width===1280){
       if (invalid) {
        await input.fill(test);
        const bad=path.join(dir,id+'-invalid-A4.pdf');
        await p.pdf({path:bad,preferCSSPageSize:true,printBackground:true});
        assert.match(readPdf(bad),/No real downstream speed fits|60–115 kPa gauge reference/);
        assert.doesNotMatch(readPdf(bad),/Calculation steps|Calculated graph values/);
        await method.getByRole('button',{name:'Reset to Learn values'}).press('Enter');
       }
       await method.getByRole('button',{name:'Learn',exact:true}).press('Enter');
       const pdf=path.join(dir,id+'-learn-A4.pdf');await p.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});
       const text=readPdf(pdf);
       assert.match(text,/Independently authored · Ungraded · Learn inputs/);
       assert.match(text,/Calculation steps/);
       assert.match(text,/PHYSICS WITH SIR NAJAM/);
       assert.doesNotMatch(text,/Choose a method|Reset to Learn values|Presentation view/);
       assert.match(execFileSync('pdfinfo',[pdf],{encoding:'utf8'}),/Page size:.*\(A4\)/);
       row.a4.learn=Number(execFileSync('pdfinfo',[pdf],{encoding:'utf8'}).match(/^Pages:\s+(\d+)/m)[1]);
       const [validField,validValue]=invalid ? { 'equal-pressure-head':['rise','0.4'], 'inverse-density':['pb','11.532'] }[id] : [field,test];
       await explore.press('Enter');await method.locator('#unit6-method-input-'+validField).fill(validValue);
       const changed=path.join(dir,id+'-explore-A4.pdf');
       const changedResult=await method.locator('#unit6-method-output dl').innerText();
       assert.notEqual(changedResult,old);
       if(id==='equal-pressure-head') assert.match(changedResult,/1\.9267 m\/s/);
       if(id==='inverse-density') assert.match(changedResult,/811\.17 kg\/m³|811\.18 kg\/m³/);
       await p.pdf({path:changed,preferCSSPageSize:true,printBackground:true});
       const actual=readPdf(changed);
       assert.match(actual,/Explore inputs \(current state\)/);
       assert.notEqual(actual,text);
       row.a4.explore=Number(execFileSync('pdfinfo',[changed],{encoding:'utf8'}).match(/^Pages:\s+(\d+)/m)[1]);
     }
     assert.deepEqual(errors,[]);
     row.widths.push(width);await p.close();
   }
   results.push(row);
   console.log(JSON.stringify(row));
 }
 assert.equal(results.length,selected.length);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
