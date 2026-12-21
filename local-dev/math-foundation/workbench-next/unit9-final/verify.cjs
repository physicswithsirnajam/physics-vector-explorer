'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const origin=process.env.PSN_V1_ORIGIN;
if(new URL(process.env.PSN_V1_ORIGIN).hostname!=='127.0.0.1')throw Error('Loopback review only');
const finite=(got,want,eps=.011)=>a.ok(Math.abs(parseFloat(got)-want)<=eps,JSON.stringify({got,want}));
const num=async(p,sel)=>p.locator(sel).innerText();
async function input(p,x,prefix=''){
 for(const [id,v]of Object.entries(x)){const el=p.locator('#'+prefix+id);if(await el.evaluate(n=>n.localName==='select'))await el.selectOption(String(v));else await el.fill(String(v));}
}
async function bounds(p,selectors){
 const xy=await p.evaluate(ss=>ss.map(s=>[s,...[...document.querySelectorAll(s)].filter(n=>n.getClientRects().length).map(n=>{const r=n.getBoundingClientRect();return [r.top,r.bottom,r.right,r.width];})]),selectors);
 for(const [key,...r]of xy)a.ok(r.length&&r.every(([t,b,x,w])=>t>=0&&b<=720&&x<=1280&&w>0),JSON.stringify({key,r}));
 return Math.round(Math.max(...xy.flatMap(x=>x.slice(1).map(y=>y[1]))));
}
async function paper(p,id,type,want){
 const file='evidence/'+id+'-'+type+'-A4.pdf';await p.pdf({path:file,preferCSSPageSize:true,printBackground:true});
 const info=execFileSync('pdfinfo',[file],{encoding:'utf8'});a.match(info,/Page size:.*\(A4\)/);
 const pages=Number(info.match(/Pages:\s+(\d+)/)[1]);
 const copy=execFileSync('pdftotext',['-raw',file,'-'],{encoding:'utf8'}).replace(/\s+/g,' ');
 a.match(copy,want);a.match(copy,/Physics with Sir Najam/i);a.ok(pages<=2,JSON.stringify({id,type,pages}));
 return pages;
}
const nativeCases={
 beats:{title:/Beat count/,learn:[4,.25,9,9],steps:[
  [{f2:438},[0,0,0],/constant envelope/i],
  [{f2:442,duration:2.15},[4,.25,8.6,8],/starting|start peak/i],
  [{f1:260,f2:830,duration:1.23},[570,1/570,701.1,701],/not a sampled envelope/],
  [{f1:438,f2:442,duration:2.15},[4,.25,8.6,8],/start peak/i]
 ],learnPrint:/nine repeating peaks|9 counted peaks/i,changedPrint:/8 counted peaks/i},
 analyzer:{title:/Ideal analyzer/,learn:[96,60,24],steps:[
  [{first:'yes'},[48,45,24],/optional first polarizer/i],
  [{output:49},null,/Target exceeds 48/],
  [{output:0},[48,90,0],/no transmitted light/i],
  [{first:'yes',direction:'forward',angle:90},[48,90,0],/no transmitted light/i],
  [{angle:0},[48,0,48],/parallel axes/i],
  [{angle:60},[48,60,12],/reduced transmitted intensity/i]
 ],learnPrint:/60°/,changedPrint:/12 W\/m²/}
};
async function native(p,key,width){
 const c=nativeCases[key], row={};await p.goto(origin+'/portal/unit-09-lab-beats-and-analyzer.html#'+key);
 await p.locator('#results dd').first().waitFor();
 a.match(await num(p,'#name'),c.title);const ret=p.getByRole('link',{name:'Unit Numerical Laboratory'});
 a.match(await ret.getAttribute('href'),/unit-09-numerical-laboratory\.html/);
 a.match(await p.getByRole('link',{name:/Open classic version/}).getAttribute('href'),/classic\.html/);
 const check=async(want)=>{const rows=await p.locator('#results dd').allTextContents();a.equal(rows.length,want.length);rows.forEach((r,i)=>finite(r,want[i]));return rows;};
 row.learn=await check(c.learn);
 a.ok(await p.locator('#diagram svg[role=img]').count());a.ok(await p.locator('#graph svg[role=img]').count());
 a.ok(await p.locator('#graph svg[role=img]').evaluate(svg=>Boolean(svg.getAttribute('aria-label')||svg.getAttribute('aria-labelledby'))));
 await p.locator('#hint').press('Enter');a.equal(await p.locator('#hintList li').count(),1);
 if(width===1280)row.learnPages=await paper(p,key,'learn',c.learnPrint);
 await p.locator('#explore').press('Enter');
 a.ok(await p.locator('#inputs :is(input,select)').evaluateAll(ns=>ns.every(n=>n.labels?.length>0||n.getAttribute('aria-label'))));
 row.states=[];
 for(const [x,want,hint]of c.steps){
  await input(p,x,'field-');
  if(!want){a.match(await num(p,'#status'),hint);a.equal(await p.locator('#results dd').count(),0);a.ok(await p.locator('#print').isDisabled());continue;}
  row.states.push({inputs:x,result:await check(want)});
  a.match((await num(p,'#graphText'))+' '+(await num(p,'#diagramText')),hint);
 }
 if(key==='analyzer'){
  await p.locator('#range-angle').press('Home');await check([48,0,48]);
  await p.locator('#range-angle').press('End');await check([48,90,0]);
  await p.locator('#graph svg').scrollIntoViewIfNeeded();
  const hit=await p.locator('#graph svg').evaluate(n=>{
    const p=n.createSVGPoint();p.x=210;p.y=100;const q=p.matrixTransform(n.getScreenCTM());return [q.x,q.y];
  });
  await p.mouse.click(...hit);await check([48,45,24]);
  await p.locator('#field-angle').fill('60');await check([48,60,12]);
 }
 a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(width===1280){
  const project=p.locator('#project');await project.press('Enter');
  row.projector=await bounds(p,['#inputs input[type=number]:not(:disabled)','#results','#diagram svg','#graph svg','#substitution']);
  await p.screenshot({path:'evidence/'+key+'-projector.png'});
  await p.keyboard.press('Escape');a.ok(await project.evaluate(n=>n===document.activeElement));
  row.changedPages=await paper(p,key,'explore',c.changedPrint);
 }
 await p.locator('#reset').press('Enter');await check(c.learn);
 return row;
}
async function air(p,width){
 const row={};
 await p.goto(origin+'/portal/unit-09-lab-air-column.html');
 a.match(await p.getByRole('link',{name:'Unit 9 Learning Desk'}).getAttribute('href'),/unit-09-learning-desk-v387.html/);
 a.ok(await p.locator('svg[role=img][aria-labelledby]').count()===2);
 const checkMeasure=async(speed,correction)=>{
  finite(await num(p,'#answer'),speed);
  a.match(await num(p,'#correction'),new RegExp(correction.toFixed(3).replace('.','\\.')));
 };
 await checkMeasure(336,.016);a.match(await num(p,'#modes'),/harmonic orders 1 and 3/);
 a.match(await num(p,'#effectiveValue2'),/0\.504/);
 const node=await p.locator('#curve2').getAttribute('points');
 a.equal(node.split(' ').length,49);a.match(node,/^58\.000,102\.000 /);
 if(width===1280)row.measureLearnPages=await paper(p,'measure','learn',/336\.0 m\/s/);
 await p.locator('#explore').press('Enter');
 a.ok(await p.locator('#inputs :is(input,select)').evaluateAll(ns=>ns.every(n=>n.labels.length)));
 await input(p,{first:.162,second:.498});await checkMeasure(336,.006);
 await input(p,{first:.5,second:.49});a.match(await p.getByRole('alert').innerText(),/second air length must exceed the first/i);a.ok(await p.locator('#result').isHidden());a.ok(await p.locator('#u09-final-print').isDisabled());
 await input(p,{first:.2,second:.53});a.match(await p.getByRole('alert').innerText(),/open-end correction/);
 await input(p,{first:.48,second:.81,ordinal:2});await checkMeasure(330,.015);
 a.match(await num(p,'#modes'),/harmonic orders 3 and 5/);
 a.match(await num(p,'#u09-graph-interpretation'),/State 1 has 1 internal node; State 2 has 2 internal nodes/);
 a.match(await p.locator('#plot-desc').textContent(),/State 1 has 1 internal node; State 2 has 2 internal nodes/);
 if(width===1280){
  row.measureChangedPages=await paper(p,'measure','explore',/330\.0 m\/s/);
  const project=p.locator('#u09-final-project');await project.press('Enter');
  row.measureProjector=await bounds(p,['#u09-final-board .u09-math','#u09-final-board strong','#u09-final-board #measurementControls input','#u09-final-board svg']);
  await p.screenshot({path:'evidence/air-measure-projector.png'});
  await p.keyboard.press('Escape');a.ok(await project.evaluate(n=>n===document.activeElement));
 }

 await p.locator('#scenario').selectOption('design');
 await p.locator('#learn').press('Enter');
 finite(await num(p,'#answer'),3*(331+.6*24)/425/4,.00051);
 a.match(await num(p,'#designSpeed'),/345\.4 m\/s/);
 if(width===1280)row.designLearnPages=await paper(p,'design','learn',/0\.610 m/);
 await p.locator('#explore').press('Enter');
 await input(p,{temperature:-10,designHz:1300});
 finite(await num(p,'#answer'),3*(331+.6*(-10))/1300/4,.00051);
 a.ok(await p.locator('#effective1').evaluate(n=>getComputedStyle(n).display==='none'));
 await input(p,{temperature:45,designHz:140});
 finite(await num(p,'#answer'),3*(331+.6*45)/140/4,.00051);
 if(width===1280){
  const project=p.locator('#u09-final-project');await project.press('Enter');
  row.projector=await bounds(p,['#u09-final-board .u09-math','#u09-final-board strong','#u09-final-board #designControls input','#u09-final-board svg']);
  await p.screenshot({path:'evidence/air-projector.png'});
  await p.keyboard.press('Escape');a.ok(await project.evaluate(n=>n===document.activeElement));
  row.designChangedPages=await paper(p,'design','explore',/1\.918 m/);
 }
 a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.locator('#reset').press('Enter');finite(await num(p,'#answer'),3*(331+.6*24)/425/4,.00051);
 return row;
}
(async()=>{
const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
try{for(const id of ['beats','analyzer','air'])for(const width of [320,1280]){
 const p=await b.newPage({viewport:{width,height:720}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const data=id==='air'?await air(p,width):await native(p,id,width);a.deepEqual(errors,[]);
 console.log(JSON.stringify({id,width,...data}));await p.close();
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
