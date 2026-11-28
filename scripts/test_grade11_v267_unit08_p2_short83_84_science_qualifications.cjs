#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=x=>fs.readFileSync(path.join(root,x),'utf8'),load=x=>JSON.parse(read(x));
const pack=load('quality/unit08/unit08-v267-two-p2-original-short-science-qualifications-no-keys.json');
const csv=read('quality/unit08/unit08-v267-two-p2-original-short-human-teacher-review.csv');
const guide=read('quality/unit08/unit08-v267-two-p2-original-short-physics-teacher-guide.md');
const v240=load('quality/unit08/unit08-v240-short01-04-review-no-answers.json');
const v249=load('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=load('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const fw=load('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=load('question-bank/manifest.json'),catalog=load('portal/learning-catalog.json');
function parseCSV(s){
 const out=[];let row=[],str='',quote=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quote){if(c==='"'){if(s[i+1]==='"'){str+='"';i++}else quote=false;}else str+=c;}
  else if(c==='"')quote=true;
  else if(c===','){row.push(str);str='';}
  else if(c==='\n'){row.push(str);out.push(row);row=[];str='';}
  else if(c!=='\r')str+=c;
 }
 assert.equal(quote,false);if(row.length||str){row.push(str);out.push(row)}
 return out;
}
const ids=['short:8.3','short:8.4'],codes=['P-11-C-12','P-11-C-08'];
assert.equal(pack.schema,'psn-grade11-unit08-v267-two-p2-original-short-teacher-physics-caveats-no-approved-solutions');
assert.equal(pack.version,'V267');
assert.equal(pack.provenances.originalNbfSha256,fw.originalTextbook.sha256);
assert.equal(pack.provenances.sourcePdfWasReopenedThisPR,false);
assert.equal(pack.provenances.independentSignedTeacherEvidenceProvided,false);
assert.equal(pack.provenances.originalPublisherStemsOrOptionsCopied,false);
assert.equal(pack.counts.originalShortQuestionsThisBatch,2);
assert.deepEqual(pack.counts.shortIds,ids);
assert.equal(pack.counts.originalCategoryP2Total,11);
assert.equal(pack.counts.otherP2OriginalsStillWithoutV267Draft,9);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P2-TEACHER-SCIENCE-OR-PRESENTATION'],11);
assert.equal(pack.counts.remainingP0OriginalPublisherSourceHolds,10);
assert.equal(pack.counts.historicalAlternativeDraftsUnapproved,14);
assert.equal(pack.counts.approvedOriginalStudentKeys,0);
assert.equal(pack.counts.signedIndependentHumanReviews,0);
assert.deepEqual(pack.items.map(x=>x.id),ids);
const official=new Map(fw.officialFramework.slos.map(x=>[x.printedCode,x]));
for(let i=0;i<2;i++){
 const item=pack.items[i],n=item.sourceNumber;
 const a=v249.entries.find(x=>x.id===ids[i]);
 const b=v264.items.find(x=>x.id===ids[i]);
 const c=v240.items.find(x=>x.sourceNumber===n);
 const slo=official.get(codes[i]);
 assert.ok(a&&b&&c&&slo);
 assert.equal(item.category,'short');
 assert.equal(n,['8.3','8.4'][i]);
 assert.deepEqual(item.publisherPrintedPages,[152]);
 assert.deepEqual(item.publisherPrintedPages,a.printedPages);
 assert.equal(item.exactOriginalSourceReview,a.priorReviewFile);
 assert.deepEqual(item.originalReviewFlag,a.priorSourceFlags);
 assert.equal(item.originalNoNewPublisherStemDefect,true);
 assert.equal(a.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(item.originalRequiredCompulsorySolutionQualification,true);
 assert.equal(a.compulsorySolutionQualification,true);
 assert.equal(c.amendmentMandatoryBeforeGradedUse,true);
 assert.equal(b.teacherQueue,'P2-TEACHER-SCIENCE-OR-PRESENTATION');
 assert.equal(item.v264Queue,b.teacherQueue);
 assert.equal(item.originalPublisherTextPreserved,true);
 assert.equal(item.originalPdfFreshlyReinspectedV267,false);
 assert.equal(item.originalStemTextReproduced,false);
 assert.equal(item.previouslyPublishedSolution,false);
 const p=item.authenticPrintedSloProvisional;
 assert.equal(p.code,codes[i]);
 assert.equal(p.shortDescription,slo.displayShortDescription);
 assert.equal(p.assessment,'Summative');
 assert.equal(p.officialCognitive,slo.cognitive);
 assert.equal(p.observedDemand,'Understanding');
 assert.equal(p.frameworkPdfPage,slo.frameworkPdfPage);
 assert.equal(p.itemDirectSloHumanCertified,false);
 assert.equal(p.possibleComplementaryCode,i===0?'P-11-C-11':null);
 assert.equal(p.complimentaryDoesNotAutomaticallyQualifyObservedDemand,true);
 const model=item.teacherOnlyScientificModel;
 assert.ok(model.corePhysics.length>150);
 assert.ok(model.exactMeaning.length>=5);
 assert.ok(model.exactMeaning.every(s=>s.length>50));
 assert.ok(model.conditionalEquation.length>=3);
 assert.ok(model.conceptualPitfalls.length>=4);
 assert.ok(model.teacherAnswerCondition.length>80);
 assert.equal(model.finalAnswerOrRubric,'NOT-APPROVED');
 for(const key of ['exactNbfStemAndSubparts','qualifiedScientificBoundaryAndSignReview','teacherDirectSummativeSloAndCognitiveReview','teacherApprovedSourceFaithfulRubric'])assert.equal(item.independentTeacherReview[key],'PENDING');
 for(const key of ['reviewer','reviewDate','sourceEvidence','approvedMarks'])assert.equal(item.independentTeacherReview[key],null);
 assert.equal(item.independentTeacherReview.studentAnswerRelease,'HOLD');
 assert.equal(item.release.notApprovedTeacherKey,true);
 assert.equal(item.release.noPublicAnswer,true);
 assert.equal(item.release.notScored,true);
 assert.equal(item.release.ownerPermission,'HOLD');
}
const isolated=pack.items[0].teacherOnlyScientificModel;
const heatwork=pack.items[1].teacherOnlyScientificModel;
assert.match(isolated.corePhysics,/total energy is conserved/);
assert.match(isolated.corePhysics,/temperature/);
assert.match(isolated.illustrativeThoughtExperiment.boundary,/no external shaft/);
assert.match(isolated.illustrativeThoughtExperiment.conservation,/E_total,final = E_total,initial/);
assert.match(isolated.illustrativeThoughtExperiment.whatItDoesNotShow,/no longer be isolated/);
assert.ok(isolated.conceptualPitfalls.some(x=>/isolated.*isothermal/.test(x)));
assert.ok(isolated.conceptualPitfalls.some(x=>/adiabatic/.test(x)));
assert.ok(isolated.conditionalEquation.some(x=>/ΔE_total,isolated = 0/.test(x)));
assert.match(heatwork.corePhysics,/ΔU = Q_in − W_by/);
assert.match(heatwork.corePhysics,/boundary/);
assert.match(heatwork.illustrativeThoughtExperiment.comparison,/rigid vessel/);
assert.match(heatwork.illustrativeThoughtExperiment.comparison,/insulated gas compressed/);
assert.ok(heatwork.conditionalEquation.some(x=>/Q_in = \+E; W_by = 0/.test(x)));
assert.ok(heatwork.conditionalEquation.some(x=>/Q_in = 0; W_by = −E/.test(x)));
assert.ok(heatwork.conceptualPitfalls.some(x=>/not properties stored/.test(x)));
const E=100;
assert.equal(E-0,E,'Synthetic thermal route for reasoning, not original source answer');
assert.equal(0-(-E),E,'Synthetic compression route, not original source answer');
assert.equal(pack.teacherWorksheet,'quality/unit08/unit08-v267-two-p2-original-short-human-teacher-review.csv');
const rows=parseCSV(csv);
assert.equal(rows.length,13);
assert.deepEqual(rows[0],['source_id','printed_page','framework_printed_slo','observed_cognitive','teacher_review_gate','evidence_or_question','review_status','reviewer_name','reviewed_date','actual_source_reference','teacher_science_findings','approved_original_source_rubric','owner_release_reference']);
const stages=['original_stem_exactness','physics_model_boundary','qualifier_required','authentic_summative_slo','source_faithful_marking_scheme','owner_scored_release'];
for(let i=0;i<2;i++){
 const group=rows.slice(1).filter(x=>x[0]===ids[i]);
 assert.equal(group.length,6);
 assert.deepEqual(group.map(x=>x[4]),stages);
 for(const row of group){
  assert.equal(row.length,13);
  assert.equal(row[1],'152');
  assert.equal(row[2],codes[i]);
  assert.equal(row[3],'Understanding');
  assert.ok(row[5].length>50);
  assert.equal(row[6],row[4]==='owner_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(7),['','','','','','']);
 }
}
const release=pack.publication;
for(const key of ['entireOriginalFiftyStillTeacherHeldForScoredUse','noOriginalTextOrOriginalAnswerChange','noTeacherApprovedMarkingSchemes','noTestBuilderImport','noStudentUIOrNavigationChange','noFirebaseOrAuthChange','noScoresChanged'])assert.equal(release[key],true);
assert.equal(release.unit7And8Status,'planned');
assert.equal(release.unit7And8AssessmentStatus,'not-published');
assert.equal(release.unit7And8QuestionBankCount,0);
assert.equal(release.protectedOriginalUnits1to6MCQCount,2250);
assert.equal(release.protectedResourceCount,59);
assert.equal(release.ownerPermission,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const live=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(live,[275,206,220,640,349,560]);
assert.equal(live.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const i of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===i);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const t of ['V267','8.3','8.4','P-11-C-12','P-11-C-08','isolated','isothermal','adiabatic','temperature','heat','work','10 academic','2 owner','2,250','59','V268'])assert.ok(guide.includes(t),'Guide missing '+t);
const forbidden=['approvedAnswerKey','approvedOptionLetter','teacherSigned','finalMarkingScheme','publishedStudentAnswer'];
const scan=x=>{if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){for(const k of forbidden)assert.equal(Object.hasOwn(x,k),false);Object.values(x).forEach(scan)}};
scan(pack);
console.log('V267 PASS: original Short8.3 isolated-boundary and Short8.4 Q/W path-dependent teacher-only qualification; 12 unsigned gates, all 50 source/keys held, 2250 pinned MCQs and 59 resources unchanged.');
