const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const base='http://127.0.0.1:39739';
const site=process.env.PSN_SITE, overlay=process.env.PSN_OVERLAY;
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const k=8.9875517923e9;
const eps=(a,b,tol)=>assert.ok(Math.abs(a-b)<=tol,`observed ${a}, expected ${b}, tolerance ${tol}`);
const num=s=>Number.parseFloat(s.trim().replace(/,/g,''));
async function check(p,s,n,t){eps(num(await p.locator(s).innerText()),n,t);}
async function pair(p,label){return num(await p.locator('#data dt').getByText(label,{exact:true}).evaluate(e=>e.nextElementSibling.textContent));}
async function echeck(p,label,n){eps(await pair(p,label),n,Math.max(1e-18,Math.abs(n)*.00055));}
const input=q=>`input[name="${q}"]`;
const key=async(p,s)=>{await p.locator(s).focus();await p.keyboard.press('Enter');};
const edit=(p,s,v)=>p.locator(s).fill(String(v));
const faults=[];
function bounded(label,cond){assert.ok(cond,label);}
async function test(p,id){
 if(id==='radial-doppler'){
  await check(p,'#observed',640*(344+12)/(344-16),.006);
  const dimensions=await p.locator('mfrac').evaluate(e=>{
   const a=e.children[0].getBoundingClientRect(),b=e.children[1].getBoundingClientRect();
   return {above:a.bottom<b.top,width:Math.min(a.width,b.width)};
  });
  assert.ok(dimensions.above&&dimensions.width>18);
  const dx=await p.locator('#graph-reading').getAttribute('cx');
  await key(p,'#explore');
  await key(p,'[data-preset=same-motion]');await check(p,'#observed',640,.001);await check(p,'#shift',0,.001);
  assert.match(await p.locator('#relation').textContent(),/steady separation/);
  assert.notEqual(await p.locator('#graph-reading').getAttribute('cx'),dx);
  await key(p,'[data-preset=receding]');await check(p,'#observed',640*(344-12)/(344+16),.006);
  assert.match(await p.locator('#relation').textContent(),/receding/);
  await edit(p,'#source',121);assert.equal(await p.locator('#error').isVisible(),true);
  await key(p,'#learn');await check(p,'#observed',640*356/328,.006);
 }else if(id==='string-and-timing'){
  await check(p,'#answer',5*54/(2*150),.0005);assert.equal(await p.locator('#nodes circle').count(),6);
  await check(p,'#periodAnswer',1000/150,.0006);
  await key(p,'#explore');
  await p.locator('#given').selectOption('period');await edit(p,'#period',.005);
  await check(p,'#answer',5*54*.005/2,.0005);await check(p,'#timeFrequency',200,.001);
  await p.locator('#given').selectOption('count');await edit(p,'#n',3);await edit(p,'#cycles',90);await edit(p,'#duration',.45);
  await check(p,'#answer',90/.45*(2*.90/3),.05);
  assert.equal(await p.locator('#nodes circle').count(),4);
  await edit(p,'#measuredLength',.72);await check(p,'#answer',96,.05);
  await edit(p,'#cycles',90.5);assert.equal(await p.locator('#error').isVisible(),true);
  await key(p,'#learn');await check(p,'#answer',.9,.0005);
 }else if(id==='wave-receiver'){
  await check(p,'#reading-1',18/.08,.001);await check(p,'#reading-5',18*3.5*.65,.001);
  await check(p,'#reading-10',18*3.5*.65*1.5**2,.001);
  await key(p,'#explore');
  await key(p,'#inverse-power');await check(p,'#reading-2',225*.32*.25,.001);
  await edit(p,'#width',.4);await check(p,'#reading-2',225*.4*.25,.001);
  await key(p,'#inverse-amplitude');await check(p,'#reading-6',2,.001);await check(p,'#reading-9',4,.001);
  await key(p,'#zero');await check(p,'#reading-5',0,.001);
  assert.match(await p.locator('#energy-ratio').textContent(),/Undefined \(both collected energies are zero\)/);
  await check(p,'#reading-9',2.25,.001);
  await key(p,'#learn');await check(p,'#reading-5',40.95,.001);
 }else if(id==='voltage#axis'){
  const V=x=>k*(7e-9/Math.abs(x)-3e-9/Math.abs(x-.08));
  await echeck(p,'Net voltage',V(.02));
  await key(p,'#explore');await edit(p,input('probe'),60);
  await echeck(p,'Net voltage',V(.60));
  assert.equal(await p.locator('#graph [data-probe-x]').getAttribute('data-probe-x'),'60');
  assert.ok(await p.locator('#graph path').count()>=3);
  await edit(p,input('probe'),5.6);await echeck(p,'Net voltage',0);
  assert.ok(await pair(p,'Signed horizontal field')>10000);
  await edit(p,input('probe'),0);assert.equal(await p.locator('#problem').isVisible(),true);
  await key(p,'#learn');await echeck(p,'Net voltage',V(.02));
 }else if(id==='voltage#inverse'){
  const r=124.6/710,q=-124.6*r/k;
  await echeck(p,'Distance from source',r*100);await echeck(p,'Inferred charge',q*1e9);
  await key(p,'#explore');await edit(p,input('V'),124.6);
  await echeck(p,'Inferred charge',-q*1e9);await echeck(p,'Distance from source',r*100);
  await edit(p,input('V'),0);assert.equal(await p.locator('#problem').isVisible(),true);
  await key(p,'#learn');await echeck(p,'Inferred charge',q*1e9);
 }else if(id==='radial#sphere'){
  const q=-8.6e-9,R=.062,r=.093;
  await echeck(p,'Signed radial field',k*q/r**2);await echeck(p,'Voltage',k*q/r);
  await key(p,'#explore');await edit(p,input('r'),0);await echeck(p,'Signed radial field',0);
  await echeck(p,'Voltage',k*q/R);
  await edit(p,input('r'),6.2);await echeck(p,'Just-inside field',0);
  await echeck(p,'Signed radial field',k*q/R**2);await echeck(p,'Voltage',k*q/R);
  await key(p,'#learn');await echeck(p,'Signed radial field',k*q/r**2);
 }else if(id==='radial#point'){
  const q=5.7e-9,r=.114;
  await echeck(p,'Signed radial field',k*q/r**2);
  await key(p,'#explore');await edit(p,input('q'),-5.7);await echeck(p,'Signed radial field',-k*q/r**2);
  await echeck(p,'Field magnitude',k*q/r**2);await echeck(p,'Voltage',-k*q/r);
  await edit(p,input('r'),0);assert.equal(await p.locator('#problem').isVisible(),true);
  await key(p,'#learn');await echeck(p,'Signed radial field',k*q/r**2);
 }else if(id==='radial#fit'){
  const E=830,r=.138;
  await echeck(p,'Inferred signed charge',-E*r*r/k*1e9);await echeck(p,'Voltage under your assumption',-E*r);
  await key(p,'#explore');await edit(p,input('direction'),1);await echeck(p,'Voltage under your assumption',E*r);
  await edit(p,input('E'),0);await echeck(p,'Inferred signed charge',0);await echeck(p,'Voltage under your assumption',0);
  await edit(p,input('direction'),0);assert.equal(await p.locator('#problem').isVisible(),true);
  await key(p,'#learn');await echeck(p,'Voltage under your assumption',-E*r);
 }else if(id==='uniform#balance'){
  const E=720/.035,m=3.2e-9;
  await echeck(p,'Signed vertical field',E);await echeck(p,'Charge for balance',m*9.81/E*1e12);
  await key(p,'#explore');await edit(p,input('q'),-1.6);
  await echeck(p,'Signed net force',-1.6e-12*E-m*9.81);
  await edit(p,input('hi'),0);await echeck(p,'Signed vertical field',0);
  assert.match(await p.locator('#data').innerText(),/No finite charge/);
  await key(p,'#learn');await echeck(p,'Signed vertical field',E);
 }else if(id==='uniform#work'){
  const E=720/.035,h=.008-.027;
  await echeck(p,'Potential change',-E*h);await echeck(p,'Work by electric field',1.6e-12*E*h);
  await echeck(p,'Work by gravity',-3.2e-9*9.81*h);
  await key(p,'#explore');await edit(p,input('b'),2.7);
  for(const l of ['Potential change','Work by electric field','Work by gravity'])await echeck(p,l,0);
  await key(p,'#learn');await echeck(p,'Work by gravity',-3.2e-9*9.81*h);
 }
}
const ids=['radial-doppler','string-and-timing','wave-receiver','voltage#axis','voltage#inverse','radial#sphere','radial#point','radial#fit','uniform#balance','uniform#work'];
const urlName=id=>{const [slug,variant]=id.split('#');return '/portal/unit-'+(variant?'10':'09')+'-lab-'+slug+'.html'+(variant?'#'+variant:'');};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROME,
   args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const width of [320,1280]){
   for(const id of ids){
    const c=await browser.newContext({viewport:{width,height:width===320?800:720},reducedMotion:'reduce'});
    const p=await c.newPage(),js=[],net=[];p.on('pageerror',e=>js.push(e.message));
    await c.route('**/*',async r=>{
     const u=new URL(r.request().url());
     if(u.origin!==base){net.push(u.href);return r.abort();}
     const layer=overlay&&path.join(overlay,u.pathname),file=layer&&fs.existsSync(layer)?layer:path.join(site,u.pathname);
     if(!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
     return r.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'text/plain'});
    });
    try{
     await p.goto(base+urlName(id));await p.waitForFunction(()=>document.querySelector('#learn')?.getAttribute('aria-pressed')==='true');
     await test(p,id);
     if(id.includes('#'))assert.equal(await p.locator('#worked-sections h3').count(),8);
     bounded('page not horizontally clipped',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     if(overlay){
      const shell=p.getByRole('complementary',{name:'Laboratory review tools'});
      assert.equal(await shell.isVisible(),true);
      await shell.getByText('Show step-by-step hints',{exact:true}).press('Space');
      assert.match(await shell.locator('details').innerText(),/Common mistake:\s+.{10}/);
      await shell.getByRole('button',{name:'Classroom view'}).press('Enter');
      assert.equal(await p.evaluate(()=>document.activeElement.classList.contains('psn-private-model')),true);
      if(id==='string-and-timing') {
       assert.match(await p.locator('.psn-private-model h2').innerText(),/Physical setup and mode shape/);
      }
      if(process.env.PSN_EVIDENCE)await p.screenshot({path:path.join(process.env.PSN_EVIDENCE,id.replace('#','-')+'-'+width+'.png')});
      await p.keyboard.press('Escape');
      assert.equal(await shell.getByRole('button',{name:'Classroom view'}).getAttribute('aria-pressed'),'false');
      await p.emulateMedia({media:'print'});
      assert.equal(await p.locator('.psn-private-print').isVisible(),true);
      assert.equal(await shell.isVisible(),false);
     }
     assert.deepEqual(js,[]);assert.deepEqual(net,[]);
     console.log(`PASS ${width}px ${id} independent physics, live Explore, Learn reset`+(overlay?' + private shell keyboard/hint/projection/print media':''));
    }catch(e){
     faults.push([width,id,e.message]);console.error('FAIL',width,id,e.stack);
    }finally{await c.close();}
   }
  }
 }finally{await browser.close();}
 assert.deepEqual(faults,[]);
})().catch(e=>{console.error(e);process.exitCode=1;});
