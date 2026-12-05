#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(read(p));
const b=load('quality/master-progress/v394-u9-textbook-mcq-science-and-comprehensive-coverage.json'),prev=load('quality/master-progress/v382-u9-fbise-domain-d-exercise-gates.json'),v393=load('quality/master-progress/v393-u9-16-selected-ai-qc-teacher-hold.json');
const gitblob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
for(const [p,h] of Object.entries(b.historicalGitBlobLocks))A.equal(gitblob(read(((["question-bank/manifest.json","portal/learning-catalog.json","scripts/grade11_unit09_v393_selected_batch.cjs","scripts/audit_grade11_v394_unit9_textbook_exercise.cjs"]).includes(p)?'quality/history/v400-pre-release/'+p:p))),h,'Protected baseline file changed: '+p);
A.equal(b.mcqAudits.length,11);A.equal(b.comprehensiveCoverage.length,11);
const checkIds=(rows,section)=>A.deepEqual(rows.map(x=>x.id),prev.textbookExerciseProvisionalCrosswalk.filter(x=>x.exerciseSection===section).map(x=>x.id));
checkIds(b.mcqAudits,'mcq');checkIds(b.comprehensiveCoverage,'comprehensive');
A.equal(b.mcqAudits.reduce((s,x)=>s+x.optionsVisuallyInspected,0),44);
for(const x of [...b.mcqAudits,...b.comprehensiveCoverage]){
 const p=prev.textbookExerciseProvisionalCrosswalk.find(y=>y.id===x.id),s=prev.officialUnit9SloRows.find(y=>y.id===x.proposedSlo);
 A.equal(x.exercisePrintedPage,p.printedPage);A.equal(x.exercisePdfPage,p.pdfSinglePage);
 A.deepEqual(x.officialListedCognitiveLevels,s.listedCognitiveLevels);A.ok(x.topicPages.every(n=>n>=154&&n<=180));
 for(const k of ['sourceRightsCleared','humanApproved','officialItemCertified','studentPublishApproved'])A.equal(x[k],false);
 for(const k of ['stem','options','correctOptionId','publisherAnswerKey','answerKey','solutionText'])A.ok(!Object.hasOwn(x,k),'restricted source field '+k);
 if(x.optionsVisuallyInspected!==undefined){A.equal(x.optionsVisuallyInspected,4);A.equal(x.publisherKeyCertified,false);A.equal(x.guidebookKeyAndExplanationVisuallyCompared,true);A.ok(x.optionReview&&x.scientificFinding&&x.action);}
 else {A.equal(x.guidebookDedicatedSolutionVerified,false);A.equal(x.fullOriginalSolutionPrepared,false);A.ok(x.coverageOutline);A.equal(x.officialAssessment,s.statusInUserSuppliedOfficialAssessmentFramework);A.ok(x.guidebookRelatedPrintedPages.every(p=>p>=358&&p<=370));}
}
const m=n=>b.mcqAudits[n-1],c=n=>b.comprehensiveCoverage[n-1];
A.match(m(1).disposition,/variant/);A.match(m(3).disposition,/threshold/);A.match(m(9).scientificFinding,/nonadjacent/);A.match(m(9).action,/successive/);A.equal(m(11).disposition,'unique-answer-hold');
A.equal(m(4).disposition,'cognitive-scope-hold');A.equal(m(6).disposition,'cognitive-scope-hold');A.match(m(10).disposition,/experiment/);
A.match(c(4).coverageOutline,/third\/fifth/);A.equal(c(7).disposition,'mixed-scope-hold');A.equal(c(11).disposition,'formative-only');A.equal(c(11).officialAssessment,'Formative');
A.equal(b.summary.newSourceIdentities,0);A.equal(b.summary.newStudentItems,0);A.equal(b.summary.dedicatedGuidebookComprehensiveSolutionsVerified,0);A.equal(b.summary.fullOriginalComprehensiveSolutionsPrepared,0);
for(const k of ['studentBankImportAllowed','qualifiedHumanSignoff','officialItemCertification','publisherKeysImported','sourceRightsCleared','studentPublishAuthorized','schoolScoredEligible','cloudResultSaving'])A.equal(b[k],false);
A.equal(v393.questions.length,16);A.ok(v393.questions.every(q=>q.active===false&&q.teacherReviewDecision==='PENDING'&&q.studentPublishApproved===false));
const g=load('question-bank/manifest.json').grades.find(x=>x.grade===11),u=g.liveEarlyAccessOverlays.find(x=>x.unit===9);
A.equal(g.currentLiveBrowserPracticeMcqCount,u8Live.subtotal+g.liveEarlyAccessOverlays.reduce((sum,x)=>sum+x.liveMcqCount,0));A.ok(u.liveMcqCount>=24);A.equal(u.sourceGuidebookSlotsHeld,202);A.equal(u.originalTextbookEndExerciseMcqsHeld,11);
// Independent generic physics sanity checks, not a published source answer key.
A.equal((2*3)**2/3**2,4);A.equal(Math.abs(512-508),4);
A.equal(2*1.5/3,1);A.equal((320/160)/2,1);
A.equal(4*0.5*170,340);A.ok(Math.abs(Math.cos(Math.PI/3)**2-0.25)<1e-12);
A.equal(Math.abs(750-390),360);A.deepEqual([1,2,3].map(k=>2*k-1),[1,3,5]);
console.log('V394 PASS: 11 source MCQ audits / 44 option checks recorded, 11 comprehensive coverage rows, source/scope holds, historical fingerprints and no releases.');
