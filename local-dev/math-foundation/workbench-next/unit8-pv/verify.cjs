'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'),a=require('node:assert/strict');
const original=fs.readFileSync(process.env.PSN_U8_ORIGINAL,'utf8'),preview=fs.readFileSync(process.env.PSN_U8_PREVIEW,'utf8');
const body=s=>s.split('<script>',2)[1].split('</script>',1)[0];
a.equal(body(original),body(preview));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const width of [320,1280]){
 const p=await b.newPage({viewport:{width,height:800},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 let reference;
 for(const [label,html] of [['original',original],['cohort',preview]]){
  await p.setContent(html);await p.getByRole('button',{name:'Explore',exact:true}).focus();await p.keyboard.press('Enter');
  const baseline=await p.locator('#results').innerText(),svg=await p.locator('#graph').innerHTML();
  a.match(baseline,/750\s+1,575\s+2,325/);a.match(baseline,/300\s+1,575\s+1,875/);
  await p.locator('#p2').fill('200');const changed=await p.locator('#results').innerText();
  a.match(changed,/600\s+1,200\s+1,800/);a.notEqual(await p.locator('#graph').innerHTML(),svg);
  await p.locator('#p2').fill('900');a.equal(await p.locator('#error').isVisible(),true);
  if(label==='original')reference={baseline,svg,changed};else a.deepEqual({baseline,svg,changed},reference);
 }
 await p.getByRole('button',{name:'Learn',exact:true}).click();a.equal(await p.locator('#cohort-worked').isVisible(),true);
 await p.getByText('Hint 1 · Identify the zero-work leg').focus();await p.keyboard.press('Enter');a.equal(await p.getByText(/Compare the vertical segments/).isVisible(),true);
 const projector=p.getByRole('button',{name:'Projector view',exact:true});await projector.focus();await p.keyboard.press('Enter');a.equal(await projector.getAttribute('aria-pressed'),'true');
 await p.keyboard.press('Escape');a.equal(await projector.getAttribute('aria-pressed'),'false');a.equal(await projector.evaluate(x=>x===document.activeElement),true);
 await p.getByRole('button',{name:'Explore',exact:true}).click();
 await p.evaluate(()=>{window.print=()=>{window.cohortPrintCaptured={shown:!document.querySelector('#cohort-worked').hidden,rows:document.querySelector('#results').innerText};};});
 await p.getByRole('button',{name:'Print worked example',exact:true}).click();
 const capture=await p.evaluate(()=>window.cohortPrintCaptured);a.equal(capture.shown,true);a.equal(capture.rows,reference.baseline);a.equal(await p.getByRole('button',{name:'Explore',exact:true}).getAttribute('aria-pressed'),'true');
 await p.getByRole('button',{name:'Learn',exact:true}).click();
 await p.emulateMedia({media:'print'});a.equal(await p.locator('.cohort-toolbar').isVisible(),false);a.equal(await p.locator('#cohort-worked').isVisible(),true);
 await p.emulateMedia({media:'screen'});a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));a.deepEqual(errors,[]);
 if(process.env.PSN_U8_EVIDENCE)await p.screenshot({path:process.env.PSN_U8_EVIDENCE+'/unit8-'+width+'.png',fullPage:true});
 console.log(width+'px PASS: original physics, plot, keyboard updates and invalid-input guard retained; worked reference, hints, projector and print preview.');
 await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
