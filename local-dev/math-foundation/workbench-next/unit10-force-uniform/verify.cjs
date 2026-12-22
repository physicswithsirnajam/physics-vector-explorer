const {chromium}=require('playwright'), a=require('node:assert/strict'), {execFileSync}=require('node:child_process');
const fixtures=[['force','planar',{q1:0,x1:1.6,y1:3.1},'Without evaluating'],['force','pair',{l:3,r:2},'pushed right'],['uniform','balance',{hi:0},'no finite charge'],['uniform','work',{a:0,b:3.5},'moves upward']];
const origin=process.env.PSN_V1_ORIGIN;
a.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{for(const [g,k,x,expected] of fixtures){
 const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 await p.goto(origin+'/portal/unit-10-lab-'+g+'.html#'+k);await p.locator('#data dd').first().waitFor();a.equal(await p.locator('#worked-sections > section').count(),8);
 for(const s of ['learn','explore']){
  if(s==='explore'){await p.locator('#explore').press('Enter');for(const [key,v] of Object.entries(x))await p.locator('#inputs input[name='+key+']').fill(String(v));a.match(await p.locator('#worked').innerText(),RegExp(expected,'i'));}
  if(process.env.PSN_U10_BROWSER_ONLY==='1')continue;
  const file=k+'-'+s+'-A4.pdf'; await p.pdf({path:file,preferCSSPageSize:true,printBackground:true});
  const info=execFileSync('pdfinfo',[file],{encoding:'utf8'});a.match(info,/Page size:.*\(A4\)/);const pages=Number(info.match(/^Pages:\s+(\d+)/m)[1]);
  const flatten=i=>execFileSync('pdftotext',['-raw','-f',String(i),'-l',String(i),file,'-'],{encoding:'utf8'}).replace(/\s+/g,' ');
  a.match(flatten(1),s==='learn'?/Learn worksheet · original inputs/:/Explore worksheet · current inputs/);
  a.match(flatten(1),/Numerical substitutions/);a.match(flatten(pages),/Calculated values/);
  a.match(flatten(pages),/PHYSICS WITH SIR NAJAM/);
  console.log(JSON.stringify({k,s,paper:'A4',pages}));
 }
 const pr=p.getByRole('button',{name:'Presentation view',exact:true});await pr.press('Enter');
 const bounds=await p.evaluate(()=>[...document.querySelectorAll('#u10-projection .u10-live-summary,#u10-projection .u10-projected-formula,#u10-projection svg,#u10-projection input')].map(e=>{const r=e.getBoundingClientRect();return [e.id||e.name||e.localName,r.top,r.bottom,r.right]}));a.ok(bounds.length>=6);a.ok(bounds.every(([,t,b,r])=>t>=0&&b<=720&&r<=1280),JSON.stringify({k,bounds}));
 if(process.env.PSN_REVIEW_OVERLAY)await p.screenshot({path:process.env.PSN_REVIEW_OVERLAY+'/'+k+'-projector.png'});await p.keyboard.press('Escape');a.equal(await p.evaluate(()=>document.activeElement.textContent),'Presentation view');a.ok(await p.locator('#worked').isVisible());
 await p.setViewportSize({width:320,height:720});a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));a.ok(await p.locator('#inputs input').evaluateAll(es=>es.every(e=>e.labels.length)));
 await p.locator('#reset').press('Enter');a.ok(await p.locator('#worked').isVisible());a.deepEqual(errs,[]);console.log(JSON.stringify({k,projector:bounds,keyboardAndLabels:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
