#!/usr/bin/env node
'use strict';
// V271 internal teacher science QA: never treat green CI as source-inspected human approved answers.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const model=json('quality/unit08/unit08-v271-two-p2-comprehensive811-numerical81-science-no-keys.json');
const csv=read('quality/unit08/unit08-v271-two-p2-originals-human-teacher-review.csv');
const guide=read('quality/unit08/unit08-v271-two-p2-originals-teacher-science-guide.md');
const v245=json('quality/unit08/unit08-v245-comprehensive09-11-review-no-answers.json');
const v246=json('quality/unit08/unit08-v246-numerical01-03-source-qc-no-approved-answers.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=json('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v270=json('quality/unit08/unit08-v270-two-p2-comprehensive86-89-teacher-science-no-keys.json');
const bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
function csvRows(s){
 const output=[];let row=[],str='',quote=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quote){if(c==='"'){if(s[i+1]==='"'){str+='"';i++}else quote=false;}else str+=c;}
  else if(c==='"')quote=true;
  else if(c===','){row.push(str);str='';}
  else if(c==='\n'){row.push(str);output.push(row);row=[];str='';}
  else if(c!=='\r')str+=c;
 }
 assert.equal(quote,false,'Invalid unclosed CSV quote');
 if(row.length||str){row.push(str);output.push(row)}
 return output;
}
const ids=['comprehensive:8.11','numerical:8.1'],codes=['P-11-C-19','P-11-C-03'],cognitive=['Understanding','Application'];
assert.equal(model.schema,'psn-grade11-unit08-v271-p2-comprehensive811-numerical81-teacher-reasoning-no-keys');
assert.equal(model.version,'V271');
assert.equal(model.provenance.originalPublisherTextbookSha256,v224.originalTextbook.sha256);
assert.equal(model.provenance.originalTextbookPdfNewlyViewed,false);
assert.equal(model.provenance.qualifiedHumanSourceApprovalReceived,false);
assert.equal(model.counts.newOriginalP2Count,2);
assert.deepEqual(model.counts.newOriginalIds,ids);
assert.deepEqual(model.counts.previouslyDraftedOriginalP2,[
 'short:8.3','short:8.4','short:8.6','short:8.11',
 'comprehensive:8.1','comprehensive:8.3','comprehensive:8.6','comprehensive:8.9']);
