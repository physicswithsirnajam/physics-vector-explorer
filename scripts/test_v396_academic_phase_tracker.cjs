#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const r=read('quality/governance/PHASE_PROGRESS_REGISTER.json'),g=read('question-bank/manifest.json').grades.find(g=>g.grade===11);
const c=read('portal/learning-catalog.json').grades.find(g=>g.grade===11);
A.deepEqual(r.phaseOrder,['A','B','C','D','E','F']);
A.equal(r.targetOriginalPerSubstantiveTopic,80);
A.ok(r.phaseOrder.includes(r.activePhase));A.equal(r.activeGrade,11);
A.equal(r.units.length,14);A.deepEqual(r.units.map(x=>x.unit),c.units.map(x=>x.unit));
const counts=new Map([...g.units,...g.provisionalBrowserPracticeAdditions,...g.liveEarlyAccessOverlays].map(x=>[x.unit,x.liveMcqCount]));
for(const u of r.units){A.equal(u.title,c.units.find(x=>x.unit===u.unit).title);A.equal(u.counts.liveProvisional,counts.get(u.unit)??0,'Refresh register live counts for unit '+u.unit);A.equal(Object.keys(u.phaseStatus).length,6);for(const v of Object.values(u.counts))A.ok(v===null||Number.isSafeInteger(v)&&v>=0);for(const p of r.phaseOrder)if(u.phaseStatus[p]==='complete'){A.ok(u.completionEvidence?.[p]&&r.continuation.unitCompletionRequires.every(k=>u.completionEvidence[p][k]),'Missing completion evidence for '+u.unit+'/'+p);}}
A.equal(r.units.reduce((s,u)=>s+u.counts.liveProvisional,0),g.currentLiveBrowserPracticeMcqCount);
A.ok(r.units.some(u=>u.unit===r.activeUnit));A.equal(r.continuation.phaseAdvanceRequiresAllUnitsComplete,true);
function phaseGate(register){
 const prior=register.phaseOrder.slice(0,register.phaseOrder.indexOf(register.activePhase));
 for(const p of prior){
  const incomplete=register.units.filter(u=>u.phaseStatus[p]!=='complete');
  if(!incomplete.length)continue;
  const exception=(register.authorizedPhaseExceptions||[]).find(e=>e.phase===p&&typeof e.reason==='string'&&e.reason.trim()&&typeof e.authorizationEvidence==='string'&&e.authorizationEvidence.trim()&&Array.isArray(e.incompleteUnits)&&incomplete.every(u=>e.incompleteUnits.includes(u.unit)));
  A.ok(exception,'Cannot advance phase with unfinished '+p+' units without documented explicit exception');
 }
}
phaseGate(r);
if(r.activePhase==='A'&&r.units.some(u=>u.phaseStatus.A!=='complete')){
 const bad=structuredClone(r);bad.activePhase='B';bad.authorizedPhaseExceptions=[];
 A.throws(()=>phaseGate(bad),/Cannot advance phase/);
}

for(const [k,v] of Object.entries(r.security))A.equal(v,false,k);
const e=r.unit9Evidence,live=read(e.liveBank),held=read(e.selectedHeldBank),intake=read(e.sourceIntake);
A.equal(live.questions.length,24);A.equal(held.questions.length,16);A.equal(new Set([...live.questions,...held.questions].map(q=>q.id)).size,40);
A.equal(held.studentBankImportAllowed,false);A.equal(held.qualifiedHumanSignoff,false);A.equal(held.studentPublishAuthorized,false);
A.equal(e.textbookMcqPositionsAudited,11);A.equal(e.guidebookMcqPositionsIndexed,202);
const u=r.units.find(u=>u.unit===9);
if(r.baseline.lastVerifiedMergedVersion==='V395'){
 A.equal(r.activePhase,'A');A.equal(r.activeUnit,9);A.equal(r.baseline.liveBrowserPractice,2388);A.equal(r.baseline.lastVerifiedPR,494);
 A.ok(r.units.every(x=>x.phaseStatus.A!=='complete'));
 A.equal(u.topics.length,10);A.deepEqual(u.topics.map(x=>x.topicId),intake.topicMap.map(x=>x.topicId));
 for(const t of u.topics){const match=q=>q.topic===t.topicId||q.topic.startsWith(t.topicId+'.');const l=live.questions.filter(match),h=held.questions.filter(match);A.equal(t.existingOriginalCandidates,l.length+h.length);A.equal(t.liveProvisional,l.length);A.equal(t.heldSelected,h.length);A.equal(t.scenarioQuestions,l.filter(q=>q.stimulusSetId!=null).length);A.equal(t.standaloneCandidates+t.scenarioQuestions,t.existingOriginalCandidates);A.equal(t.minimumGapIfAllExistingCredited,t.targetOriginal-t.existingOriginalCandidates);A.equal(t.qualifiedCreditCount,null);}
 A.equal(u.topics.reduce((s,t)=>s+t.targetOriginal,0),800);A.equal(u.topics.reduce((s,t)=>s+t.minimumGapIfAllExistingCredited,0),760);
 A.equal(u.counts.originalDevelopedKnown,40);A.equal(u.counts.originalHeldKnown,16);A.equal(u.counts.straightKnown,32);A.equal(u.counts.scenarioQuestionsKnown,8);
}
console.log('V396 PASS: 14-unit tracker, live-count reconciliation, distinct original candidates, academic phase and hold safeguards.');
