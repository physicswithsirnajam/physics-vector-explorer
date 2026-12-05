#!/usr/bin/env node
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const e=load('quality/master-progress/v425-u9-interference-source-audit-first8.json'),b=load(e.newBank),inv=require('./lib/unit9-approved-release-inventory.cjs');
A.equal(sha(raw(e.newBank)),e.bankSha256);A.equal(sha(JSON.stringify(b.questions)),e.selectedFingerprint);A.deepEqual(b.questions.map(q=>q.id),e.newIds);
const slots=load(e.publisherAudit.index).originalSourceQuestionSlots.filter(q=>['INTF-12','S07-04','S08-04'].includes(q.blockId));
A.equal(slots.length,20);A.deepEqual(e.publisherAudit.rows.map(q=>q.id).sort(),slots.map(q=>q.id).sort());A.equal(e.publisherAudit.rows.reduce((s,q)=>s+q.optionsInspected,0),80);A.equal(e.publisherAudit.cumulativeIndividuallyAudited,83);
for(const q of e.publisherAudit.rows)for(const k of ['publisherStemImported','publisherOptionsImported','publisherKeyCertified','publisherRightsCleared','studentReleased'])A.equal(q[k],false);
A.equal(e.notesDispositions.length,48);A.equal(new Set(e.notesDispositions.map(q=>q.id)).size,48);A.equal(e.notesDispositionCounts.publisher_adaptation_hold,8);A.equal(e.notesDispositionCounts.proposed_provisional_v425,8);
for(const sid of ['S1','S2','S3','GS1'])A.equal(e.notesDispositions.filter(q=>q.scenarioId===sid&&!q.released).length,4);
A.deepEqual(b.questions.map(q=>q.correctOptionId),['B','C','A','D','B','A','C','D']);A.equal(Math.abs(9-4),5);
for(const q of b.questions){A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.deepEqual(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).map(o=>o.optionId),[q.correctOptionId]);A.equal(q.explanation,q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).rationale);A.equal(q.sloCodes.length,0);A.equal(q.teacherReviewDecision,'PENDING');A.equal(q.stimulusSetId,null);A.equal(q.sourceEvidence.officialListedCognitiveLevels[0],'Understanding');A.ok(['Understanding','Application'].includes(q.proposedCognitiveLevel));A.ok(inv.qs.some(x=>x.id===q.id));for(const k of ['officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[k],false);}
A.ok(inv.count>=164);A.ok(inv.qs.filter(q=>q.topic==='9.4').length>=10);A.ok(inv.groups>=13);
console.log('V425 PASS: 20 source positions, 48 notes identities, eight independent originals and selected fingerprints; safeguards intact.');
