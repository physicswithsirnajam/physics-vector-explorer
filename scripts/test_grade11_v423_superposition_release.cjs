#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const e=load('quality/master-progress/v423-u9-superposition-source-reconciliation-release.json'),b=load(e.newBank),inv=require('./lib/unit9-approved-release-inventory.cjs');
A.equal(e.sourceReview.guidebook.sha256,'fde0a66888294b77c061d639ed4405e75b89fae33f3f3112ff65a298ec07e7c6');A.equal(e.sourceReview.guidebook.originalHashMatched,true);
A.equal(e.dispositions.length,45);A.equal(new Set(e.dispositions.map(q=>q.sourceId)).size,45);A.equal(e.dispositionCounts.proposed_provisional_v423,4);
for(const sid of ['S1','S2','GS1'])A.equal(e.dispositions.filter(q=>q.scenarioId===sid&&q.released===false).length,4);
A.equal(sha(raw(e.newBank)),e.bankSha256);A.equal(sha(JSON.stringify(b.questions)),e.selectedFingerprint);A.deepEqual(b.questions.map(q=>q.id),e.proposedIds);
A.deepEqual(e.graph.waveA.map((v,i)=>v+e.graph.waveB[i]),e.graph.result);
A.equal(b.questions.filter(q=>q.targetCreditRecommendation).length,5);A.deepEqual(b.questions.map(q=>q.correctOptionId),['C','D','B','B','A','C','D','A']);
for(const q of b.questions){A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.deepEqual(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).map(o=>o.optionId),[q.correctOptionId]);A.equal(q.explanation,q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).rationale);A.equal(q.sloCodes.length,0);A.equal(q.teacherReviewDecision,'PENDING');for(const k of ['officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[k],false);A.ok(inv.qs.some(x=>x.id===q.id));}
const group=b.questions.filter(q=>q.stimulusSetId);A.equal(group.length,4);A.equal(new Set(group.map(q=>q.stimulusText)).size,1);A.ok(group.every(q=>q.stimulusHtml.includes(q.stimulusText)));A.ok(raw(e.graph.asset).includes('wave A'));A.ok(inv.count>=152);A.ok(inv.groups>=13);
console.log('V423 PASS: exact selected fingerprints, notes dispositions, protected scenarios, original graph arithmetic, options and keys.');
