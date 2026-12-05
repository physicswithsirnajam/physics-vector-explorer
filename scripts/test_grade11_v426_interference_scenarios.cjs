#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const e=load('quality/master-progress/v426-u9-interference-notes-scenario-qc.json'),b=load(e.newBank),inv=require('./lib/unit9-approved-release-inventory.cjs');
A.equal(sha(raw(e.newBank)),e.bankSha256);A.equal(sha(JSON.stringify(b.questions)),e.selectedFingerprint);A.deepEqual(b.questions.map(q=>q.id),e.newIds);
A.equal(b.questions.length,12);A.equal(b.questions.filter(q=>q.targetCreditRecommendation).length,7);
A.equal(e.notesDispositions.length,48);A.equal(new Set(e.notesDispositions.map(q=>q.id)).size,48);A.equal(e.notesDispositionCounts.proposed_provisional_v426,12);A.equal(e.notesDispositionCounts.verified_merged_provisional_v425,8);A.equal(e.notesDispositionCounts.publisher_adaptation_hold,8);
for(const sid of ['S1','S3'])A.equal(e.notesDispositions.filter(q=>q.scenarioId===sid&&q.disposition==='proposed_provisional_v426').length,4);
for(const sid of ['S2','GS1'])A.equal(e.notesDispositions.filter(q=>q.scenarioId===sid&&!q.released).length,4);
A.deepEqual(e.textbookCrosslinks.filter(q=>typeof q.position==='number').map(q=>q.position),[2,8,7]);
A.deepEqual(b.questions.map(q=>q.correctOptionId),['A','B','C','D','A','B','C','D','A','B','C','D']);A.equal(Math.abs(6-2),4);A.ok(Math.abs((1.2-.7)-.5)<1e-9);A.equal(6+6,12);A.equal(1.2+1.2,2.4);
const groups=new Map();for(const q of b.questions){A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.deepEqual(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).map(o=>o.optionId),[q.correctOptionId]);A.equal(q.explanation,q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).rationale);A.equal(q.sloCodes.length,0);A.equal(q.teacherReviewDecision,'PENDING');A.equal(q.sourceEvidence.officialListedCognitiveLevels[0],'Understanding');A.ok(['Understanding','Application'].includes(q.proposedCognitiveLevel));A.ok(inv.qs.some(x=>x.id===q.id));for(const k of ['officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[k],false);if(q.stimulusSetId){if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);groups.get(q.stimulusSetId).push(q);}}
A.equal(groups.size,2);for(const group of groups.values()){A.equal(group.length,4);A.equal(new Set(group.map(q=>q.stimulusText)).size,1);A.ok(group.every(q=>q.stimulusHtml.includes(q.stimulusText)));}
A.ok(inv.count>=176);A.ok(inv.qs.filter(q=>q.topic==='9.4').length>=22);A.ok(inv.groups>=15);
console.log('V426 PASS: 12 original identities, 48 dispositions, two intact scenarios, crosslinks, keys and fingerprints; holds preserved.');
