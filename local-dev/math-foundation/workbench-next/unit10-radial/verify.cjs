'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const K=8.9875517923e9;
const oracle=(q,r)=>[K*q*1e-9/(r*.01)**2,K*q*1e-9/(r*.01)];
const fit=(e,r)=>[Math.abs(e*r*r*1e9/K),e*r*r*1e9/K,e*r];
const origin=process.env.PSN_V1_ORIGIN || 'http://127.0.0.1:38867';
A.equal(new URL(origin).hostname,'127.0.0.1');
const cases=[
 {mode:'sphere',base:oracle(-8.6,9.3),states:[
  [{r:0},[0,oracle(-8.6,6.2)[1]],/conducting interior/],
  [{r:6.2},oracle(-8.6,6.2),/just-outside field/],
  [{q:0},[0,0],/no direction/],
  [{q:12,r:3},[0,oracle(12,6.2)[1]],/not at the centre/]]},
 {mode:'point',base:oracle(5.7,11.4),states:[
  [{r:0},null,/within the displayed ranges/],
  [{r:20,q:0},[0,0],/no field direction/],
  [{q:-7},oracle(-7,20),/inward/]]},
 {mode:'fit',base:fit(-830,.138),states:[
  [{direction:1},fit(830,.138),/outward/],
  [{E:0},[0,0,0],/regardless of the selected direction/],
  [{E:1200,r:15,direction:-1},fit(-1200,.15),/matching signs/]]},
];
async function verify(p,c,want){
 const vals=await p.locator('#data dd').allTextContents();
 const pick=c.mode==='sphere'?[vals[1],vals[3]]:c.mode==='point'?[vals[0],vals[2]]:vals.slice(0,3);
 pick.forEach((z,i)=>A.ok(Math.abs(parseFloat(z)-want[i])<=Math.max(0.00055,Math.abs(want[i])*.00055),JSON.stringify({pick,want})));
 return vals;
}
async function paper(p,mode,name,term){
 const dest='evidence/'+mode+'-'+name+'.pdf';await p.pdf({path:dest,preferCSSPageSize:true,printBackground:true});
 const info=execFileSync('pdfinfo',[dest],{encoding:'utf8'});A.match(info,/Page size:.*\(A4\)/);
 A.match(info,/Pages:\s+2/);
 const first=execFileSync('pdftotext',['-raw','-f','1','-l','1',dest,'-'],{encoding:'utf8'}).replace(/\s+/g,' ');
 const second=execFileSync('pdftotext',['-raw','-f','2','-l','2',dest,'-'],{encoding:'utf8'});
 A.match(first,/Numerical substitutions/);A.match(first,term);A.match(second,/Calculated values/);A.match(second,/PHYSICS WITH SIR NAJAM/);
}
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{
 for(const c of cases){
  const result={mode:c.mode,widths:[],changed:[]};
  for(const width of [320,1280]){
   const p=await b.newPage({viewport:{width,height:720}});const err=[];p.on('pageerror',e=>err.push(e.message));
   await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   await p.goto(origin+'/portal/unit-10-lab-radial.html#'+c.mode);
   A.equal(await p.locator('#worked-sections section').count(),8);
   result.base=await verify(p,c,c.base);
   A.equal(await p.getByRole('link',{name:'Unit 10 Learning Desk'}).getAttribute('href'),'unit-10-learning-desk.html');
   A.equal(await p.locator('#mode-links [aria-current="location"]').getAttribute('href'),'#'+c.mode);
   for(const id of ['setup','graph']){A.equal(await p.locator('#'+id).getAttribute('role'),'img');A.ok((await p.locator('#'+id).getAttribute('aria-label')).length>20);}
   if(width===1280&&!process.env.PSN_BROWSER_ONLY)await paper(p,c.mode,'learn',/Learn worksheet · original inputs/);
   await p.locator('#explore').press('Enter');
   A.ok(await p.locator('#inputs input').evaluateAll(ns=>ns.every(n=>n.labels.length===1&&!!document.getElementById(n.getAttribute('aria-describedby')))));
   for(const [inps,want,key]of c.states){
    for(const [f,n]of Object.entries(inps))await p.locator('#inputs input[name='+f+']').fill(String(n));
    if(!want){A.match(await p.getByRole('alert').innerText(),key); A.ok(await p.locator('#worked').isHidden());A.ok(await p.getByRole('button',{name:'Print worksheet'}).isDisabled());continue;}
    const vals=await verify(p,c,want);A.match(await p.locator('#worked').innerText(),key);
    if(width===1280)result.changed.push({inps,vals});
    if(c.mode==='sphere'){
     A.equal(await p.locator('#setup [data-physical-role="centre-reference"]').count(),2);
     if(inps.q===0){A.equal(await p.locator('#setup [data-physical-role="surface-charge"]').count(),0);A.match(await p.locator('#graph-note').innerText(),/two one-sided values agree/);}
     else if(inps.q===12)A.ok(await p.locator('#setup [data-physical-role="surface-charge"]').count()>0);
    }
   }
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width===1280){
    const button=p.getByRole('button',{name:'Presentation view'});await button.press('Enter');
    const rects=await p.locator('#u10-projection :is(.u10-project-formula,.u10-live-summary,svg,input)').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return [r.top,r.bottom,r.width];}));
    A.ok(rects.length>=6&&rects.every(([t,b,w])=>t>=0&&b<=720&&w>0),JSON.stringify(rects));
    if(!process.env.PSN_BROWSER_ONLY)await p.screenshot({path:'evidence/'+c.mode+'-projector.png'});result.projectorMax=Math.max(...rects.map(r=>r[1]));
    await p.keyboard.press('Escape');A.ok(await button.evaluate(e=>e===document.activeElement));
    if(!process.env.PSN_BROWSER_ONLY)await paper(p,c.mode,'explore',/Explore worksheet · current inputs/);
   }
   await p.locator('#reset').press('Enter'); await verify(p,c,c.base);
   A.deepEqual(err,[]);result.widths.push(width);await p.close();
  }console.log(JSON.stringify(result));
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
