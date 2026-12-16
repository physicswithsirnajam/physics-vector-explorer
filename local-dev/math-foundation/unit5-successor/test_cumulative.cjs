'use strict';
// Exact proposed student tree check. Loopback only; no credentials, authority, production artifact or deployment.
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const {chromium,expect}=require('playwright/test');
const {recordSha256}=require('../interface/release-overlay.cjs');
const {selected}=require('./profile.cjs');
const {composeOffline}=require('./render.cjs');
const {filesFrom}=require('./rehearse.cjs');
const old=filesFrom(process.argv[2]);
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const addition=selected(), assertScope='Public ungraded Learn and Explore only';
const {files,decision}=composeOffline(old,revision,addition.map(r=>r.projection));
const route='numerical-laboratory/interface/';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'};
const server=createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const name=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  if(req.method!=='GET'||!files.has(name))return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(files.get(name));
});
async function main(){
  assert.equal(decision.orderedRuntime.length,81);assert.equal(decision.runtimeFiles.length,7);
  assert.equal(decision.intent,assertScope);
  const oldHash=recordSha256(decision.orderedRuntime.slice(0,71));
  console.log('Offline exact owner-decision request (pending): '+recordSha256(decision));
  console.log('Retained ordered runtime fingerprints: '+oldHash);
  console.log('Authorization verified: false; merge, signing and publication not exercised.');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/';
  const lab=base+route;let browser;
  try {
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
    const page=await browser.newPage({viewport:{width:390,height:850}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    await page.goto(lab);
    const list=await page.evaluate(()=>LabCatalogue.records);
    assert.deepEqual(list.map(r=>[r.id,recordSha256(r)]),decision.orderedRuntime);
    // Exercise the production source-position inventory gate with both exact unsigned trees.
    const validateSourcePositions=[
      'import json, sys', 'from stage import validate_source_positions',
      'register=json.load(open("SOURCE_POSITION_REGISTER.json",encoding="utf-8"))',
      'records=json.load(sys.stdin)',
      'assert len(records)==81',
      'validate_source_positions(register,records[:71])',
      'validate_source_positions(register,records)',
      'print("PASS production source-position inventory for retained 71 and proposed 81; no held source admitted.")'
    ].join('\n');
    const cwd=path.resolve(__dirname,'../../../docs/numerical-laboratory/pages-deployment');
    const result=execFileSync('python3',['-B','-c',validateSourcePositions],{cwd,encoding:'utf8',input:JSON.stringify(list)});
    console.log(result.trim());

    const denied=['portal/unit-05-mcq-key.html','portal/unit-05-mcq-key.js','portal/unit-05-mcq-set-b-key.html',
      'portal/unit-05-mcq-set-b-key.js','portal/unit-05-descriptive-teacher.html','portal/unit-05-descriptive-teacher.js',
      'portal/unit-05-projector-discussion.html','portal/unit-05-projector-discussion-v53.js','portal/unit-05-projector-discussion-v53.css',
      'portal/unit-07-original-exercise-teacher-worklist-v218.html','question-bank/grade-11/unit-05-v50-16-teacher-key.json',
      'question-bank/grade-11/unit-05-v51-16-teacher-key-b.json','question-bank/grade-11/unit-05-v52-descriptive-teacher-key.json'];
    for(const url of denied) assert.equal((await page.request.get(base+url)).status(),404,url);
    await page.goto(base+'portal/unit-05.html');
    const core=page.getByRole('navigation',{name:'Unit 5 Laboratory activities'});
    const supplement=page.getByRole('navigation',{name:'Supplementary Unit 5 practice'});
    assert.equal(await core.getByRole('link').count(),10);
    assert.equal(await supplement.getByRole('link').count(),2);
    for(const r of addition){
      const matches=(r.scope==='supplementary-teaching'?supplement:core).getByRole('link',{name:r.runtime.title,exact:true});
      await expect(matches).toHaveAttribute('href','../'+route+'?unit=5#'+r.id);
    }
    for(const item of list){
      await page.goto(lab+'#'+item.id);
      await expect(page.locator('#activity-title')).toHaveText(item.title);
      const setup=page.locator(item.practiceScope?'#physical-setup':'#diagram');
      await expect(setup).toBeVisible();
      await expect(page.locator('#symbol math')).toHaveCount(1);
      await page.getByRole('button',{name:'Explore',exact:true}).click();
      const result=page.locator('#result');
      const baseline=await result.innerText();
      assert.ok(baseline&&baseline!=='Unavailable',item.id);
      const input=page.locator('#inputs input[type=number]').first();
      await input.fill(String(Number(await input.getAttribute('max'))+1));
      await expect(result).toHaveText('Unavailable');
      await page.locator('#reset').click();
      await expect(result).toHaveText(baseline,{useInnerText:true});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),item.id);
      await page.setViewportSize({width:1440,height:900});
      await page.getByRole('button',{name:'Presentation view'}).click();
      await expect(setup).toBeVisible();
      await page.getByRole('button',{name:'Exit presentation'}).click();
      await page.setViewportSize({width:390,height:850});
    }
    assert.deepEqual(errors,[]);
    console.log('PASS 81 exact proposed student routes with 71 unchanged; grouped supplements, 13 denied URLs, Learn/Explore, reset and presentation.');
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
