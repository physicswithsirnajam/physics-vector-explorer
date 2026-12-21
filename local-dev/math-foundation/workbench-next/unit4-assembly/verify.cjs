'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright'),{createHash}=require('node:crypto');
const origin=new URL(process.env.PSN_V1_ORIGIN).origin,tau=2*Math.PI;
const equal=(b,m,r,t)=>{const I=b+m*r*r+m*r*r;return [I,t/I]};
const unequal=(b,m,r,k,s,l,F)=>{const I=b+m*r*r+k*s*s;return [I,l*F/I,l*F]};
const cases=[
 ['15',equal(.65,.30,.55,.9),[{tau:0},equal(.65,.30,.55,0)],[{base:1,m:.5,r:1,tau:2},equal(1,.5,1,2)],['r',0]],
 ['24',unequal(.8,1.4,.45,.6,.3,.55,4.5),[{force:0},unequal(.8,1.4,.45,.6,.3,.55,0)],[{base:1,m:0,r:.75,otherMass:2,otherRadius:.5,lever:1,force:6},unequal(1,0,.75,2,.5,1,6)],['lever',0]]
];
async function set(p,values){for(const [k,v]of Object.entries(values))await p.locator('#'+k).fill(String(v));}
async function got(p,want){
 const actual=await p.locator('#rows tr').evaluateAll(es=>es.map(r=>r.children[1].textContent.trim()));
 a.equal(actual.length,want.length);want.forEach((n,i)=>a.ok(Math.abs(Number.parseFloat(actual[i])-n)<Math.max(.000061,Math.abs(n)*.000006),JSON.stringify({actual,want,i})));
 return actual;
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const [id,baseline,first,second,guard]of cases){
 const r={id,states:[]};
 for(const width of [320,1280]){
  const p=await b.newPage({viewport:{width,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/*',req=>new URL(req.request().url()).origin===origin?req.continue():req.abort());
  const url=origin+'/numerical-laboratory/interface/?unit=4#lab-phys11-u04-original-alt'+id;
  let network;
  const hook=p.waitForResponse(q=>q.url().endsWith('/rotation-practice.js'));await p.goto(url);network=await hook;
  a.equal(createHash('sha256').update(await network.body()).digest('hex'),process.env.PSN_EXPECTED);
  await got(p,baseline);
  if(id==='24'){a.ok(await p.locator('#symbol mfrac').count());a.match((await p.locator('#symbol').innerText()).normalize('NFKC'),/τ/);}
  if(width===1280)await p.pdf({path:id+'-assembly-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
  a.match(await p.getByRole('link',{name:/Return to Unit Learning Desk/}).getAttribute('href'),/unit-04\.html/);
  for(const sel of ['#physical-setup','#graph']){a.equal(await p.locator(sel).getAttribute('role'),'img');a.ok((await p.locator(sel+' desc').textContent()).trim().length>25);}
  await p.getByRole('button',{name:/Reveal next hint/}).press('Enter');a.ok(await p.locator('#hints li').count());
  await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
  a.ok(await p.locator('#inputs input').evaluateAll(es=>es.every(x=>x.labels.length||x.getAttribute('aria-label'))));
  for(const [values,want]of [first,second]){await set(p,values);const actual=await got(p,want);a.match(await p.locator('#substitution').innerText(),/kg·m²/); a.match(await p.locator('#graph desc').textContent(),/angular acceleration/i);if(width===1280)r.states.push({values,actual});}
  if(width===1280)await p.pdf({path:id+'-assembly-explore-A4.pdf',preferCSSPageSize:true,printBackground:true});
  await set(p,{[guard[0]]:guard[1]});a.ok(await p.locator('#print').isDisabled());a.match(await p.locator('#result').innerText(),/Unavailable/);
  a.deepEqual(errs,[]);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(width===1280){
   await p.locator('#reset').press('Enter');await set(p,second[0]);await got(p,second[1]);
   const toggle=p.locator('#presentation');await toggle.press('Enter');
   await p.waitForFunction(()=>document.querySelector('.comparison #diagram'));
   const dim=await p.evaluate(()=>Object.fromEntries(['#physical-setup','#graph','#symbol','#inputs','#result'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.top,r.bottom,r.right]];})));
   a.ok(Object.values(dim).every(([t,b,x])=>t>=0&&b<=720&&x<=1280),JSON.stringify(dim));
   r.projectorMax=Math.round(Math.max(...Object.values(dim).map(x=>x[1])));
   await p.screenshot({path:id+'-assembly-projector.png'});
   await p.keyboard.press('Escape');a.ok(await toggle.evaluate(e=>e===document.activeElement));
  }
  await p.close();
 }
 console.log(JSON.stringify(r));
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
