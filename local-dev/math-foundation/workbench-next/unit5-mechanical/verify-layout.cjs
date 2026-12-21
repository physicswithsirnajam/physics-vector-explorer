'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const origin=new URL(process.env.PSN_V1_ORIGIN).origin,theta=n=>n*Math.PI/180;
const slope=(m,g,h,t)=>[m*g*h,m*g*h/1000,m*g*Math.sin(theta(t)),h/Math.sin(theta(t))];
const strip=(m,u,F)=>[m*u*u/(2*F),m*u*u/2,-m*u*u/2];
const net=(m,u,d)=>[m*u*u/2,-m*u*u/2,-m*u*u/(2*d)];
const chosen=[
 {id:'01',learn:slope(3.2,9.81,.85,37),variants:[
  [{angle:90},slope(3.2,9.81,.85,90),/area/i],
  [{h:0},slope(3.2,9.81,0,90),/no work/i],
  [{h:.6,angle:30},slope(3.2,9.81,.6,30),/18\.8352 J/i]
 ]},
 {id:'02',learn:strip(1.8,2.6,2.4),variants:[
  [{speed:0},[0,0,0],/no travel|zero/i],
  [{speed:4},strip(1.8,4,2.4),/ΔK/i],
  [{force:6},strip(1.8,4,6),/−14\.4|\-14\.4/]
 ]},
 {id:'11',learn:net(.8,5,.25),variants:[
  [{distance:.5},net(.8,5,.5),/distance-average/i],
  [{speed:7.5},net(.8,7.5,.5),/distance-average/i],
  [{distance:.1},net(.8,7.5,.1),/−225|\-225/]
 ]}
];
async function pdf(p,id,mode){
 const f='evidence/'+id+'-'+mode+'-A4.pdf';await p.pdf({path:f,preferCSSPageSize:true,printBackground:true});
 const out=execFileSync('pdfinfo',[f],{encoding:'utf8'}),text=execFileSync('pdftotext',['-raw',f,'-'],{encoding:'utf8'});
 a.match(out,/Page size:.*\(A4\)/);a.match(text,/Interpret the result/);a.match(text,/Physics with Sir Najam/i);
 const pages=Number(out.match(/Pages:\s+(\d+)/)[1]);a.ok(pages<=2);return pages;
}
async function numbers(p,want){
 const got=await p.locator('#rows tr').evaluateAll(rows=>rows.map(r=>r.children[1].textContent));
 a.equal(got.length,want.length,JSON.stringify(got));
 want.forEach((w,i)=>a.ok(Math.abs(parseFloat(got[i])-w)<.00061,JSON.stringify({got,want})));
 return got;
}
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{
 for(const c of chosen){
  const result={id:c.id,views:[],changed:[]};
  for(const width of [320,1280]){
   const p=await b.newPage({viewport:{width,height:720}});const err=[];p.on('pageerror',e=>err.push(e.message));
   await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   await p.goto(origin+'/numerical-laboratory/interface/?unit=5#lab-phys11-u05-original-alt'+c.id);
   result.learn=await numbers(p,c.learn);
   a.match(await p.getByRole('link',{name:'Return to Unit Learning Desk'}).getAttribute('href'),/unit-05\.html/);
   for(const sel of ['#physical-setup','#graph']){a.equal(await p.locator(sel).getAttribute('role'),'img');a.ok((await p.locator(sel+' desc').textContent()).length>30)}
   await p.getByRole('button',{name:/Reveal next hint/}).press('Enter');
   a.equal(await p.locator('#hints li').count(),1);
   if(width===1280)result.learnPages=await pdf(p,c.id,'learn');
   await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
   a.ok(await p.locator('#inputs input').evaluateAll(ns=>ns.every(n=>n.labels.length>0||n.getAttribute('aria-label'))));
   for(const [newValues,want,phrase]of c.variants){
    for(const [key,n]of Object.entries(newValues))await p.locator('#'+key).fill(String(n));
    const got=await numbers(p,want);
    a.match((await p.locator('#substitution').innerText())+' '+(await p.locator('#intermediate').innerText())+' '+(await p.locator('#result').innerText()),phrase);
    if(width===1280)result.changed.push({newValues,got});
   }
   a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width===1280){
    const proj=p.locator('#presentation');await proj.press('Enter');await p.waitForFunction(()=>document.querySelector('.comparison #diagram[data-psn-position-owner="unit5"]'));
    const actual=await p.evaluate(()=>Object.fromEntries(['#physical-setup','#graph','#symbol','#inputs','#result'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.top,r.bottom,r.right]]})));
    a.ok(Object.values(actual).every(([t,b,r])=>t>=0&&b<=720&&r<=1280),JSON.stringify({id:c.id,actual}));
    a.ok(await p.locator('#symbol').evaluate(n=>{const r=n.querySelector('math')?.getBoundingClientRect();return r&&r.right<=n.getBoundingClientRect().right;}));
    result.projectorMax=Math.round(Math.max(...Object.values(actual).map(v=>v[1])));
    await p.screenshot({path:'evidence/'+c.id+'-projector.png'});await p.keyboard.press('Escape');a.ok(await proj.evaluate(n=>n===document.activeElement));
    result.explorePages=await pdf(p,c.id,'explore');
   }
   a.deepEqual(err,[]);result.views.push(width);await p.close();
  }console.log(JSON.stringify(result));
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
