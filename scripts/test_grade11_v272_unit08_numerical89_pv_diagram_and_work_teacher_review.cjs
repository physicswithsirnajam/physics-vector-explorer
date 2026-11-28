#!/usr/bin/env node
'use strict';
// V272: original source Numerical8.9 both (a) signed isobaric work and (b) independent
// accessible teacher-only PV-area diagram. No human teacher key approval implied by CI.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(dir,p),'utf8');
const load=p=>JSON.parse(read(p));
const pkt=load('quality/unit08/unit08-v272-last-p2-original-numerical89-work-pv-teacher-review-no-key.json');
const csv=read('quality/unit08/unit08-v272-original-numerical89-eight-gate-human-teacher-review.csv');
const svg=read('quality/unit08/unit08-v272-proposed-numerical89-original-isobaric-pv-teacher-only.svg');
const guide=read('quality/unit08/unit08-v272-last-p2-original-numerical89-teacher-solution-and-pv-guide.md');
const prior=load('quality/unit08/unit08-v248-numerical07-09-source-qc-no-approved-answers.json');
const v249=load('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=load('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const fw=load('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v271=load('quality/unit08/unit08-v271-two-p2-comprehensive811-numerical81-science-no-keys.json');
const bank=load('question-bank/manifest.json'),catalog=load('portal/learning-catalog.json');
function parseCsv(s){
 const out=[];let cells=[],cell='',q=false;
 for(let i=0;i<s.length;i++){
  const ch=s[i];
  if(q){if(ch==='"'){if(s[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch;}
  else if(ch==='"')q=true;
  else if(ch===','){cells.push(cell);cell='';}
  else if(ch==='\n'){cells.push(cell);out.push(cells);cells=[];cell='';}
  else if(ch!=='\r')cell+=ch;
 }
 assert.equal(q,false,'Unclosed CSV quoted cell');
 if(cells.length||cell){cells.push(cell);out.push(cells)}
 return out;
}
function svgTag(id,tag){
 const m=svg.match(new RegExp('<('+tag+')\\b[^>]*\\bid="'+id+'"[^>]*>', 'u'));
 assert.ok(m,'Missing named '+tag+'#'+id);
 const attrs={};
 for(const a of m[0].matchAll(/([A-Za-z_:][A-Za-z0-9_:.-]*)="([^"]*)"/g))attrs[a[1]]=a[2];
 return attrs;
}
function num(attrs,key){assert.ok(Object.hasOwn(attrs,key),'Missing geometry '+key);const n=Number(attrs[key]);assert.ok(Number.isFinite(n));return n;}
assert.equal(pkt.schema,'psn-grade11-unit08-v272-last-p2-original-numerical89-work-and-pv-human-held');
assert.equal(pkt.version,'V272');
assert.equal(pkt.provenance.originalPublisherPdfSha256,fw.originalTextbook.sha256);
assert.equal(pkt.provenance.originalExercisePage,153);
assert.deepEqual(pkt.provenance.textbookDiscussionPages,[138,139,140]);
assert.equal(pkt.provenance.originalPdfFreshlyInspected,false);
assert.equal(pkt.provenance.publisherOriginalQuestionTextReproduced,false);
assert.equal(pkt.provenance.publisherOriginalFigureCopied,false);
assert.equal(pkt.provenance.independentTeacherFigureCertification,false);
const p2prior=v264.items.filter(x=>x.teacherQueue==='P2-TEACHER-SCIENCE-OR-PRESENTATION').map(x=>x.id);
const former=pkt.counts.priorP2Drafted;
assert.equal(former.length,10);
assert.deepEqual(former,[
 'short:8.3','short:8.4','short:8.6','short:8.11',
 'comprehensive:8.1','comprehensive:8.3','comprehensive:8.6','comprehensive:8.9',
 'comprehensive:8.11','numerical:8.1'
]);
assert.deepEqual(v271.counts.remainingOriginalP2Undrafted,['numerical:8.9']);
assert.equal(v271.counts.cumulativeOriginalP2Drafts,10);
assert.deepEqual(p2prior.filter(x=>!former.includes(x)),['numerical:8.9']);
assert.equal(new Set([...former,'numerical:8.9']).size,11);
assert.equal(pkt.counts.currentOriginalItem,'numerical:8.9');
assert.equal(pkt.counts.newOriginalP2Drafts,1);
assert.equal(pkt.counts.cumulativeP2PreliminaryDrafts,11);
assert.equal(pkt.counts.totalP2OriginalItems,11);
assert.equal(pkt.counts.p2StillWithoutPreliminaryDrafts,0);
assert.equal(pkt.counts.p3OriginalPreliminaryDrafts,8);
assert.equal(pkt.counts.originalNbfEndExercises,50);
assert.equal(pkt.counts.originalSourceLevelHeld,10);
assert.equal(pkt.counts.historicalIndependentAlternativeDraftsUnapproved,14);
assert.equal(pkt.counts.approvedOriginalTeacherMarkSchemes,0);
assert.equal(pkt.counts.humanSourceApprovedOriginalSloItems,0);
assert.equal(pkt.counts.originalStudentScoredPublished,0);
const orig=v249.entries.find(x=>x.id==='numerical:8.9');
const earlier=prior.items.find(x=>x.sourceNumber==='8.9');
const queue=v264.items.find(x=>x.id==='numerical:8.9');
const outcome=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-06');
assert.ok(orig&&earlier&&queue&&outcome);
const item=pkt.originalItem;
assert.equal(item.id,'numerical:8.9');
assert.equal(item.category,'numerical');
assert.equal(item.publisherPrintedNumber,'8.9');
assert.deepEqual(item.printedPages,[153]);
assert.deepEqual(item.printedPages,orig.printedPages);
assert.equal(item.previousSourceReview,orig.priorReviewFile);
assert.equal(item.previousSourceReview,'quality/unit08/unit08-v248-numerical07-09-source-qc-no-approved-answers.json');
assert.equal(item.originalTopic,orig.topic);
assert.equal(item.priorPublisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
assert.deepEqual(item.originalSourceFlags,['NUM-8.9']);
assert.equal(item.originalTeacherQueue,'P2-TEACHER-SCIENCE-OR-PRESENTATION');
assert.equal(item.originalSourceRequiresRepair,false);
assert.equal(item.originalQualifiedAnswerRequired,true);
assert.equal(item.originalPresentationCompleteness,orig.presentationCompletenessRequirement);
assert.match(item.originalPresentationCompleteness,/BOTH/);
assert.deepEqual(item.requiredSubparts,['a','b']);
assert.deepEqual(item.requiredSubparts,earlier.subparts);
assert.equal(item.originalPublisherAnswerOnlyForInternalComparison,earlier.printedAnswer);
assert.equal(item.originalPublisherAnswerOnlyForInternalComparison,'1.013 × 10^5 J');
assert.equal(earlier.teacherScienceApproval,'PENDING');
assert.equal(earlier.teacherSloApproval,'PENDING');
assert.equal(earlier.studentRelease,'HOLD');
assert.equal(earlier.approvedSolutionPublished,false);
assert.equal(orig.approvedAnswerOrMarkingScheme,false);
assert.equal(orig.studentRelease,'HOLD');
const sl=item.authenticPrintedSloProvisional;
assert.equal(sl.code,outcome.printedCode);
assert.equal(sl.description,outcome.displayShortDescription);
assert.equal(sl.assessment,'Summative');
assert.equal(sl.cognitive,'Application');
assert.equal(sl.observedOriginalCognitiveDemand,'Application');
assert.equal(sl.printedOfficialFrameworkPage,outcome.frameworkPdfPage);
assert.equal(sl.directSummativeMappingTeacherCertified,false);
const a=item.teacherOnlyReasoning.partA,b=item.teacherOnlyReasoning.partB;
assert.equal(a.inputFromSource.initialVolumeM3,earlier.printedGiven.initialVolumeCubicMetres);
assert.equal(a.inputFromSource.finalVolumeM3,earlier.printedGiven.finalVolumeCubicMetres);
assert.equal(a.inputFromSource.pressureDescription,'constant atmospheric pressure');
assert.equal(a.roundedStandardAtmospherePa,101300);
assert.equal(a.exactStandardAtmospherePa,101325);
assert.equal(a.deltaVolumeM3,1);
assert.equal(a.roundedSourceConditionalWorkJ,101300);
assert.equal(a.exactAtmosphereAlternativeJ,101325);
assert.match(a.formula,/W_by/);
assert.match(a.interpretation,/W_on=−W_by/);
assert.equal(a.signedSourceTeacherMarkScheme,'PENDING-NOT-APPROVED');
assert.equal(101300*(2-1),101300);
assert.equal(101325*(2-1),101325);
assert.equal(-101300,0-101300,'Work ON gas must carry opposite sign');
assert.equal(a.roundedSourceConditionalWorkJ,earlier.independentCheck.calculatedWorkByGasJoules);
assert.equal(a.exactAtmosphereAlternativeJ,earlier.independentCheck.usingExactAtmWorkJoules);
assert.equal(b.originallyRequested,earlier.printedGiven.subpartB);
assert.equal(b.independentTeacherOnlySvgPath,pkt.proposedSvgPath);
assert.equal(b.verticalAxis,'P (Pa)');
assert.equal(b.horizontalAxis,'V (m³)');
assert.equal(b.sourcePressureLinePa,101300);
assert.equal(b.volumeStartM3,1);
assert.equal(b.volumeEndM3,2);
assert.match(b.pressureSegment,/horizontal/);
assert.match(b.processArrow,/rightward/);
assert.match(b.positiveWorkArea,/rectangle/);
assert.equal(b.diagramHumanValidation,'PENDING');
assert.equal(b.accessibilityHumanValidation,'PENDING');
assert.equal(b.studentGraphicRelease,'HOLD');
assert.equal(b.originalFigureReproduced,false);
assert.match(b.dimensionalInterpretation,/joule/);
const checks=item.teacherOnlyReasoning.crossChecks;
for(const k of ['pressureConstant','volumeChangePositive','workByGasPositive','workOnGasNegative','firstLawNotNeededToEvaluatePdvWork','originalTwoSubpartsBothRequired','originalScientificSloRequiresHumanApproval','noSeparateApprovedPublicAnswer'])assert.equal(checks[k],true);
assert.ok(item.teacherOnlyReasoning.assumptions.length>=6);
assert.ok(item.teacherOnlyReasoning.assumptions.some(x=>/quasi-static/.test(x)));
const human=item.humanApprovalGates;
for(const key of [
'exactOriginalPublisherStemAndSubparts','independentWorkArithmeticPrecisionAndSign',
'pressureBoundaryWorkSignAndPrecision','independentDiagramGeometryArrowsAreaAndUnits',
'svgAccessibilityAndIndependentSourceProvenance','directAuthenticFBISESummativeAndCognitive',
'teacherSignedFullBothPartRubricAndFigure'])assert.equal(human[key],'PENDING');
for(const key of ['reviewer','reviewDate','sourceEvidence','approvedMarks'])assert.equal(human[key],null);
assert.equal(human.separateOwnerStudentScoredPermission,'HOLD');
assert.deepEqual(item.release,{
 teacherScienceCertified:false,approvedOriginalAnswerOrRubric:false,
 svgReviewedForStudentUse:false,scoredItemImported:false,ownerStudentPublication:'HOLD'
});
assert.equal(pkt.teacherReviewWorksheet,'quality/unit08/unit08-v272-original-numerical89-eight-gate-human-teacher-review.csv');
assert.equal(pkt.proposedSvgPath,'quality/unit08/unit08-v272-proposed-numerical89-original-isobaric-pv-teacher-only.svg');
const rows=parseCsv(csv);
assert.equal(rows.length,9,'Eight unsigned teacher gates + header');
assert.deepEqual(rows[0],[
 'original_item_id','original_required_part','publisher_page','printed_summative_slo','review_gate','teacher_action_and_evidence_required',
 'review_status','independent_teacher_name','review_date','exact_nbf_source_page_evidence','scientific_or_svg_findings',
 'approved_complete_both_part_rubric_marks','owner_scored_release_evidence'
]);
const expectedGates=[
 ['both','original_publisher_stem_both_parts'],
 ['a','independent_work_arithmetic'],
 ['a','pressure_process_and_work_sign'],
 ['b','diagram_physics_geometry'],
 ['b','independent_diagram_accessibility'],
 ['both','authentic_printed_summative_slo'],
 ['both','qualified_teacher_full_original_rubric'],
 ['both','separate_owner_student_release']
];
assert.deepEqual(rows.slice(1).map(x=>[x[1],x[4]]),expectedGates);
for(const [i,row] of rows.slice(1).entries()){
 assert.equal(row.length,13);
 assert.equal(row[0],'numerical:8.9');
 assert.equal(row[2],'153');
 assert.equal(row[3],'P-11-C-06');
 assert.ok(row[5].length>=95);
 assert.equal(row[6],i===7?'HOLD':'PENDING');
 assert.deepEqual(row.slice(7),['','','','','','']);
}
// SVG must be a genuine standalone, accessible independent 2D vector diagram, not a source figure copy.
assert.match(svg,/<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
assert.match(svg,/role="img" aria-labelledby="diagram-title diagram-desc"/);
assert.match(svg,/<title id="diagram-title">/);
assert.match(svg,/<desc id="diagram-desc">/);
assert.match(svg,/not copied from NBF/);
assert.match(svg,/teacher verification PENDING/i);
assert.match(svg,/V₁ = 1 m³/);
assert.match(svg,/V₂ = 2 m³/);
assert.match(svg,/P = 1\.013 × 10⁵ Pa \(constant\)/);
assert.match(svg,/\+1\.013 × 10⁵ J/);
assert.match(svg,/Positive work BY the gas/);
assert.match(svg,/Shaded area/);
assert.match(svg,/marker-end="url\(#arrow-process\)"/);
assert.equal(svg.includes('data:image'),false,'Do not embed copied publisher images');
const hAxis=svgTag('volume-axis','line'),vAxis=svgTag('pressure-axis','line');
const isobar=svgTag('process-isobar','line');
const initial=svgTag('initial-state','circle'),final=svgTag('final-state','circle');
const shaded=svgTag('positive-work-area','rect');
const initialBound=svgTag('initial-volume-boundary','line');
const finalBound=svgTag('final-volume-boundary','line');
const pg=svgTag('pressure-guide','line');
const workText=svgTag('work-value-label','text');
assert.equal(num(hAxis,'x1'),155);assert.equal(num(hAxis,'y1'),530);assert.equal(num(hAxis,'y2'),530);
assert.ok(num(hAxis,'x2')>num(final,'cx')+100);
assert.equal(num(vAxis,'x1'),155);assert.equal(num(vAxis,'x2'),155);
assert.equal(num(vAxis,'y1'),530);assert.ok(num(vAxis,'y2')<num(isobar,'y1'));
const x0=num(hAxis,'x1'),x1=num(initial,'cx'),x2=num(final,'cx'),pY=num(initial,'cy'),zeroY=num(hAxis,'y1');
assert.equal(x1-x0,320,'Volume 0→1 must use same graphic scale');
assert.equal(x2-x1,320,'Volume 1→2 must use same graphic scale');
assert.equal(pY,290);assert.equal(zeroY,530);
assert.equal(num(final,'cy'),pY);
assert.equal(num(isobar,'x1'),x1);assert.equal(num(isobar,'x2'),x2);
assert.equal(num(isobar,'y1'),pY);assert.equal(num(isobar,'y2'),pY);
assert.equal(isobar['marker-end'],'url(#arrow-process)');
assert.equal(num(shaded,'x'),x1);assert.equal(num(shaded,'y'),pY);
assert.equal(num(shaded,'width'),x2-x1);
assert.equal(num(shaded,'height'),zeroY-pY);
assert.equal(num(initialBound,'x1'),x1);
assert.equal(num(initialBound,'x2'),x1);
assert.equal(num(initialBound,'y1'),pY);assert.equal(num(initialBound,'y2'),zeroY);
assert.equal(num(finalBound,'x1'),x2);assert.equal(num(finalBound,'x2'),x2);
assert.equal(num(finalBound,'y1'),pY);assert.equal(num(finalBound,'y2'),zeroY);
assert.equal(num(pg,'x1'),x0);assert.equal(num(pg,'x2'),x1);
assert.equal(num(pg,'y1'),pY);assert.equal(num(pg,'y2'),pY);
assert.ok(num(workText,'x')>x1&&num(workText,'x')<x2);
assert.ok(num(workText,'y')>pY&&num(workText,'y')<zeroY);
assert.equal(num(svgTag('pressure-value-label','text'),'y'),218,'Avoid overlap with initial state label');
assert.match(svg,/W by gas = ∫ P dV/);
assert.match(svg,/work ON gas has opposite sign/);
for(const token of [
 'V272','Numerical 8.9','BOTH','P-11-C-06','Application','1.013 × 10⁵ J',
 'pressure','volume','SVG','P–V','seven academic','one owner','2,250','59','V273'
])assert.ok(guide.toLowerCase().includes(token.toLowerCase()),'Teacher guide missing '+token);
const guard=pkt.releaseGuards;
for(const k of ['allOriginal50StillScoredHeld','originalPublisherStemOrFigureUnaltered','independentSvgTeacherOnly','allSourceHeldTenRemainBlocked','allFourteenIndependentAlternativesUnapproved','noApprovedOriginalTeacherMarksOrKeys','noStudentTestBuilderImport','noStudentUiOrNavigationEdit','noFirebaseAuthRolesOrScoresEdit'])assert.equal(guard[k],true);
assert.equal(guard.grade11Units7and8,'planned');
assert.equal(guard.grade11Units7and8Assessments,'not-published');
assert.equal(guard.grade11Units7and8ScoredBankQuestions,0);
assert.equal(guard.pinnedGrade11Units1to6Mcqs,2250);
assert.equal(guard.pinnedCatalogResources,59);
assert.equal(guard.ownerScoredRelease,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const live=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(live,[275,206,220,640,349,560]);assert.equal(live.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const unit of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===unit);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
const forbidden=['approvedOriginalAnswerKey','teacherSignedRubric','studentLiveOriginalNumerical89','publishedOriginalSolution'];
function noForbidden(x){if(Array.isArray(x))return x.forEach(noForbidden);if(x&&typeof x==='object'){for(const name of forbidden)assert.equal(Object.hasOwn(x,name),false);Object.values(x).forEach(noForbidden)}}
noForbidden(pkt);
console.log('V272 PASS: last original P2 Numerical8.9 BOTH parts, sign/precision + independent labelled P–V 0,1,2 to scale and shaded positive ∫P dV; 8 unsigned gates, zero approved keys, 2250 pinned MCQs, 59 resources protected.');
