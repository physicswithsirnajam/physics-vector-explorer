#!/usr/bin/env node
'use strict';
// V400: original-bank release preparation; no repository writes, no implicit authorization.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const ROOT=fs.realpathSync(path.resolve(__dirname,'..')),raw=p=>fs.readFileSync(path.join(ROOT,["build-your-physics-test.html","practice-engine/index.html","shared/navigation.js","portal/learning-hub.js","portal/index.html","portal/exam-quick-access.html","portal/unit-09-learning-desk-v387.html","shared/practice-bank-unit9-v387-starter24.js","question-bank/manifest.json","portal/learning-catalog.json","quality/governance/PHASE_PROGRESS_REGISTER.json"].includes(p)?'quality/history/v400-pre-release/'+p:p),'utf8'),load=p=>JSON.parse(raw(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex'),blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const ledgerPath='quality/master-progress/v400-u9-original-release-reconciliation.json',ledger=load(ledgerPath),loaderPath='shared/practice-bank-unit9-v387-starter24.js',manifestPath='question-bank/manifest.json',catalogPath='portal/learning-catalog.json',registerPath='quality/governance/PHASE_PROGRESS_REGISTER.json';
const banks=new Map(ledger.sourceBanks.map(b=>[b.path,load(b.path)])),all=ledger.rows.map(row=>({row,q:banks.get(row.sourcePath).questions.find(q=>q.id===row.id)}));
const ready=all.filter(x=>x.row.aiProvisionalReadiness==='recommended-for-provisional-only-after-explicit-owner-authorization');
const select=({row,q})=>({...structuredClone(q),...structuredClone(row.correction?.changes||{})});
const selected=ready.map(select),fingerprint=sha(JSON.stringify(selected));
const ids=selected.map(q=>q.id);
const ops={add:(a,b)=>a+b,sub:(a,b)=>a-b,mul:(a,b)=>a*b,div:(a,b)=>a/b,pow:(a,b)=>a**b,sqrt:a=>Math.sqrt(a)};
function calc(x){if(typeof x==='number')return x;if(x[0]==='badrow'){const rows=x[1],k=rows[0][1]/rows[0][0]**2,bad=rows.filter(([a,i])=>Math.abs(i-k*a*a)>1e-8);A.equal(bad.length,1);return bad[0][0]}return ops[x[0]](...x.slice(1).map(calc))}
function checkContext(qs){
 const g=new Map();for(const q of qs)if(q.stimulusSetId){if(!g.has(q.stimulusSetId))g.set(q.stimulusSetId,[]);g.get(q.stimulusSetId).push(q);}
 for(const set of g.values()){A.equal(set.length,4);A.equal(new Set(set.map(q=>q.stimulusText)).size,1);A.equal(new Set(set.map(q=>q.stimulusHtml)).size,1);A.ok(set.every(q=>q.stimulusText&&q.stimulusHtml));}return g.size;
}
function validate(){
 A.equal(all.length,100);A.equal(new Set(all.map(x=>x.row.id)).size,100);A.deepEqual(all.map(x=>x.row.sourceQuestionNumber),Array.from({length:100},(_,i)=>i+1));
 for(const b of ledger.sourceBanks){A.equal(blob(raw(b.path)),b.gitBlob,'historical source changed');A.equal(banks.get(b.path).questions.length,b.count);}
 for(const {row,q} of all){A.ok(q);A.equal(q.sourceQuestionNumber,row.sourceQuestionNumber);A.equal(q.active,row.sourceActive);A.equal(q.publicSelfPractice,row.sourcePublicSelfPractice);A.equal(q.rightsStatus,row.sourceRightsStatus);A.equal(q.teacherReviewDecision??null,row.sourceTeacherDecision);A.equal(q.studentPublishApproved??null,row.sourceStudentPublishApproved);
  A.deepEqual(q.topicSloCodes,row.topicSloCodes);A.equal(q.options?.length,4);A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.deepEqual(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).map(o=>o.optionId),[q.correctOptionId]);
  for(const k of ['originalNbfExercise','originalGuidebookExercise','officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam'])A.equal(q[k],false,q.id+' '+k);
  A.ok(q.rightsStatus.includes('not-publisher-transcription'));A.equal(row.integratedInCanonicalRuntime,row.sourceQuestionNumber<=24);
  if(row.sourceQuestionNumber>24){A.equal(q.active,false);A.equal(q.publicSelfPractice,false);A.equal(q.teacherReviewDecision,'PENDING');A.equal(q.studentPublishApproved,false);A.equal(banks.get(row.sourcePath).studentBankImportAllowed,false);A.equal(banks.get(row.sourcePath).studentPublishAuthorized,false);}
 }
 A.equal(ready.length,60);A.deepEqual(ids,ledger.policy.allowedHeldIds);A.equal(ledger.policy.ownerDecisionRecorded,false);A.equal(ledger.policy.authorizationEvidence,null);A.equal(ledger.policy.excludedSpecificTeacherHoldIds.length,16);A.ok(ids.every(id=>!ledger.policy.excludedSpecificTeacherHoldIds.includes(id)));
 A.deepEqual(ledger.rows.filter(r=>r.correction).map(r=>r.sourceQuestionNumber),[61,62,63,64,73,94,98]);A.equal(checkContext(selected),5);
 const fmt=v=>Number(v.toFixed(2)).toString();
 for(const q of selected){const old=all.find(x=>x.q.id===q.id).q;A.equal(q.correctOptionId,old.correctOptionId);A.deepEqual(q.options,old.options);A.ok(q.stem&&q.explanation);A.equal(q.fourOptionScientificRationales.find(x=>x.provisionalCorrect).rationale,q.explanation);
  const n=q.numericCheck,v=calc(n.expression);A.ok(Number.isFinite(v)&&Math.abs(v-n.expectedValue)<1e-8,q.id);
  if(n.optionValues){A.deepEqual(n.optionValues.filter(x=>fmt(x.value)===fmt(v)).map(x=>x.id),[q.correctOptionId]);for(const x of n.optionValues)A.equal(q.options.find(o=>o.id===x.id).text,fmt(x.value)+(n.unit==='%'?'%':n.unit?' '+n.unit:''));}
  else A.equal(q.options.find(o=>o.id===q.correctOptionId).text,n.correctText);
  A.deepEqual(q.topicSloCodes,['P-11-D-01']);A.deepEqual(q.sloCodes,[]);
 }
 const g=load(manifestPath).grades.find(g=>g.grade===11),c=load(catalogPath).grades.find(g=>g.grade===11).units.find(u=>u.unit===9),u=load(registerPath).units.find(u=>u.unit===9);
 A.equal(g.currentLiveBrowserPracticeMcqCount,2388);A.equal(g.liveEarlyAccessOverlays.find(x=>x.unit===9).liveMcqCount,24);A.equal(c.partialTestBuilderMcqCount,24);A.equal(u.counts.liveProvisional,24);A.equal(u.counts.originalDevelopedKnown,100);A.equal(u.counts.originalHeldKnown,76);
 A.equal(u.counts.originalIntegratedKnown,24);A.equal(u.counts.originalHumanApprovedKnown,0);A.equal(u.counts.originalConditionalReleaseReady,60);A.equal(u.counts.originalDeployedWorkflowKnown,24);A.equal(u.counts.originalDeployedStudentVerified,null);
 A.equal(u.topics.find(t=>t.topicId==='9.1').qualifiedCreditCount,59);A.ok(raw(loaderPath).includes('const approvedAddition = null;'));
 // V400 rehearsal validates the frozen pre-release snapshot; the separately authorized V401 production release is tested independently.
 return true;
}
function authorize(a){
 // This structural evidence check cannot authenticate the owner. A maintainer
 // must independently verify the recorded explicit decision before accepting a PR.
 A.ok(a&&a.schemaVersion===1&&a.decision==='AUTHORIZE_AI_QC_PROVISIONAL_ORIGINALS_ONLY'&&a.grade===11&&a.unit===9&&a.scope==='public-provisional-ungraded-originals-only','explicit scoped owner decision missing');
 A.equal(a.selectedFingerprint,fingerprint,'stale exact selected version');A.deepEqual(a.ids,ids,'selection mismatch');A.ok(typeof a.authorizationEvidence==='string'&&a.authorizationEvidence.trim().length>=20&&a.maintainerVerifiedExplicitOwnerDecision===true,'verified owner evidence required');
 for(const k of ['humanApproval','officialCertification','publisherRightsClearance','schoolScoring','cloudSaving','secureExam','overrideV393SpecificHold'])A.equal(a[k],false,'prohibited authority '+k);
 return a;
}
function permutations(a){return a.length===0?[[]]:a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[v,...p]));}
function toRuntime(q,testOnly){
 // The source is retained exactly. Only a selected release copy has active/public flags.
 return {...q,difficulty:'Unspecified',active:true,publicSelfPractice:true,studentPublishApproved:!testOnly,teacherReviewDecision:'PENDING',studentScoreCloudSave:false,schoolScoredEligible:false,secureExam:false,officialItemLevelCertified:false,independentHumanTeacherCertified:false,releaseSourceId:q.id,releaseSourceFingerprint:sha(JSON.stringify(q)),releaseUse:testOnly?'loopback-rehearsal-only':'owner-authorized-provisional-ungraded'};
}

