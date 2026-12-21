'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const rad=x=>x*Math.PI/180;
const get=(a,b,d)=>[Math.abs(a*b*Math.cos(rad(d))),Math.abs(a*b*Math.sin(rad(d))),a*b*Math.cos(rad(d))].map(n=>Math.abs(n)<1e-12?0:n);
const scheme=[
 {id:'as03',learn:[get(3.2,5.2,60)[1]],states:[
  [{angleB:270},[3.2*5.2],/max|peaks/,1],[{a:0},[0],/undefined/,0],[{a:3.2,angleB:180},[0],/antiparallel/,1]]},
 {id:'np01',learn:[60],states:[
  [{ratio:0},[0,180],/dot signs differ/,2],[{ratio:1},[45],/one acute/,1],[{ratio:100},[Math.atan(100)*180/Math.PI],/undefined/,1]]},
 {id:'np03',learn:get(5.5,4.3,70),states:[
  [{angleB:100},[0,23.65,0],/signed dot distinct/,1],[{b:0},[0,0,0],/undefined/,0],[{b:4.3,angleB:130},get(5.5,4.3,120),/position × force/,1]]},
 {id:'np04',learn:[30,150],states:[
  [{dotMagnitude:0},[90],/coincide|perpendicular/,1],[{crossMagnitude:0},[],/undefined/,0],
  [{dotMagnitude:8},[0,180],/supplement/,2],[{crossMagnitude:8},[45,135],/supplement/,2]]},
];
const origin=process.env.PSN_V1_ORIGIN||'http://127.0.0.1:38870';
A.equal(new URL(origin).hostname,'127.0.0.1');
async function worked(p,expected){
 const t=await p.locator('#result').innerText();
 const match=(t.replace(/−/g,'-').match(/-?\d+(?:\.\d+)?(?=\s*(?:°|unit²|N·m))/g)||[]).map(Number);
 A.equal(match.length,expected.length,t);
 expected.forEach((x,i)=>A.ok(Math.abs(match[i]-x)<.0006,JSON.stringify({match,expected,t})));
 return t;
}
async function paper(p,name){
 const f='evidence/'+name+'.pdf';await p.pdf({path:f,preferCSSPageSize:true,printBackground:true});
 const info=execFileSync('pdfinfo',[f],{encoding:'utf8'});
 A.match(info,/Page size:.*\(A4\)/);const pages=Number(info.match(/Pages:\s+(\d+)/)[1]);
 const copy=execFileSync('pdftotext',['-raw',f,'-'],{encoding:'utf8'});
 A.match(copy,/PHYSICS WITH SIR NAJAM/);A.match(copy,/Symbolic formula/);A.match(copy,/Substitution/);A.match(copy,/Interpret the result/);
 return pages;
}
(async()=>{
const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{for(const c of scheme){
const row={id:c.id,widths:[],states:[]};
for(const width of [320,1280]){
 const p=await b.newPage({viewport:{width,height:720}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 await p.goto(origin+'/numerical-laboratory/interface/?unit=2#lab-phys11-u02-'+c.id);
 row.learn=await worked(p,c.learn);
 A.match(await p.locator('#source-line').innerText(),/NBF Grade XI Physics/);
 const ret=p.getByRole('link',{name:'Return to Unit Learning Desk'});A.match(await ret.getAttribute('href'),/unit-02\.html/);
 A.equal(await p.getByRole('button',{name:'Teacher (planned)',exact:true}).isDisabled(),true);
 A.equal(await p.getByRole('button',{name:'Solve (planned)',exact:true}).isDisabled(),true);
 for(const id of ['graph','physical-setup']){
  const l=p.locator('#'+id);A.equal(await l.getAttribute('role'),'img');A.ok((await l.locator('desc').textContent()).trim().length>30);
 }
 await p.getByRole('button',{name:/Reveal next hint/}).press('Enter');A.equal(await p.locator('#hints li').count(),1);
 if(width===1280)row.learnPages=await paper(p,c.id+'-learn-A4');
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 A.ok(await p.locator('#inputs input').evaluateAll(ns=>ns.every(n=>n.labels.length>0||n.getAttribute('aria-label'))));
 for(const [inputs,vals,phrase,rays] of c.states){
   for(const [id,value] of Object.entries(inputs))await p.locator('#'+id).fill(String(value));
   const text=await worked(p,vals);
   A.match((await p.locator('#observation').innerText())+' '+(await p.locator('#intermediate').innerText()),phrase);
   A.equal(await p.locator('#graph [class^=u2-product-angle]').count(),rays);
   if(width===1280)row.states.push({inputs,observed:text,rays});
 }
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(width===1280){
   const toggle=p.locator('#presentation');await toggle.press('Enter');
   await p.waitForFunction(()=>document.querySelector('.comparison #diagram'));
   const xy=await p.evaluate(()=>Object.fromEntries(['#physical-setup','#graph','#symbol','#inputs','#result'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.top,r.bottom,r.right]]})));
   A.ok(Object.values(xy).every(([t,bb,r])=>t>=0&&bb<=720&&r<=1280),JSON.stringify(xy));
   A.ok(await p.locator('#symbol').evaluate(n=>{
     const m=n.querySelector('math');const r=m?.getBoundingClientRect();const a=n.getBoundingClientRect();
     return r&&r.width>0&&r.left>=a.left&&r.right<=a.right;
   }),c.id+' projector math clipped inside formula card');
   row.projectorMax=Math.round(Math.max(...Object.values(xy).map(x=>x[1])));
   await p.screenshot({path:'evidence/'+c.id+'-projector.png'});
   await toggle.press('Escape');A.ok(await toggle.evaluate(e=>e===document.activeElement));
   row.explorePages=await paper(p,c.id+'-explore-A4');
 }
 A.deepEqual(errors,[]);row.widths.push(width);await p.close();
}
console.log(JSON.stringify(row));
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
