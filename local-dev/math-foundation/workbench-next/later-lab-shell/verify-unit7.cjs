const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host='http://127.0.0.1:39677',mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.json':'application/json'};
const shorten=(F,rho)=>1e6*(.84*F/(.012*19e9)+rho*9.80665*.84**2/(2*19e9));
const modes=[
 ['pedestal',false,'Shortening',shorten(620,2450),'#load','0',shorten(0,2450)],
 ['pr01',false,'Signed axial stress',1400/.0001/1e6,'[name="F"]','-1.4',-14,'Left reaction',800*(1-.65)],
 ['pr02',false,'Total stored energy',.5*6*(6/120+6/240),'[name="F"]','0',0],
 ['axial-stress',false,'Engineering tensile stress',600/(Math.PI*.01**2),'[name="F"]','0',0],
 ['simple-shear',false,'Sideways displacement',.005*1e6*(1600/.0002)/(80e9),'[name="F"]','0',0,'Inferred sideways force',(0.5e-6/.005)*80e9*.0002],
 ['stress-energy',true,'Half-force energy',.5*(100e6*.0001)*(100e6/200e9*2),'#field-s','0',0],
 ['two-wires',true,'Total stored energy',.5*(50*50/(1e-6*200e9)+20*20/(1e-6*100e9)),'#field-j','0',.5*(20*20/(1e-6*200e9)+20*20/(1e-6*100e9))],
];
const extract=async(p,label)=>{
 const dt=p.locator('#results dt').filter({hasText:new RegExp('^'+label+'$')}).first();
 await dt.waitFor(); const text=await dt.locator('xpath=following-sibling::dd[1]').innerText();
 return Number.parseFloat(text.replace(/,/g,''));
};
const close=(got,expected)=>a.ok(Math.abs(got-expected)<=Math.abs(expected)*.00004+1e-10,`got ${got}, expected ${expected}`);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROME,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{for(const width of [320,1280])for(const [id,modern,label,base,input,value,out,variant,varNum] of modes){
  const c=await b.newContext({viewport:{width,height:900},offline:true,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
  const unknown=[]; p.on('pageerror',e=>errors.push(e.message));
  await c.addInitScript(()=>window.print=()=>{window.psnPrint=true});
  let loaded=false;
  await c.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==host){unknown.push(u.href);return r.abort()}
   const layer=path.join(process.env.PSN_OVERLAY,u.pathname),file=loaded&&fs.existsSync(layer)?layer:path.join(process.env.PSN_SITE,u.pathname);
   if(!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
   return r.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'text/plain'});
  });
  const key=async(el,k='Enter')=>{await el.focus();await p.keyboard.press(k)};
  const url=host+'/portal/unit-07-lab-'+id+'.html';
  const graphNode=p.locator(modern?'#graph':'#graphs').first();
  const svg=p.locator(modern?'#graph svg':'#graphs svg').first();
  const snap=()=>graphNode.evaluate(e=>e.outerHTML.replace(/psn-private-model/g,'').replace(/ class=""/g,''));
  await p.goto(url);close(await extract(p,label),base);await svg.waitFor();
  const oldSVG=await svg.evaluate(e=>e.outerHTML),originalResults=await p.locator('#results').innerText();
  if(!modern){
   loaded=true;await p.reload();await p.getByRole('complementary',{name:'Laboratory review tools'}).waitFor();await svg.waitFor();
   a.equal(await p.locator('#results').innerText(),originalResults);
   a.equal(await svg.evaluate(e=>e.outerHTML),oldSVG);
   await key(p.getByText('Show step-by-step hints',{exact:true}),'Space');
   a.ok((await p.locator('.psn-private-tools ol').innerText()).length>45);
   await key(p.getByRole('button',{name:'Jump to model and graph'}));
   a.equal(await p.evaluate(()=>document.activeElement.id),'graphs');
   await key(p.getByRole('button',{name:'Classroom view'}));await p.keyboard.press('Escape');
   a.equal(await p.getByRole('button',{name:'Classroom view'}).getAttribute('aria-pressed'),'false');
   await key(p.getByRole('button',{name:'Print model and solution'}));
   a.equal(await p.evaluate(()=>window.psnPrint),true);
   await p.emulateMedia({media:'print'});
   if(modern)a.equal(await p.locator('.psn-print-watermark').isVisible(),true);
   a.equal(await p.locator('.psn-private-print').isVisible(),true);a.equal(await p.locator('.psn-private-tools').isVisible(),false);
   await p.emulateMedia({media:'screen'});
  } else {
   a.equal(await p.locator('.psn-private-tools').count(),0);
   await key(p.locator('#hint'));a.ok((await p.locator('#hintList').innerText()).trim().length>0);
   await key(p.locator('#project'));await p.keyboard.press('Escape');
   a.equal(await p.locator('#project').getAttribute('aria-pressed'),'false');
   await key(p.locator('#print'));a.equal(await p.evaluate(()=>window.psnPrint),true);
  }
  await key(p.locator('#explore'));
  const field=p.locator(input);
  await field.focus();await p.keyboard.press('Control+a');await p.keyboard.type(value);
  close(await extract(p,label),out);a.notEqual(await svg.evaluate(e=>e.outerHTML),oldSVG);
  await key(p.locator('#learn'));close(await extract(p,label),base);
  if(variant){
   await p.locator('#variant').selectOption('variant');close(await extract(p,variant),varNum);
   await key(p.getByText('Show step-by-step hints',{exact:true}),'Space');
   a.match(await p.locator('.psn-private-tools ol').innerText(),id==='pr01'?/520 N/:/1,600 N/);
   await p.locator('#variant').selectOption('base');close(await extract(p,label),base);
  }
  const returnLink=p.getByRole('link',{name:/Unit (7 )?Numerical Laboratory/}).first();
  a.match(await returnLink.getAttribute('href'),/unit-07-numerical-laboratory\.html$/);
  a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
  if(process.env.PSN_EVIDENCE&&(!modern||width===1280))await graphNode.screenshot({path:process.env.PSN_EVIDENCE+'/unit7-'+id+'-'+width+'.png'});
  if(process.env.PSN_EVIDENCE&&width===1280){
   const file=process.env.PSN_EVIDENCE+'/unit7-'+id+'-print.pdf';
   await p.emulateMedia({media:'print'});
   if(modern)a.equal(await p.locator('.psn-print-watermark').isVisible(),true);
   await p.pdf({path:file,format:'A4',printBackground:true});
   await p.emulateMedia({media:'screen'});
   const printed=require('node:child_process').execFileSync('pdftotext',[file,'-'],{encoding:'utf8'});
   if(!modern)a.match(printed,/Physics with Sir Najam/);
   a.ok(printed.toLowerCase().includes(label.toLowerCase()),'Print lacks '+label);
   a.doesNotMatch(printed,/Show step-by-step hints|Print model and solution/);
  }
  a.deepEqual(errors,[]);a.deepEqual(unknown,[]);await c.close();
  console.log(id+' '+width+'px PASS: '+(modern?'unchanged native workbench':'original engine/SVG and private tools')+', independent Learn/keyboard Explore values, hints, classroom, print, return'+(variant?', exact linked variant':''));
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
