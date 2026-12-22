const fs=require('node:fs');
const p=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const sourcePath='/local-dev/math-foundation/student-journey/';
const origin='http://127.0.0.1:43219';
const source={
 [sourcePath+'index.html']:['index.template','text/html; charset=utf-8'],
 [sourcePath+'journey.css']:['journey.css','text/css; charset=utf-8'],
 [sourcePath+'v1-challenges.js']:['v1-challenges.js','text/javascript; charset=utf-8'],
 [sourcePath+'v1-mobile-nav.js']:['v1-mobile-nav.js','text/javascript; charset=utf-8'],
 [sourcePath+'v1-lab-index-data.js']:['catalogue-fixture.js','text/javascript; charset=utf-8'],
 [sourcePath+'v1-lab-catalogue.js']:['v1-lab-catalogue.js','text/javascript; charset=utf-8'],
 [sourcePath+'portal-cohort.js']:['portal-cohort.js','text/javascript; charset=utf-8'],
 [sourcePath+'journey-ui.js']:['journey-ui.js','text/javascript; charset=utf-8'],
 [sourcePath+'catalogue-fixture.js']:['catalogue-fixture.js','text/javascript; charset=utf-8'],
 [sourcePath+'catalogue-bridge.js']:['catalogue-bridge.js','text/javascript; charset=utf-8'],
 [sourcePath+'transfer-session.js']:['transfer-session.js','text/javascript; charset=utf-8'],
 [sourcePath+'revision-plan.js']:['revision-plan.js','text/javascript; charset=utf-8'],
 [sourcePath+'learning-rules.js']:['learning-rules.js','text/javascript; charset=utf-8'],
 '/assets/branding/physics-with-sir-najam-logo.png':[process.env.PSN_LOGO||'../../../assets/branding/physics-with-sir-najam-logo.png','image/png']
};
const url=()=>process.env.PSN_PREVIEW
 ?pathToFileURL(p.resolve(process.env.PSN_PREVIEW)).href:origin+sourcePath+'index.html';
async function setup(context,page,{syntheticEnrollment=true}={}){
 if(syntheticEnrollment)await context.addInitScript(()=>{globalThis.PsnTestSyntheticGradeXI=true});
 const seen=new Set(), unauthorized=[], issues=[];
 await context.route('**/*',async route=>{
  const target=new URL(route.request().url());
  if(!['http:','https:'].includes(target.protocol))return route.continue();
  const asset=target.origin===origin && Object.hasOwn(source,target.pathname) && !target.search;
  if(process.env.PSN_PREVIEW||!asset){
   unauthorized.push(target.href);return route.abort('blockedbyclient');
  }
  const [file,contentType]=source[target.pathname];seen.add(target.pathname);
  return route.fulfill({status:200,contentType,body:fs.readFileSync(p.resolve(__dirname,file))});
 });
 page.on('console',msg=>{if(msg.type()==='error'&&/Content Security Policy/.test(msg.text()))issues.push(msg.text());});
 return ()=>{
   assert.deepEqual(unauthorized,[]);
   assert.deepEqual(issues,[]);
   if(!process.env.PSN_PREVIEW) assert.deepEqual([...seen].sort(),Object.keys(source).sort());
 };
}
module.exports={url,setup};
