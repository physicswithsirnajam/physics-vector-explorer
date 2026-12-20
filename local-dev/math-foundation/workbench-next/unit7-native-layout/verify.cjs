'use strict';
const {chromium}=require('playwright'),a=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const base=process.env.PSN_ORIGIN,out=__dirname;
const numeric=async(p,label)=>{
 const row=p.locator('#results dt').getByText(label,{exact:true});
 return Number.parseFloat((await row.locator('xpath=following-sibling::dd').innerText()).replace(/,/g,''));
};
const approx=(x,y)=>a.ok(Math.abs(x-y)<=1e-9+Math.abs(y)*2e-5,'got '+x+' expected '+y);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const width of [320,1280])for(const id of ['stress-energy','two-wires']){
  const p=await b.newPage({viewport:{width,height:720}}), errors=[],external=[];
  p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{if(new URL(r.request().url()).origin===new URL(base).origin)return r.continue();external.push(r.request().url());return r.abort()});
  await p.goto(base+'/portal/unit-07-lab-'+id+'.html');await p.locator('#graph svg').waitFor();
  await p.waitForFunction(()=>document.querySelector('.psn-u7-print-brand img')?.naturalWidth>0);
  const logo=await p.request.get(base+'/assets/branding/physics-with-sir-najam-logo.png');
  a.equal(require('node:crypto').createHash('sha256').update(await logo.body()).digest('hex'),'bafb88935f836e6ae8bec675cf6571445d2da3780566fae48418f3e8f8baab3a');
  const stress=id==='stress-energy',label=stress?'Half-force energy':'Total stored energy',baseline=stress?.5*(100e6*100e-6)*(100e6/200e9*2):.5*(50**2/(1e-6*200e9)+20**2/(1e-6*100e9));
  approx(await numeric(p,label),baseline);
  a.match(await p.locator('#boundary').innerText(),/0\.002.*(classroom|cutoff)/is);
  const math=await p.locator('#worked math, #substitution math').count();a.ok(math>0);
  const graph=await p.locator('#graph').innerText();a.match(graph,/force.*extension|extension.*force/is);
  if(!stress){
   approx(await numeric(p,'Upper tension'),50);approx(await numeric(p,'Lower tension'),20);
   a.match(await p.locator('#setup').innerText(),/10 m\/s²/);
   a.match(await p.locator('#second-graph').innerText(),/Lower wire force–extension graph/);
   a.match(await p.locator('#diagramText').innerText(),/junction|downward/i);
  }
  await p.locator('#hint').press('Enter');a.ok((await p.locator('#hintList').innerText()).length>10);
  await p.locator('#project').press('Enter');a.equal(await p.locator('#project').getAttribute('aria-pressed'),'true');
  a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const projection=async(mode)=>{
   if(width===1280&&!stress){
    const fit=await p.evaluate(()=>Object.fromEntries(['#diagram svg','#graph svg','#second-graph svg','#model-panel .readouts','#substitution',...(document.querySelector('#explore').getAttribute('aria-pressed')==='true'?['#field-j','#field-b']:[])].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.y,r.bottom,r.height,innerHeight]]})));
    for(const [name,[top,bottom,h,view]] of Object.entries(fit))a.ok(top>=0&&bottom<=view&&h>20,mode+' '+name+' '+JSON.stringify(fit));
    console.log('projector '+mode+' 1280×720 '+JSON.stringify(fit));
   }
   await p.screenshot({path:out+'/'+id+'-classroom-'+mode+'-'+width+'.png',fullPage:true});
  };
  await projection('learn');
  await p.keyboard.press('Escape');a.equal(await p.locator('#project').getAttribute('aria-pressed'),'false');
  a.equal(await p.locator('#project').evaluate(el=>el===document.activeElement),true);
  await p.locator('#explore').press('Enter');
  if(!stress){
   await p.locator('#project').press('Enter');await projection('explore');await p.keyboard.press('Escape');
   a.equal(await p.locator('#project').getAttribute('aria-pressed'),'false');
  }
  if(stress){
   await p.locator('#range-s').press('Home');approx(await numeric(p,label),0);a.match(await p.locator('#graphText').innerText(),/origin.*no triangular area/i);
   await p.locator('#field-s').fill('200');await p.locator('#field-E').fill('100');
   approx(await numeric(p,label),.5*(200e6*100e-6)*(.002*2));
   approx(await numeric(p,'Stress–volume energy'),40);
   await p.locator('#field-E').fill('99');
  }else{
   await p.locator('#range-j').press('Home');await p.locator('#range-b').press('Home');approx(await numeric(p,label),0);
   a.match(await p.locator('#graphText').innerText(),/zero force gives zero stored work/i);
   await p.locator('#field-j').fill('3');await p.locator('#field-b').fill('2');await p.locator('#field-Eu').fill('25');
   approx(await numeric(p,label),.5*(50*.002+20*.0002));await p.locator('#field-Eu').fill('20');
  }
  a.match(await p.locator('#status').innerText(),/0\.002.*not a measured material elastic limit/i);
  a.equal(await p.locator('#results dt').count(),0);
  await p.locator('#learn').press('Enter');approx(await numeric(p,label),baseline);
  await p.evaluate(()=>window.print=()=>{window.psnPrintTriggered=true;});await p.locator('#print').press('Enter');a.equal(await p.evaluate(()=>window.psnPrintTriggered),true);
  const filename=out+'/'+id+'-learn-'+width+'.pdf';
  await p.pdf({path:filename,format:'A4',preferCSSPageSize:true,printBackground:true});
  const pages=Number(execFileSync('pdfinfo',[filename],{encoding:'utf8'}).match(/^Pages:\s+(\d+)/m)[1]);
  const txt=execFileSync('pdftotext',['-raw',filename,'-'],{encoding:'utf8'});
  a.match(txt,/PHYSICS WITH SIR NAJAM/i);a.match(txt,stress?/Half-force energy\s+5 J/:/Total stored energy\s+0\.00825 J/);
  a.match(txt,/0\.002/);a.doesNotMatch(txt,/Print study sheet|Projector view/);
  a.equal(pages,stress?1:2);
  const sections=txt.split('\f');
  a.match(sections[0],/Physics with Sir Najam · Grade XI Numerical Laboratory/);
  const pdfImages=execFileSync('pdfimages',['-list',filename],{encoding:'utf8'});
  a.match(pdfImages,/^\s+1\s+\d+\s+image\b/m);
  if(!stress){
   a.doesNotMatch(sections[0],/^Model setup$|^Calculated result$/m);
   a.match(sections[1],/Two wires carrying different loads · Model, graphs and results\s+\(continued\).*Model setup.*Calculated result.*Lower wire force–extension graph/s);
   a.match(pdfImages,/^\s+2\s+\d+\s+image\b/m);
  }
  const printBreak=txt.split('\f').map(t=>t.split('\n').filter(l=>l.trim()&&!/PHYSICS WITH/i.test(l)).length).filter(Boolean);
  console.log(width+' '+id+' PASS baseline/working zero/cutoff/restore, MathML '+math+', chart, keyboard/projector/print dispatch. PDF '+pages+' page(s), non-brand text lines per page '+JSON.stringify(printBreak));
  a.deepEqual(errors,[]);a.deepEqual(external,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
