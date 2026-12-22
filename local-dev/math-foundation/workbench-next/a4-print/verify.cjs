'use strict';
const { chromium }=require('playwright'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const base=new URL(process.env.PSN_URL).origin;
const semantic=[
 /Dimensional exponent table.*Interpret the result/s,
 /700 N.*2100 J.*Interpret the result/s,
 /Calculated result.*2.589.*2.76222.*Interpret the result/s,
 /Calculated result.*Power = 16 W.*Interpret the result/s,
 /770 K.*actual engine’s performance/s,
 /supplementary.*-13.6741 J\/K.*sample entropy only/s,
 /-680 J.*-0.321 K.*Assumptions and limits.*Closed well-mixed liquid.*ideal-gas isobaric law/s,
];
const archive=process.env.PSN_PDF_OUT||'corrected';
const variants=[
 ...['u01-as02','u01-ex01','u01-ex03','u02-ex02'].map(x=>['lab-phys11-'+x,'/numerical-laboratory/interface/#lab-phys11-'+x]),
 ['engine-target-1280','/portal/unit-08-lab-thermal-cycles.html#engine/target'],
 ['sensible-1280','/portal/unit-08-lab-thermal-cycles.html#sensible'],
 ['stir-1280','/portal/unit-08-lab-gas-energy.html#stir']
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:Number(process.env.PSN_WIDTH||1280),height:800}});
 await page.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 await page.goto(base+'/');
 await page.getByRole('button',{name:'Open the synthetic enrolled workspace'}).click();
 await page.getByRole('link',{name:'Browse Numerical Laboratories'}).first().waitFor();
 const failures=[];
 for(const [i,[name,route]] of variants.entries()){
  await page.goto(base+route);await page.waitForFunction(()=>document.documentElement.classList.contains('psn-a4'));
  const late=route.startsWith('/portal/');
  const print=page.getByRole('button',{name:late?'Print model and solution':'Print solution',exact:true});
  await print.waitFor();
  await page.waitForFunction(()=>document.querySelectorAll('.psn-print-watermark span').length===8);
  const brand=page.locator(late?'.psn-a4-brand img':'.site-header .brand img');
  assert.equal(await brand.evaluate(img=>img.naturalWidth>0&&!!img.getAttribute('src').match(/physics-with-sir-najam-(?:official-)?logo\.png$/)),true);
  const restore=await page.locator('details:has(#limits)').evaluateAll(nodes=>nodes.map(x=>x.open));
  await page.evaluate(()=>{window.print=()=>{window.psnPrintButton=true;}});
  await print.press('Enter');
  assert.equal(await page.evaluate(()=>window.psnPrintButton),true);
  const filename=path.join(archive,name+'.pdf');
  await page.pdf({path:filename,preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
  assert.deepEqual(await page.locator('details:has(#limits)').evaluateAll(nodes=>nodes.map(x=>x.open)),restore);
  const pdfinfo=execFileSync('pdfinfo',[filename],{encoding:'utf8'});
  const pages=Number(pdfinfo.match(/^Pages:\s+(\d+)/m)[1]);
  assert.match(pdfinfo,/Page size:.*\(A4\)/);
  const text=execFileSync('pdftotext',['-raw',filename,'-'],{encoding:'utf8'});
  const limits=await page.evaluate(()=>document.querySelector('#limits')?.textContent);
  assert.match(text,semantic[i]);
  assert.ok((text.match(/PHYSICS WITH SIR NAJAM/g)||[]).length>=4);
  assert.doesNotMatch(text,/Print model and solution|Print solution|Browse Numerical Laboratories/);
  console.log(name+': '+pages+' A4 page(s) · '+(limits||'')+' · '+JSON.stringify(text.split('\f')[1]?.slice(0,110)));
  if(pages!==1)failures.push(name+': '+pages);
 }
 assert.deepEqual(failures,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
