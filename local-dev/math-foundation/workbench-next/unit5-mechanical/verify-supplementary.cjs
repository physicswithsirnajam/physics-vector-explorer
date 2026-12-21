const {chromium}=require('playwright'),a=require('node:assert/strict'),{execFileSync}=require('child_process');
const host=new URL(process.env.PSN_V1_ORIGIN).origin; a.equal(new URL(host).hostname,'127.0.0.1');
const lamp=({inputPower:i,lightPower:l,time:t})=>[i*t,l*t,(i-l)*t,100*l/i];
const dose=({target:e,eff,time:t})=>{const i=e/(eff/100);return [i,e,i-e,i/t];};
const cases=[
['05',lamp,{inputPower:25,lightPower:0,time:40},'lightPower','26'],
['12',dose,{eff:40,target:144,time:18},'eff','0']
];
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{for(const width of [320,1280])for(const [id,oracle,changes,badKey,bad] of cases){
 const p=await b.newPage({viewport:{width,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort());await p.goto(host+'/numerical-laboratory/interface/?unit=5#lab-phys11-u05-original-alt'+id);
 await p.locator('#rows tr').first().waitFor({state:'attached'});
 const read=()=>p.locator('#rows tr').evaluateAll(es=>es.map(e=>parseFloat(e.children[1].textContent.replace('−','-'))));
 const eq=async want=>{const rows=await read();a.equal(rows.length,want.length);rows.forEach((v,i)=>a.ok(Math.abs(v-want[i])<.00011,JSON.stringify({id,i,rows,want})));};
 const d=await p.locator('#inputs input[type=number]').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.id,Number(e.value)])));a.ok(Object.keys(d).length);
 await eq(oracle(d));
 a.match(await p.locator('#source-line').innerText(),/supplement|no direct FBISE/i);
 if(width===1280)await p.pdf({path:id+'-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 for(const [k,val] of Object.entries(changes)){const el=p.locator('#'+k);a.ok(await el.evaluate(e=>e.labels.length>0));await el.fill(String(val));}
 await eq(oracle({...d,...changes}));
 const boundary=id==='05'?{lightPower:25}:{target:0};
 const interpretation=id==='05'?/no other transfer|100%/i:/standby/i;
 a.match(await p.locator('#chart-summary').textContent(),id==='05'?/no collected light/i:/uniform delivery/i);
 for(const [k,val] of Object.entries(boundary))await p.locator('#'+k).fill(String(val));
 await eq(oracle({...d,...changes,...boundary}));
 a.match(await p.locator('#chart-summary').textContent(),interpretation);
 a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));a.ok(await p.locator('#chart-summary').textContent());
 if(width===1280){const f=id+'-explore-A4.pdf';await p.pdf({path:f,preferCSSPageSize:true,printBackground:true});a.match(execFileSync('pdfinfo',[f],{encoding:'utf8'}),/Page size:.*\(A4\)/);const btn=p.locator('#presentation');await btn.press('Enter');const fit=await p.evaluate(keys=>Object.fromEntries(['symbol','result','graph','physical-setup',...keys].map(k=>{const e=document.getElementById(k),r=e.getBoundingClientRect();return[k,[r.top,r.bottom,r.width]];})),Object.keys(d));
 a.ok(Object.values(fit).every(([t,b,w])=>t>=0&&b<=720&&w>0),JSON.stringify(fit)); await p.screenshot({path:id+'-projector.png'});await p.keyboard.press('Escape');a.ok(await btn.evaluate(e=>e===document.activeElement));
 console.log(JSON.stringify({id,bounds:fit,fit:Object.values(fit).every(([t,b,w])=>t>=0&&b<=720&&w>0)}));}
 await p.locator('#'+badKey).fill(bad);a.ok(await p.locator('#print').isDisabled());a.deepEqual(errors,[]);
 console.log(JSON.stringify({id,width,learn:oracle(d),explore:oracle({...d,...changes}),invalidPrintGuard:true,keyboard:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
