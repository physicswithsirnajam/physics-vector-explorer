#!/usr/bin/env node
'use strict';
// V280 original NBF Unit8 Comprehensive 8.7/8.10 teacher-only evidence checks.
// CI must never be treated as an original source, SLO, answer or scored approval.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const j=p=>JSON.parse(read(p));
const p=j('quality/unit08/unit08-v280-two-p1-comp87-810-carnot-entropy-slo-no-keys.json');
const csv=read('quality/unit08/unit08-v280-two-p1-comp87-810-human-slo-and-source-review.csv');
const guide=read('quality/unit08/unit08-v280-two-p1-comp87-810-teacher-carnot-entropy-guide.md');
const v244=j('quality/unit08/unit08-v244-comprehensive05-07-review-no-answers.json');
const v245=j('quality/unit08/unit08-v245-comprehensive09-11-review-no-answers.json');
const v249=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v279=j('quality/unit08/unit08-v279-two-p1-comp84-85-process-engine-slo-no-keys.json');
const catalog=j('portal/learning-catalog.json'),bank=j('question-bank/manifest.json');
function parseCSV(s){const rows=[];let row=[],cell='',inQ=false;for(let i=0;i<s.length;i++){const c=s[i];
 if(inQ){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else inQ=false;}else cell+=c;}
 else if(c==='"')inQ=true;else if(c===','){row.push(cell);cell='';}
 else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
 else if(c!=='\r')cell+=c;
}assert.equal(inQ,false,'Unterminated CSV field');if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const ids=['comprehensive:8.7','comprehensive:8.10'],nums=['8.7','8.10'];
const officialCodes=['P-11-C-16','P-11-C-22'],secondary=['P-11-C-23','P-11-C-21'];
const printedCognitive=['Knowledge + Understanding','Understanding'];
const originalObserved=['Understanding + Application','Understanding'];
const printedPages=[[152],[153]];
const official=new Map(v224.officialFramework.slos.map(x=>[x.printedCode,x]));
assert.equal(p.version,'V280');
assert.equal(p.schema,'psn-grade11-unit08-v280-p1-comp87-810-carnot-entropy-source-slo-human-holds');
assert.equal(p.provenance.originalNbfGrade11TextbookSha256,v224.originalTextbook.sha256);
assert.equal(p.provenance.newSourceOriginalBookPdfVisuallyReopened,false);
assert.equal(p.provenance.qualifiedOriginalTeacherScienceAndSloSigned,false);
assert.equal(p.progress.totalNbfOriginalUnit8EndExercises,50);
assert.equal(p.progress.originalP1Total,21);
assert.deepEqual(p.progress.earlierP1DeskIds,[
 'mcq:7','mcq:8','mcq:13','mcq:17','mcq:18','short:8.5',
 'short:8.7','short:8.8','short:8.9','short:8.10','short:8.13',
 'comprehensive:8.2','comprehensive:8.4','comprehensive:8.5'
]);
assert.deepEqual([...v279.progress.earlierP1DeskItemIds,...v279.progress.newP1DeskItemIds],p.progress.earlierP1DeskIds);
assert.deepEqual(p.progress.currentP1ReviewIds,ids);
assert.equal(p.progress.cumulativeOriginalP1DraftDossiers,16);
assert.equal(p.progress.remainingOriginalP1WithoutFirstDossier,5);
assert.equal(p.progress.preliminaryP2PhysicsTeacherDossiers,11);
assert.equal(p.progress.preliminaryP3StandardTeacherDossiers,8);
assert.equal(p.progress.originalSourceHeldP0Total,10);
assert.equal(p.progress.unsignedIndependentDraftAlternatives,14);
assert.equal(p.progress.originalTeacherApprovedScoredAnswerKeys,0);
assert.equal(p.progress.originalSourceItemOfficialSloCognitiveFinalApprovals,0);
assert.equal(p.progress.originalOwnerStudentScoredPublished,0);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(p.items.map(x=>x.id),ids);
for(let i=0;i<ids.length;i++){
 const x=p.items[i],prior=(i===0?v244:v245).items.find(y=>y.sourceNumber===nums[i]);
 const o=v249.entries.find(y=>y.id===ids[i]),q=v264.items.find(y=>y.id===ids[i]);
 const s=official.get(officialCodes[i]),related=official.get(secondary[i]);
 assert.ok(prior&&o&&q&&s&&related,'Original source or printed official code missing for '+ids[i]);
 assert.equal(q.teacherQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(prior.candidateSummativeSlo,officialCodes[i]);
 assert.equal(prior.additionalCandidateSlo,secondary[i]);
 assert.equal(o.candidateOfficialPrintedSlo,officialCodes[i]);
 assert.equal(o.directSummativeMatch,'PROVISIONAL-CANDIDATE');
 assert.equal(o.observedCognitive,originalObserved[i]);
 assert.equal(o.approvedAnswerOrMarkingScheme,false);
 assert.equal(o.studentRelease,'HOLD');
 assert.equal(prior.studentRelease,'HOLD');
 assert.equal(prior.teacherScienceApproval,'PENDING');
 assert.equal(prior.teacherSloApproval,'PENDING');
 assert.equal(prior.approvedTeacherMarkingScheme,false);
 assert.equal(x.id,ids[i]);
 assert.equal(x.originalExerciseCategory,'comprehensive');
 assert.equal(x.publisherPrintedExerciseNumber,nums[i]);
 assert.deepEqual(x.originalPrintedExercisePages,printedPages[i]);
 assert.equal(x.sourceOriginalReview,o.priorReviewFile);
 assert.equal(x.originalTopic,o.topic);
 assert.equal(x.priorityQueue,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 const origin=x.sourceVerification;
 assert.equal(origin.publisherSourceNoNewStemDefect,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(origin.originalRequiredSourceStemRepair,false);
 assert.equal(origin.mandatoryQualifiedSolutionExplanation,true);
 assert.equal(origin.compulsorySummativeCognitiveAdjudication,true);
 assert.equal(origin.completePresentationRequirement,o.presentationCompletenessRequirement);
 assert.equal(origin.priorPublisherSourceConcern,o.sourceReasonReference);
 assert.deepEqual(origin.oldSourceFlags,o.priorSourceFlags);
 assert.equal(origin.originalPrintedNbfExerciseAndFiguresFreshlyReopened,false);
 assert.equal(origin.originalFullStemAndPublisherFiguresCopied,false);
 assert.equal(origin.humanActualSourceCheck,'PENDING');
 const a=x.officialSloMappingCandidate;
 assert.equal(a.originalAuthenticPrintedCode,s.printedCode);
 assert.equal(a.authenticDescription,s.displayShortDescription);
 assert.equal(a.printedAssessment,'Summative');
 assert.equal(a.printedCognitive,printedCognitive[i]);
 assert.equal(a.printedCognitive,s.cognitive);
 assert.equal(a.officialFrameworkPdfPage,i===0?13:14);
 assert.equal(a.observedOriginalCognitive,originalObserved[i]);
 assert.equal(a.originalPriorDirectFit,'PROVISIONAL-CANDIDATE');
 assert.equal(a.secondaryPrintedCode,secondary[i]);
 assert.equal(a.secondaryPrintedCognitive,related.cognitive);
 assert.equal(a.directSourceItemSummativeCertification,false);
 assert.equal(a.originalCognitiveAlignmentCertification,false);
 assert.equal(a.sourceHumanEvidence,'PENDING');
 assert.equal(a.originalScoredStudentStatus,'HOLD');
 assert.deepEqual(x.humanTeacherDispositionChoices.map(z=>z.code),[
  'KEEP-AS-UNSCORED-TEXTBOOK','CERTIFY-VERIFIED-DIRECT-FIT','EXCLUDE-STRICT-SCORED-ORIGINAL'
 ]);
 assert.ok(x.humanTeacherDispositionChoices.every(z=>z.teacherReview==='PENDING'));
 const review=x.humanGates;
 for(const k of ['originalPublisherExerciseFigureFullText','independentPrecisePhysicsAndContradictions','authenticDirectPrintedSummativeOutcome','originalObservedAndOfficialPrintedCognitive','originalTeacherSignedSolutionMarkingDisposition'])assert.equal(review[k],'PENDING');
 for(const k of ['teacherReviewer','teacherReviewedAt','sourceFigurePageEvidence','officialFullSloTextEvidence','approvedPublisherAnswerAndMarks'])assert.equal(review[k],null);
 assert.equal(review.independentOwnerScoredOriginalStudentRelease,'HOLD');
 assert.deepEqual(x.originalRelease,{originalQuestionOrNumberingChanged:false,publisherFiguresCopiedIntoStudentPortal:false,originalAnswerOrRubricApproved:false,officialDirectOriginalItemSloCertified:false,originalScoredQuestionBankImported:false,originalOwnerStudentScoredRelease:'HOLD'});
 const t=x.originalConditionalTeacherPhysics;
 assert.ok(t.requiredPhysicsQualifications.length>=10);
 assert.ok(t.provisionalEquations.length>=5);
 assert.equal(t.independentHumanPhysics,'PENDING');
}
const carnot=p.items[0].originalConditionalTeacherPhysics;
assert.deepEqual(carnot.sourceCoveragePages,[143,144,145]);
assert.deepEqual(carnot.originalPublisherFigureReferences,['Figure 8.16','Figure 8.17']);
assert.deepEqual(carnot.compulsoryFourOriginalTeachingLegs.map(x=>x.stage),[1,2,3,4]);
assert.match(carnot.compulsoryFourOriginalTeachingLegs[0].label,/isothermal expansion/i);
assert.match(carnot.compulsoryFourOriginalTeachingLegs[1].label,/adiabatic expansion/i);
assert.match(carnot.compulsoryFourOriginalTeachingLegs[2].label,/isothermal compression/i);
assert.match(carnot.compulsoryFourOriginalTeachingLegs[3].label,/adiabatic compression/i);
assert.equal(carnot.originalTextbookFiguresActuallyReopened,false);
assert.equal(carnot.approvedOriginalDiagram,false);
assert.equal(carnot.approvedOriginalAnswerRubric,false);
const sourceCarnot=v244.items.find(x=>x.sourceNumber==='8.7');
assert.deepEqual(sourceCarnot.sourceCoveragePages,[143,144,145]);
const entropy=p.items[1].originalConditionalTeacherPhysics;
assert.deepEqual(entropy.sourceCoveragePages,[147,148,149]);
assert.deepEqual(entropy.originalFigureReferences,['Figure 8.19','Figure 8.20']);
assert.deepEqual(entropy.originalSourceContradictionFlags,[
 'P147-ENTROPY-DELTAQ-OVER-T','P148-MELTING-HEAT-SIGN','P148-MELTING-ENTROPY-SIGN','P149-REVERSIBLE-SYSTEM-ENTROPY'
]);
assert.deepEqual(v249.entries.find(x=>x.id==='comprehensive:8.10').chapterSourcePassageIssues,entropy.originalSourceContradictionFlags);
assert.equal(entropy.publisherStatementsFlaggedNotSilentlyCorrected,true);
assert.equal(entropy.originalNbfBookPagesFreshlyRead,false);
assert.equal(entropy.approvedSourceBasedFullAnswer,false);
const Qhot=750,Th=500,Tc=300,Qcold=Qhot*Tc/Th;
assert.equal(Qcold,450);
assert.equal(Qhot-Qcold,300);
assert.equal(1-Qcold/Qhot,1-Tc/Th);
assert.equal(Qcold/Tc,Qhot/Th,'Synthetic Carnot reversible reservoirs only');
const m=0.15,L=334000,T=273.15;
const meltS=m*L/T;
assert.ok(meltS>0,'Synthetic melting absorbs heat and system entropy increases');
assert.ok(-meltS<0,'Synthetic reverse freezing releases heat and loses entropy');
const sysS=0.5,surroundS=-0.5;
assert.equal(sysS+surroundS,0,'Synthetic reversible composite entropy production 0 even though subsystem entropy nonzero');
const rows=parseCSV(csv);
const headers=['original_id','printed_exercise_page','verified_primary_printed_slo','primary_official_cognitive','observed_original_cognitive','human_gate','specific_source_science_slo_evidence_required','review_status','qualified_teacher','review_date','original_nbf_pages_figures_and_stem_evidence','independent_carnot_entropy_physics_evidence','official_direct_summative_cognitive_evidence','signed_original_answer_marks','separate_owner_scored_release_evidence'];
assert.deepEqual(rows[0],headers);
assert.equal(rows.length,13);
const gates=['verify_actual_original_source','independent_physics_and_source_conflict','authenticate_direct_official_summative','printed_vs_observed_cognitive','teacher_original_answer_rubric_disposition','independent_owner_student_scored_release'];
for(let i=0;i<2;i++){
 const group=rows.slice(1).filter(x=>x[0]===ids[i]);
 assert.equal(group.length,6);
 assert.deepEqual(group.map(x=>x[5]),gates);
 for(const row of group){
  assert.equal(row.length,15);assert.equal(row[1],String(printedPages[i][0]));
  assert.equal(row[2],officialCodes[i]);assert.equal(row[3],printedCognitive[i]);
  assert.equal(row[4],originalObserved[i]);assert.ok(row[6].length>75);
  assert.equal(row[7],row[5]==='independent_owner_student_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(p.humanReviewWorksheet,'quality/unit08/unit08-v280-two-p1-comp87-810-human-slo-and-source-review.csv');
for(const [key,val] of Object.entries(p.releaseProtection))if(typeof val==='boolean')assert.equal(val,true,'Immutable original source scored guard '+key);
assert.equal(p.releaseProtection.grade11Unit7and8Status,'planned');
assert.equal(p.releaseProtection.grade11Unit7and8AssessmentStatus,'not-published');
assert.equal(p.releaseProtection.grade11Unit7and8ApprovedScoredQuestionCount,0);
assert.equal(p.releaseProtection.grade11PinnedUnits1to6Mcqs,2250);
assert.equal(p.releaseProtection.originalPortalLearningResourceCount,59);
assert.equal(p.releaseProtection.ownerOriginalStudentScoredRelease,'HOLD');
const counts=bank.grades.find(g=>g.grade===11).units.map(u=>u.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V280','Comprehensive 8.7','Comprehensive 8.10','P-11-C-16','P-11-C-23','P-11-C-22','P-11-C-21','Figure 8.16','Figure 8.17','entropy','melting','system','reversible','16/21','5 P1','2,250','59','V281'])assert.ok(guide.toLowerCase().includes(token.toLowerCase()),'Guide missing '+token);
console.log('V280 PASS: original Carnot complete 4 reversible legs and special Kelvin heat ratio, entropy original contradiction flags/system entropy distinction, authentic official SLOs unapproved, 12 blank teacher gates and 2250+59 protected.');
