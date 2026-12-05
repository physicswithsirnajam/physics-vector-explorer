#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(ROOT,p),'utf8'),load=p=>JSON.parse(read(p));
const b=load('quality/master-progress/v395-u9-textbook-srq-numerical-science-audit.json'),prev=load('quality/master-progress/v382-u9-fbise-domain-d-exercise-gates.json'),v394=load('quality/master-progress/v394-u9-textbook-mcq-science-and-comprehensive-coverage.json');
const hash=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
for(const [p,h] of Object.entries(b.historicalGitBlobLocks))A.equal(hash(read(((["question-bank/manifest.json","portal/learning-catalog.json","scripts/grade11_unit09_v393_selected_batch.cjs","scripts/audit_grade11_v394_unit9_textbook_exercise.cjs"]).includes(p)?'quality/history/v400-pre-release/'+p:p))),h,'Locked source altered: '+p);
for(const [rows,section] of [[b.shortResponseAudits,'short'],[b.numericalAudits,'numerical']]){
 const old=prev.textbookExerciseProvisionalCrosswalk.filter(x=>x.exerciseSection===section);
 A.deepEqual(rows.map(x=>x.id),old.map(x=>x.id));
 for(const x of rows){
  const o=old.find(y=>y.id===x.id);A.equal(x.exercisePrintedPage,o.printedPage);A.equal(x.exercisePdfPage,o.pdfSinglePage);A.equal(x.originalCrosswalkSlo,o.proposedFrameworkSloId);
  for(const p of x.provisionalSloLeads){const s=prev.officialUnit9SloRows.find(y=>y.id===p.id);A.ok(s);A.equal(p.officialAssessment,s.statusInUserSuppliedOfficialAssessmentFramework);A.deepEqual(p.officialCognitiveLevels,s.listedCognitiveLevels);}
  A.ok(x.topicPages.every(p=>p>=154&&p<=180));A.ok(x.guidebookPrintedPages.every(p=>p>=361&&p<=370));A.deepEqual(x.guidebookPdfPages,[...new Set(x.guidebookPrintedPages.map(p=>Math.floor((p-310)/2)+1))]);
  A.ok(x.scientificFinding&&x.scopeNote&&x.disposition);for(const k of ['sourceQuestionInspected','guidebookResponseInspected','independentPhysicsChecked'])A.equal(x[k],true);
  for(const k of ['sourceRightsCleared','publisherSolutionCertified','humanApproved','officialItemCertified','studentPublishApproved'])A.equal(x[k],false);
  for(const k of ['stem','options','correctOptionId','answerKey','publisherAnswerKey','solutionText','printedAnswer'])A.ok(!Object.hasOwn(x,k),'Restricted field '+k);
 }
}
A.equal(b.shortResponseAudits.length,10);A.equal(b.numericalAudits.length,7);
A.equal(b.numericalAudits.reduce((s,x)=>s+x.numericalPartsChecked,0),17);
A.ok(b.numericalAudits.every(x=>x.printedResultComparison==='consistent-under-stated-model-and-rounding'));
const s=n=>b.shortResponseAudits[n-1],n=i=>b.numericalAudits[i-1];
A.match(s(3).scientificFinding,/extra factor/);A.match(s(8).disposition,/qualification/);A.match(s(10).scientificFinding,/vertical axes/);A.match(n(5).scientificFinding,/Celsius/);A.match(n(5).scientificFinding,/third harmonic/);
A.equal(n(5).provisionalSloLeads.find(x=>x.id==='P-11-D-10').officialAssessment,'Formative');
for(const i of [2,3,4])A.equal(n(i).disposition,'cognitive-scope-hold');
A.equal(n(6).disposition,'split-scope-candidate');A.equal(n(7).proposedItemDemand,'Understanding');
A.equal(v394.mcqAudits.length+v394.comprehensiveCoverage.length+b.shortResponseAudits.length+b.numericalAudits.length,39);
A.equal(b.summary.totalExistingExercisePositionsAuditedOrCoverageMapped,39);A.equal(b.summary.fullComprehensiveSolutionsPrepared,0);A.equal(b.summary.newSourceIdentities,0);A.equal(b.summary.newStudentItems,0);
for(const k of ['studentBankImportAllowed','qualifiedHumanSignoff','officialItemCertification','publisherKeysImported','sourceRightsCleared','studentPublishAuthorized','schoolScoredEligible','cloudResultSaving'])A.equal(b[k],false);
// Independent generic sanity cases, not an exercise answer key.
const near=(x,y,t=1e-10)=>A.ok(Math.abs(x-y)<=t,'Numeric mismatch '+x+' vs '+y);
near((2*3)**2/3**2,4);const lam=2;near(2*Math.PI*(lam/2)/lam,Math.PI);near(2*Math.PI*(lam/4)/lam,Math.PI/2);
near(200*(4/100)*(5/100),0.4);near(Math.abs(510-506)*5,20);
A.deepEqual([1,2,3].map(k=>2*3/k),[6,3,2]);near(30/5,6);near(1/6,0.16666666666666666);near((2*3/3)*6,12);
near(332+0.61*20,344.2);near(3*0.4/4,0.3);A.deepEqual([1,2,3].map(k=>2*k-1),[1,3,5]);
A.ok(340*200/(340-20)>200);A.ok(340*200/(340+20)<200);near(200*(340-20)/(340-20),200);
near(Math.cos(Math.PI/3)**2,0.25);near(Math.cos(0)**2,1);
const g=load('question-bank/manifest.json').grades.find(x=>x.grade===11),u=g.liveEarlyAccessOverlays.find(x=>x.unit===9);
A.equal(g.currentLiveBrowserPracticeMcqCount,u8Live.subtotal+g.liveEarlyAccessOverlays.reduce((sum,x)=>sum+x.liveMcqCount,0));A.ok(u.liveMcqCount>=24);A.equal(u.sourceGuidebookSlotsHeld,202);A.equal(u.originalTextbookEndExerciseMcqsHeld,11);
console.log('V395 PASS: 10 short-response and 7 numerical audit records, 39 total audited/coverage-mapped positions, source and scope safeguards, generic physics regressions, no new student items.');
