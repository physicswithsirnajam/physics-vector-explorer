#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p));
const b=load('quality/master-progress/v398-u9-topic-9-1-second20-original-mcqs-held.json'),r=load('quality/master-progress/v398-u9-topic-9-1-second-batch-qc.json'),reg=load('quality/governance/PHASE_PROGRESS_REGISTER.json');
const lp='question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json',hp='quality/master-progress/v393-u9-16-selected-ai-qc-teacher-hold.json',l=load(lp),h=load(hp),p=load(r.priorBank);
const blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
A.equal(blob(raw(lp)),r.liveBankBlob);A.equal(blob(raw(hp)),r.selected16Blob);A.equal(blob(raw(r.priorBank)),r.priorBankBlob);
const ops={add:(a,b)=>a+b,sub:(a,b)=>a-b,mul:(a,b)=>a*b,div:(a,b)=>a/b,pow:(a,b)=>a**b,sqrt:a=>Math.sqrt(a)},calc=x=>typeof x==='number'?x:ops[x[0]](...x.slice(1).map(calc));
const qs=b.questions,all=[...l.questions,...h.questions,...p.questions,...qs],fmt=v=>Number(v.toFixed(2)).toString();
A.equal(qs.length,20);A.equal(new Set(all.map(q=>q.id)).size,84);A.deepEqual(qs.map(q=>q.sourceQuestionNumber),Array.from({length:20},(_,i)=>65+i));
A.equal(new Set(qs.map(q=>q.distinctAssessmentTarget)).size,20);A.equal(qs.filter(q=>!q.stimulusSetId).length,12);
for(const q of qs){
 A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.equal(q.fourOptionScientificRationales.map(o=>o.optionId).join(''),'ABCD');
 A.deepEqual(q.fourOptionScientificRationales.filter(x=>x.provisionalCorrect).map(x=>x.optionId),[q.correctOptionId]);A.ok(q.fourOptionScientificRationales.every(x=>x.rationale.trim()));
 const n=q.numericCheck,v=calc(n.expression);A.ok(Number.isFinite(v)&&Math.abs(v-n.expectedValue)<1e-8);A.equal(n.optionValues.length,4);
 A.deepEqual(n.optionValues.filter(x=>Math.abs(x.value-v)<1e-8).map(x=>x.id),[q.correctOptionId]);
 A.deepEqual(n.optionValues.filter(x=>fmt(x.value)===fmt(v)).map(x=>x.id),[q.correctOptionId]);
 for(const x of n.optionValues)A.equal(q.options.find(o=>o.id===x.id).text,fmt(x.value)+(n.unit==='%'?'%':n.unit?' '+n.unit:''));
 A.ok(![...l.questions,...p.questions].some(x=>x.stem===q.stem));A.deepEqual(q.topicSloCodes,['P-11-D-01']);A.deepEqual(q.sloCodes,[]);A.equal(q.proposedCognitiveLevel,'Application');A.equal(q.cognitiveLevel,'Unspecified');A.equal(q.teacherReviewDecision,'PENDING');
 A.deepEqual(q.sourceEvidence.nbfPrintedPages,[155,156]);A.equal(q.sourceEvidence.frameworkPdfPage,14);
 for(const k of ['active','publicSelfPractice','officialItemLevelCertified','independentHumanTeacherCertified','studentPublishApproved','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[k],false);
 if(q.graphSpec){const g=q.graphSpec;A.ok(g.xLabel&&g.yLabel&&g.xUnit&&g.yUnit);A.ok(g.points.every((p,i)=>p.length===2&&p.every(Number.isFinite)&&(i===0||p[0]>g.points[i-1][0])));}
}
const groups=[...new Set(qs.filter(q=>q.stimulusSetId).map(q=>q.stimulusSetId))];A.equal(groups.length,2);
for(const id of groups){const set=qs.filter(q=>q.stimulusSetId===id);A.equal(set.length,4);A.equal(new Set(set.map(q=>q.stimulusText)).size,1);A.equal(new Set(set.map(q=>JSON.stringify(q.graphSpec))).size,1);A.ok(set.every(q=>q.stimulusText&&q.stimulusHtml));}
const e=qs[12].graphSpec.points;A.deepEqual(e,[[0,0],[2,8],[5,8],[9,28]]);A.equal((e[3][1]-e[2][1])/(e[3][0]-e[2][0]),5);
const g2=qs[16].graphSpec.points;A.ok(g2.every(([a,i])=>i===4*a*a));
for(const k of 'ABCD')A.equal(qs.filter(q=>q.correctOptionId===k).length,5);
A.deepEqual(qs.filter(q=>!q.targetCreditRecommendation).map(q=>q.sourceQuestionNumber),[77,79]);A.equal(qs.filter(q=>q.targetCreditRecommendation).length,18);
A.equal(r.summary.previousCredit+18,45);A.equal(r.summary.remaining,35);A.equal(r.sourcePositions.newPublisherAuditRows,0);
const u=reg.units.find(x=>x.unit===9),t=u.topics.find(x=>x.topicId==='9.1');// V398 historical totals remain in its immutable QC record; the current tracker advances.
A.equal(r.summary.topicCredit,45);A.equal(r.summary.topicCandidates,50);A.equal(r.summary.unitCandidates,84);A.equal(r.summary.unitHeld,60);A.ok(t.qualifiedCreditCount>=45);if(t.revisedTarget){A.equal(t.remainingAfterVerifiedCredit,null);A.equal(t.revisedTarget.planningTargetOriginal,t.targetOriginal);A.ok(t.revisedTarget.evidence&&t.revisedTarget.reason);}else A.equal(t.remainingAfterVerifiedCredit,t.targetOriginal-t.qualifiedCreditCount);A.ok(t.existingOriginalCandidates>=50);A.ok(u.counts.originalDevelopedKnown>=84);A.equal(u.counts.originalHeldKnown,u.counts.originalDevelopedKnown-u.counts.liveProvisional);A.ok(u.counts.scenarioGroupsKnown>=6);A.equal(reg.activePhase,'A');A.ok(reg.activeUnit===9||((reg.activeUnit===10&&reg.continuation.parallelUnit10||reg.activeUnit===7&&/Owner requested Unit7/.test(reg.continuation.priorityException||''))&&reg.units.find(x=>x.unit===9).blockers.length>0),'Unit9 remains tracked during authorized Phase A continuation');
const m=load('question-bank/manifest.json').grades.find(x=>x.grade===11);A.equal(m.currentLiveBrowserPracticeMcqCount,u8Live.subtotal+m.liveEarlyAccessOverlays.reduce((sum,x)=>sum+x.liveMcqCount,0));A.ok(m.liveEarlyAccessOverlays.find(x=>x.unit===9).liveMcqCount>=24);
for(const k of ['studentBankImportAllowed','qualifiedHumanSignoff','studentPublishAuthorized','schoolScoredEligible','cloudResultSaving'])A.equal(b[k],false);
console.log('V398 PASS: 20 held originals, 80 numeric alternatives, graph/stimulus checks, 18 new recommended credits, 45/80 topic credit, no release.');