assert.deepEqual(v270.items.map(x=>x.id),['comprehensive:8.6','comprehensive:8.9']);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P2-TEACHER-SCIENCE-OR-PRESENTATION'],11);
const expectedP2=v264.items.filter(x=>x.teacherQueue==='P2-TEACHER-SCIENCE-OR-PRESENTATION').map(x=>x.id);
assert.equal(expectedP2.length,11);
assert.deepEqual(expectedP2.filter(x=>!model.counts.previouslyDraftedOriginalP2.includes(x)),[ids[0],ids[1],'numerical:8.9']);
assert.deepEqual(expectedP2.filter(x=>![...model.counts.previouslyDraftedOriginalP2,...ids].includes(x)),['numerical:8.9']);
assert.equal(model.counts.totalOriginalP2Queue,11);
assert.equal(model.counts.cumulativeOriginalP2Drafts,10);
assert.deepEqual(model.counts.remainingOriginalP2Undrafted,['numerical:8.9']);
assert.equal(model.counts.originalSourceLevelHolds,10);
assert.equal(model.counts.historicalIndependentAlternativesNotApproved,14);
assert.equal(model.counts.approvedOriginalTeacherMarkSchemes,0);
assert.equal(model.counts.ownerPublishedOriginalItems,0);
assert.deepEqual(model.items.map(x=>x.id),ids);
const slos=new Map(v224.officialFramework.slos.map(x=>[x.printedCode,x]));
for(const [index,item] of model.items.entries()){
 const original=v249.entries.find(x=>x.id===ids[index]);
 const earlier=(index===0?v245:v246).items.find(x=>x.sourceNumber===item.originalPrintedNumber);
 const readiness=v264.items.find(x=>x.id===ids[index]);
 const authentic=slos.get(codes[index]);
 assert.ok(original&&earlier&&readiness&&authentic,'Missing source record '+ids[index]);
 assert.equal(item.category,index===0?'comprehensive':'numerical');
 assert.equal(item.originalPrintedNumber,index===0?'8.11':'8.1');
 assert.deepEqual(item.printedExercisePages,[153]);
 assert.deepEqual(item.printedExercisePages,original.printedPages);
 assert.deepEqual(item.chapterBackgroundPages,earlier.sourceCoveragePages);
 assert.equal(item.topic,original.topic);
 assert.equal(item.priorReviewFile,original.priorReviewFile);
 const r=item.originalSourceStatus;
 assert.equal(r.originalStemUnmodified,true);
 assert.equal(r.originalPdfReopenedInV271,false);
 assert.equal(r.originalFullTextNotReproduced,true);
 assert.equal(r.previousPublisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(r.originalPublisherSourceRepairRequired,false);
 assert.equal(r.compulsoryQualifiedExplanation,true);
 assert.equal(r.compulsoryMappingAdjudication,false);
 assert.equal(r.sourceReason,original.sourceReasonReference);
 assert.deepEqual(r.sourceRiskFlags,original.priorSourceFlags);
 assert.deepEqual(r.sourcePassageRiskFlags,original.chapterSourcePassageIssues||[]);
 assert.equal(r.originalHumanStemAndAnyFigureCheck,'PENDING');
 assert.equal(r.readinessQueue,'P2-TEACHER-SCIENCE-OR-PRESENTATION');
 assert.equal(readiness.teacherQueue,r.readinessQueue);
 assert.equal(original.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(original.compulsorySolutionQualification,true);
 assert.equal(original.compulsorySloOrCognitiveAdjudication,false);
 assert.equal(original.approvedAnswerOrMarkingScheme,false);
 assert.equal(original.studentRelease,'HOLD');
 const p=item.authenticPrintedSloCandidate;
 assert.equal(p.code,authentic.printedCode);
 assert.equal(p.description,authentic.displayShortDescription);
 assert.equal(p.assessment,'Summative');
 assert.equal(p.cognitive,cognitive[index]);
 assert.equal(p.observedOriginalDemand,cognitive[index]);
 assert.equal(p.printedFrameworkPdfPage,authentic.frameworkPdfPage);
 assert.equal(p.independentDirectItemSloCertification,'PENDING');
 const s=item.teacherOnlyScientificDraft;
 assert.ok(s.primaryModel.length>140);
 assert.ok(s.teacherReasoning.length>=8);
 assert.ok(s.teacherReasoning.every(x=>x.length>90));
 assert.ok(s.physicsChecks.length>=6);
 assert.ok(s.compulsoryCautions.length>=7);
 assert.equal(s.originalTeacherAnswerOrMarkScheme,'NOT-APPROVED');
 const h=item.humanApprovalGates;
 for(const key of ['originalNbfStemAndSourceDiagram','independentScientificAccuracy','compulsoryQualifierAndNumericalAssumptions','authenticSummativeSloAndObservedCognitive','finalSourceFaithfulTeacherAnswerAndMarkScheme'])assert.equal(h[key],'PENDING');
 for(const key of ['reviewer','reviewDate','originalPageEvidence','approvedMarks'])assert.equal(h[key],null);
 assert.equal(h.ownerStudentScoredRelease,'HOLD');
 assert.deepEqual(item.scoredPublication,{scienceCertified:false,teacherMarkSchemeApproved:false,studentAnswerPublished:false,bankImported:false,ownerPermission:'HOLD'});
}
const entropy=model.items[0].teacherOnlyScientificDraft;
assert.equal(v245.items.find(x=>x.sourceNumber==='8.11').compulsoryExplanationBeforeAssessedUse,true);
assert.equal(entropy.originalFigureInspection,'HOLD-PENDING-HUMAN');
assert.match(entropy.primaryModel,/exergy/);
assert.ok(entropy.teacherReasoning.some(x=>/reversible isothermal expansion/.test(x)));
assert.ok(entropy.teacherReasoning.some(x=>/Figure 8.20/.test(x)));
assert.ok(entropy.compulsoryCautions.some(x=>/ΔS_sys ≥ 0/.test(x)));
assert.ok(entropy.physicsChecks.some(x=>/S_gen = 0 for a reversible/.test(x)));
const R=8.314462618,n=1,ratio=2,sgen=3;
assert.ok(n*R*Math.log(ratio)>0,'Reversible isothermal ideal-gas expansion has positive GAS entropy, even when S_gen=0');
assert.equal((sgen-2*sgen)+2*sgen,sgen,'An isolated whole entropy increase with a cooling subsystem');
assert.equal(sgen>0,true);
const gas=model.items[1].teacherOnlyScientificDraft;
const priorGas=v246.items.find(x=>x.sourceNumber==='8.1');
assert.equal(priorGas.compulsoryAssumptionsBeforeApprovedSolution,true);
assert.equal(priorGas.printedGiven.radius,'10 cm');
assert.equal(priorGas.printedGiven.pressure,'180 kPa');
assert.equal(priorGas.printedGiven.temperature,'room temperature (not numerically fixed)');
assert.equal(gas.originalFigureInspection,'NOT-REQUIRED-FOR-THIS-ITEM');
assert.equal(gas.physicalDataFromPriorSourceReview.originalPressureAbsoluteOrGaugeNotSpecified,true);
assert.equal(gas.physicalDataFromPriorSourceReview.originalTemperatureNumericalNotSpecified,true);
assert.equal(gas.physicalDataFromPriorSourceReview.originalPublisherPrintedAnswerForInternalComparisonOnly,priorGas.printedAnswer);
const original=gas.physicalDataFromPriorSourceReview;
assert.equal(original.convertedRadiusM,0.1);
assert.equal(original.statedPressurePa,180000);
assert.equal(original.R_J_per_molK,8.314462618);
assert.equal(original.illustrativeAbsoluteKelvin,300);
const V=4*Math.PI*0.1**3/3;
const mole300=180000*V/(R*300);
assert.ok(Math.abs(original.volumeM3-V)<1e-14);
assert.ok(Math.abs(original.illustrativeMolesUnderAbsolutePressure-mole300)<1e-12);
assert.ok(Math.abs(mole300-0.3022774)<1e-5);
assert.ok(Math.abs(Math.round(mole300*10)/10-0.3)<1e-12);
const lowT=180000*V/(R*original.alternateTemperatureLowK);
const highT=180000*V/(R*original.alternateTemperatureHighK);
assert.ok(lowT>mole300&&highT<mole300);
assert.ok((180000+101325)*V/(R*300)>mole300,'Gauge interpretation changes answer');
assert.ok(gas.compulsoryCautions.some(x=>/gauge-pressure/.test(x)));
assert.ok(gas.compulsoryCautions.some(x=>/not a single precise Kelvin/.test(x)));
const rows=csvRows(csv);
assert.equal(rows.length,13);
assert.deepEqual(rows[0],['original_item_id','original_category','publisher_exercise_page','authentic_printed_slo','original_observed_cognitive','review_gate','independent_human_review_instruction','status','reviewer_name','review_date','original_textbook_figure_or_stem_evidence','independent_physics_and_slo_findings','source_faithful_final_solution_rubric_marks','owner_publication_authorization']);
const gates=['exact_publisher_stem_and_visuals','independent_science_validation','compulsory_source_qualifications','authentic_direct_summative_slo','teacher_original_answer_rubric','owner_scored_release'];
for(const [index,id] of ids.entries()){
 const set=rows.slice(1).filter(x=>x[0]===id);
 assert.equal(set.length,6);
 assert.deepEqual(set.map(x=>x[5]),gates);
 for(const line of set){
  assert.equal(line.length,14);
  assert.equal(line[1],index===0?'comprehensive':'numerical');
  assert.equal(line[2],'153');
  assert.equal(line[3],codes[index]);
  assert.equal(line[4],cognitive[index]);
  assert.ok(line[6].length>80);
  assert.equal(line[7],line[5]==='owner_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(line.slice(8),['','','','','','']);
 }
}
assert.equal(model.humanReviewWorksheet,'quality/unit08/unit08-v271-two-p2-originals-human-teacher-review.csv');
const guard=model.release;
for(const field of ['allFiftyOriginalsNotScored','originalSourceTextUnmodified','noApprovedTeacherAnswersOrMarks','noStudentBankImport','noStudentUiOrNavigationChange','noFirebaseRulesAuthRolesMutation','noStudentRecordOrScoreChange'])assert.equal(guard[field],true);
assert.equal(guard.unit7And8LearningStatus,'planned');
assert.equal(guard.unit7And8AssessmentStatus,'not-published');
assert.equal(guard.unit7And8ScoredBankCount,0);
assert.equal(guard.previousPinnedUnits1To6McqCount,2250);
assert.equal(guard.protectedPortalResourceCount,59);
assert.equal(guard.ownerDecision,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const counts=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){
 const x=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===unit);
 assert.equal(x.status,'planned');
 assert.equal(x.assessmentStatus,'not-published');
 assert.equal(x.questionBankCount,0);
 assert.deepEqual(x.resourceIds,[]);
}
for(const token of ['V271','Comprehensive 8.11','Numerical 8.1','P-11-C-19','P-11-C-03','Kelvin','entropy','exergy','Figure 8.20','0.3 mol','10 academic checks','2 owner','2,250','59','V272'])assert.ok(guide.includes(token),'Missing teacher guide evidence '+token);
const forbidden=['teacherApprovedOriginalAnswer','signedApprovedMarkingScheme','ownerApprovedScoredKey','publishedAnswer'];
const scan=o=>{if(Array.isArray(o))return o.forEach(scan);if(o&&typeof o==='object'){for(const k of forbidden)assert.equal(Object.hasOwn(o,k),false);Object.values(o).forEach(scan);}};
scan(model);
console.log('V271 PASS: original Comprehensive8.11 entropy/exergy boundary and Figure8.20 hold; Numerical8.1 original sphere/room-T/gauge-P source-qualified conditional check; 10/11 P2 teacher drafts, 12 unsigned gates, pinned 2250 MCQs + 59 resources.');