// A release patch changes the current-facing prose, not historical source IDs.
// The original files remain in the repo until a separately authorized PR applies this plan.
function surfaces(count,total,standalone,groups){
 const changed=new Map(),comma=total.toLocaleString('en-US'),swords=groups===7?'seven':String(groups);
 const change=(p,fn)=>changed.set(p,fn(raw(p)));
 change('build-your-physics-test.html',s=>s
 .replace('24 original Unit 9 Waves questions (with two complete four-question scenarios)',count+' original Unit 9 Waves questions (with '+swords+' complete four-question scenarios)')
 .replace('24 original Unit 9 Waves MCQs with two complete scenarios',count+' original Unit 9 Waves MCQs with '+swords+' complete scenarios')
 .replace('24 original provisional ungraded MCQs, including two complete four-question scenario groups',count+' original provisional ungraded MCQs, including '+swords+' complete four-question scenario groups')
 .replace('Unit 9 adds 24 original MCQs', 'Unit 9 adds '+count+' original MCQs')
 .replaceAll('2,388',comma).replace('up to 24 original MCQs','up to '+count+' original MCQs')
 .replace('Unit 9 Waves 24 original starters','Unit 9 Waves '+count+' original questions')
 .replace('including two complete four-question scenarios. Grade XI total:', 'including '+swords+' complete four-question scenarios. Grade XI total:')
 .replace('original provisional Waves MCQs · 2 scenarios','original provisional Waves MCQs · '+groups+' scenarios')
 .replace('24 original Waves MCQs (16 standalone + 2 complete 4-question scenario sets)',count+' original Waves MCQs ('+standalone+' standalone + '+groups+' complete 4-question scenario sets)')
 .replace('54 + 60 + 24 original','54 + 60 + '+count+' original'));
 change('practice-engine/index.html',s=>s.replace('24 independent original Waves Unit 9 questions (8 questions in two linked scenarios)',count+' independent original Waves Unit 9 questions ('+(groups*4)+' questions in '+swords+' linked scenarios)').replace('Unit 9: 24 original provisional ungraded questions','Unit 9: '+count+' original provisional ungraded questions'));
 change('shared/navigation.js',s=>s.replace('24 original MCQs / 2 scenarios',count+' original MCQs / '+groups+' scenarios').replace('24 original ungraded MCQs in two scenario groups',count+' original ungraded MCQs in '+swords+' scenario groups').replace('unit.partialTestBuilderMcqCount===24','unit.partialTestBuilderMcqCount==='+count).replace('24 original ungraded MCQs',count+' original ungraded MCQs').replace('24 original provisional ungraded Test Builder MCQs (two complete four-question scenarios)',count+' original provisional ungraded Test Builder MCQs ('+swords+' complete four-question scenarios)'));
 change('portal/learning-hub.js',s=>s.replace('Unit 9 Waves has 24 original ungraded MCQs','Unit 9 Waves has '+count+' original ungraded MCQs').replace('2,388 MCQs',comma+' MCQs'));
 change('portal/index.html',s=>s.replace('Unit 9 Waves (24 original provisional)','Unit 9 Waves ('+count+' original provisional)'));
 change('portal/exam-quick-access.html',s=>s.replace('24 original provisional MCQs · growing',count+' original provisional MCQs · growing').replace('24 original ungraded MCQs · 2 complete scenario sets',count+' original ungraded MCQs · '+groups+' complete scenario sets').replace('24 independently authored ungraded questions',count+' independently authored ungraded questions'));
 change('portal/unit-09-learning-desk-v387.html',s=>s.replace('24 ungraded original practice MCQs',count+' ungraded original practice MCQs').replace('24 original MCQs',count+' original MCQs').replace('24 original provisional questions (16 standalone plus two complete 4-question scenarios)',count+' original provisional questions ('+standalone+' standalone plus '+swords+' complete 4-question scenarios)'));
 for(const [p,s] of changed){A.notEqual(s,raw(p),'surface patch anchor missing '+p);}
 return changed;
}

