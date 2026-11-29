#!/usr/bin/env node
'use strict';
// V305: real central adapter + unreleased Unit7 bank, evaluated locally in CI.
// Produces ONLY a nonscored diagnostics report, never a public bank / student test.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const BANK_ROOT=path.join(ROOT,'question-bank','grade-11');
const read=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
async function loadAll(){
 const v303=read('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
 const audit=read('quality/unit07/unit07-v303-first30-original-mcq-provenance-and-science-holds.json');
 const manifest=read('question-bank/manifest.json');
 assert.equal(v303.status,'STAGED-NOT-PUBLISHED');
 assert.equal(v303.publicSelfPractice,false);
 assert.equal(v303.ownerPublicSelfPracticePermission,false);
 assert.equal(v303.studentAvailableMcqCount,0);
 assert.equal(v303.studentScoredReleaseCount,0);
 assert.equal(v303.questions.length,30);
 assert.equal(audit.baseline.ownerStudentSelfPracticeReleased,0);
 assert.equal(audit.baseline.ownerSchoolScoredReleased,0);
 assert.equal(audit.protected.noUnapprovedStudentTestBuilderBankImport,true);
 assert.deepEqual(manifest.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount),[275,206,220,640,349,560]);
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async url=>{
  if(typeof url!=='string'||!url.startsWith('question-bank/grade-11/')||url.includes('..'))throw Error('V305 blocks network requests');
  const file=path.resolve(ROOT,url);
  if(!file.startsWith(BANK_ROOT+path.sep))throw Error('V305 rejects external source paths');
  return fs.existsSync(file)?new Response(fs.readFileSync(file),{status:200}):new Response('Not found',{status:404});
 };
 try{
  require(path.join(ROOT,'shared','practice-bank-adapter-v55.js'));
  const adapter=globalThis.PSNPracticeBankV55;
  assert.equal(typeof adapter?.loadBank,'function');
  const banks={};
  for(let unit=1;unit<=6;unit++){
   const value=await adapter.loadBank(unit,'question-bank/grade-11/');
   banks[unit]=value.questions;
   assert.equal(value.questions.length,[275,206,220,640,349,560][unit-1]);
  }
  const originals=new Set(Object.values(banks).flatMap(items=>items.map(q=>q.id)));
  for(const q of v303.questions){
   assert.equal(q.active,false);assert.equal(q.boardEligible,false);assert.equal(q.schoolScoredEligible,false);
   assert.deepEqual(q.sloCodes,[]);assert.equal(q.cognitiveLevel,'Unspecified');
   assert.ok(!originals.has(q.id));
  }
  banks[7]=v303.questions;
  return banks;
 }finally{globalThis.fetch=originalFetch}
}
function pick(banks,units,count){
 assert.ok(count>=units.length,'At least one question per selected unit');
 const pools=units.map(unit=>{
  assert.ok(Array.isArray(banks[unit]),'Unsupported unit '+unit);
  // Shared scenario sets must be imported as whole groups in a later release.
  return banks[unit].filter(q=>!q.stimulusSetId).slice().sort((a,b)=>a.id.localeCompare(b.id));
 });
 assert.ok(pools.every(p=>p.length>=count),'Insufficient standalone source inventory');
 const sample=[];
 while(sample.length<count){
  for(let i=0;i<units.length&&sample.length<count;i++){
   const q=pools[i].shift(); assert.ok(q);
   sample.push(q);
  }
 }
 assert.equal(sample.length,count);
 assert.equal(new Set(sample.map(q=>q.id)).size,count);
 for(const unit of units)assert.ok(sample.some(q=>q.unit===unit));
 assert.ok(sample.every(q=>!q.stimulusSetId));
 return sample;
}
function buildReport(banks){
 assert.deepEqual(Object.keys(banks).map(Number),[1,2,3,4,5,6,7]);
 const cases=[];
 const plans=[
  ...[4,10,20,30].map(count=>({units:[7],count})),
  ...[4,10,20,30].map(count=>({units:[1,7],count})),
  ...[10,20,30].map(count=>({units:[1,2,3,4,5,6,7],count}))
 ];
 for(const plan of plans){
  const selected=pick(banks,plan.units,plan.count);
  cases.push({
   units:plan.units,count:plan.count,uniqueSourceItemIds: true,
   sampledUnitCounts:Object.fromEntries(plan.units.map(unit=>[unit,selected.filter(q=>q.unit===unit).length])),
   noOrphanStimulusGroups:true,
   unit7UnreleasedSourcesRemainInactive:selected.filter(q=>q.unit===7).every(q=>q.active===false),
   scoredAssessmentEnabled:false,
   cloudSaveEnabled:false,
   individualSloCertificationClaimed:false
  });
 }
 const total=Object.values(banks).reduce((s,items)=>s+items.length,0);
 assert.equal(total,2280);
 const published=Object.keys(banks).filter(k=>Number(k)<=6).reduce((s,k)=>s+banks[k].length,0);
 assert.equal(published,2250);
 return {
  version:'V305',purpose:'Offline central-adapter smoke tests only — not a deployed Unit 7 Test Builder',
  existingPublicUnits1To6:published,unit7SourceCandidatesStaged:30,
  totalVerifiedSourceItems:total,
  testsExecuted:cases.length,cases,
  exclusions:'Shared-stimulus groups excluded from synthetic smoke samples; production grouping engine is unchanged.',
  release:{studentUnit7Published:false,studentUnit8Published:false,schoolScoring:false,firebaseMutation:false,ownerPermissionRecorded:false},
  caveat:'Automated structure and mixing tests do not establish answer-key scientific correctness or official FBISE SLO/cognitive status.'
 };
}
async function main(args){
 const banks=await loadAll();
 const report=buildReport(banks);
 if(args.length){
  assert.equal(args.length,2);assert.equal(args[0],'--output');
  const target=args[1];assert.ok(path.isAbsolute(target));
  const parent=fs.realpathSync(path.dirname(target));
  assert.ok(parent!==ROOT&&!parent.startsWith(ROOT+path.sep),'Output cannot enter deployed checkout');
  fs.writeFileSync(target,JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600});
 }
 console.log('V305 PASS: '+report.totalVerifiedSourceItems+' source MCQs (2250 live + 30 staged), '+report.testsExecuted+' genuine Unit7-only and Units1-7 mixed-bank plans, never published or scored.');
 return report;
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error('V305 HOLD: '+e.stack);process.exitCode=1;});
module.exports={loadAll,pick,buildReport};
