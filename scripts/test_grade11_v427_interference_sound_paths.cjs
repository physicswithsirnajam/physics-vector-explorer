#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const e=load('quality/master-progress/v427-u9-interference-sound-paths-qc.json'),b=load(e.newBank),inv=require('./lib/unit9-approved-release-inventory.cjs');
A.equal(sha(raw(e.newBank)),e.bankSha256);A.equal(sha(JSON.stringify(b.questions)),e.selectedFingerprint);A.deepEqual(b.questions.map(q=>q.id),e.newIds);
A.equal(b.questions.length,8);A.equal(b.questions.filter(q=>q.targetCreditRecommendation).length,5);
A.equal(e.notesDispositions.length,48);A.equal(new Set(e.notesDispositions.map(q=>q.id)).size,48);A.equal(e.notesDispositionCounts.proposed_provisional_v427,6);A.equal(e.notesDispositionCounts.verified_merged_provisional_v425,8);A.equal(e.notesDispositionCounts.verified_merged_provisional_v426,12);A.equal(e.notesDispositionCounts.retained_related_no_additional_release+e.notesDispositionCounts.related_existing_portal_overlap,14);A.equal(e.notesDispositionCounts.publisher_adaptation_hold,8);
A.equal(e.notesDispositions.filter(q=>q.scenarioId==='S2'&&q.disposition==='proposed_provisional_v427').length,4);
A.equal(e.notesDispositions.filter(q=>q.scenarioId==='GS1'&&!q.released).length,4);
A.deepEqual(b.questions.map(q=>q.correctOptionId),['C','A','B','D','A','C','D','B']);
A.equal(72/24,3);A.equal(2**2,4);A.ok(Math.abs(0.9+0.6/2-1.2)<1e-9);A.ok(Math.abs(1.5-0.9-0.6)<1e-9);
for(const q of b.questions){A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.deepEqual(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).map(o=>o.optionId),[q.correctOptionId]);A.equal(q.explanation,q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).rationale);A.equal(q.sloCodes.length,0);A.equal(q.teacherReviewDecision,'PENDING');A.equal(q.sourceEvidence.officialListedCognitiveLevels[0],'Understanding');A.ok(inv.qs.some(x=>x.id===q.id));for(const k of ['officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[k],false);}
const group=b.questions.filter(q=>q.stimulusSetId);A.equal(group.length,4);A.equal(new Set(group.map(q=>q.stimulusSetId)).size,1);A.equal(new Set(group.map(q=>q.stimulusText)).size,1);A.ok(group.every(q=>q.stimulusHtml.includes(q.stimulusText)));
A.ok(inv.count>=184);A.ok(inv.qs.filter(q=>q.topic==='9.4').length>=30);A.ok(inv.groups>=16);
console.log('V427 PASS: selected fingerprints, all 48 notes dispositions, intact S2, physics keys and holds.');
