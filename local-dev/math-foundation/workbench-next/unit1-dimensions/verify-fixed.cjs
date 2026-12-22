const {chromium}=require('playwright'),a=require('node:assert/strict');
const host=new URL(process.env.PSN_V1_ORIGIN).origin; a.equal(new URL(host).hostname,'127.0.0.1');
const tests=[
 ['ex02',[0,0,1],{massPower:1,lengthPower:1,gravityPower:-1},[1,0,2],'massPower',.25],
 ['as02',[0,1,-2],{option:3},[0,2,-3],'option',0],
 ['np02',[0,0,0],{velocityPower:1,timePower:3},[0,-1,1],'timePower',4.5],
 ['np04',[1,-1,-1],{radiusPower:2,speedPower:2},[1,-3,0],'speedPower',4.5],
 ['np05',[1,-1,-2],{densityPower:2,gravityPower:-1,depthPower:3},[2,-4,2],'gravityPower',4.5],
];
const t=a=>'('+a.map(x=>String(x).replace('-','−')).join(', ')+')';
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{for(const width of [320,1280])for(const [id,learn,change,changed,badKey,badV] of tests){
 const p=await b.newPage({viewport:{width,height:720}}), errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort());
 await p.goto(host+'/numerical-laboratory/interface/#lab-phys11-u01-'+id);await p.locator('#rows tr').first().waitFor({state:'attached'});
 const check=async wanted=>{const d=await p.locator('#chart-summary').textContent();a.ok(d.startsWith('Current '+t(wanted)),JSON.stringify({id,wanted,d}));return d;};
 await check(learn);
 if(width===1280)await p.pdf({path:id+'-learn-A4.pdf',preferCSSPageSize:true,printBackground:true});
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 for(const [k,v]of Object.entries(change)){const el=p.locator('#'+k);a.ok(await el.evaluate(e=>e.labels.length>0));await el.fill(String(v));}
 if (['np02','np04','np05'].includes(id)) {
  const formula=p.locator('#symbol math');
  const expected={np02:['1','3'],np04:['2','2'],np05:['2','−1','3']}[id];
  a.deepEqual(await formula.locator('msup > :last-child').allTextContents(),expected);
  if(id==='np05')a.ok(!(await formula.textContent()).includes('='));
  const spoken=await formula.getAttribute('aria-label'); a.match(spoken,/power/);
  await p.locator('#text-mode').check(); a.equal(await p.locator('#symbol').textContent(),spoken);
  await p.locator('#text-mode').uncheck(); a.equal(await formula.count(),1);
 }
 const actual=await check(changed);if(id==='np02')a.ok(actual.includes('second expression '+t([0,1,1])));
 a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));a.match(await p.locator('#intermediate').innerText(),/contributes|denominator|dimensionless|exponent|subtracting/);
 if(width===1280){await p.pdf({path:id+'-explore-A4.pdf',preferCSSPageSize:true,printBackground:true});const bt=p.locator('#presentation');await bt.press('Enter');const bounds=await p.evaluate(keys=>Object.fromEntries(['symbol','result','graph','inputs',...keys].map(k=>{const r=document.getElementById(k).getBoundingClientRect();return[k,[r.top,r.bottom,r.width]];})),Object.keys(change));await p.screenshot({path:id+'-projector.png'});await p.keyboard.press('Escape');a.ok(await bt.evaluate(e=>e===document.activeElement));console.log(JSON.stringify({id,bounds,fit:Object.values(bounds).every(([t,b,w])=>t>=0&&b<=720&&w>0)}));}
 await p.locator('#'+badKey).fill(String(badV));a.ok(await p.locator('#print').isDisabled());a.ok(await p.locator('#graph').isHidden());a.deepEqual(errors,[]);
 console.log(JSON.stringify({id,width,learn,changed,actual,invalid:true,keyboard:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
