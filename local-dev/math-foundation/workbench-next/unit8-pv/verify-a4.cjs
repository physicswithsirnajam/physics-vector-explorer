'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const base=process.env.PSN_ORIGIN, out=process.env.PSN_EVIDENCE;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const width of [320,1280]){
  const p=await b.newPage({viewport:{width,height:800}}); const err=[];p.on('pageerror',e=>err.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
  await p.goto(base+'/');await p.getByRole('button',{name:'Open the synthetic enrolled workspace'}).click();
  await p.goto(base+'/portal/unit-08-lab-pv-paths.html');
  a.equal(await p.locator('#graph').getAttribute('aria-describedby'),'interpretation');
  a.match(await p.locator('#interpretation').innerText(),/450 J.*state function/);
  const pdf=async(state,expected)=>{
   const file=out+'/pv-'+state+'-'+width+'.pdf';
   await p.pdf({path:file,preferCSSPageSize:true,printBackground:true});
   const info=execFileSync('pdfinfo',[file],{encoding:'utf8'}),text=execFileSync('pdftotext',['-raw',file,'-'],{encoding:'utf8'});
   a.match(info,/Page size:.*\(A4\)/);a.match(info,/Pages:\s+1\b/);
   a.match(text,expected);
   a.match(text,/PHYSICS WITH SIR NAJAM/);a.match(text,/Model boundaries.*Fixed amount of monatomic ideal gas/s);
   a.match(text,/Absolute pressure \(kPa\).*Volume \(L\)/s);
   a.equal(await p.locator('main>details').evaluate(x=>x.open),false);
  };
  await p.waitForFunction(()=>document.querySelectorAll('.psn-print-watermark span').length===8);
  await pdf('learn',/750.*2,325.*300.*1,875/s);
  await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
  await p.locator('#p2').fill('200');a.match(await p.locator('#interpretation').innerText(),/300 J.*state function/);
  await pdf('explore',/600.*1,800.*300.*1,500/s);
  const print=p.getByRole('button',{name:'Print worked example',exact:true});
  await p.evaluate(()=>{window.print=()=>{window.capturedExample=document.querySelector('#results').innerText;}});
  await print.press('Enter');
  a.match(await p.evaluate(()=>window.capturedExample),/750.*2,325.*300.*1,875/s);
  a.match(await p.locator('#results').innerText(),/600.*1,800.*300.*1,500/s);
  a.deepEqual(err,[]);
  console.log(width+'px P–V PASS: one-page branded Learn and Explore PDFs, signed transfers, native chart axes, restored model boundaries and working values.');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
