'use strict';
const {chromium}=require('playwright'),a=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const base=process.env.PSN_ORIGIN,out=process.env.PSN_EVIDENCE;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{for(const width of [320,1280]){
  const p=await b.newPage({viewport:{width,height:820}}),errors=[],outbound=[];
  p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{if(new URL(r.request().url()).origin===new URL(base).origin)return r.continue();outbound.push(r.request().url());return r.abort();});
  const btn=n=>p.getByRole('button',{name:n,exact:true});
  const txt=s=>p.locator(s).innerText(), fill=(s,v)=>p.locator(s).fill(String(v));
  const worked=()=>txt('#psn-u8-worked'),graph=()=>txt('#psn-u8-graph-values');
  const alert=p.getByRole('alert');
  const gate=async (id, mode)=>{
   const url='/portal/unit-08-lab-'+id+'.html'+(mode?'?scope='+encodeURIComponent(mode)+'#'+mode:'');
   await p.goto(base+url);await btn('Explore').press('Enter');
  };
  await p.goto(base+'/');await btn('Open the synthetic enrolled workspace').press('Enter');
  // P–V: hold common endpoints, reverse the process, then check work direction.
  await gate('pv-paths');await btn('Retrace in reverse').press('Enter');
  a.match(await txt('#results'),/Route A\s+-300\s+-1,575\s+-1,875.*Route B\s+-750\s+-1,575\s+-2,325/s);a.match(await txt('#interpretation'),/450 J.*state function/);
  await fill('#p2',501);a.equal(await alert.isVisible(),true);a.equal(await p.locator('#model-output').isVisible(),false);
  console.log(width+' P–V reverse-path and invalid pressure guard');
  // Guard presentation when test input is outside the model's domain.
  await gate('gas-energy','gas');await fill('#T',0);a.equal(await alert.isVisible(),true);a.equal(await p.locator('#psn-u8-worked').isVisible(),false);
  await fill('#T',150);a.match(await worked(),/72\.205 kPa/);a.match(await graph(),/150 K.*72\.205 kPa/);
  console.log(width+' Gas: 0 K rejected; lower valid T and accessible P,T match');
  // Heat transfer sign flip and zero must be explicit, not inferred from colors.
  await gate('gas-energy','stir');await fill('#stirIn',1200);a.match(await worked(),/220 J.*0\.104 K.*warms/s);a.match(await graph(),/ΔU = 220 J.*above zero/);
  await fill('#stirIn',980);a.match(await graph(),/ΔU = 0 J.*at zero/);await fill('#mass',0);a.equal(await p.locator('#psn-u8-worked').isVisible(),false);
  console.log(width+' Transfer: warming, zero and invalid heat capacity denominator');
  // Work/heat may both vanish; an actual measured efficiency is then undefined.
  await gate('thermal-cycles','engine/actual');await p.locator('#f-basis').selectOption('measured work');
  await fill('#f-observedWorkJ',460);a.match(await alert.innerText(),/exceeds the reversible Carnot limit/);
  await fill('#f-observedWorkJ',276);a.match(await worked(),/30 %.*644 J/s);
  await fill('#f-heatInJ',0);a.match(await alert.innerText(),/nonzero work with zero heat input/);
  await fill('#f-observedWorkJ',0);a.match(await worked(),/0\/0 is undefined/);
  await gate('thermal-cycles','engine/target');await fill('#f-targetPct',90);a.match(await alert.innerText(),/outside 160–1000 K/);
  console.log(width+' Engine: measured and zero-data branches, Carnot ceiling and inverse range');
  // Only the COP mode changes: rerender exact changed proof, baseline and zero work.
  await gate('thermal-cycles','refrigerator');
  const cop=a=>a===0?/realized cooling and heating ratios.*both undefined \(0\/0\)/s:/positive work.*actual machine need not attain the reversible COPs/s;
  const capture=async(state,work)=>{
   const worksheet=out+'/cop-'+state+'-'+width+'.pdf';
   a.match(await worked(),cop(work));a.match(await worked(),/Theoretical reversible COPcool.*= 4.*Theoretical reversible COPheat.*= 5/s);
   const caption=p.locator('#rows').locator('xpath=ancestor::table').locator('caption');a.match(await caption.innerText(),/Theoretical reversible COPs/);
   await p.pdf({path:worksheet,preferCSSPageSize:true,printBackground:true});
   const info=execFileSync('pdfinfo',[worksheet],{encoding:'utf8'}),text=execFileSync('pdftotext',['-raw',worksheet,'-'],{encoding:'utf8'}).replace(/\s+/g,' ');
   a.match(info,/Page size:.*\(A4\)/);a.match(info,/Pages:\s+1\b/);
   a.match(text,cop(work));if(work===0){a.match(text,/No work enters and no heat is transferred/);a.doesNotMatch(text,/Work enters the pump/);}a.match(text,/Theoretical reversible COPs.*Cooling COP 4.*Heating COP 5/);a.match(text,/PHYSICS WITH SIR NAJAM/);
  };
  await btn('Learn').press('Enter');await capture('learn',92);
  await btn('Explore').press('Enter');await fill('#f-workInJ',0);await capture('zero-work',0);a.match(await graph(),/removed 0 J; work in 0 J;.*delivered 0 J/);
  await fill('#f-coldK',320);a.match(await alert.innerText(),/at least 1 K/);
  a.equal(await p.locator('#psn-u8-worked').isVisible(),false);
  console.log(width+' COP: 4/5 theoretical, undefined actual ratios at 0/0, minimum lift and two one-page branded A4 states');
  // Signs and physical limits are distinct from source/teacher approval.
  await gate('thermal-cycles','phase');await p.locator('#f-direction').selectOption('freeze');
  a.match(await worked(),/−\[\(0\.24 kg\).*−34,200 J.*−120 J\/K/s);a.match(await graph(),/−120 J\/K during freezing/);
  await fill('#f-temperatureK',0);a.equal(await alert.isVisible(),true);a.equal(await p.locator('#psn-u8-worked').isVisible(),false);
  console.log(width+' Entropy: signed freezing, invalid absolute temperature');
  await gate('thermal-cycles','sensible');a.match(await txt('#title'),/supplementary/);
  await fill('#f-finalK',360);a.match(await graph(),/0 J\/K.*not elapsed time/);
  await fill('#f-finalK',361);a.match(await alert.innerText(),/final temperature cannot exceed the initial/);
  console.log(width+' Supplementary cooling: equality and reversed range handled; ungraded label retained');
  a.deepEqual(errors,[]);a.deepEqual(outbound,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
