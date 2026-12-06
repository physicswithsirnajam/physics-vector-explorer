'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const e=load('quality/master-progress/v437-u10-coulomb-first-activation.json'),b=load(e.bankPath);
const {makeOverlay,validate,descriptor}=require('../shared/practice-bank-unit10-v437.js');
const legacy=require('./lib/unit9-approved-release-inventory.cjs');
const manifest=load('question-bank/manifest.json').grades.find(g=>g.grade===11),catalog=load('portal/learning-catalog.json').grades.find(g=>g.grade===11);
A.equal(sha(raw(e.bankPath)),e.bankSha256);A.equal(sha(JSON.stringify(b.questions)),e.selectedFingerprint);A.equal(descriptor.sha256,e.bankSha256);A.deepEqual(descriptor.ids,e.selectedIds);
A.equal(e.notesDispositions.length,44);A.equal(new Set(e.notesDispositions.map(x=>x.id)).size,44);A.equal(e.notesDispositions.filter(x=>x.disposition==='proposed_original_direct_import').length,23);A.equal(e.notesDispositions.filter(x=>x.disposition==='publisher_adaptation_hold').length,8);A.equal(e.notesDispositions.filter(x=>x.scenarioId==='S1'&&x.runtimeId!==null).length,0);
A.equal(validate(b).length,23);A.equal(b.standaloneQuestionCount,15);A.equal(b.scenarioQuestionCount,8);A.equal(b.scenarioGroupCount,2);
A.equal(legacy.count,311);A.equal(legacy.total,manifest.totalPublicBrowserPracticeMcqCount+legacy.count);A.equal(manifest.currentLiveUnitCount,10);A.equal(legacy.gradeTotal,manifest.currentLiveBrowserPracticeMcqCount);
const meta=manifest.liveEarlyAccessOverlays.find(x=>x.unit===10),c=catalog.units.find(x=>x.unit===10);
A.ok(meta.liveMcqCount>=23);A.equal(meta.schoolScoredEligible,false);A.equal(meta.cloudResultSaving,false);A.equal(c.partialTestBuilderMcqCount,meta.liveMcqCount);A.equal(c.practicePreviewStatus,'public-provisional');A.equal(c.questionBankCount,0);A.equal(c.examReady,false);A.equal(c.cloudResultSaving,false);
const clone=()=>JSON.parse(JSON.stringify(b));
for(const key of ['schoolScoredEligible','studentScoreCloudSave','secureExam','officialPerItemSummativeSloCertified','qualifiedIndependentHumanTeacherSignedOff']){const x=clone();x[key]=true;A.throws(()=>validate(x),/security/);}
for(const key of ['schoolScoredEligible','studentScoreCloudSave','secureExam','officialItemLevelCertified','independentHumanTeacherCertified','originalGuidebookExercise']){const x=clone();x.questions[0][key]=true;A.throws(()=>validate(x),/flags/);}
{const x=clone();x.questions[0].sloCodes=['P-11-E-07'];A.throws(()=>validate(x),/mapping/);}
{const x=clone();x.questions[0].options[0].text=x.questions[0].options[1].text;A.throws(()=>validate(x),/options/);}
{const x=clone();x.questions.at(-1).stimulusText='tampered';A.throws(()=>validate(x),/scenario/);}
const prior={expected:{1:300,8:465,9:311},names:{1:'Unit 1',8:'Heat',9:'Waves'},loadBank:async(unit)=>({unit,unchanged:true})};
let serve=raw(e.bankPath);
globalThis.fetch=async(url)=>({ok:url.endsWith(descriptor.file),text:async()=>serve});
(async()=>{
 const overlay=makeOverlay(prior);A.equal(overlay.expected[10],23);A.equal((await overlay.loadBank(9,'question-bank/grade-11/')).unchanged,true);
 const data=await overlay.loadBank(10,'question-bank/grade-11/');A.equal(data.questions.length,23);A.equal(data.schoolScoredEligible,false);A.equal(data.studentScoreCloudSave,false);
 serve+=' ';await A.rejects(overlay.loadBank(10,'question-bank/grade-11/'),/fingerprint mismatch/);await A.rejects(overlay.loadBank(10,'other/'),/relative path/);
 const context=vm.createContext({PSNPracticeBankV55:overlay});vm.runInContext(raw('shared/multi-unit-planner-v56.js'),context);
 const planner=context.PSNMultiUnitV56;A.ok(planner.isValidUnits([10]));A.ok(planner.isValidUnits([1,9,10]));A.ok(!planner.isValidUnits([11]));A.ok(!planner.isValidUnits([10,10]));
 const all=[...legacy.qs,...b.questions];for(const [units,mode,count] of [[[10],'random',20],[[10],'grouped',20],[[10],'scenario',8],[[9,10],'random',20],[[9,10],'grouped',20],[[9,10],'scenario',8]]){const p=planner.plan(all,all,units,mode,count);A.ok(p.possible,JSON.stringify({units,mode,count,reason:p.reason}));A.equal(p.allocations.reduce((n,a)=>n+a.count,0),count);A.ok(units.every(u=>p.unitCounts[u]>0));for(const a of p.allocations)for(const g of a.groups)A.equal(g.length,4);}
 A.ok(!planner.plan(all,all,[10],'random',30).possible);A.ok(!planner.plan(all,all,[10],'scenario',12).possible);A.ok(!planner.plan(all,all,[9,10],'scenario',4).possible);
 for(const p of ['build-your-physics-test.html','practice-engine/index.html']){const html=raw(p);A.ok(html.indexOf('practice-bank-unit10-v437.js')<html.indexOf('multi-unit-planner-v56.js'));A.match(html,/\^\(\?:\[1-9\]\|10\)\$/);for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)){if(m[1].trim())new vm.Script(m[1]);}}
 A.match(raw('build-your-physics-test.html'),/p\.mode==='class'&&!p\.units\.some\(u=>u>=7\)/);A.match(raw('practice-engine/index.html'),/if\(!cfg\.units\.some\(u=>u>=7\)\)window\.dispatchEvent/);
 console.log('V437 PASS: exact 23-original bank, 44 dispositions, 92 option rationales, two complete scenarios, fail-closed loader, single/mixed allocation and unchanged Unit9 inventory.');
})().catch(e=>{console.error(e);process.exitCode=1});
