'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const origin=new URL(process.env.PSN_V1_ORIGIN);
 assert.equal(origin.hostname,'127.0.0.1','Synthetic loopback only');
 const root=new URL('/numerical-laboratory/interface/',origin);
 const data=(await (await fetch(new URL('approved-activities.js',root))).text()).replace(/^.*? = /,'');
 const selection=(process.env.PSN_UNITS||'1,2').split(',').map(k=>'Unit '+k);
 const records=JSON.parse(data.split(';globalThis.PSNAcademicOnly')[0]).filter(x=>selection.includes(x.unit)&&!x.route);
 assert.ok(records.length>0&&records.length===new Set(records.map(x=>x.id)).size);
 if(!process.env.PSN_UNITS)assert.equal(records.length,26);
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 const result=[];
 try {
  for (const width of [320,1280]) {
   const ctx=await browser.newContext({viewport:{width,height:720},reducedMotion:'reduce',serviceWorkers:'block'});
   await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin.origin?route.continue():route.abort());
   const p=await ctx.newPage();p.setDefaultTimeout(2500);
   let errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const val=id=>p.locator(id).innerText();
   const normalize=s=>s.replace(/\s+/g,' ').trim();
   const button=sel=>p.locator(sel).press('Enter');
   if (width===320) {
    await p.goto(root.href);
    const cat=p.locator('#catalogue-panel > summary');
    await cat.press('Enter');
    await p.locator('#search').fill(records[0].id);
    assert.equal(await p.locator('#activities li').count(),1);
    await p.locator('#activities li button').press('Enter');
    assert.equal(await p.locator('#activity-title').innerText(),records[0].title);
   }
   for(const r of records) {
    const row={id:r.id,width,model:r.model,checks:[],issues:[]};
    const check=(name,ok)=>ok?row.checks.push(name):row.issues.push(name);
    const route=new URL(root);route.hash=r.id;
    errors=[];
    try {
     const response=await p.goto(route.href);
     check('Canonical route',!response||response.status()===200);
     check('Exact activity and displayed unit',normalize(await p.locator('#activity-title').textContent())===normalize(r.title)&&await p.evaluate(()=>location.hash)===route.hash);
     const original=await val('#original-givens'), baseline=await val('#result');
     check('Structured baseline',Boolean(original&&(await val('#required'))&&(await val('#symbol'))&&(await val('#substitution'))&&baseline&&baseline!=='Unavailable'));
     const usesTable=await p.locator('body[data-dimensional="true"]').count();
     check(usesTable?'Dimensional model and readable data table':'Model and accessible graph',await p.locator('#diagram').isVisible()&&(usesTable
       ? await p.locator('#data table').isVisible()&&(await p.locator('#rows tr').count())>0
       : await p.locator('#graph[role="img"]').isVisible()&&Boolean(await p.locator('#graph').getAttribute('aria-labelledby'))));
     check('Unit-specific return',new URL(await p.locator('.lab-desk-return').getAttribute('href'),route).pathname.endsWith('/unit-'+r.unit.slice(5).padStart(2,'0')+(r.unit==='Unit 6'?'-numerical-laboratory':'')+'.html'));
     await button('#hint');
     check('Progressive first hint',(await p.locator('#hints li').count())===1&&(await val('#hints li'))===r.hints[0]);
     await button('#modes [data-mode="explore"]');
     const control=p.locator('#inputs input[type=number]').first();
     const slider=p.locator('#inputs input[type=range]').first();
     const controlId=await control.getAttribute('id');
     const start=await control.inputValue();
     if(await slider.count()){
      const old=await slider.inputValue();
      await slider.press(Number(old)===Number(await slider.getAttribute('max'))?'ArrowLeft':'ArrowRight');
      const sliderId=await slider.evaluate(s=>s.previousElementSibling.id);
      check('Keyboard changes a live labelled control',old!==await slider.inputValue()&&await p.locator('#'+sliderId).inputValue()===await slider.inputValue()&&Boolean(await slider.getAttribute('aria-label')));
     } else {
      const step=Number(await control.getAttribute('step')), max=Number(await control.getAttribute('max'));
      if(Number.isFinite(step)&&step>0){
       await control.fill(String(+start < max ? +start+step : +start-step));
       check('Discrete typed input updates',await control.inputValue()!==start);
      }else row.issues.push('Discrete input requires a scenario-specific exercise');
     }
     check('Variant keeps baseline immutable',await val('#original-givens')===original);
     const sample=await val('#result');
     check('Explore state has result/feedback',sample!=='Unavailable'||Boolean(await val('#error')));
     await control.fill('');
     check('Invalid input hides stale model and graph',await control.getAttribute('aria-invalid')==='true'&&await p.locator('#diagram').isHidden()&&await p.locator('#graph').isHidden()&&await val('#result')==='Unavailable');
     await button('#reset');
     check('Reset to original settings',Number(await control.inputValue())===Number(start)&&await val('#result')!=='Unavailable');
     await button('#modes [data-mode="learn"]');
     check('Learn restores exact baseline',await p.locator('#inputs').isHidden()&&await val('#result')===baseline);
     await button('#presentation');
     check('Keyboard presentation shows original result',await p.locator('body.presentation').count()===1&&await p.locator('#result').isVisible());
     if(process.env.PSN_EVIDENCE&&['lab-phys11-u01-ex01','lab-phys11-u01-ex03','lab-phys11-u01-as02','lab-phys11-u02-ex02'].includes(r.id)){
      await p.locator('#activity-title').evaluate(n=>n.scrollIntoView({block:'start'}));
      await p.screenshot({path:path.join(process.env.PSN_EVIDENCE,r.id+'-'+width+'.png')});
     }
     await button('#presentation');
     await p.emulateMedia({media:'print'});
     check('Print shows worked result',await p.locator('#result').isVisible()&&await p.locator('#symbol').isVisible());
     await p.emulateMedia({media:null});
     if(process.env.PSN_EVIDENCE&&width===1280&&['lab-phys11-u01-ex01','lab-phys11-u01-ex03','lab-phys11-u01-as02','lab-phys11-u02-ex02'].includes(r.id))
      await p.pdf({format:'A4',path:path.join(process.env.PSN_EVIDENCE,r.id+'.pdf')});
     check('Viewport reflow',await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+2));
     check('No script error',errors.length===0);
    }catch(e){row.issues.push(String(e.message));}
    result.push(row);
   }
   await ctx.close();
  }
 } finally{await browser.close();}
 const report={selection,widths:[320,1280],classification:'Targeted shared-interface baselines and interaction, not full V1 signoff',results:result};
 fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n',{flag:'wx'});
 for(const a of result.filter(x=>x.issues.length))console.log(a.width,a.id,a.issues);
 if(result.some(x=>x.issues.length))process.exitCode=1;
 console.log('Targeted unit/width journeys:',result.length,'without issues:',result.filter(r=>!r.issues.length).length);
})().catch(e=>{console.error(e);process.exitCode=1;});
