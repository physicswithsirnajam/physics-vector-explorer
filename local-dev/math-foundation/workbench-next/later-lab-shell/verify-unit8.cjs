'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const origin='http://127.0.0.1:38209', R=8.31446261815324,pi=Math.PI;
const g=(id,label,field,value,before,after)=>['gas-energy',id,label,field,value,before,after];
const t=(id,label,field,value,before,after)=>['thermal-cycles',id,label,'f-'+field,value,before,after];
const cases=[
 g('gas','Pressure','T','400',.22*R*310/3.8,.22*R*400/3.8),
 g('particles','Amount','p','140',112*6.4/(R*303),140*6.4/(R*303)),
 g('cylinder','Absolute pressure','r','16',.25*R*318/(1000*pi*.08**2*.24),.25*R*318/(1000*pi*.16**2*.24)),
 g('compression','Work by the gas','p2','105',105*4.2*Math.log(105/175),0),
 g('isobaric','Initial volume','workOn','200',145/(167*(1-.45)),200/(167*(1-.45))),
 g('volume','Signed change in volume','dT','-18',3.6*18/295,-3.6*18/295),
 g('stir','Internal-energy change','stirIn','1200',300-980,1200-980),
 g('heater','Heating time','power','620',1.1*4180*12/(.84*310),1.1*4180*12/(.84*620)),
 t('engine','Work out','heatInJ','1000',875*(1-306/510),1000*(1-306/510)),
 t('engine/actual','Heat rejected','actualPct','40',920*.70,920*.60),
 t('engine/target','Required hot reservoir','targetPct','50',308/.4,308/.5),
 t('refrigerator','Heat delivered','workInJ','100',92*320/(320-256),100*320/(320-256)),
 t('isothermal','Sample entropy change','heatIntoSystemJ','480',-480/320,480/320),
 t('phase','Sample entropy change','direction','freeze',.24*142500/285,-.24*142500/285),
 t('sensible','Sample entropy change','finalK','360',75*Math.log(300/360),0),
];
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.json':'application/json'};
const numeric=(t)=>Number.parseFloat(t.replace(/,/g,'').replace(/−/g,'-'));
const close=(a,b)=>assert.ok(Math.abs(a-b)<=.001+Math.abs(b)*.00055,`actual ${a} expected ${b}`);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROME,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{for(const width of [320,1280])for(const [file,mode,label,field,change,baseline,changed] of cases){
  const c=await browser.newContext({viewport:{width,height:900},offline:true,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));let overlay=false;
  await c.route('**/*',async route=>{
   const u=new URL(route.request().url());if(u.origin!==origin)throw new Error('Unexpected origin '+u.origin);
   const layer=path.join(process.env.PSN_OVERLAY,u.pathname),f=overlay&&fs.existsSync(layer)?layer:path.join(process.env.PSN_SITE,u.pathname);
   if(!fs.existsSync(f)||!fs.statSync(f).isFile())return route.abort();
   return route.fulfill({body:fs.readFileSync(f),contentType:mime[path.extname(f)]||'text/plain'});
  });
  const gas=file==='gas-energy';
  const node=gas?p.locator('#results p').filter({has:p.getByText(label,{exact:true})}):p.locator('#rows tr').filter({has:p.getByRole('rowheader',{name:label,exact:true})}).locator('td');
  const read=async()=>numeric((await node.innerText()).replace(gas?label+':':'','').trim());
  const result=gas?'#results':'#rows',graph=p.locator('#graph');
  const snapshot=async()=>[await p.locator(result).innerHTML(),await graph.innerHTML()];
  const key=async(el,key='Enter')=>{await el.focus();await p.keyboard.press(key)};
  await p.goto(origin+'/portal/unit-08-lab-'+file+'.html#'+mode);await node.waitFor();close(await read(),baseline);
  const before=await snapshot();
  overlay=true;await p.reload();await p.getByRole('complementary',{name:'Laboratory review tools'}).waitFor();await node.waitFor();
  assert.deepEqual(await snapshot(),before);
  await key(p.getByText('Show step-by-step hints',{exact:true}),'Space');
  assert.ok((await p.locator('.psn-private-tools ol').innerText()).length>60);
  if(mode==='sensible')assert.match(await p.locator('.psn-private-tools details').innerText(),/Supplementary only/);
  await key(p.getByRole('button',{name:'Classroom view'}));assert.equal(await p.evaluate(()=>document.activeElement.classList.contains('psn-private-model')),true);await p.keyboard.press('Escape');
  await key(p.locator('#explore'));const edit=p.locator('#'+field);
  if(field==='f-direction')await edit.selectOption(change);else{await edit.focus();await p.keyboard.press('Control+a');await p.keyboard.type(change);}
  close(await read(),changed);
  assert.notDeepEqual(await snapshot(),before);
  if(mode==='engine/actual'){
   await edit.focus();await p.keyboard.press('Control+a');await p.keyboard.type('50');
   await p.getByRole('alert').waitFor();assert.match(await p.getByRole('alert').innerText(),/reversible|Carnot/i);
  }
  await key(p.locator('#learn'));close(await read(),baseline);assert.deepEqual(await snapshot(),before);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
  assert.match(await p.getByRole('link',{name:'Back to Unit 8 Numerical Laboratory'}).getAttribute('href'),/unit-08-numerical-laboratory\.html$/);
  await p.emulateMedia({media:'print'});assert.equal(await p.locator('.psn-private-print').isVisible(),true);assert.equal(await p.locator('.psn-private-tools').isVisible(),false);
  if(process.env.PSN_EVIDENCE&&['stir','engine/target','sensible'].includes(mode)){
   const file=process.env.PSN_EVIDENCE+'/'+mode.replace('/','-')+'-'+width;
   if(width===1280)await p.pdf({path:file+'.pdf',format:'A4',printBackground:true});
   await p.emulateMedia({media:'screen'});await p.locator('.psn-private-model').screenshot({path:file+'.png'});
  }
  assert.deepEqual(errors,[]);await c.close();
  console.log(width+'px '+file+'#'+mode+' PASS '+label+' '+baseline.toPrecision(6)+' → '+changed.toPrecision(6));
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
