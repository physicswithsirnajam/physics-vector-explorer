const {chromium}=require('playwright'),assert=require('node:assert/strict'),{execFileSync}=require('child_process');
const origin=process.env.PSN_V1_ORIGIN||'http://127.0.0.1:38904';
assert.equal(new URL(origin).hostname,'127.0.0.1');
const vals={4:[1.2,2.8,3.6,1.1],5:[.8,1.6,3,-.5],11:[.6,1.4,3.5,-1]};
function expected([a,b,u,w],stick){const p=a*u+b*w,c=p/(a+b),s=stick?0:u-w,v1=c-b*s/(a+b),v2=c+a*s/(a+b);return [v1,v2,p,p,.5*(a*u*u+b*w*w),.5*(a*v1*v1+b*v2*v2)];}
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{for(const width of [320,1280])for(const id of ['04','05','11']){
const p=await b.newPage({viewport:{width,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
await p.goto(origin+'/numerical-laboratory/interface/#lab-phys11-u03-original-alt'+id);
const check=async wanted=>{const rows=await p.locator('#rows tr').evaluateAll(es=>es.map(e=>parseFloat(e.children[1].textContent.replace('−','-'))));assert.equal(rows.length,6);rows.forEach((v,i)=>assert.ok(Math.abs(v-wanted[i])<.00011,JSON.stringify({id,i,v,wanted})));};
await p.locator('#rows tr').first().waitFor({state:'attached'}); await check(expected(vals[Number(id)],id==='05'));
if(width===1280&&!process.env.PROJECT_ONLY)await p.pdf({path:id+'-learn.pdf',preferCSSPageSize:true,printBackground:true});
await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
const inputs=[2,2,3,-3];for(const [i,k]of ['m1','m2','u1','u2'].entries()){const node=p.locator('#'+k);assert.ok(await node.evaluate(e=>e.labels.length>0));await node.fill(String(inputs[i]));}
await check(expected(inputs,id==='05'));assert.match(await p.locator('#observation').innerText(),/snapshots/);assert.match(await p.locator('#chart-summary').textContent(),/negative left/);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
if(width===1280){const bt=p.locator('#presentation');await bt.press('Enter');const fit=await p.evaluate(()=>Object.fromEntries(['#symbol','#result','#physical-setup','#graph','#m1','#m2','#u1','#u2'].map(sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect();return [sel,[r.top,r.bottom,r.left,r.right]];})));console.log(JSON.stringify({id,fit}));assert.ok(Object.values(fit).every(([t,b,l,r])=>t>=0&&b<=720&&l>=0&&r<=1280));await p.screenshot({path:id+'-projector-final.png'});await p.keyboard.press('Escape');assert.ok(await bt.evaluate(e=>e===document.activeElement));if(!process.env.PROJECT_ONLY)await p.pdf({path:id+'-explore.pdf',preferCSSPageSize:true,printBackground:true});}
await p.locator('#u1').fill('-3');assert.ok(await p.locator('#data').isHidden());assert.ok(await p.locator('#print').isDisabled());assert.deepEqual(errors,[]);
console.log(JSON.stringify({id,width,independentOracle:true,rejectedNoApproach:true,keyboard:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
