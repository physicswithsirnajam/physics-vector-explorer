'use strict';
const { chromium } = require('playwright'), assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const base='http://127.0.0.1:38766/portal/';
const tone=(c)=>{const v=c/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
const lum=(c)=>.2126*tone(c[0])+.7152*tone(c[1])+.0722*tone(c[2]);
const fRatio=(c,b)=>{const pair=[lum(c),lum(b)].sort((a,b)=>b-a);return (pair[0]+.05)/(pair[1]+.05);};
const bare=(s)=>s.replace(/\s+/g,' ');
const pdfText=(page,path)=>bare(execFileSync('pdftotext',['-raw','-f',String(page),'-l',String(page),path,'-'],{encoding:'utf8'}));
const output=()=>process.env.PSN_CHROMIUM;
(async()=>{
 const b=await chromium.launch({executablePath:output(),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const p=await b.newPage({viewport:{width:320,height:720}});
 await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 await p.goto(base+'unit-09-lab-wave-receiver.html');
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const printer=p.locator('#u9-print');
 const pdf=async(kind,expected)=>{
   const before=await p.locator('#u9-receiver-steps').innerText(),outputs=await p.locator('#readings').innerText();
   const filename='receiver-final-'+kind+'-A4.pdf';
   await p.pdf({path:filename,preferCSSPageSize:true,printBackground:true});
   const info=execFileSync('pdfinfo',[filename],{encoding:'utf8'});
   assert.match(info,/Page size:.*\(A4\)/);assert.match(info,/^Pages:\s+2$/m);
   // Both document pages have substantive, intentional roles.
   const one=pdfText(1,filename),two=pdfText(2,filename);
   for(const page of [one,two])assert.match(page,/PHYSICS WITH SIR NAJAM/);
   assert.match(one,/Receiver worksheet · given quantities and model assumptions/);
   assert.match(one,/Uniform incident beam perpendicular/);assert.match(one,/not total source output/);
   assert.match(one,/Current worked calculations/);assert.match(one,/1\. Normal face area/);
   assert.match(one,/2\. (Local intensity|Intercepted power)/);
   assert.match(one,/3\. Incident energy/);assert.match(one,/4\. At this frequency and in the same medium/);
   assert.match(one,/5\. Changed amplitude/);assert.match(one,/6\. At fixed collection efficiency/);
   assert.doesNotMatch(one,/Page 2 · Model, square-law graph and readings/);
   assert.match(two,/Page 2 · Model, square-law graph and readings/);
   assert.match(two,/Normal receiver/);assert.match(two,/Schematic, not to scale/);assert.match(two,/Displacement amplitude ratio/);assert.match(two,/Incident and collected readings/);
   assert.doesNotMatch(two,/Current worked calculations/);
   for(const key of expected)assert.match(one+' '+two,key);
   assert.equal(await p.locator('.u9-worksheet-summary,.u9-worksheet-visual').count(),0);
   assert.equal(await p.locator('#u9-receiver-steps').innerText(),before);
   assert.equal(await p.locator('#readings').innerText(),outputs);
   assert.equal(await p.locator('figure #setup').count(),1);
   console.log(JSON.stringify({kind,filename,pages:2,allSixWorkedSteps:true,firstPageAssumptions:true,secondPageDualVisualsAndCurrentReadings:true,watermarks:2,domRestored:true}));
 };
 await pdf('learn',[/18 W intercepted/,/40\.95 J/,/225 W\/m²/,/Worked example · inverse check/]);
 await p.locator('#explore').press('Enter');
 await p.locator('#inverse-amplitude').press('Enter');
 await pdf('explore',[/Desired intensity ratio 4/,/163\.8 J/,/1\.6 μm/]);
 await p.locator('#width').fill('0');
 assert.ok(await p.locator('#results').isHidden()&&!await printer.isEnabled());
 await p.locator('#learn').press('Enter');
 assert.match(await p.locator('#u9-receiver-live').innerText(),/40\.95 J/);
 assert.deepEqual(errors,[]);
 await p.close();
 const methodNames=['air-column','beats-and-analyzer-classic','beats-and-analyzer','radial-doppler','string-and-timing','wave-receiver'];
 for(const route of methodNames){
  for(const width of [320,1280]){
   const page=await b.newPage({viewport:{width,height:720}});
   await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
   await page.goto(base+'unit-09-lab-'+route+'.html');
   const nav=await page.locator('header nav a:visible, header > a:visible').evaluateAll(es=>es.map(e=>{
    const rgb=x=>x.match(/[\d.]+/g)?.map(Number)||[];
    let n=e, bg=[];
    while(n){const c=rgb(getComputedStyle(n).backgroundColor);if(c.length===3||c.length===4&&c[3]===1){bg=c;break;}n=n.parentElement;}
    const s=getComputedStyle(e);return {name:e.textContent.trim(),href:e.getAttribute('href'),ink:rgb(s.color),bg:bg.length?bg:[255,255,255],underline:s.textDecorationLine.includes('underline')};
   }));
   const ratings=nav.map(({ink,bg,...n})=>({...n,ratio:Number(fRatio(ink,bg).toFixed(2)),ink,bg}));
   if(['radial-doppler','wave-receiver','string-and-timing'].includes(route)){assert.ok(ratings.length>=2);assert.ok(ratings.every(n=>n.ratio>=4.5&&n.underline),JSON.stringify(ratings));}
   if(route==='radial-doppler'){
     const doppler=page.locator('header nav a').first();
     await doppler.focus(); const focus=await doppler.evaluate(e=>getComputedStyle(e).outlineStyle);
     assert.equal(focus,'solid');
     await page.screenshot({path:'radial-doppler-final-'+width+'.png'});
   }
   console.log(JSON.stringify({scope:'standalone-header',route,width,links:ratings,holds:ratings.filter(r=>r.ratio<4.5).map(r=>r.name)}));await page.close();
  }
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
