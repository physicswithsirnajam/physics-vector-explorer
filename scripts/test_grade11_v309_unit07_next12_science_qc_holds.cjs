#!/usr/bin/env node
'use strict';
/* V309: source-linked preliminary review; never certifies teacher signoff or
 * changes staged V308 source/keys or V306 live student practice.
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const doc=read('quality/unit07/unit07-v309-next12-science-teacher-decision-register.json');
const stage=read('question-bank/grade-11/unit-07-v308-next12-staged-review.json');
const v303=read('question-bank/grade-11/unit-07-v303-first30-staged-review.json');
const receipt=read('question-bank/grade-11/unit-07-v306-public-practice-release.json');
const manifest=read('question-bank/manifest.json');
const catalog=read('portal/learning-catalog.json');
assert.equal(doc.schemaVersion,1);
assert.equal(doc.auditId,'PSN-XI-U07-V309-STAGED12-SCIENCE-SCOPE-AND-TEACHER-QUEUE');
assert.equal(doc.source,'question-bank/grade-11/unit-07-v308-next12-staged-review.json');
assert.equal(stage.status,'STAGED-NOT-PUBLISHED');
assert.equal(stage.questions.length,12);
assert.equal(doc.entries.length,12);
assert.equal(doc.sourceQuestionCount,12);
assert.equal(doc.approvedSourceKeysCount,0);
assert.equal(doc.independentlyTeacherCertifiedSloCount,0);
assert.equal(doc.originalQuestionCorrectionsRequiredFromPreliminaryScienceCheck,0);
assert.equal(doc.optionalAmendmentOrTeachingRefinementCount,8);
assert.equal(doc.teacherFacingFigureCautionCount,2);
assert.equal(doc.releaseState,'NO_NEW_STUDENT_PRACTICE_OR_SCORED_RELEASE');
assert.equal(doc.studentCountBefore,2280);
assert.equal(doc.studentCountAfter,2280);
assert.equal(doc.unit7StudentMcqCountBefore,30);
assert.equal(doc.unit7StudentMcqCountAfter,30);
assert.equal(doc.unit8StudentMcqCount,0);
assert.equal(doc.caveats.length,5);
assert.equal(doc.reviewedMaterials.length,7);
const byId=new Map(stage.questions.map(x=>[x.id,x]));
assert.equal(byId.size,12);
const priorIds=new Set(v303.questions.map(x=>x.id));
assert.ok([...byId.keys()].every(id=>!priorIds.has(id)),'V308 items cannot repeat earlier public pilot');
const knownCoverage=new Set([
 'NBF_113_CORE_WITH_RANDOM_GRAIN_QUALIFIER','NBF_113_CORE','NBF_114_CORE',
 'SUPPLEMENTARY_SHORT_RANGE_DISTINCTION_TEACHER_CHECK','NBF_118_CORE_ELASTIC_RANGE',
 'NBF_118_FORMULA_WITH_FIXED_EXTENSION_CONDITION','NBF_118_CORE_LINEAR_ELASTIC',
 'NBF_123_EXPLICIT_DERIVATION','NBF_122_123_ELASTIC_STORAGE','NBF_122_LINEAR_HOOKE_GRAPH',
 'NBF_122_AREA_RULE_EXTENDED_TO_NONLINEAR_LOADING']);
let optional=0,figureNotes=0,teacherHolds=0;
for(const e of doc.entries){
 const q=byId.get(e.id);assert.ok(q,'QC entry must correspond to actual source MCQ '+e.id);
 assert.equal(e.sourceTopic,q.topic);assert.equal(e.sourceNumber,q.sourceQuestionNumber);
 assert.equal(e.sourceQuestionSha256,q.source.originalQcRowSha256);
 assert.equal(e.originalStemOptionsKeyExplanationRetainedInV308,true);
 assert.equal(e.originalSourceWordComparedByInspection,true);
 assert.equal(e.sourceAnswerLetterAndPhysicsRationaleAgreePreliminarily,true);
 assert.equal(e.compulsorySourceQuestionCorrection,false);
 assert.equal(e.teacherScienceSignoff,'PENDING');
 assert.equal(e.teacherFBISESloAndCognitiveSignoff,'PENDING');
 assert.equal(e.practiceStudentRelease,'NOT_AUTHORIZED');
 assert.equal(e.schoolScoredRelease,'HOLD');
 assert.equal(e.teacherDecision,null);assert.equal(e.teacherApprovalEvidence,null);assert.equal(e.teacherDecisionDate,null);
 assert.ok(['SCIENTIFICALLY_SUPPORTED_PROVISIONAL'].includes(e.review.verdict));
 assert.ok(knownCoverage.has(e.review.sourceCoverage));
 assert.ok(['NONE','OPTIONAL'].includes(e.review.change));
 if(e.review.change==='OPTIONAL')optional++;
 if(e.compulsoryTeachingCaution)figureNotes++;
 assert.ok(e.review.action.length>=45);
 assert.equal(e.review.originalCanRemain,true);
 assert.ok(['Knowledge','Understanding','Application'].includes(e.review.cognitiveCandidate));
 // Proposals are NOT official/teacher-approved tags.
 assert.deepEqual(q.sloCodes,[]);
 assert.equal(q.cognitiveLevel,'Unspecified');
 assert.equal(q.source.teacherScienceSignoff,'PENDING');
 assert.equal(q.source.teacherCognitiveSignoff,'PENDING');
 assert.equal(q.active,false);assert.equal(q.boardEligible,false);assert.equal(q.schoolScoredEligible,false);
 assert.equal(q.studentScoreCloudSave,false);
 teacherHolds++;
}
assert.equal(optional,8);
assert.equal(figureNotes,2);
assert.equal(teacherHolds,12);
assert.equal(receipt.totalLivePilotQuestions,30);
assert.equal(receipt.studentScoreCloudSave,false);
assert.equal(manifest.grades.find(g=>g.grade===11).totalPublicBrowserPracticeMcqCount,2280);
assert.equal(manifest.grades.find(g=>g.grade===11).provisionalBrowserPracticeAdditions[0].liveMcqCount,30);
assert.equal(catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===7).partialTestBuilderMcqCount,30);
assert.equal(catalog.grades.find(g=>g.grade===11).units.find(u=>u.unit===8).questionBankCount,0);
const adapter=fs.readFileSync(path.join(root,'shared/practice-bank-unit7-v306.js'),'utf8');
assert.equal(adapter.includes('v309'),false);
console.log('V309 PASS: 12 original staged source questions individually reviewed; 8 optional notes, 2 figure caveats, zero silent edits, zero independent teacher signoffs, student MCQs remain 2280.');
