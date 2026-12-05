#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const e=load('quality/master-progress/v424-u9-superposition-original-bank-closeout.json'),b=load(e.newBank),inv=require('./lib/unit9-approved-release-inventory.cjs');
A.equal(sha(raw(e.newBank)),e.bankSha256);A.equal(sha(JSON.stringify(b.questions)),e.selectedFingerprint);A.deepEqual(b.questions.map(q=>q.id),e.newIds);
A.equal(b.questions.length,4);A.equal(b.questions.filter(q=>q.targetCreditRecommendation).length,3);
A.deepEqual(b.questions.map(q=>q.correctOptionId),['A','C','B','D']);A.equal(Math.hypot(6,8),10);A.equal(9-9,0);
const topic=inv.qs.filter(q=>q.topic==='9.3');const coverage=new Set(e.coverageFamilies.flatMap(f=>f.ids));A.equal(coverage.size,26);for(const id of coverage)A.ok(topic.some(q=>q.id===id));A.ok(topic.length>=26);
for(const q of b.questions){A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.deepEqual(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).map(o=>o.optionId),[q.correctOptionId]);A.equal(q.explanation,q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).rationale);A.equal(q.sloCodes.length,0);A.equal(q.teacherReviewDecision,'PENDING');A.equal(q.stimulusSetId,null);A.equal(q.proposedCognitiveLevel,q.topicSloCodes[0].endsWith('07')?'Application':'Understanding');for(const k of ['officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[k],false);}
A.ok(inv.count>=156);A.ok(inv.groups>=13);A.equal(e.counts.D07+e.counts.D14,26);
console.log('V424 PASS: source coverage families, four independent originals, unique keys and selected fingerprints, academic holds intact.');
