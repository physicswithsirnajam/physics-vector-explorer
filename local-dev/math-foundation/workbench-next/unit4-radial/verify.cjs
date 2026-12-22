'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright'),{createHash}=require('node:crypto');
const origin=new URL(process.env.PSN_V1_ORIGIN).origin,tau=2*Math.PI;
const spin=(u,g,t)=>[u*t+g*t*t/2,u+g*t];
const stop=(w,b,r)=>{const T=w/b,angle=w*T/2;return [angle,T,angle/tau,T/60,...(r?[r*angle]:[])];};
const given=(w,T)=>[w*T/2,T,w*T/(2*tau),-w/T];
const counts=(A,B,T)=>[A*tau/T,B*tau/T,A/T,B/T];
const habitat=(A,R)=>{const w=Math.sqrt(A/R);return [w,tau/w,w/tau,60*w/tau];};
const rotor=(rpm,r)=>{const a=r*(tau*rpm/60)**2;return [a,a/9.8,2*r];};
const cases=[
 ['11',habitat(3.6,24),[{r:5,a:12},habitat(12,5)],[{a:.5,r:100},habitat(.5,100)],['r',0]],
 ['17',rotor(1800,.14),[{rpm:4500,r:.25},rotor(4500,.25)],[{rpm:0,r:.04},rotor(0,.04)],['r',0]],
 ['25',rotor(150,.21),[{rpm:350,diameter:1.4},rotor(350,.7)],[{rpm:0,diameter:.1},rotor(0,.05)],['diameter',0]]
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
  if(width===1280)await p.pdf({path:id+'-radial-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
  a.match(await p.getByRole('link',{name:/Return to Unit Learning Desk/}).getAttribute('href'),/unit-04\.html/);
  for(const sel of ['#physical-setup','#graph']){a.equal(await p.locator(sel).getAttribute('role'),'img');a.ok((await p.locator(sel+' desc').textContent()).trim().length>25);}
  await p.getByRole('button',{name:/Reveal next hint/}).press('Enter');a.ok(await p.locator('#hints li').count());
  await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
  a.ok(await p.locator('#inputs input').evaluateAll(es=>es.every(x=>x.labels.length||x.getAttribute('aria-label'))));
  for(const [values,want]of [first,second]){await set(p,values);const actual=await got(p,want);if(width===1280)r.states.push({values,actual});}
  if(width===1280)await p.pdf({path:id+'-radial-explore-A4.pdf',preferCSSPageSize:true,printBackground:true});
  await set(p,{[guard[0]]:guard[1]});a.ok(await p.locator('#print').isDisabled());a.match(await p.locator('#result').innerText(),/Unavailable/);
  a.deepEqual(errs,[]);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(width===1280){
   await p.locator('#reset').press('Enter');await set(p,first[0]);await got(p,first[1]);
   const toggle=p.locator('#presentation');await toggle.press('Enter');
   await p.waitForFunction(()=>document.querySelector('.comparison #diagram'));
   const dim=await p.evaluate(()=>Object.fromEntries(['#physical-setup','#graph','#symbol','#inputs','#result'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.top,r.bottom,r.right]];})));
   a.ok(Object.values(dim).every(([t,b,x])=>t>=0&&b<=720&&x<=1280),JSON.stringify(dim));
   r.projectorMax=Math.round(Math.max(...Object.values(dim).map(x=>x[1])));
   await p.screenshot({path:id+'-radial-projector.png'});
   await p.keyboard.press('Escape');a.ok(await toggle.evaluate(e=>e===document.activeElement));
  }
  await p.close();
 }
 console.log(JSON.stringify(r));
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
