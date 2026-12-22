const {chromium}=require('playwright'),a=require('node:assert/strict'),target=require('./browser-target.cjs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROME,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{for(const width of [320,1280]){
  const c=await b.newContext({viewport:{width,height:900},offline:true,reducedMotion:'reduce'});const p=await c.newPage(),err=[];
  const clean=await target.setup(c,p);p.on('pageerror',e=>err.push(e.message));
  const go=target.url(), region=p.getByRole('region',{name:'This tab’s revision plan'});
  const key=async (el)=>{await el.focus();await p.keyboard.press('Enter')};
  await p.goto(go+'#desk/waves');await key(region.getByRole('button',{name:'Use this as my next step'}));
  a.equal(await p.evaluate(()=>document.activeElement.id),'session-plan-title');
  a.match(await region.innerText(),/which quantity is fixed/);
  a.equal(await region.getByRole('link',{name:'Open the published Unit Desk'}).getAttribute('href'),'/portal/unit-09-learning-desk-v387.html');
  await key(p.getByRole('link',{name:'Dashboard',exact:true}));
  await region.getByRole('heading',{name:'Unit 09 · Waves'}).waitFor();
  await key(p.getByRole("link",{name:"See why and choose revision"}));
  await key(p.getByRole("button",{name:"Dismiss suggestion"}));
  await region.getByRole("heading",{name:"Unit 09 · Waves"}).waitFor();
  await key(region.getByRole('button',{name:'Remove next step'}));a.match(await region.innerText(),/No next step chosen/);
  await key(region.getByRole('button',{name:'Undo removal'}));
  a.equal(await p.evaluate(()=>document.activeElement.id),'session-plan-title');
  await key(region.getByRole('link',{name:'Open the sample Unit Desk'}));await p.waitForURL(/#desk\/waves$/);
  await p.goto(go+'#desk/energy');await key(region.getByRole('button',{name:'Use this as my next step'}));
  a.match(await region.innerText(),/convert speed to m\/s/);
  a.equal(await region.getByRole('link',{name:'Open the published Unit Desk'}).getAttribute('href'),'/portal/unit-05.html');
  a.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  a.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0);
  await p.reload();a.match(await region.innerText(),/No next step chosen/);
  clean();a.deepEqual(err,[]);console.log(width+'px PASS: keyboard select/remove/undo/return, prerequisites and exact Desk links, focus, reload reset, no storage or online requests');
  await c.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
