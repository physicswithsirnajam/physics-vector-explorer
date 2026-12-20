'use strict';
const {chromium}=require('playwright'), assert=require('node:assert/strict'), path=require('node:path');
(async()=>{
 const root=new URL(process.env.PSN_V1_ORIGIN);
 assert.equal(root.hostname,'127.0.0.1');
 const browser=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
 try{
  for(const width of [320,1280]){
   const p=await browser.newPage({viewport:{width,height:720}});
   await p.route('**/*',r=>new URL(r.request().url()).origin===root.origin?r.continue():r.abort());
   await p.goto(new URL('/portal/unit-10-lab-voltage.html#axis',root).href);
   const before=await p.locator('#graph').evaluate(el=>[el.outerHTML,el.getBoundingClientRect().width]);
   const trigger=p.locator('.psn-private-plot-control');
   if(width===1280){assert.ok(await trigger.isHidden());await p.close();continue;}
   await trigger.press('Enter');
   assert.equal(await trigger.getAttribute('aria-pressed'),'true');
   assert.equal(await trigger.innerText(),'Fit graph to width');
   assert.ok(await p.getByText('Swipe the graph or use the arrow keys to see both axes.').isVisible());
   assert.equal(await p.evaluate(()=>document.activeElement.id),'psn-private-zoom-plot');
   const graph=p.locator('#graph'), panel=p.locator('#psn-private-zoom-plot');
   const after=await graph.evaluate(el=>[el.outerHTML,el.getBoundingClientRect().width]);
   assert.equal(after[0],before[0]);assert.ok(after[1]>before[1]*1.5);
   await panel.press('ArrowRight');
   assert.ok(await panel.evaluate(n=>n.scrollLeft>0));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   if(process.env.PSN_EVIDENCE)await p.screenshot({path:path.join(process.env.PSN_EVIDENCE,'mobile-voltage-zoom.png')});
   await panel.press('Escape');
   assert.equal(await trigger.getAttribute('aria-pressed'),'false');
   assert.ok(await trigger.evaluate(n=>n===document.activeElement));
   assert.equal(await panel.evaluate(n=>n.scrollLeft),0);
   await p.emulateMedia({media:'print'});
   assert.ok(await trigger.isHidden());
   await p.close();
  }
  console.log('Voltage axis: unchanged graph data, 320px keyboard enlargement and pan with restored focus, no page overflow, controls absent on desktop and print.');
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
