#!/usr/bin/env node
'use strict';
/* V112 public-owned HTML print/PDF and scientific superscript QA.
 * Only synthetic samples and existing public pages; no bank/Firebase writes.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {execFileSync}=require('node:child_process'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa-artifacts/v112-universal-science-print');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const norm=s=>s.split('\r\n').join('\n');
const teacherOnlyOfflineTool='tools/grade11-unit7-v316-offline-teacher-review.html';
const unit8OfflineTeacherDraft='quality/unit08/unit08-v325-five-original-mcqs-offline-teacher-review.html';
const trackedHtml=execFileSync('git',['ls-files','*.html'],{cwd:root,encoding:'utf8'}).trim().split(/\r?\n/);
// V112 protects PUBLIC/STUDENT routes. The self-contained offline teacher reviewer is
// intentionally audited by V316's local-only CSP + Chromium QA instead.
// Exact private loopback overlays, not standalone deployment outputs. Their
// canonical public counterparts remain independently covered when present in
// the source inventory. Do not exempt a new directory or arbitrary HTML.
const wavesPreviewRoot='local-dev/math-foundation/workbench-next/unit9-waves/';
const wavesPreview=new Set(['unit-09-lab-radial-doppler.html','unit-09-lab-string-and-timing.html',
 'unit-09-lab-wave-receiver.html'].map(p=>wavesPreviewRoot+p));
const pages=trackedHtml.filter(p=>p&&!p.startsWith('scripts/fixtures/')&&p!==teacherOnlyOfflineTool&&p!==unit8OfflineTeacherDraft&&!wavesPreview.has(p));
const direct='sitewide-science-print-v112.js?v=112';
let groups=0;function pass(msg){groups++;console.log('V112 PASS:',msg)}
function staticCoverage(){
 const publicationPolicy=read('docs/numerical-laboratory/pages-deployment/exclude.txt').split(/\r?\n/);
 assert.ok(publicationPolicy.includes('local-dev/math-foundation/'),'Private workbench must remain outside the Pages projection');
 for(const p of wavesPreview){
  if(!trackedHtml.includes(p))continue;
  const html=read(p);
  assert.deepEqual([...html.matchAll(/<script\b[^>]*\bsrc="([^"]*sitewide-science-print-v112\.js[^"]*)"/gi)].map(m=>m[1]),
   ['/shared/sitewide-science-print-v112.js'],'Private mounted page must load the math/print layer exactly once: '+p);
  assert.doesNotMatch(html,/<script\b[^>]*\bsrc="[^"]*shared\/navigation\.js/gi,
   'Private mounted page must not also load the navigation-backed formatter: '+p);
  assert.equal((html.match(/href="\/shared\/sitewide-science-print-v112\.css"/g)||[]).length,1,
   'Private mounted page must have its science/print stylesheet: '+p);
  assert.match(html,/<script\b[^>]*\bsrc="\/_u9\/v1\.js"/i,'Expected loopback-only review mount: '+p);
 }
 assert.ok(pages.length>=110,'Public HTML route inventory unexpectedly incomplete: '+pages.length);
 assert.ok(trackedHtml.includes(teacherOnlyOfflineTool),'V316 standalone offline reviewer missing from tracked files');
 const offline=read(teacherOnlyOfflineTool);
 assert.ok(offline.includes("default-src 'none'")&&offline.includes("connect-src 'none'"),'Offline reviewer lost its no-network Content Security Policy');
 assert.ok(!offline.includes('shared/navigation.js')&&!offline.includes(direct),'Offline reviewer unexpectedly loads shared public route scripts');
 // V325 is another EXPLICITLY NAMED offline teacher-only artifact, not a
 // deployable student HTML route. Do not exempt a directory or wildcard.
 assert.ok(trackedHtml.includes(unit8OfflineTeacherDraft),'V325 offline original-source draft missing from tracked files');
 const unit8Draft=read(unit8OfflineTeacherDraft);
 assert.ok(unit8Draft.includes("default-src 'none'")&&unit8Draft.includes("connect-src 'none'"),
   'V325 offline teacher tool lost its no-network Content Security Policy');
 assert.ok(!unit8Draft.includes('shared/navigation.js')&&!unit8Draft.includes(direct),
   'V325 offline teacher tool improperly loads the public science/print stack');
 assert.ok(unit8Draft.includes('DRAFT_REVIEW_INPUT_ONLY_NOT_APPROVAL')&&
   unit8Draft.includes('schoolScoredReleaseAuthorized:false')&&
   unit8Draft.includes('studentPracticeReleaseAuthorized:false'),
   'V325 tool must remain a keyless unapproved source-review draft');
 assert.doesNotMatch(unit8Draft,/<script\s+src=|<link\s+[^>]*href=|<iframe\b/i,
   'V325 offline teacher page cannot load remote or same-site dependencies');
 assert.ok(!pages.includes(unit8OfflineTeacherDraft),'Offline V325 draft is not a public watermark route');
 assert.ok(!pages.some(p=>p.startsWith('scripts/fixtures/')),'Private fixture included in public watermark coverage');
 const labTemplate='local-dev/math-foundation/workbench-pilot/shell.template';
 if(fs.existsSync(path.join(root,labTemplate))){
  assert.ok(!pages.includes(labTemplate),'Unrendered workbench source cannot be counted as a public route');
  assert.equal((read(labTemplate).match(/src="\.\.\/shared\/sitewide-science-print-v112\.js"/g)||[]).length,1,
   'The rendered canonical workbench must load the official print layer exactly once');
  assert.ok(read(labTemplate).includes('data-psn-no-unit-format'),'Native workbench equations must not be reformatted by legacy unit replacement');
 }

 const nav=read('shared/navigation.js');
 assert.ok(nav.includes("attachPrintWatermark();"),'Established V102 global print stamp lost');
 assert.ok(nav.includes("shared/sitewide-science-print-v112.js?v=112"),'Existing navigation-backed routes omit science formatter');
 assert.ok(nav.includes('psn-print-watermark'),'Old print watermark accidentally removed');
 const js=read('shared/sitewide-science-print-v112.js');
 const css=read('shared/sitewide-science-print-v112.css'),wm=read('shared/print-watermark-v70.css');
 for(const x of ['MutationObserver','createTextNode','fragment.textContent!==original','sup.textContent=power','beforeprint','psn-print-watermark']){
  assert.ok(js.includes(x),'Loss of source-preserving notation or print behavior: '+x);
 }
 assert.ok(js.includes('question-bank')&&js.includes('all authored question-bank bytes'));
 assert.ok(css.includes('vertical-align:super!important')&&css.includes('@media print'));
 assert.ok(wm.includes('position:fixed')&&wm.includes('transform:rotate')&&wm.includes('print-color-adjust:exact'));
 let navCount=0,directCount=0,cssOnlyCount=0;
 for(const p of pages){
  const s=read(p);
  const hasNavigation=s.includes('shared/navigation.js');
  const hasDirect=s.includes(direct);
  const cssOnly=p==='portal/unit-06-figure-study-v90.html';
  if(cssOnly){
   assert.equal(hasNavigation,false);assert.equal(hasDirect,false);
   assert.ok(!/<script\b/i.test(s),'Original V90 figure gallery MUST remain script-free');
   assert.ok(s.includes('../shared/print-watermark-v70.css?v=112'));
   assert.ok(s.includes('../shared/sitewide-science-print-v112.css?v=112'));
   assert.equal((s.match(/Physics with Sir Najam<\/span>/g)||[]).length,8);
   assert.ok(s.includes('class="psn-print-watermark"'));
   cssOnlyCount++;
  }else{
   assert.equal(hasNavigation===hasDirect,false,'Public HTML is missing layer or double-loads it: '+p);
   if(hasNavigation)navCount++;else directCount++;
  }
  if(hasDirect){
   const relative=path.posix.relative(path.posix.dirname(p),'shared')+'/';
   assert.ok(s.includes('src="'+relative+direct+'"'),'Direct loader wrong base path '+p);
  }
  assert.ok(/<html\b/i.test(s)&&/<\/head>/i.test(s)&&/<\/body>/i.test(s),'Unexpected public HTML route malformed '+p);
 }
 assert.ok(navCount>=60&&directCount>=35&&cssOnlyCount===1,'Sitewide split unexpectedly narrowed: '+navCount+'/'+directCount+'/'+cssOnlyCount);
 assert.equal(navCount+directCount+cssOnlyCount,pages.length,'Every public route must have approved print coverage');
 assert.ok(read('portal/pdf-report.js').includes("new URL('../shared/print-watermark-v70.css',import.meta.url)"),'Existing generated progress report stamp lost');
 assert.ok(read('practice-engine/index.html').includes('print-watermark-v70.css?v=71'),'Existing practice report stamp lost');
 pass('all '+pages.length+' tracked public HTML routes covered ('+navCount+' navigation, '+directCount+' standalone script, '+cssOnlyCount+' intentionally script-free figure CSS); no duplicate loaders');
}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
 try{
  let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);res.end('Missing');return}
  if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.statSync(f).isFile()){res.writeHead(404);res.end('Missing');return}
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(f).pipe(res);
 }catch(e){res.writeHead(404);res.end('Missing')}
});
function checkPdf(file,minPages,content){
 const info=execFileSync('pdfinfo',[file],{encoding:'utf8'});
 const n=Number(info.match(/^Pages:\s+(\d+)/m)?.[1]||0);assert.ok(n>=minPages,'PDF pages too few '+n);
 const full=execFileSync('pdftotext',['-raw',file,'-'],{encoding:'utf8',maxBuffer:20*1024*1024});
 const parts=full.split('\f').filter(x=>x.trim());
 assert.equal(parts.length,n,'Must audit every actual generated PDF page');
 parts.forEach((part,i)=>{
  const s=part.toUpperCase();
  const physics=(s.match(/PHYSICS\s+WITH/g)||[]).length,sir=(s.match(/SIR/g)||[]).length,najam=(s.match(/NAJAM/g)||[]).length;
  assert.ok(physics>=4&&sir>=4&&najam>=4,'Missing repeated print watermark on '+file+' PDF page '+(i+1)+': '+physics+'/'+sir+'/'+najam);
 });
 for(const text of content)assert.ok(full.includes(text),'PDF lost original content '+text);
 return n;
}
const fixture='Synthetic: 4 m3 s-1, 2 cm2, 1000 kg m-3, 5 m s^-2, v^2, 10^-3. Keep labels Q28 and v2 unchanged.';
async function proof(browser,url,name,options={}){
 const page=await browser.newPage({viewport:{width:options.width||390,height:820},reducedMotion:'reduce'});
 const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('dialog',d=>d.accept());
 try{
  const response=await page.goto(url,{waitUntil:'load'});
  assert.equal(response.status(),200);
  await page.waitForFunction(()=>window.PSNSciencePrintV112?.watermarkCount===1,null,{timeout:25000});
  await page.waitForFunction(()=>Boolean(document.querySelector('link[data-psn-science-print="notation"]')?.sheet&&document.querySelector('link[href*="print-watermark-v70.css"]')?.sheet));
  assert.equal(await page.locator('.psn-print-watermark').count(),1);
  assert.equal(await page.locator('.psn-print-watermark span').count(),8);
  if(name==='unit10-ferrofluid-formative-390'){
   const logo=page.locator('main header img[src$="physics-with-sir-najam-official-logo.png"]');
   assert.equal(await logo.count(),1);
   await page.waitForFunction(()=>document.querySelector('main header img[src$="physics-with-sir-najam-official-logo.png"]')?.naturalWidth>0);
   assert.equal(await page.locator('article details').count(),10);
   assert.equal(await page.locator('article details[open]').count(),0);
   await page.locator('article details summary').first().click();
   assert.equal(await page.locator('article details[open]').count(),1);
   assert.match(await page.locator('article details[open] p').textContent(),/Magnetite|magnetite/);
   assert.equal(await page.locator('form').count(),0);
  }
  await page.evaluate(v=>{
   const d=document.createElement('p');d.id='v112-scientific-synthetic';
   d.textContent=v;d.style.cssText='font-size:18px;line-height:1.9;margin:18px;color:black!important;display:block!important';
   document.body.appendChild(d);
  },fixture);
  await page.waitForFunction(()=>document.querySelectorAll('#v112-scientific-synthetic sup').length>=7);
  const fmt=await page.evaluate(()=>({
   source:document.querySelector('#v112-scientific-synthetic').textContent,
   sup:[...document.querySelectorAll('#v112-scientific-synthetic sup')].map(s=>({text:s.textContent,vertical:getComputedStyle(s).verticalAlign})),
   count:window.PSNSciencePrintV112.decoratedPowerTokens,
   width:document.documentElement.scrollWidth,view:document.documentElement.clientWidth
  }));
  assert.equal(fmt.source,fixture,'Scientific source text mutated instead of presentation-only superscript');
  for(const n of ['3','-1','2','-3','-2'])assert.ok(fmt.sup.some(x=>x.text===n),'Missing correct exponent '+n);
  assert.ok(fmt.sup.every(x=>x.vertical==='super'),'Scientific superscript not rendered via true vertical alignment');
  assert.ok(fmt.width<=fmt.view+3,'Scientific rendering created horizontal overflow on '+name);
  assert.deepEqual(errs,[],'Browser JS errors on '+name);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.psn-print-watermark').evaluate(e=>getComputedStyle(e).position),'fixed');
  assert.equal(await page.locator('.psn-print-watermark').evaluate(e=>getComputedStyle(e).display),'flex');
  const file=path.join(out,name+'.pdf');
  fs.writeFileSync(file,await page.pdf({format:'A4',printBackground:false,preferCSSPageSize:true}));
  const pages=checkPdf(file,options.minPages||1,options.requiredText||[]);
  await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
  pass(name+' native superscripts + repeated diagonal watermark on all '+pages+' A4 PDF page(s), background images OFF');
  return {name,pages,exponents:fmt.sup.length,sourcePreserved:true};
 }finally{await page.close()}
}
async function browser(){
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',e=>e?reject(e):resolve()));
 let browser;
 const base='http://127.0.0.1:'+server.address().port+'/';
 const audits=[];
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});
  audits.push(await proof(browser,base+'portal/unit-06-topic-64-preview.html','topic64-provisional-preview-390',{width:390}));
  audits.push(await proof(browser,base+'continuity-fluid-flow.html','continuity-standalone-simulation-390',{width:390}));
  audits.push(await proof(browser,base+'portal/unit-02-numericals.html','unit02-navigation-numericals-1280',{width:1280,minPages:2,requiredText:['Worked Numericals']}));
  audits.push(await proof(browser,base+'index.html','standalone-homepage-390',{width:390}));
  audits.push(await proof(browser,base+'portal/unit-10-ferrofluid-v441.html','unit10-ferrofluid-formative-390',{width:390,requiredText:['Formative study only','Ferrofluid']}));
  // The original V90 source-image gallery must stay SCRIPT-FREE, yet still print with a brand stamp.
  const figure=await browser.newPage({viewport:{width:1100,height:840}});
  try{
   await figure.goto(base+'portal/unit-06-figure-study-v90.html',{waitUntil:'load'});
   await figure.waitForFunction(()=>Boolean(document.querySelector('link[href*="print-watermark-v70.css"]')?.sheet));
   assert.equal(await figure.locator('.psn-print-watermark span').count(),8);
   assert.equal(await figure.evaluate(()=>window.PSNSciencePrintV112===undefined),true,'Figure study must not import a script');
   await figure.emulateMedia({media:'print'});
   const file=path.join(out,'script-free-figure-study.pdf');
   fs.writeFileSync(file,await figure.pdf({format:'A4',printBackground:false,preferCSSPageSize:true}));
   const n=checkPdf(file,1,['Figure 6.2']);
   pass('original script-free Unit 6 figure study retains accessible schematic source and brand watermark across '+n+' PDF pages');
  }finally{await figure.close()}
  // Real 80-item quiz: dynamic textContent rendering after clicks must be typographic.
  const quiz=await browser.newPage({viewport:{width:390,height:820}});
  // V112: the original quiz protects unanswered submissions with window.confirm.
  // This synthetic unattended print test must explicitly ACCEPT that prompt;
  // Playwright otherwise dismisses it and the review correctly remains hidden.
  let unansweredConfirmationAccepted=0;
  quiz.on('dialog',async dialog=>{
   assert.equal(dialog.type(),'confirm','Unexpected browser prompt in real Topic 6.4 quiz');
   assert.match(dialog.message(),/80 unanswered question\(s\)/);
   unansweredConfirmationAccepted++;
   await dialog.accept();
  });
  try{
   await quiz.goto(base+'portal/unit-06-topic-64-preview.html',{waitUntil:'load'});
   await quiz.waitForFunction(()=>document.querySelector('#load-status')?.textContent.includes('80 questions available'),null,{timeout:25000});
   await quiz.locator('#size').selectOption('all');await quiz.locator('#begin').click();await quiz.locator('#finish').click();
   assert.equal(unansweredConfirmationAccepted,1,'The real safety prompt must have been accepted exactly once');
   await quiz.locator('#review article').first().waitFor({state:'visible'});
   assert.equal(await quiz.locator('#review article').count(),80);
   await quiz.waitForFunction(()=>document.querySelectorAll('#review sup').length>=5);
   const src=await quiz.locator('#review').textContent();
   assert.ok(src.includes('m s-1'),'Rendered review did not preserve raw written unit token');
   assert.ok(src.includes('each level per second'),'Authorized Q28 student view lost');
   assert.ok(src.includes('equal volume flow'),'Authorized equal-flow variants not used');
   const q52=await quiz.locator('#review').textContent();
   assert.ok(q52.includes('0.044 m s-1'),'Original Q52 correct outcome changed');
   const pdf=path.join(out,'topic64-all-80-actual-review.pdf');
   await quiz.emulateMedia({media:'print'});
   fs.writeFileSync(pdf,await quiz.pdf({format:'A4',printBackground:false,preferCSSPageSize:true}));
   const pages=checkPdf(pdf,2,['Q51','Q52']);
   pass('real all-80 V111 corrected Topic 6.4 question review: correct unit superscripts, unchanged answer text and watermark across '+pages+' printed pages');
  }finally{await quiz.close()}
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
 return audits;
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 staticCoverage();
 const audits=await browser();
 fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify({version:'V112',publicHtmlRoutes:pages.length,groups,tests:audits,originalBankChanged:false,printPdfSource:'owned-pages-only',pdfBackgroundGraphics:false,externalPdfStamped:false,graduationCertificateExceptionImplemented:false,teacherExamApprovalsChanged:false},null,2)+'\n');
 console.log('V112 COMPLETE:',groups,'test groups; all '+pages.length+' public HTML routes covered, no bank/official exam changes');
})().catch(e=>{console.error('V112 FAILED:',e?.stack||e);process.exitCode=1;try{server.close()}catch{}});
