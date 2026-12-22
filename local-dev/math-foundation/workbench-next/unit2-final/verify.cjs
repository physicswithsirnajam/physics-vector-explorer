'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const area=(a,b)=>{const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];return [Math.hypot(...n),...n];};
const proj=(a,b)=>{const d=a[0]*b[0]+a[1]*b[1],u=Math.hypot(...a),v=Math.hypot(...b);return [v?d/v:null,u?d/u:null];};
const mag=(c,t)=>c/t;
const scheme=[
 {id:'ex03',type:'area',learn:area([1,6,2],[7,1,5]),states:[
  [{bx:1,by:6,bz:2},area([1,6,2],[1,6,2]),/Collinear/,0],[{bx:0,by:0,bz:0},[0,0,0,0],/zero side/,0],
  [{bx:1},area([1,6,2],[1,0,0]),/perpendicular/,1]]},
 {id:'as02',type:'proj',learn:proj([5,1],[2,4]),states:[
  [{bx:-2,by:-4},proj([5,1],[-2,-4]),/negative projection/,0],[{ax:0,ay:0},[0,null],/zero target/,0],
  [{ax:4,ay:-2,bx:2,by:4},[0,0],/perpendicular/,0],[{ay:2},proj([4,2],[2,4]),/signed bars|components/,0]]},
 {id:'np02',type:'mag',learn:[mag(20,Math.cos(Math.PI/6))],states:[
  [{direction:90},[],/No compatible vector/,0],[{component:0},[],/Magnitude underdetermined/,0],
  [{axis:1},[0],/direction undefined/,0],[{direction:270,component:20},[],/No compatible vector/,0],
  [{component:-20},[20],/Magnitude = 20 N/,0],[{axis:0,direction:120},[40],/Magnitude = 40 N/,0]]},
];
const origin=process.env.PSN_V1_ORIGIN||'http://127.0.0.1:38871'; A.equal(new URL(origin).hostname,'127.0.0.1');
async function worked(p,c,expected){
 const t=await p.locator('#result').innerText();
 const n=(x)=>x==='undefined'?null:Number(x);
 const match=c.type==='area'?(t.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number):
 c.type==='proj'?(t.match(/-?\d+(?:\.\d+)?|undefined/g)||[]).map(n):(t.match(/-?\d+(?:\.\d+)?(?=\s+N)/g)||[]).map(Number);
 A.equal(match.length,expected.length,t);
 expected.forEach((x,i)=>{if(x===null)A.equal(match[i],null,t);else A.ok(match[i]!==null&&Math.abs(match[i]-x)<.0006,JSON.stringify({match,expected,t}));});
 return t;
}
async function paper(p,name){
 const f='evidence/'+name+'.pdf';await p.pdf({path:f,preferCSSPageSize:true,printBackground:true});
 const info=execFileSync('pdfinfo',[f],{encoding:'utf8'});
 A.match(info,/Page size:.*\(A4\)/);const pages=Number(info.match(/Pages:\s+(\d+)/)[1]);
 const copy=execFileSync('pdftotext',['-raw',f,'-'],{encoding:'utf8'});
 for(const text of [/PHYSICS WITH SIR NAJAM/,/Symbolic formula/,/Substitution/,/Interpret the result/])A.match(copy,text);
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
 row.learn=await worked(p,c,c.learn);
 A.match(await p.locator('#source-line').innerText(),/NBF Grade XI Physics/);
 A.match(await p.getByRole('link',{name:'Return to Unit Learning Desk'}).getAttribute('href'),/unit-02\.html/);
 for(const name of ['Teacher','Solve'])A.ok(await p.getByRole('button',{name:name+' (planned)',exact:true}).isDisabled());
 for(const id of ['graph','physical-setup']){
  const l=p.locator('#'+id);A.equal(await l.getAttribute('role'),'img');A.ok((await l.locator('desc').textContent()).trim().length>30);
 }
 await p.getByRole('button',{name:/Reveal next hint/}).press('Enter');A.equal(await p.locator('#hints li').count(),1);
 if(width===1280)row.learnPages=await paper(p,c.id+'-learn-A4');
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 A.ok(await p.locator('#inputs input').evaluateAll(ns=>ns.every(n=>n.labels.length>0||n.getAttribute('aria-label'))));
 for(const [inputs,vals,phrase,plane] of c.states){
   for(const [id,value] of Object.entries(inputs))await p.locator('#'+id).fill(String(value));
   const text=await worked(p,c,vals);
   A.match([text,await p.locator('#observation').innerText(),await p.locator('#intermediate').innerText()].join(' '),phrase);
   A.equal(await p.locator('#graph .u2-final-plane').count(),plane);
   if(c.type==='mag'&&(vals.length===0||vals[0]===0)){
    A.match(await p.locator('#physical-setup desc').textContent(),vals[0]===0?/direction is undefined/:phrase.source.includes('underdetermined')?/input heading is known/:/no arrow is plotted/i);
   }
   if(width===1280)row.states.push({inputs,observed:text});
 }
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(width===1280){
   const toggle=p.locator('#presentation');await toggle.press('Enter');
   await p.waitForFunction(()=>document.querySelector('.comparison #diagram[data-psn-position-owner="unit2-final"]'));
   const xy=await p.evaluate(()=>Object.fromEntries(['#physical-setup','#graph','#symbol','#inputs','#result'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.top,r.bottom,r.right]]})));
   A.ok(Object.values(xy).every(([t,bb,r])=>t>=0&&bb<=720&&r<=1280),JSON.stringify({id:c.id,xy}));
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