function buildPlan({testOnly=false,authorization=null}={}){
 validate();if(!testOnly)authorize(authorization);
 const qs=selected.map(q=>toRuntime(q,testOnly)),groupCount=checkContext(qs),extraCount=qs.length,count=24+extraCount,total=2364+count,groups=2+groupCount,standalone=16+qs.filter(q=>!q.stimulusSetId).length;
 const file='unit-09-v400-60-original-provisional-ungraded.json',data={schemaVersion:1,bankId:'PSN-XI-U09-V400-60-ORIGINAL-PROVISIONAL-UNGRADED',bankVersion:'v400-selected-release-preparation',grade:11,unit:9,status:'public-provisional-original-ungraded-addition',testOnly,questionCount:extraCount,standaloneQuestionCount:qs.filter(q=>!q.stimulusSetId).length,scenarioGroupCount:groupCount,scenarioQuestionCount:groupCount*4,originalGuidebookSourceSlotsHeld:202,originalTextbookExerciseMcqsHeld:11,officialPerItemSummativeSloCertified:false,qualifiedIndependentHumanTeacherSignedOff:false,schoolScoredEligible:false,studentScoreCloudSave:false,secureExam:false,selectedFingerprint:fingerprint,questions:qs};
 const content=JSON.stringify(data,null,2)+'\n',descriptor={grade:11,unit:9,file,ids,sha256:sha(content),testOnly,scope:'public-provisional-ungraded-originals-only',authorizationEvidence:testOnly?null:authorization.authorizationEvidence};
 const map=surfaces(count,total,standalone,groups);
 map.set('question-bank/grade-11/'+file,content);
 const current=raw(loaderPath);A.ok(current.includes('const approvedAddition = null;'));map.set(loaderPath,current.replace('const approvedAddition = null;','const approvedAddition = '+JSON.stringify(descriptor)+';'));
 const m=load(manifestPath),g=m.grades.find(g=>g.grade===11),o=g.liveEarlyAccessOverlays.find(x=>x.unit===9);Object.assign(o,{liveMcqCount:count,standaloneCount:standalone,completeFourQuestionScenarios:groups,additionalSourceBank:'grade-11/'+file,status:'public-provisional-original-ungraded-additive',releaseSelectedFingerprint:fingerprint,note:'V387 starter preserved plus exact selected original add-on; provisional, not school-scored or independently certified.'});g.currentLiveBrowserPracticeMcqCount=total;map.set(manifestPath,JSON.stringify(m,null,2)+'\n');
 const c=load(catalogPath),u=c.grades.find(g=>g.grade===11).units.find(u=>u.unit===9);u.partialTestBuilderMcqCount=count;u.summary='Unit 9 Waves early-access: '+count+' independently authored provisional browser MCQs ('+standalone+' standalone, '+groups+' complete four-question scenarios). Publisher exercise positions remain held.';u.studentNotice='Unit 9 '+count+' original provisional ungraded MCQs, '+groups+' complete four-question scenarios. Learn & Practise only; no school scoring, cloud results or official item certification.';u.qualityStatus='v400-original-provisional-addition-publisher-holds-preserved';u.partialTestBuilderStatus='v400-'+count+'-original-'+groups+'-scenarios-ungraded';u.previewResources.find(r=>r.id==='v387-unit09-provisional-practice').title='Unit 9 · Build a Test · '+count+' original ungraded MCQs ('+groups+' intact scenarios)';c.liveCatalogRevision='v400-original-additive-provisional';map.set(catalogPath,JSON.stringify(c,null,2)+'\n');
 const reg=load(registerPath),r=reg.units.find(u=>u.unit===9),t=r.topics.find(t=>t.topicId==='9.1');Object.assign(r.counts,{liveProvisional:count,originalIntegratedKnown:count,originalHeldKnown:100-count,originalConditionalReleaseReady:0});Object.assign(t,{liveProvisional:66,heldNewDrafts:0});r.publication='prepared-provisional-release-not-deployment-verification';r.releaseWorkflow={...r.releaseWorkflow,selectedFingerprint:fingerprint,preparedCount:extraCount,authorizationRecorded:!testOnly};reg.unit9Evidence.projectedReleaseCount=count;map.set(registerPath,JSON.stringify(reg,null,2)+'\n');
 return {map,descriptor,qs,count,total,groups,standalone,fingerprint};
}
async function loaderTest(plan){
 const starter=raw(ledger.sourceBanks[0].path),extra=plan.map.get('question-bank/grade-11/'+plan.descriptor.file);
 const ctx={location:{hostname:'127.0.0.1'},crypto:crypto.webcrypto,TextEncoder,Uint8Array,PSNPracticeBankV55:{expected:{7:54,8:60},names:{},loadBank:async u=>({unit:u})}};
 let requests=[];ctx.fetch=async p=>{requests.push(p);return{ok:true,text:async()=>extra,json:async()=>JSON.parse(starter)}};vm.createContext(ctx);vm.runInContext(raw(loaderPath),ctx);A.equal((await ctx.PSNPracticeBankV55.loadBank(9,'question-bank/grade-11/')).questions.length,24);A.equal(requests.length,1);
 ctx.PSNPracticeBankV55={expected:{7:54,8:60},names:{},loadBank:async u=>({unit:u})};vm.runInContext(plan.map.get(loaderPath),ctx);const bank=await ctx.PSNPracticeBankV55.loadBank(9,'question-bank/grade-11/');A.equal(bank.questions.length,84);A.equal(bank.schoolScoredEligible,false);A.equal(bank.studentScoreCloudSave,false);
 ctx.location.hostname='public.example';await A.rejects(()=>ctx.PSNPracticeBankV55.loadBank(9,'question-bank/grade-11/'),/loopback/);ctx.location.hostname='127.0.0.1';
 ctx.fetch=async p=>({ok:true,text:async()=>extra+' ',json:async()=>JSON.parse(starter)});await A.rejects(()=>ctx.PSNPracticeBankV55.loadBank(9,'question-bank/grade-11/'),/fingerprint mismatch/);
}
async function test(){
 validate();A.throws(()=>buildPlan(),/owner decision missing/);A.throws(()=>authorize({schemaVersion:1,decision:'AUTHORIZE_AI_QC_PROVISIONAL_ORIGINALS_ONLY',grade:11,unit:9,scope:'public-provisional-ungraded-originals-only',selectedFingerprint:'0'.repeat(64)}),/stale/);
 const p=buildPlan({testOnly:true});A.equal(p.count,84);A.equal(p.total,2448);A.equal(p.groups,7);A.equal(p.standalone,56);A.equal(p.qs.length,60);
 A.ok(p.qs.every(q=>q.teacherReviewDecision==='PENDING'&&q.studentPublishApproved===false&&q.independentHumanTeacherCertified===false));A.ok(p.qs.every(q=>!ledger.policy.excludedSpecificTeacherHoldIds.includes(q.id)));
 for(const q of p.qs)for(const order of permutations(q.options)){const correct=order.find(o=>o.id===q.correctOptionId);A.equal(correct.text,q.options.find(o=>o.id===q.correctOptionId).text);A.equal(order.filter(o=>o.id===q.correctOptionId).length,1);A.equal(q.fourOptionScientificRationales.find(o=>o.optionId===correct.id).rationale,q.explanation);}
 const m=JSON.parse(p.map.get(manifestPath)).grades.find(g=>g.grade===11),c=JSON.parse(p.map.get(catalogPath)).grades.find(g=>g.grade===11).units.find(u=>u.unit===9);A.equal(m.currentLiveBrowserPracticeMcqCount,2448);A.equal(c.partialTestBuilderMcqCount,84);A.equal(c.questionBankCount,0);A.equal(c.examReady,false);A.equal(c.cloudResultSaving,false);
 await loaderTest(p);
 console.log('V400 PASS: 100 exact source identities, 60 conditional selected versions, 16 specific teacher holds, 1440 option permutations, exact fingerprint fail-closed loader, 84/2448 loopback rehearsal, no public release. Selected SHA256 '+fingerprint);
}
function outside(p,exists){A.ok(path.isAbsolute(p));const real=exists?fs.realpathSync(p):path.join(fs.realpathSync(path.dirname(p)),path.basename(p));A.ok(real!==ROOT&&!real.startsWith(ROOT+path.sep),'Use a private path outside repository');if(!exists)A.ok(!fs.existsSync(p));return real;}
function prepare(input,out){A.ok(!fs.existsSync(path.join(ROOT,'question-bank/grade-11/unit-09-v400-60-original-provisional-ungraded.json')),'V400 release already applied; use successor workflow for additional content');const a=JSON.parse(fs.readFileSync(outside(input,true),'utf8')),p=buildPlan({authorization:a});const dest=outside(out,false);fs.mkdirSync(dest,{mode:0o700});for(const [name,s] of p.map){const file=path.join(dest,name);fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});fs.writeFileSync(file,s,{flag:'wx',mode:0o600});}console.log('Prepared release patch only, not applied or approved by this script. Reconcile historical count guards and run all PR CI before merge; deploy/verify separately.');}
module.exports={buildPlan,validate,ledger,fingerprint,ids,test};
if(require.main===module){(async()=>{const a=process.argv.slice(2);if(a[0]==='test'&&a.length===1)await test();else if(a[0]==='fingerprint'&&a.length===1){validate();console.log(JSON.stringify({selectedFingerprint:fingerprint,ids},null,2));}else if(a.length===3&&a[0]==='prepare')prepare(a[1],a[2]);else throw Error('Use test | fingerprint | prepare /absolute/private-owner-decision.json /absolute/new-patch-dir');})().catch(e=>{console.error(e);process.exitCode=1;});}
