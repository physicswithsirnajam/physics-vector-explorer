'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p));
const manifest=load('question-bank/manifest.json').grades.find(x=>x.grade===11),u8=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8),cat=load('portal/learning-catalog.json').grades.find(x=>x.grade===11).units.find(x=>x.unit===8),reg=load('quality/governance/PHASE_PROGRESS_REGISTER.json');
const chain=['practice-bank-adapter-v55.js','practice-bank-unit7-v306.js','practice-bank-unit7-v312.js','practice-bank-unit7-v318.js','practice-bank-unit8-v326.js','practice-bank-unit8-v334-live.js','practice-bank-unit8-v342-live60.js','practice-bank-unit9-v387-starter24.js'];
let corrupt=false;const ctx={crypto:crypto.webcrypto,TextEncoder,TextDecoder,atob,Uint8Array,DecompressionStream,Response,Blob,location:{hostname:'localhost'},fetch:async p=>{const s=raw(p);return {ok:true,json:async()=>JSON.parse(s),text:async()=>s+(corrupt&&p.includes('v413-topic81')?' ':'')}}};
vm.createContext(ctx);const run=p=>vm.runInContext(raw(p),ctx,{filename:p});for(const x of chain)run('shared/'+x);
const u7=manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),delta7=u7.liveMcqCount-54;
const old=ctx.PSNPracticeBankV55;run('shared/practice-bank-unit8-additions.js');run('shared/multi-unit-planner-v56.js');const cur=ctx.PSNPracticeBankV55;
(async()=>{const all=[];for(let i=1;i<=9;i++){const prior=await old.loadBank(i,'question-bank/grade-11/'),live=await cur.loadBank(i,'question-bank/grade-11/');A.equal(live.questions.length,cur.expected[i]);A.equal(JSON.stringify(live.questions.slice(0,prior.questions.length)),JSON.stringify(prior.questions),'Prior content changed for unit '+i);if(i!==8)A.equal(JSON.stringify(live),JSON.stringify(prior));else{A.equal(prior.questions.length,60);A.equal(live.questions.length,u8.liveMcqCount);A.equal(live.questions.length,cat.partialTestBuilderMcqCount);A.equal(live.questions.length,reg.units.find(u=>u.unit===8).counts.liveProvisional);for(const k of ['schoolScoredEligible','studentScoreCloudSave','secureExam','officialPerItemSloCertified','independentHumanTeacherCertified'])A.equal(live[k],false);const groups=new Map();for(const q of live.questions.filter(q=>q.stimulusSetId)){if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);groups.get(q.stimulusSetId).push(q)}A.equal(groups.size,u8.scenarioGroupCount);for(const g of groups.values()){A.equal(g.length,4);A.ok(g.every(q=>q.stimulusHtml===g[0].stimulusHtml));}}all.push(...live.questions)}A.equal(all.length,manifest.totalPublicBrowserPracticeMcqCount+manifest.liveEarlyAccessOverlays.find(x=>x.unit===9).liveMcqCount-delta7);const beforeUnit10=ctx.PSNPracticeBankV55;run('shared/practice-bank-unit10-v437.js');const expanded=ctx.PSNPracticeBankV55;for(let n=1;n<=9;n++)A.equal(JSON.stringify(await expanded.loadBank(n,'question-bank/grade-11/')),JSON.stringify(await beforeUnit10.loadBank(n,'question-bank/grade-11/')));const ten=await expanded.loadBank(10,'question-bank/grade-11/');A.equal(ten.questions.length,manifest.liveEarlyAccessOverlays.find(x=>x.unit===10).liveMcqCount);all.push(...ten.questions);A.equal(all.length,manifest.currentLiveBrowserPracticeMcqCount-delta7);run('shared/practice-bank-unit7-v444.js');const v444=ctx.PSNPracticeBankV55;const preserved84=await v444.loadBank(7,'question-bank/grade-11/');A.equal(preserved84.questions.length,84);run('shared/practice-bank-unit7-v446.js');const final=ctx.PSNPracticeBankV55;const prev7=await expanded.loadBank(7,'question-bank/grade-11/'),live7=await final.loadBank(7,'question-bank/grade-11/');A.equal(prev7.questions.length,54);A.equal(live7.questions.length,u7.liveMcqCount);A.equal(JSON.stringify(live7.questions.slice(0,84)),JSON.stringify(preserved84.questions));A.equal(JSON.stringify(live7.questions.slice(0,54)),JSON.stringify(prev7.questions));for(let i=1;i<=10;i++)if(i!==7)A.equal(JSON.stringify(await final.loadBank(i,'question-bank/grade-11/')),JSON.stringify(await expanded.loadBank(i,'question-bank/grade-11/')));all.push(...live7.questions.slice(54));A.equal(all.length,manifest.currentLiveBrowserPracticeMcqCount);A.equal(new Set(all.map(q=>q.id)).size,all.length);const p=ctx.PSNMultiUnitV56;for(const units of [[8],[7,8],[6,8,9],[1,2,3,4,5,6,7,8,9]])for(const count of [10,20,60])for(const a of ['random','grouped']){const selected=all.filter(q=>units.includes(q.unit));const plan=p.plan(selected,selected,units,a,count);A.ok(plan.possible,plan.reason);A.equal(plan.allocations.reduce((n,q)=>n+q.count,0),count);A.ok(plan.allocations.every(q=>q.count>0));for(const q of plan.allocations)for(const g of q.groups)A.ok(g.every(x=>x.stimulusSetId===g[0].stimulusSetId));}const bank=await cur.loadBank(8,'question-bank/grade-11/');const scenarioCount=u8.scenarioGroupCount*4;
// Bank inventory is independent of the 60-question session limit. Check every
// actual scenario in isolation, then test the largest supported complete set.
const scenarioGroups=new Map();
for(const q of bank.questions.filter(q=>q.stimulusSetId)){if(!scenarioGroups.has(q.stimulusSetId))scenarioGroups.set(q.stimulusSetId,[]);scenarioGroups.get(q.stimulusSetId).push(q);}
A.equal(scenarioGroups.size,u8.scenarioGroupCount);
A.equal([...scenarioGroups.values()].flat().length,scenarioCount);
for(const [id,qs] of scenarioGroups){
 A.equal(qs.length,4);
 const one=p.plan(bank.questions,qs,[8],'scenario',4);
 A.ok(one.possible,id+': '+one.reason);
 A.equal(one.groupCount,1);
 A.equal(one.groupQuestions,4);
 A.equal(one.allocations[0].groups[0][0].stimulusSetId,id);
}
const sessionLimit=60;
const maxScenarioSession=Math.min(scenarioCount,sessionLimit);
for(const n of [...new Set([4,20,40,maxScenarioSession])].filter(n=>n<=maxScenarioSession)){
 const scenario=p.plan(bank.questions,bank.questions,[8],'scenario',n);
 A.ok(scenario.possible,scenario.reason);
 A.equal(scenario.available,scenarioCount);
 A.equal(scenario.count,n);
 A.equal(scenario.groupQuestions,n);
 A.equal(scenario.groupCount,n/4);
 const chosen=scenario.allocations.flatMap(a=>a.groups);
 A.equal(new Set(chosen.flat().map(q=>q.id)).size,n);
 A.ok(chosen.every(g=>g.length===4&&g.every(q=>q.stimulusSetId===g[0].stimulusSetId)));
}
A.equal(p.plan(bank.questions,bank.questions,[8],'scenario',10).possible,false,'Partial scenario must not be permitted');
A.equal(p.plan(bank.questions,bank.questions,[8],'scenario',scenarioCount+4).possible,false,'More than the inventory must not be permitted');
A.equal(p.plan(bank.questions,bank.questions,[8],'scenario',sessionLimit+4).possible,false,'Session limit must remain enforced');
if(scenarioCount>sessionLimit){const tooLong=p.plan(bank.questions,bank.questions,[8],'scenario',scenarioCount);A.equal(tooLong.possible,false);A.match(tooLong.reason,/supported number of questions/);}
for(const q of bank.questions.slice(60)){A.ok(q.options.some(o=>o.id===q.correctOptionId));A.equal(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).length,1);A.equal(q.explanation,q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).rationale);A.equal(q.schoolScoredEligible,false);A.equal(q.studentScoreCloudSave,false);A.equal(q.secureExam,false);A.equal(q.independentHumanTeacherCertified,false);A.equal(q.officialItemLevelCertified,false);}for(const file of ['build-your-physics-test.html','practice-engine/index.html']){const s=raw(file);A.ok(s.indexOf('practice-bank-unit8-additions.js')>s.indexOf('practice-bank-unit9-v387-starter24.js'));A.ok(s.includes('u>=7'));}corrupt=true;await A.rejects(()=>cur.loadBank(8,'question-bank/grade-11/'),/fingerprint mismatch/);A.equal((await cur.loadBank(9,'question-bank/grade-11/')).questions.length,cur.expected[9]);console.log('Unit8 additive PASS: actual nine-unit loader chain, original records byte-equivalent after serialization, '+u8.liveMcqCount+' Unit8 / '+manifest.currentLiveBrowserPracticeMcqCount+' Grade XI, '+u8.scenarioGroupCount+' intact scenarios, mixed practice, fail-closed fingerprint and score gates.');})().catch(e=>{console.error(e);process.exitCode=1});
