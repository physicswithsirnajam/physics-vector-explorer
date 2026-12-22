'use strict';
const {chromium}=require('playwright'),a=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const base=process.env.PSN_ORIGIN,out=process.env.PSN_EVIDENCE;
const browserOnly=process.env.PSN_U7_BROWSER_ONLY==='1';
const cases=[
 ['pedestal',false,'Shortening',1e6*(.84*620/(.012*19e9)+2450*9.80665*.84**2/(2*19e9)),'#load',0,1e6*2450*9.80665*.84**2/(2*19e9),/Self-weight.*9\.80665/s],
 ['pr01',false,'Signed axial stress',14,'[name=F]',-1.4,-14,/Signed|σ = F\/A/],
 ['pr01',true,'Left reaction',280,'[name=p]',50,400,/280 ÷ 640,000.*437\.5.*520 ÷ 640,000.*812\.5.*strain.*δ = εL = RL\/\(AE\)/s],
 ['pr02',false,'Total stored energy',.225,'[name=F]',0,0,/triangular area/],
 ['axial-stress',false,'Engineering tensile stress',600/(Math.PI*.01**2),'[name=d]',4,600/(Math.PI*.02**2),/original|strength or strain estimate/],
 ['simple-shear',false,'Sideways displacement',.5,'[name=F]',0,0,/shear modulus, not Young modulus/],
 ['simple-shear',true,'Inferred sideways force',1600,'[name=shift]',0,0,/simple shear, not bending/],
].filter(([slug,variant])=>!process.env.PSN_ONLY_AS02||slug==='pr01'&&variant);
function close(g,e){a.ok(Math.abs(g-e)<=1e-8+Math.abs(e)*1e-5,g+' vs '+e)}
(async()=>{
const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{for(const width of [320,1280])for(const [slug,variant,name,expected,field,num,changed,steps] of cases){
 const p=await b.newPage({viewport:{width,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 await p.goto(base+'/portal/unit-07-lab-'+slug+'.html');
 if(variant)await p.locator('#variant').selectOption('variant');
 const details=p.locator('#psn-u7-classic-solution'), btn=n=>p.getByRole('button',{name:n,exact:true});
 const read=async()=>Number.parseFloat((await p.locator('#results dt').getByText(name,{exact:true}).first().locator('xpath=following-sibling::dd[1]').innerText()).replace(/,/g,''));
 a.match(await details.innerText(),steps);close(await read(),expected);
 const firstGraph=await p.locator('#graphs').innerHTML();a.ok(firstGraph.includes('table'));a.ok(await p.locator('#graphs svg').count());
 async function projectorEvidence(state){
 if(width===1280){
  a.equal(await p.evaluate(()=>scrollY),0);
  const dimensions=await p.evaluate(()=>Object.fromEntries(['.psn-u7-classic-grid figure svg','#psn-u7-classic-solution','#results',...Array.from(document.querySelectorAll('#graphs svg'),(_,i)=>'#graphs figure:nth-child('+(i+1)+') svg')].map(k=>{const r=document.querySelector(k).getBoundingClientRect();return [k,Math.round(r.bottom+scrollY)]})));
  for(const [part,y] of Object.entries(dimensions))a.ok(y<=720,slug+' '+variant+' '+state+' '+part+' ends at '+y+' (720 px projection)');
  if(state==='Learn'&&out)await p.screenshot({path:out+'/'+slug+'-'+variant+'-projector.png'});
 }
 }
 await btn('Explore').press('Enter');await p.locator(field).fill(String(num));close(await read(),changed);
 if(slug==='pr01'&&variant)a.match(await details.innerText(),/400 ÷ 640,000.*625.*400 ÷ 640,000.*625/s);
 a.notEqual(await p.locator('#graphs').innerHTML(),firstGraph);a.doesNotMatch(await details.innerText(),/null|undefined/i);
 if(slug==='pedestal'){await p.locator('#density').fill('0');close(await read(),0);}
 if(slug==='pr01'&&!variant){await p.locator('[name=F]').fill('999');a.equal(await details.isVisible(),false);a.ok((await p.locator('#status').innerText()).length);}
 if(slug==='simple-shear'&&variant){await p.locator('[name=shift]').fill('20');await p.locator('[name=h]').fill('1');a.equal(await details.isVisible(),false);a.match(await p.locator('#status').innerText(),/0\.002/);}
 if(width===1280){
  if(slug==='simple-shear'&&variant)await p.locator('[name=h]').fill('5');
  await p.locator(field).fill(String(num));
  await btn('Classroom view').press('Enter');await projectorEvidence('Explore');
  await p.keyboard.press('Escape');
 }
 if(!browserOnly&&(slug==='pr01'&&!variant||slug==='simple-shear'&&variant)&&width===1280){
  // Restore final valid sample after deliberate invalid boundary tests.
  if(slug==='simple-shear')await p.locator('[name=h]').fill('5');
  await p.locator(field).fill(String(num));
  const current=out+'/'+slug+'-explore-'+width+'.pdf';
  await p.pdf({path:current,preferCSSPageSize:true,printBackground:true});
  const printed=execFileSync('pdftotext',['-raw',current,'-'],{encoding:'utf8'});
  a.match(printed,/Current Explore values/);
  a.match(printed,slug==='pr01'?/Negative means compression/:/Inferred sideways force\s+0 N/);
 }
 await btn('Learn').press('Enter');close(await read(),expected);
 await p.getByText('Show step-by-step hints',{exact:true}).press('Space');
 await btn('Classroom view').press('Enter');
 a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await projectorEvidence('Learn');
 await p.keyboard.press('Escape');
 a.equal(await btn('Classroom view').getAttribute('aria-pressed'),'false');
 await p.evaluate(()=>window.print=()=>{window.psnPrinted=true;});await btn('Print model and solution').press('Enter');a.equal(await p.evaluate(()=>window.psnPrinted),true);
 if(!browserOnly){
 const file=out+'/'+slug+'-'+variant+'-'+width+'.pdf';
 await p.pdf({path:file,preferCSSPageSize:true,printBackground:true});
 const text=execFileSync('pdftotext',['-raw',file,'-'],{encoding:'utf8'});
 const info=execFileSync('pdfinfo',[file],{encoding:'utf8'});a.match(info,/Page size:.*\(A4\)/);
 const graphPages=slug==='pedestal'||slug==='pr01'&&variant?2:1;
 a.match(info,new RegExp('Pages:\\s+'+graphPages+'\\b'),slug+' intentional print page count');
 const images=execFileSync('pdfimages',['-list',file],{encoding:'utf8'});
 a.match(images,/^\s+1\s+\d+\s+image\b/m);
 if(graphPages===2)a.match(images,/^\s+2\s+\d+\s+image\b/m);
 a.match(text,/Numerical substitution/);if(graphPages===2)a.match(text,/Graphs and numerical data\s+\(continued\)/);a.match(text,/PHYSICS WITH SIR NAJAM/);
 a.ok(text.includes(name));a.doesNotMatch(text,/Show step-by-step hints|Print model and solution|Jump to graphs/);
 }
 a.deepEqual(errs,[]);await p.close();
 console.log(width+' '+slug+(variant?' variant':' base')+' PASS: independent baseline/Explore '+changed+', linked worked substitutions, valid/invalid guards where sampled, graphs/keyboard '+(browserOnly?'and print control (prior PDF evidence retained).':'and branded A4.'));
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
