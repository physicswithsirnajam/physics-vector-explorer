const {chromium}=require('playwright'),a=require('node:assert/strict');
const host=process.env.PSN_V1_ORIGIN||'http://127.0.0.1:38916'; a.equal(new URL(host).hostname,'127.0.0.1');
const launch=(s,t,g)=>{const A=t*Math.PI/180,x=s*Math.cos(A),y=s*Math.sin(A),T=2*y/g;return[T,y*y/(2*g),x*T]};
const cliff=(h,R,g)=>{const T=Math.sqrt(2*h/g);return[R/T,T]};
const angle=(r)=>[Math.atan(4*r)*180/Math.PI,r];
const cases=[
['03',launch(8,55,9.81),{speed:12,angle:5,gravity:10},launch(12,5,10)],
['07',angle(.35),{ratio:.05},angle(.05)],
['09',launch(16,40,9.81),{speed:20,angle:85,gravity:15},launch(20,85,15)],
['10',cliff(1.8,1.3,9.81),{height:2,range:0,gravity:10},cliff(2,0,10)],
['16',launch(11,25,9.81),{speed:11,angle:45,gravity:10},launch(11,45,10)]
];
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{for(const width of [320,1280])for(const [id,original,inputs,changed]of cases){
 const p=await b.newPage({viewport:{width,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort());
 await p.goto(host+'/numerical-laboratory/interface/#lab-phys11-u03-original-alt'+id);
 await p.locator('#rows tr').first().waitFor({state:'attached'}); const read=()=>p.locator('#rows tr').evaluateAll(es=>es.map(e=>parseFloat(e.children[1].textContent.replace('−','-'))));
 const eq=async wanted=>{const rows=await read();a.equal(rows.length,wanted.length);rows.forEach((v,i)=>a.ok(Math.abs(v-wanted[i])<.00011,JSON.stringify({id,i,v,wanted})));};
 await eq(original);if(width===1280)await p.pdf({path:id+'-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 for(const [k,v]of Object.entries(inputs)){const n=p.locator('#'+k);a.ok(await n.evaluate(el=>el.labels.length>0));await n.fill(String(v));}
 await eq(changed);a.ok(await p.locator('#chart-summary').textContent());a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(width===1280){await p.pdf({path:id+'-explore-A4.pdf',preferCSSPageSize:true,printBackground:true});const t=p.locator('#presentation');await t.press('Enter');
 const bounds=await p.evaluate(keys=>Object.fromEntries(['symbol','result','graph','physical-setup',...keys].map(k=>{const el=document.getElementById(k),r=el.getBoundingClientRect();return[k,[r.top,r.bottom,r.left,r.right,r.width,el.getClientRects().length]];})),Object.keys(inputs));
 const fit=Object.values(bounds).every(([t,b,l,r,w,n])=>t>=0&&b<=720&&l>=0&&r<=1280&&w>0&&n>0);
 a.ok(fit,JSON.stringify(bounds));await p.screenshot({path:id+'-projector.png'});await p.keyboard.press('Escape');a.ok(await t.evaluate(el=>el===document.activeElement));console.log(JSON.stringify({id,fit,bounds}));}
 const invalid=p.locator('#'+Object.keys(inputs)[0]);await invalid.fill('-1000');a.ok(await p.locator('#print').isDisabled());a.deepEqual(errors,[]);
 console.log(JSON.stringify({id,width,original,changed,invalidGuard:true,keyboard:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
