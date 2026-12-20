'use strict';
const {chromium}=require('playwright'), a=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const base=process.env.PSN_ORIGIN, out=process.env.PSN_EVIDENCE;
const cases=[
 ['gas','gas',/149\.223 kPa/,'#T',400,/192\.545 kPa/],
 ['gas','particles',/112,000 Pa.*6\.400 × 10⁻³ m³/s,'#v',8,/8\.000 × 10⁻³ m³.*0\.356 mol/s],
 ['gas','cylinder',/0\.08 m.*0\.24 m.*absolute/s,'#r',16,/0\.16 m.*34\.245 kPa absolute/s],
 ['gas','compression',/Heat leaves on compression/,'#p2',105,/The state is unchanged/],
 ['gas','isobaric',/145 J.*negative of the work on it/s,'#workOn',167,/1\.818 L.*0\.818 L.*−167 J/s],
 ['gas','volume',/313 K.*expansion/s,'#dT',-15,/280 K.*−0\.183 L/s],
 ['gas','stir',/−980 J.*−300 J.*−680 J.*2,117\.5 J\/K.*−0\.321 K.*cools/s,'#stirIn',1200,/220 J.*0\.104 K.*warms/s],
 ['gas','heater',/55,176 J.*260\.4 W.*211\.889 s/s,'#deltaT',0,/0 J.*0 s/s],
 ['thermal','engine',/350 J.*525 J/s,'#f-heatInJ',1000,/400 J.*600 J/s],
 ['thermal','engine/actual',/45 %.*276 J.*644 J/s,'#f-actualPct',40,/45 %.*368 J.*552 J/s],
 ['thermal','engine/target',/770 K.*210 K.*552 J.*368 J/s,'#f-targetPct',50,/616 K.*56 K.*460 J.*460 J/s],
 ['thermal','refrigerator',/64 K.*256 K.*368 J.*460 J/s,'#f-workInJ',0,/0 J.*undefined/s],
 ['thermal','phase',/34,200 J.*120 J\/K/s,'#f-direction','freeze',/−\[\(0\.24 kg\).*−34,200 J.*−120 J\/K/s],
 ['thermal','isothermal',/−480 J.*320 K.*−1\.5 J\/K/s,'#f-heatIntoSystemJ',480,/480 J.*320 K.*1\.5 J\/K/s],
 ['thermal','sensible',/−4,500 J.*−13\.674 J\/K/s,'#f-finalK',360,/0 J.*0 J\/K/s],
];
const chartCases={
 gas:/310 K.*149\.223 kPa/s, particles:/0\.285 mol at 6\.4 L/, cylinder:/8 cm.*136\.981 kPa/,
 compression:/4\.2 L at 105 kPa.*2\.52 L at 175 kPa.*left/s, isobaric:/1\.579 L to 0\.71 L.*167 kPa.*145 J/s,
 volume:/295 K and 3\.6 L.*313 K and 3\.82 L.*increase/s,
 stir:/Q = −980 J; −W = 300 J; ΔU = −680 J.*below zero/s,
 heater:/12 K after 211\.889 s/, engine:/875 J.*350 J.*525 J/s,
 'engine/actual':/920 J.*276 J.*644 J/s, 'engine/target':/920 J.*552 J.*368 J/s,
 refrigerator:/368 J.*92 J.*460 J/s, phase:/120 J\/K during melting/,
 isothermal:/−1\.5 J\/K at fixed 320 K/, sensible:/300 K.*−13\.674 J\/K.*not elapsed time/s,
};
const chartsChanged={stir:/Q = −980 J; −W = 1,200 J; ΔU = 220 J.*above zero/s, phase:/−120 J\/K during freezing/,
 compression:/markers coincide/, sensible:/360 K.*0 J\/K/s, volume:/280 K and 3\.417 L.*decrease/s};
async function pdf(p,mode,width,state,math,chart){
 const filename=out+'/'+mode.replace('/','-')+'-'+state+'-'+width+'.pdf';
 await p.pdf({path:filename,preferCSSPageSize:true,printBackground:true});
 const info=execFileSync('pdfinfo',[filename],{encoding:'utf8'}),txt=execFileSync('pdftotext',['-raw',filename,'-'],{encoding:'utf8'});
 a.match(info,/Page size:.*\(A4\)/);a.match(info,/Pages:\s+1\b/,mode+' '+state+' '+width);
 a.match(txt,math);if(chart)a.match(txt.replace(/\s+/g,' '),chart);
 a.match(txt,/PHYSICS WITH SIR NAJAM/);a.match(txt,/Numerical substitution/);
 if(mode==='stir')a.match(txt,/Assumptions and limits.*Closed well-mixed liquid/s);
}
(async()=>{
const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280]){
 const p=await b.newPage({viewport:{width,height:800}}), errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 await p.goto(base+'/');await p.getByRole('button',{name:'Open the synthetic enrolled workspace'}).click();
 for(const [family,mode,init,field,val,live] of cases){
  const file=family==='gas'?'gas-energy':'thermal-cycles';
  await p.goto(base+'/portal/unit-08-lab-'+file+'.html?review='+encodeURIComponent(mode)+'#'+mode);
  const detail=p.locator('#psn-u8-worked');a.match(await detail.innerText(),init,mode+' baseline');
  const start=await detail.innerText();
  const equivalent=p.locator('#psn-u8-graph-values');
  a.match(await equivalent.innerText(),chartCases[mode],mode+' readable graph marker');
  a.match(await p.locator('#graph').getAttribute('aria-describedby'),/psn-u8-graph-values/);
  const originalGraph=await equivalent.innerText();
  if(field){
   await p.getByRole('button',{name:'Explore',exact:true}).click();
   const control=p.locator(field);
   if(typeof val==='string')await control.selectOption(val);else await control.fill(String(val));
   a.match(await detail.innerText(),live,mode+' Explore');
   a.notEqual(await equivalent.innerText(),originalGraph);
   if(chartsChanged[mode])a.match(await equivalent.innerText(),chartsChanged[mode]);
   await pdf(p,mode,width,'explore',live,chartsChanged[mode]);
   if(mode==='stir'){
    const explorePdf=out+'/stir-explore-'+width+'.pdf';
    await p.pdf({path:explorePdf,preferCSSPageSize:true,printBackground:true});
    const exploreText=execFileSync('pdftotext',['-raw',explorePdf,'-'],{encoding:'utf8'});
    a.match(exploreText,/220 J.*0\.104 K.*warms/s);
    a.match(exploreText,/220 J.*0\.55 kg.*3,850 J kg⁻¹ K⁻¹/s);
    await control.fill('980');a.match(await detail.innerText(),/0 K.*no temperature change/s);
    await control.fill('9999');a.equal(await detail.isVisible(),false);a.equal(await p.locator('#relation').isVisible(),false);
    a.equal(await p.getByRole('alert').isVisible(),true);
    await p.locator('#heatOut').fill('0');await control.fill('0');
    a.match(await detail.innerText(),/0 J \(no heat transfer\).*0 J \(no shaft work\)/s);
    await p.locator('#heatOut').fill('980');
    await control.fill('300');a.match(await detail.innerText(),init);
   }
   await p.getByRole('button',{name:'Learn',exact:true}).click();
   a.equal(await detail.innerText(),start);
  }
  a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
  {
    const print=p.getByRole('button',{name:'Print model and solution',exact:true});
    await p.evaluate(()=>window.print=()=>{window.psnPressed=true;});await print.press('Enter');a.equal(await p.evaluate(()=>window.psnPressed),true);
    await pdf(p,mode,width,'learn',init,chartCases[mode]);

  }
  console.log(width+'px '+mode+' PASS: worked baseline'+(field?' and model-linked Explore':''));
 }
 a.deepEqual(errors,[]);await p.close();
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
