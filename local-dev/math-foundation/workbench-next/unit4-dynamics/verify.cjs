'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright'),{createHash}=require('node:crypto');
const origin='http://127.0.0.1:38988',tau=2*Math.PI;
const spin=(u,g,t)=>[u*t+g*t*t/2,u+g*t];
const stop=(w,b,r)=>{const T=w/b,angle=w*T/2;return [angle,T,angle/tau,T/60,...(r?[r*angle]:[])];};
const given=(w,T)=>[w*T/2,T,w*T/(2*tau),-w/T];
const counts=(A,B,T)=>[A*tau/T,B*tau/T,A/T,B/T];
const habitat=(A,R)=>{const w=Math.sqrt(A/R);return [w,tau/w,w/tau,60*w/tau];};
const rotor=(rpm,r)=>{const a=r*(tau*rpm/60)**2;return [a,a/9.8,2*r];};
const rod=(m,L)=>[m*L*L/12], sphere=(m,r,w)=>[.4*m*r*r*w,.4*m*r*r,2*m*r*r/3,2*m*r*r*w/3];
const disk=(m,r,t,w)=>{const I=.5*m*r*r;return w===undefined?[t/I,I]:[w*I/t,-t/I,I];};
const conserve=(a,b,w)=>[a*w/b,a*w];
const cases=[
 ['12',rod(1.8,1.4),[{length:2.8},rod(1.8,2.8)],[{length:.2,m:5},rod(5,.2)],['length',0]],
 ['13',sphere(.72,.095,14),[{omega:0},sphere(.72,.095,0)],[{omega:40,r:.25,m:3},sphere(3,.25,40)],['r',0]],
 ['14',disk(4,.4,1.6),[{torque:0},disk(4,.4,0)],[{torque:6,r:.8,m:10},disk(10,.8,6)],['m',0]],
 ['16',conserve(2.4,1.5,2.5),[{w:0},conserve(2.4,1.5,0)],[{i1:.6,i2:.6,w:6},conserve(.6,.6,6)],['i2',0]],
 ['23',disk(3,.24,.38,14),[{speed:0},[0,null,.0864]],[{speed:30,torque:.05},disk(3,.24,.05,30)],['torque',0]]
];
async function set(p,values){for(const [k,v]of Object.entries(values))await p.locator('#'+k).fill(String(v));}
async function got(p,want){
 const actual=await p.locator('#rows tr').evaluateAll(es=>es.map(r=>r.children[1].textContent.trim()));
 a.equal(actual.length,want.length);want.forEach((n,i)=>n===null?a.match(actual[i],/Not applicable/):a.ok(Math.abs(Number.parseFloat(actual[i])-n)<Math.max(.000061,Math.abs(n)*.000006),JSON.stringify({actual,want,i})));
 return actual;
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const [id,baseline,first,second,guard]of cases.filter(row=>row[0]==='23')){
 const r={id,states:[]};
 for(const width of [320,1280]){
  const p=await b.newPage({viewport:{width,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/*',req=>new URL(req.request().url()).origin===origin?req.continue():req.abort());
  const url=origin+'/numerical-laboratory/interface/?unit=4#lab-phys11-u04-original-alt'+id;
  let network;
  const hook=p.waitForResponse(q=>q.url().endsWith('/rotation-practice.js'));await p.goto(url);network=await hook;
  a.equal(createHash('sha256').update(await network.body()).digest('hex'),process.env.PSN_EXPECTED);
  await got(p,baseline);
  if(width===1280)await p.pdf({path:id+'-inertia-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
  a.match(await p.getByRole('link',{name:/Return to Unit Learning Desk/}).getAttribute('href'),/unit-04\.html/);
  for(const sel of ['#physical-setup','#graph']){a.equal(await p.locator(sel).getAttribute('role'),'img');a.ok((await p.locator(sel+' desc').textContent()).trim().length>25);}
  await p.getByRole('button',{name:/Reveal next hint/}).press('Enter');a.ok(await p.locator('#hints li').count());
  await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
  a.ok(await p.locator('#inputs input').evaluateAll(es=>es.every(x=>x.labels.length||x.getAttribute('aria-label'))));
  for(const [values,want]of [first,second]){await set(p,values);const actual=await got(p,want);if(width===1280)r.states.push({values,actual});}
  if(width===1280)await p.pdf({path:id+'-inertia-explore-A4.pdf',preferCSSPageSize:true,printBackground:true});
  await set(p,{[guard[0]]:guard[1]});a.ok(await p.locator('#print').isDisabled());a.match(await p.locator('#result').innerText(),/Unavailable/);
  a.deepEqual(errs,[]);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(width===1280){
   await p.locator('#reset').press('Enter');await set(p,first[0]);await got(p,first[1]);
   a.match(await p.locator('#physical-setup desc').textContent(),/no modeled braking interval/);
   a.match(await p.locator('#legend').textContent(),/already at rest/);
   await p.pdf({path:'23-inertia-zero-A4.pdf',preferCSSPageSize:true,printBackground:true});
   const toggle=p.locator('#presentation');await toggle.press('Enter');
   await p.waitForFunction(()=>document.querySelector('.comparison #diagram'));
   const dim=await p.evaluate(()=>Object.fromEntries(['#physical-setup','#graph','#symbol','#inputs','#result'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.top,r.bottom,r.right]];})));
   a.ok(Object.values(dim).every(([t,b,x])=>t>=0&&b<=720&&x<=1280),JSON.stringify(dim));
   r.projectorMax=Math.round(Math.max(...Object.values(dim).map(x=>x[1])));
   await p.screenshot({path:id+'-inertia-projector.png'});
   await p.keyboard.press('Escape');a.ok(await toggle.evaluate(e=>e===document.activeElement));
  }
  await p.close();
 }
 console.log(JSON.stringify(r));
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
