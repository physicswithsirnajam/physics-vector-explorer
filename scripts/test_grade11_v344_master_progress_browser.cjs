#!/usr/bin/env node
'use strict';
/* V344 public-metadata-only dashboard live browser test, no auth or student data. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'question-bank/manifest.json'),'utf8'));
const grade=manifest.grades.find(x=>x.grade===11);
const mime={'.html':'text/html; charset=utf-8','.json':'application/json; charset=utf-8',
 '.csv':'text/csv; charset=utf-8','.js':'application/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.png':'image/png'};
const server=http.createServer((req,res)=>{
 try{
  let filename=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
  if(!filename.startsWith(root+path.sep))throw Error('Outside source root');
  if(!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.writeHead(404);res.end('Not found');return}
  res.writeHead(200,{'Content-Type':mime[path.extname(filename)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(filename).pipe(res);
 }catch{res.writeHead(404);res.end('Not found')}
});
(async()=>{
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',err=>err?reject(err):resolve()));
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [1280,390,320]){
   const page=await browser.newPage({viewport:{width,height:850}});
   const errors=[],unauthorized=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',req=>{if(!req.url().startsWith(base))unauthorized.push(req.url())});
   try{
    await page.goto(base+'quality/master-progress/dashboard.html',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.getElementById('totalMcqs')?.textContent!=='—'&&
      document.getElementById('load')?.textContent?.includes('loaded'),null,{timeout:30000});
    assert.equal((await page.locator('#totalMcqs').innerText()).replaceAll(',',''),String(grade.totalPublicBrowserPracticeMcqCount));
    assert.equal(await page.locator('#activeUnits').innerText(),'8');
    assert.equal(await page.locator('#sourceVisible').innerText(),'318');
    assert.equal(await page.locator('#sourceMatched').innerText(),'0');
    assert.equal(await page.locator('#unitsBody tr').count(),14,'Grade XI requires 14 unit-stage rows');
    const u6=await page.locator('#unitsBody tr').nth(5).innerText();
    assert.match(u6,/560 published/);
    const u7=await page.locator('#unitsBody tr').nth(6).innerText();
    assert.match(u7,new RegExp(require('./lib/unit7-live-inventory.cjs').count+' published'));
    const u8=await page.locator('#unitsBody tr').nth(7).innerText();
    assert.match(u8,new RegExp(grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8).liveMcqCount+' published'));
    assert.equal(await page.locator('#auditCards .audit').count(),2);
    const sourceCrosswalk=fs.readFileSync(path.join(root,'quality/master-progress/guidebook-crosswalk-v344.csv'),'utf8').trimEnd().split('\n').slice(1);
    const u7Indexed=sourceCrosswalk.filter(line=>line.startsWith('XI-GB-U07-')&&line.includes(',visual-indexed,')).length;
    const u7Conceptual=sourceCrosswalk.filter(line=>line.startsWith('XI-GB-U07-')&&line.includes(',conceptual-candidate,')).length;
    const u7Audit=await page.locator('#auditCards .audit').first().innerText();
    assert.ok(u7Audit.includes('First-pass visual index: '+u7Indexed+' of 117'),'U7 source indexing progress not displayed');
    assert.ok(u7Audit.includes('conceptual candidates: '+u7Conceptual),'Conceptual candidates not reported');
    assert.ok(u7Audit.includes('No candidate is an exact imported match.'),'Potential candidates must not masquerade as exact publisher imports');
    await page.locator('#grade').selectOption('9');
    assert.equal(await page.locator('#unitsBody tr').count(),9);
    assert.match(await page.locator('#unitsBody tr').first().innerText(),/Not connected/);
    await page.locator('#grade').selectOption('all');
    assert.equal(await page.locator('#unitsBody tr').count(),23);
    await page.locator('#grade').selectOption('11');
    await page.locator('#filter').selectOption('published');
    assert.equal(await page.locator('#unitsBody tr').count(),8);
    await page.locator('#filter').selectOption('audit');
    assert.equal(await page.locator('#unitsBody tr').count(),2,'Unit7/8 need crosswalk');
    await page.locator('#filter').selectOption('all');
    const csvLink=page.locator('a[href="./guidebook-crosswalk-v344.csv"]');
    assert.equal(await csvLink.count(),1);
    const csv=await page.request.get(base+'quality/master-progress/guidebook-crosswalk-v344.csv');
    assert.equal(csv.status(),200);
    assert.equal((await csv.text()).trimEnd().split('\n').length,319);
    const laboratory=JSON.parse(fs.readFileSync(path.join(root,'quality/governance/PHASE_PROGRESS_REGISTER.json'),'utf8')).numericalLaboratory;
    const milestone=laboratory.productionWorkflow.nextMilestone, selection=milestone.selectionReview;
    if(selection?.status==='owner_selected_exact_version_approval_pending'){
      await page.locator('#labTab').click();
      await page.locator('#labSelection').waitFor({state:'visible'});
      const shown=await page.locator('#labSelectionStatus').innerText();
      assert.ok(shown.includes(selection.retainedActivities+' retained;'));
      assert.ok(shown.includes(selection.coreOnlyRehearsalActivities+' core-only rehearsal;'));
      assert.ok(shown.includes(selection.ownerSelectedActivities+' owner-selected'));
      assert.ok(shown.includes('Ungraded supplements: '+(selection.supplementaryIds.join(', ')||'none')));
      assert.match(shown,/Exact-version approval and protected publication are pending/);
      assert.match(shown,/not the live count/);
      assert.equal(await page.locator('#labSelectionEvidence').getAttribute('href'),
        'https://github.com/physicswithsirnajam/physics-vector-explorer/actions/runs/'+selection.readOnlyWorkflowRun);
      await page.locator('#generalTab').click();
    }
    if(milestone.pilotCoverage && milestone.reviewPullRequest){
      await page.locator('#labTab').click();
      await page.locator('#labSelection').waitFor({state:'visible'});
      const shown=await page.locator('#labSelectionStatus').innerText(), c=milestone.pilotCoverage;
      assert.equal(await page.locator('#labSelectionHeading').innerText(),'Unit 6 pilot review evidence');
      assert.ok(shown.includes(c.exactTextbookPositionsPrivate+' exact textbook positions remain private'));
      assert.ok(shown.includes(c.releaseSelected+' selected for release; '+c.liveUnit6+' live.'));
      assert.equal(await page.locator('#labMetrics b').first().innerText(),String(laboratory.latestDeployedRelease.approvedActivities));
      assert.equal(await page.locator('#labSelectionEvidence').getAttribute('href'),
        'https://github.com/physicswithsirnajam/physics-vector-explorer/pull/'+milestone.reviewPullRequest);
      await page.locator('#generalTab').click();
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(unauthorized,[],'No third-party/account data requests are allowed');
    const horizontal=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    assert.ok(horizontal<=4,'Dashboard root horizontal overflow at '+width+'px: '+horizontal);
    console.log('V344 CHROMIUM '+width+'px PASS: dynamic manifest count, 14+9 stage rows, 318 source IDs, audit filters, no student data.');
   }finally{await page.close()}
  }
  console.log('V344 MASTER DASHBOARD BROWSER PASS.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(err=>{console.error('V344 BROWSER FAIL',err.stack||err);process.exitCode=1;try{server.close()}catch{}});
