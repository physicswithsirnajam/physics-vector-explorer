#!/usr/bin/env node
'use strict';
// V281 source-original NBF Grade XI Unit8 P1 Numerical8.2 and 8.5 data/model checks.
// The original printed answers remain unapproved; official direct SLO and owner release HOLD.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const pack=j('quality/unit08/unit08-v281-two-p1-num82-85-carnot-heater-slo-no-keys.json');
const csv=read('quality/unit08/unit08-v281-two-p1-num82-85-human-source-slo-review.csv');
const guide=read('quality/unit08/unit08-v281-two-p1-num82-85-teacher-conditional-physics-guide.md');
const v246=j('quality/unit08/unit08-v246-numerical01-03-source-qc-no-approved-answers.json');
const v247=j('quality/unit08/unit08-v247-numerical04-06-source-qc-no-approved-answers.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v280=j('quality/unit08/unit08-v280-two-p1-comp87-810-carnot-entropy-slo-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
function parseCSV(s){const rows=[];let row=[],cell='',q=false;for(let i=0;i<s.length;i++){
 const c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else q=false;}else cell+=c;}
 else if(c==='"')q=true;else if(c===','){row.push(cell);cell='';}
 else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
 else if(c!=='\r')cell+=c;
}assert.equal(q,false);if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const ids=['numerical:8.2','numerical:8.5'],numbers=['8.2','8.5'];
const originalSource=[v246,v247],main=['P-11-C-23',null],related=['P-11-C-16','P-11-C-11'];
const official=new Map(v224.officialFramework.slos.map(x=>[x.printedCode,x]));
assert.equal(pack.version,'V281');
assert.equal(pack.schema,'psn-grade11-unit08-v281-p1-original-numerical82-85-carnot-heater-no-keys');
assert.equal(pack.provenance.originalNbfGrade11TextbookSha256,v224.originalTextbook.sha256);
assert.equal(pack.provenance.originalPublisherPage153ReopenedForV281,false);
assert.equal(pack.provenance.independentOriginalTeacherSourceScienceSloSigned,false);
assert.equal(pack.progress.originalUnit8SourceExerciseCount,50);
assert.equal(pack.progress.totalOriginalP1Priority,21);
assert.deepEqual(pack.progress.earlierP1DossierIds,[
 'mcq:7','mcq:8','mcq:13','mcq:17','mcq:18',
 'short:8.5','short:8.7','short:8.8','short:8.9','short:8.10','short:8.13',
 'comprehensive:8.2','comprehensive:8.4','comprehensive:8.5','comprehensive:8.7','comprehensive:8.10'
]);
assert.deepEqual([...v280.progress.earlierP1DeskIds,...v280.progress.currentP1ReviewIds],pack.progress.earlierP1DossierIds);
assert.deepEqual(pack.progress.nextP1DossierIds,ids);
assert.equal(pack.progress.totalP1PreliminaryDossierDrafts,18);
assert.equal(pack.progress.p1OriginalsWithoutDedicatedDossier,3);
assert.equal(pack.progress.earlierP2UnsignedScienceDossiers,11);
assert.equal(pack.progress.earlierP3UnsignedStandardDossiers,8);
assert.equal(pack.progress.originalP0SourceHeld,10);
assert.equal(pack.progress.independentUnapprovedAlternatives,14);
assert.equal(pack.progress.originalTeacherSignedAnswers,0);
assert.equal(pack.progress.originalIndividualSloCognitiveCertifications,0);
assert.equal(pack.progress.ownerOriginalScoredStudentReleases,0);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(pack.items.map(x=>x.id),ids);
for(let i=0;i<2;i++){
 const item=pack.items[i],id=ids[i],n=numbers[i];
 const src=originalSource[i].items.find(x=>x.sourceNumber===n);
 const o=v249.entries.find(x=>x.id===id),priority=v264.items.find(x=>x.id===id);
 const primary=main[i]?official.get(main[i]):null,secondary=official.get(related[i]);
 assert.ok(src&&o&&priority&&secondary,'Missing original or official SLO '+id);
 assert.equal(priority.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(o.studentRelease,'HOLD');assert.equal(o.approvedAnswerOrMarkingScheme,false);
 assert.equal(o.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(o.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(o.compulsorySloOrCognitiveAdjudication,true);
 assert.equal(src.studentRelease,'HOLD');
 assert.equal(src.teacherScienceApproval,'PENDING');assert.equal(src.teacherSloApproval,'PENDING');
 assert.equal(src.approvedSolutionPublished,false);
 assert.equal(item.id,id);assert.equal(item.sourceOriginalItemNumber,n);
 assert.equal(item.originalCategory,'numerical');assert.deepEqual(item.printedOriginalExercisePages,[153]);
 assert.equal(item.priorPublisherSourceReview,o.priorReviewFile);
 assert.deepEqual(item.previousOriginalSourceFlags,o.priorSourceFlags);
 assert.equal(item.verifiedPriority,priority.teacherQueue);
 assert.equal(item.originalTopic,o.topic);
 const preservation=item.originalPreservation;
 assert.equal(preservation.noNewSourceStemDefect,o.publisherStemStatus);
 assert.equal(preservation.noCompulsoryOriginalPublisherStemRepair,true);
 assert.equal(preservation.requiresTeacherQualifiedExplanation,i===0);
 assert.equal(preservation.optionalTeacherNote,i===1);
 assert.equal(preservation.requiresOriginalSloCognitiveReview,true);
 assert.equal(preservation.previousSourceReason,o.sourceReasonReference);
 assert.equal(preservation.originalExactPublisherStemNotCopied,true);
 assert.equal(preservation.publisherOriginalQuestionPageNewlyInspected,false);
 assert.equal(preservation.completeOriginalSourceTeacherEvidence,'PENDING');
 const f=item.authenticPrintedSloCandidate;
 assert.equal(f.primaryPrintedCode,main[i]);
 assert.equal(f.primaryPrintedCode,primary?.printedCode??null);
 assert.equal(f.printedDescription,primary?.displayShortDescription??null);
 assert.equal(f.primaryOfficialAssessment,primary?.assessment??null);
 assert.equal(f.primaryPrintedCognitive,i===0?'Knowledge':null);
 assert.equal(f.originalFrameworkPdfPage,i===0?14:null);
 assert.equal(f.originalObservedDemand,'Application');
 assert.equal(f.directOriginalQuestionSloPreviously,i===0?'PROVISIONAL-CANDIDATE':'NOT-ESTABLISHED');
 assert.equal(f.relatedPrintedCode,related[i]);
 assert.equal(f.relatedPrintedAssessment,'Summative');
 assert.equal(f.relatedPrintedCognitive,secondary.cognitive);
 assert.equal(f.primaryScoredAuthenticDirectFitApproved,false);
 assert.equal(f.officiallyPermittedOriginalCognitiveApproved,false);
 assert.equal(f.studentOriginalScoredAssessment,'HOLD');
 assert.equal(item.teacherOnlyPhysics.sourcePublisherAnswerForTeacherCrosscheck,i===0?'27%':'198 s');
 assert.equal(item.teacherOnlyPhysics.sourceAnswerNotReproducedAsApproved,true);
 assert.equal(item.teacherOnlyPhysics.originalPublisherPdfReopened,false);
 assert.equal(item.teacherOnlyPhysics.originalAnswerKeyApproved,false);
 assert.equal(item.teacherOnlyPhysics.qualifiedScienceReview,'PENDING');
 assert.ok(item.teacherOnlyPhysics.assumptions.length>=8);
 assert.deepEqual(item.teacherDispositionOptions.map(x=>x.code),[
  'SOURCE-ONLY-UNSCORED','AUTHENTIC-DIRECT-SUMMATIVE-SIGNOFF','STRICT-SUMMATIVE-EXCLUDE'
 ]);
 assert.ok(item.teacherDispositionOptions.every(x=>x.review==='PENDING'));
 const human=item.humanAcademicGates;
 for(const k of ['originalCompleteSourceNumbersAndPrintedAnswer','independentPhysicalModelConstantsAndRounding','authenticateDirectPublishedSummativeSlo','printedVsObservedCognitiveCompatibility','qualifiedTeacherOriginalSolutionRubricDisposition'])assert.equal(human[k],'PENDING');
 for(const k of ['signedReviewer','sourcePdfEvidence','officialFrameworkPageProof','approvedOriginalWorkedSolution','approvedRubric','reviewDate'])assert.equal(human[k],null);
 assert.equal(human.independentOwnerScoredRelease,'HOLD');
 assert.deepEqual(item.originalReleaseHolds,{originalTextOrQuestionNumberAltered:false,publisherOriginalAnswerPublishedAsApproved:false,teacherApprovedAnswerOrMarks:false,teacherCertifiedDirectSloCognitiveFit:false,includedInStudentTestBuilder:false,ownerStudentScoredRelease:'HOLD'});
}
assert.equal(v246.items.find(x=>x.sourceNumber==='8.2').candidateSummativeSlo,'P-11-C-23');
assert.equal(v247.items.find(x=>x.sourceNumber==='8.5').candidateSummativeSlo,null);
assert.equal(v247.items.find(x=>x.sourceNumber==='8.5').secondaryCandidateSlo,'P-11-C-11');
const carnot=pack.items[0].teacherOnlyPhysics.syntheticPhysicsChecks;
assert.equal(carnot.coldKelvin,273.15);assert.equal(carnot.hotKelvin,373.15);
assert.ok(Math.abs(carnot.carnotBoundFraction-0.26798874447273213)<1e-12);
assert.equal(Math.round(carnot.carnotBoundPercent),27);
assert.equal(carnot.roundedWholePercent,27);
assert.equal(v246.items.find(x=>x.sourceNumber==='8.2').printedAnswer,'27%');
assert.equal(official.get('P-11-C-23').cognitive,'Knowledge');
const heater=pack.items[1].teacherOnlyPhysics;
assert.deepEqual(heater.originalAuditGiven,{powerWatts:220,massGrams:136,initialCelsius:23.5,requestedEnd:'reach water boiling point',heatLossIgnored:true,sourceSuppliedSpecificHeatNumerical:false});
const h=heater.syntheticPhysicsChecks;
assert.equal(h.deltaKelvin,76.5);
assert.ok(Math.abs(h.conditionalSeconds4186-197.95974545454547)<1e-10);
assert.ok(Math.abs(h.conditionalSeconds4200-198.62181818181818)<1e-10);
assert.equal(Math.round(h.conditionalSeconds4186),198);
assert.equal(Math.round(h.conditionalSeconds4200),199);
assert.equal(v247.items.find(x=>x.sourceNumber==='8.5').printedAnswer,'198 s');
assert.equal(official.get('P-11-C-11').cognitive,'Application');
const rows=parseCSV(csv);
assert.equal(rows.length,13);
assert.deepEqual(rows[0],['original_item_id','printed_nbf_page','authenticated_primary_slo_code','printed_primary_cognitive','observed_original_cognitive','human_gate','independent_original_physics_source_slo_review_requirement','status','qualified_teacher','review_date','exact_original_question_and_publisher_answer_evidence','independent_constant_assumptions_and_calculations','direct_official_summative_cognitive_evidence','approved_original_solution_and_marking','owner_scored_release_evidence']);
const gateNames=['original_full_nbf_question','independent_physics_constants_rounding','official_direct_summative_slo','observed_vs_printed_cognitive','qualified_teacher_original_answer_marks','owner_explicit_scored_release'];
for(let i=0;i<2;i++){
 const rr=rows.slice(1).filter(x=>x[0]===ids[i]);
 assert.equal(rr.length,6);assert.deepEqual(rr.map(x=>x[5]),gateNames);
 for(const row of rr){
  assert.equal(row.length,15);assert.equal(row[1],'153');
  assert.equal(row[2],i===0?'P-11-C-23':'NO-AUTHENTICATED-DIRECT-SUMMATIVE-SLO');
  assert.equal(row[3],i===0?'Knowledge':'NOT-ESTABLISHED');
  assert.equal(row[4],'Application');assert.ok(row[6].length>65);
  assert.equal(row[7],row[5]==='owner_explicit_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(pack.reviewWorksheet,'quality/unit08/unit08-v281-two-p1-num82-85-human-source-slo-review.csv');
for(const [key,value] of Object.entries(pack.studentAndSourceLocks))if(typeof value==='boolean')assert.equal(value,true,'Original protection '+key);
assert.equal(pack.studentAndSourceLocks.grade11Units7and8Status,'planned');
assert.equal(pack.studentAndSourceLocks.grade11Units7and8AssessmentStatus,'not-published');
assert.equal(pack.studentAndSourceLocks.grade11Units7and8ScoredQuestionCount,0);
assert.equal(pack.studentAndSourceLocks.unchangedPinnedUnit1to6PublicMcqs,2250);
assert.equal(pack.studentAndSourceLocks.unchangedExistingLearningResources,59);
assert.equal(pack.studentAndSourceLocks.ownerScoredOriginalRelease,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===unit);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V281','Numerical 8.2','Numerical 8.5','P-11-C-23','P-11-C-16','P-11-C-11','Knowledge','Application','273.15','373.15','198 s','199 s','18/21','3 P1','2,250','59','V282'])assert.ok(guide.includes(token),'Teacher guide missing '+token);
console.log('V281 PASS: conditional source Numerical8.2 Carnot max 27% with printed Knowledge/observed Application and Numerical8.5 specific-heat 198/199 seconds no direct SLO; 12 empty human decisions, 18/21 P1 drafts, pinned 2250 MCQs/59 portal resources.');
