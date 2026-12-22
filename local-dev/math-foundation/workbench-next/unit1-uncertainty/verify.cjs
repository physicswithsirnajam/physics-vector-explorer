const {chromium}=require('playwright'),a=require('node:assert/strict');
const host=process.env.PSN_V1_ORIGIN;
if(new URL(process.env.PSN_V1_ORIGIN).hostname!=='127.0.0.1')throw Error('Loopback review only');
const geometry=(radius,radiusError,c)=>[radius-radiusError,radius,radius+radiusError].map(r=>[r,Math.PI*r*r,...c?[2*Math.PI*r]:[]]);
const poly=({percentX:X,percentY:Y,percentZ:Z})=>[[X,2*X],[Y,2*Y],[Z,Z]];
const resistance=({voltage:V,voltageError:dV,current:I,currentError:dI})=>[[I+dI,(V-dV)/(I+dI)],[I,V/I],[I-dI,(V+dV)/(I-dI)]];
const electric=({resistor:R,resistorError:dR,current:I,currentError:dI})=>[[I-dI,(R-dR)*(I-dI)**2],[I,R*I**2],[I+dI,(R+dR)*(I+dI)**2]];
const tests=[
 ['ex03',resistance,{currentError:0},'currentError',2.73,'Exact lower:'],
 ['ex04',d=>geometry(d.radius,d.radiusError,false),{radiusError:.32},'radiusError',10,'exact bounds outside'],
 ['as03',d=>geometry(d.radius,d.radiusError,true),{radiusError:0},'radiusError',12,'ΔC = 2πΔr'],
 ['np03',poly,{percentX:0,percentY:0,percentZ:0},'percentY',100,'First-order total'],
 ['np08',electric,{currentError:0,resistorError:0},'currentError',10,'Exact lower:']
];
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{for(const width of [320,1280])for(const [id,oracle,change,badKey,badV,worked]of tests){
 const p=await b.newPage({viewport:{width,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort());await p.goto(host+'/numerical-laboratory/interface/#lab-phys11-u01-'+id);
 await p.locator('#rows tr').first().waitFor({state:'attached'});
 const check=async want=>{const rows=await p.locator('#rows tr').evaluateAll(es=>es.map(e=>[...e.children].map(x=>parseFloat(x.textContent)).filter(Number.isFinite)));a.equal(rows.length,want.length);rows.forEach((r,i)=>{a.equal(r.length,want[i].length);r.forEach((v,j)=>a.ok(Math.abs(v-want[i][j])<Math.max(.000001,Math.abs(v)*.000006),JSON.stringify({id,rows,want})));});};
 const d=await p.locator('#inputs input[type=number]').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.id,Number(e.value)])));
 await check(oracle(d));if(width===1280)await p.pdf({path:id+'-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 for(const [k,v] of Object.entries(change)){const el=p.locator('#'+k);a.ok(await el.evaluate(e=>e.labels.length>0));await el.fill(String(v));}
 await check(oracle({...d,...change}));a.ok((await p.locator('#intermediate').innerText()).includes(worked));
 a.ok(await p.locator('#chart-summary').textContent());a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(width===1280){await p.pdf({path:id+'-explore-A4.pdf',preferCSSPageSize:true,printBackground:true});const bt=p.locator('#presentation');await bt.press('Enter');const bounds=await p.evaluate(keys=>Object.fromEntries(['symbol','result','graph','diagram',...keys].map(k=>{const e=document.getElementById(k),r=e.getBoundingClientRect();return[k,[r.top,r.bottom,r.width]];})),Object.keys(d));await p.screenshot({path:id+'-projector.png'});await p.keyboard.press('Escape');a.ok(await bt.evaluate(e=>e===document.activeElement));console.log(JSON.stringify({id,bounds,fit:Object.values(bounds).every(([t,b,w])=>t>=0&&b<=720&&w>0)}));}
 await p.locator('#'+badKey).fill(String(badV));a.ok(await p.locator('#print').isDisabled());a.deepEqual(errors,[]);
 console.log(JSON.stringify({id,width,learn:oracle(d),explore:oracle({...d,...change}),invalid:true,keyboard:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
