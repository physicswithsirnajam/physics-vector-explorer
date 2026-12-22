'use strict';
const {chromium}=require('playwright'), a=require('node:assert/strict');
(async()=>{
 const o=new URL(process.env.PSN_V1_ORIGIN);
 a.equal(o.hostname,'127.0.0.1');
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const width of [320,390,1280])for(const [u,suffix] of [[7,'v320'],[8,'v320'],[9,'v387'],[10,'']]){
  const p=await b.newPage({viewport:{width,height:800}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===o.origin?r.continue():r.abort());
  const nn=String(u).padStart(2,'0');
  const deskPath='unit-'+nn+'-learning-desk'+(suffix?'-'+suffix:'')+'.html';
  const labPath='unit-'+nn+'-numerical-laboratory.html';
  await p.goto(new URL('/portal/'+deskPath,o).href);
  const trigger=p.locator('#psn-global-nav .psn-nav-menu-button');
  await trigger.press('Enter');
  const dlg=p.locator('#psn-resource-drawer');
  a.equal(await dlg.getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').count(),7);
  await dlg.getByText('Browse Units',{exact:true}).first().press('Enter');
  const unit=dlg.locator('[data-psn-unit="'+u+'"]');await unit.waitFor({state:'visible'});
  a.equal(await unit.getAttribute('open'),'');
  a.equal(await dlg.locator('a[href*="protected-lesson.html"]').count(),0);
  await p.keyboard.press('Escape');await p.keyboard.press('Escape');
  await dlg.waitFor({state:'hidden'});a.ok(await trigger.evaluate(el=>el===document.activeElement));
  a.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
  const lab=p.locator('main a[href="'+labPath+'"]').first();
  await lab.press('Enter');await p.waitForURL('**/portal/'+labPath);
  if(u===10){
   const labTrigger=p.locator('#psn-global-nav .psn-nav-menu-button');
   await labTrigger.press('Enter');
   a.equal(await p.locator('#psn-resource-drawer').getByRole('navigation',{name:'Primary learning destinations'}).getByRole('link').count(),7);
   await p.keyboard.press('Escape');
   a.ok(await labTrigger.evaluate(el=>el===document.activeElement));
  }
  const desk=p.locator('main a[href$="'+deskPath+'"], body>header a[href$="'+deskPath+'"]').first();
  await desk.press('Enter');await p.waitForURL('**/portal/'+deskPath);
  a.deepEqual(errs,[]);await p.close();
  console.log(u+' '+width+' px: compact menu, current unit, keyboard focus and Lab round-trip');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
