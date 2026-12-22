const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host='http://127.0.0.1:39739', mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.json':'application/json'};
const k=8.9875517923e9, qe=1.602176634e-19;
function forceAt(q){
 const at=[.016,.031],source=[[9,-.04,0],[-6,.05,.02]];
 const terms=source.map(([Q,x,y])=>{const dx=at[0]-x,dy=at[1]-y,r=Math.hypot(dx,dy);const s=k*Q*q*1e-12/r**3;return [s*dx,s*dy]});
 return Math.hypot(terms[0][0]+terms[1][0],terms[0][1]+terms[1][1]);
}
const tests=[
 ['unit-09-lab-air-column.html','','336.0 m/s','#first','0.147','341.0 m/s','#answer','svg:has(#curve1)','adjacent resonances','same'],
 ['unit-10-lab-force.html','#planar',forceAt(2.4),'input[name=q]','0',0,'#data','#graph','displacement','Net magnitude'],
 ['unit-10-lab-force.html','#pair',k*6*qe**2/(.48e-9)**2,'input[name=d]','0.96',k*6*qe**2/(.96e-9)**2,'#data','#graph','centre-to-centre','Force magnitude'],
];
function numberByLabel(t,label){const rows=t.split(/\n+/).map(x=>x.trim()).filter(Boolean);const i=rows.indexOf(label);a.ok(i>=0,label);return Number.parseFloat(rows[i+1]);}
function expected(t,value,label){
 if(typeof value==='string'){a.ok(t.includes(value),t);return;}
 const v=numberByLabel(t,label);
 a.ok(Math.abs(v-value)<=Math.abs(value)*.00055+1e-15,`${label}: got ${v}, expected ${value}`);
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROME,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{for(const width of [320,1280])for(const [name,hash,initial,input,newValue,changed,result,chart,hint,label] of tests){
  const c=await b.newContext({viewport:{width,height:900},offline:true,reducedMotion:'reduce'});
  await c.addInitScript(()=>{window.print=()=>{window.psnPrintCalled=true}});
  const p=await c.newPage(), errors=[], external=[];p.on('pageerror',e=>errors.push(e.message));
  let upgraded=false;
  await c.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin!==host){external.push(u.href);return r.abort();}
   const file=u.pathname, layer=path.join(process.env.PSN_OVERLAY,file);
   const source=upgraded&&fs.existsSync(layer)?layer:path.join(process.env.PSN_SITE,file);
   if(!fs.existsSync(source)||!fs.statSync(source).isFile())return r.abort();
   return r.fulfill({body:fs.readFileSync(source),contentType:mime[path.extname(file)]||'text/plain'});
  });
  const url=host+'/portal/'+name+hash;
  const key=async (e,k='Enter')=>{await e.focus();await p.keyboard.press(k);};
  const read=()=>p.locator(result).innerText();
  const graph=()=>p.locator(chart).evaluate(e=>e.outerHTML);
  await p.goto(url);await p.locator(result).waitFor();await p.waitForFunction(s=>document.querySelector(s).textContent.trim().length>0,result);
  const base=await read(),oldGraph=await graph();
  expected(base,initial,label);
  upgraded=true;await p.reload();await p.getByRole('complementary',{name:'Laboratory review tools'}).waitFor();
  await p.waitForFunction(s=>document.querySelector(s).textContent.trim().length>0,result);
  a.equal(await read(),base);a.equal(await graph(),oldGraph);
  await key(p.getByText('Show step-by-step hints',{exact:true}),'Space');
  a.match(await p.locator('.psn-private-tools details').innerText(),new RegExp(hint,'i'));
  await key(p.getByRole('button',{name:'Jump to worked solution'}));
  a.equal(await p.evaluate(()=>document.activeElement.querySelector('h2').textContent.startsWith('Worked')),true);
  await key(p.getByRole('button',{name:'Classroom view'}));
  a.equal(await p.evaluate(()=>document.activeElement.classList.contains('psn-private-model')),true);
  if(process.env.PSN_EVIDENCE)await p.locator('.psn-private-model').screenshot({path:process.env.PSN_EVIDENCE+'/'+name.replace('.html','')+(hash||'').replace('#','-')+'-'+width+'.png'});
  await p.keyboard.press('Escape');
  a.equal(await p.getByRole('button',{name:'Classroom view'}).getAttribute('aria-pressed'),'false');
  await key(p.getByRole('button',{name:'Print model and solution'}));a.equal(await p.evaluate(()=>window.psnPrintCalled),true);
  await p.emulateMedia({media:'print'});a.equal(await p.locator('.psn-private-print').isVisible(),true);a.equal(await p.locator('.psn-private-model').isVisible(),true);
  a.equal(await p.locator('.psn-private-tools').isVisible(),false);await p.emulateMedia({media:'screen'});
  await key(p.getByRole('button',{name:'Explore',exact:true}));
  const edit=p.locator(input);
  await edit.focus();await p.keyboard.press('Control+a');await p.keyboard.type(newValue);
  expected(await read(),changed,label);a.notEqual(await graph(),oldGraph);
  await key(p.getByRole('button',{name:'Learn',exact:true}));a.equal(await read(),base);
  if(!hash){
   await p.locator('#scenario').selectOption('design');
   expected(await read(),(3*(331+.60*24)/425/4).toFixed(3)+' m for resonance 2','');
   await key(p.getByText('Show step-by-step hints',{exact:true}),'Space');a.match(await p.locator('.psn-private-tools details').innerText(),/third harmonic/);
  }
  a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
  a.deepEqual(errors,[]);a.deepEqual(external,[]);
  console.log(width+'px '+name+hash+' PASS: original result/SVG equal, keyboard controls, hints and focus, print CSS, independent physics in Learn/Explore'+(hash?'':' and second-resonance design'));
  await c.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
