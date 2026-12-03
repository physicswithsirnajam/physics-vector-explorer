#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p)),blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const r=load('quality/master-progress/v402-u9-intensity-coverage-and-v401-merge-verification.json'),reg=load('quality/governance/PHASE_PROGRESS_REGISTER.json'),u=reg.units.find(x=>x.unit===9),t=u.topics.find(x=>x.topicId==='9.1');
for(const x of r.runtimeSourceBlobs)A.equal(blob(raw(x.path)),x.blob);
const qs=r.runtimeSourceBlobs.flatMap(x=>load(x.path).questions).filter(q=>q.topic==='9.1');A.equal(qs.length,66);A.deepEqual(r.rows.map(x=>x.id),qs.map(x=>x.id));A.equal(new Set(r.rows.map(x=>x.id)).size,66);
A.equal(r.rows.filter(x=>x.credit).length,59);A.deepEqual(r.rows.filter(x=>!x.credit).map(x=>x.number),[17,20,57,77,79,93,99]);A.equal(r.coverageFamilies.reduce((n,x)=>n+x.candidates,0),66);A.equal(r.coverageFamilies.reduce((n,x)=>n+x.credits,0),59);
A.deepEqual(r.coverageFamilies.flatMap(x=>x.numbers).sort((a,b)=>a-b),qs.map(q=>q.sourceQuestionNumber).sort((a,b)=>a-b));A.ok(r.rows.every(x=>x.integrated&&!x.qualifiedHumanApproved&&!x.officialCertified));
A.equal(r.prChecks.success,174);A.equal(r.prChecks.failure,0);A.equal(r.mainReleaseWorkflow.conclusion,'success');A.equal(r.pagesWorkflow.conclusion,'success');A.equal(r.pagesWorkflow.headSha,reg.baseline.mainCommit);A.equal(u.counts.originalDeployedWorkflowKnown,84);A.equal(r.deployedStudentVerified,null);A.equal(reg.baseline.lastVerifiedPR,500);A.equal(reg.baseline.liveBrowserPractice,2448);A.equal(u.counts.originalIntegratedKnown,84);A.equal(u.counts.originalHeldKnown,16);A.equal(u.counts.originalDeployedStudentVerified,null);A.equal(t.qualifiedCreditCount,59);A.equal(t.remainingAfterVerifiedCredit,21);A.equal(reg.activePhase,'A');A.equal(reg.activeUnit,9);
console.log('V402 PASS: frozen V401 runtime evidence, 66 exact intensity identities, 59 recommended credits, 21 outstanding, Pages success and student visibility independently tracked.');
