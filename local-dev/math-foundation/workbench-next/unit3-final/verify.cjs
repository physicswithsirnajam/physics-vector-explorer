const {chromium}=require('playwright'),a=require('node:assert/strict'),{execFileSync}=require('child_process');
const host=process.env.PSN_V1_ORIGIN;
if(new URL(process.env.PSN_V1_ORIGIN).hostname!=='127.0.0.1')throw Error('Loopback review only');
const pair=({u,v,a,carInitial:i,carFinal:f,carDistance:s})=>[(u-v)/3.6/a,(f*f-i*i)/(2*s),2*s/(i+f)];
const recoil=({massA:M,m,w})=>[-m*w/M,w,-m*w/(M+m),M*w/(M+m)];
const impulse=({m,u,v,s})=>{const t=2*s/(v+u),a=(v*v-u*u)/(2*s);return[a,t,m*a,m*(v-u),m*u,m*v];};
const cases=[
 ['14',pair,{v:54,carInitial:10},'v','1000'],
 ['17',recoil,{w:0},'w','1000'],
 ['18',impulse,{u:5.5,v:1.5},'m','1000'],
];
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{for(const width of [320,1280])for(const [id,oracle,changes,badKey,bad] of cases){
 const p=await b.newPage({viewport:{width,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort());await p.goto(host+'/numerical-laboratory/interface/#lab-phys11-u03-original-alt'+id);
 await p.locator('#rows tr').first().waitFor({state:'attached'});
 const read=()=>p.locator('#rows tr').evaluateAll(es=>es.map(e=>parseFloat(e.children[1].textContent.replace('−','-'))));
 const eq=async want=>{const rows=await read();a.equal(rows.length,want.length);rows.forEach((v,i)=>a.ok(Math.abs(v-want[i])<.00011,JSON.stringify({id,i,rows,want})));};
 const d=await p.locator('#inputs input[type=number]').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.id,Number(e.value)])));a.ok(Object.keys(d).length);
 await eq(oracle(d));if(width===1280)await p.pdf({path:id+'-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 for(const [k,val] of Object.entries(changes)){const el=p.locator('#'+k);a.ok(await el.evaluate(e=>e.labels.length>0));await el.fill(String(val));}
 await eq(oracle({...d,...changes}));a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));a.ok(await p.locator('#chart-summary').textContent());
 if(width===1280){const f=id+'-explore-A4.pdf';await p.pdf({path:f,preferCSSPageSize:true,printBackground:true});a.match(execFileSync('pdfinfo',[f],{encoding:'utf8'}),/Page size:.*\(A4\)/);const btn=p.locator('#presentation');await btn.press('Enter');const fit=await p.evaluate(keys=>Object.fromEntries(['symbol','result','graph','physical-setup',...keys].map(k=>{const e=document.getElementById(k),r=e.getBoundingClientRect();return[k,[r.top,r.bottom,r.width]];})),Object.keys(d));
 a.deepEqual(await p.locator('#graph rect.reference').evaluate(el=>[getComputedStyle(el).fill,getComputedStyle(el).stroke]),['rgb(244, 213, 138)','rgb(255, 244, 214)']);
 if(id==='17')a.match(await p.locator('#physical-setup-desc').textContent(),/remain at rest, with no separation/);
 await p.screenshot({path:id+'-projector.png'});await p.keyboard.press('Escape');a.ok(await btn.evaluate(e=>e===document.activeElement));
 console.log(JSON.stringify({id,bounds:fit,fit:Object.values(fit).every(([t,b,w])=>t>=0&&b<=720&&w>0)}));}
 await p.locator('#'+badKey).fill(bad);a.ok(await p.locator('#print').isDisabled());a.deepEqual(errors,[]);
 console.log(JSON.stringify({id,width,learn:oracle(d),explore:oracle({...d,...changes}),invalidPrintGuard:true,keyboard:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
