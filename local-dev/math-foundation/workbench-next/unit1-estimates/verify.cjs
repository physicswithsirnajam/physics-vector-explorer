const {chromium}=require('playwright'),a=require('node:assert/strict'),url='http://127.0.0.1:38988';
const cases=[
 ['as01',8.64e21,{days:.25,intervalPower:-17},2.16e21,{days:.5},4.32e21,'days',0,/24 h\/d/],
 ['np01',1892160000,{years:30,rate:2},1892160000,{years:4,rate:1.5},189216000,'rate',0,/365 d\/yr/],
 ['np06',1e12,{samplePower:-17,referencePower:-28},1e11,{samplePower:-13,referencePower:-26},1e13,'samplePower',-12.5,/equivalents.*not the actual/],
 ['np07',1e19,{solarPower:6,particlePower:-15},1e21,{solarPower:7,particlePower:-10},1e17,'particlePower',-18.5,/cannot answer how many hydrogen atoms/]
];
const parse=s=>+s.match(/Selected ([0-9.]+) × 10/)[1] * 10 ** (+s.replace(/./g,c=>({'⁻':'-','⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'}[c]||c)).match(/× 10(-?[0-9]+),/)[1]);
(async()=>{const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{ for(const width of [320,1280])for(const [id,base,c1,w1,c2,w2,bad,v,r] of cases){
 const p=await browser.newPage({viewport:{width,height:720}}), errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',x=>new URL(x.request().url()).origin===url?x.continue():x.abort());
 await p.goto(url+'/numerical-laboratory/interface/#lab-phys11-u01-'+id);
 const check=async exp=>{const graph=p.locator('#chart-summary');await graph.waitFor({state:'attached'});const actual=parse(await graph.textContent());a.ok(Math.abs(actual/exp-1)<1e-5,id+' '+actual+' vs '+exp);a.match(await p.locator('.workspace').innerText(),r);};
 const set=async x=>{for(const [k,v]of Object.entries(x)){let el=p.locator('#'+k);a.ok(await el.evaluate(e=>!!e.labels.length));await el.fill(String(v));}};
 await check(base);
 if(width===1280)await p.pdf({path:id+'-learn.pdf',preferCSSPageSize:true,printBackground:true});
 await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
 await set(c1); await check(w1); if(id==='as01')a.match(await p.locator('#observation').innerText(),/nearest decade 10²¹/); await set(c2); await check(w2); if(id==='as01')a.match(await p.locator('#observation').innerText(),/nearest decade 10²²/);
 a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(width===1280){
  await p.pdf({path:id+'-explore.pdf',preferCSSPageSize:true,printBackground:true});
  const bt=p.locator('#presentation');await bt.press('Enter');await p.screenshot({path:id+'-projector.png'});
  const els=['symbol','result','graph','physical-setup','inputs'];
  const bounds=await p.evaluate(els=>els.map(k=>{const r=document.getElementById(k).getBoundingClientRect();return [k,r.top,r.bottom,r.width];}),els);
  a.ok(bounds.every(([,t,b,w])=>t>=0&&b<=720&&w>0),JSON.stringify(bounds));
  await p.keyboard.press('Escape');a.ok(await bt.evaluate(e=>e===document.activeElement));console.log(JSON.stringify({id,bounds}));
 }
 await p.locator('#'+bad).fill(String(v));a.ok(await p.locator('#print').isDisabled());
 await p.getByRole('button',{name:'Reset to original',exact:true}).press('Enter');await check(base);
 a.deepEqual(errors,[]);console.log(JSON.stringify({id,width,base,w1,w2,invalid:true,reset:true}));await p.close();
 }}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
