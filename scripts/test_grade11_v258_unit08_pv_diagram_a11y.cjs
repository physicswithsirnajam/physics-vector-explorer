#!/usr/bin/env node
'use strict';
/* V258: Source SVG geometry, mobile scaling & accessible teacher-only preview, no scored release. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const d=json('quality/unit08/unit08-v258-pv-diagram-geometry-accessibility-review.json');
const guide=read('quality/unit08/unit08-v258-pv-diagrams-teacher-audit.md');
const html=read('quality/unit08/unit08-v258-pv-diagram-teacher-preview.html.template');
const v257=json('quality/unit08/unit08-v257-five-direct-provisional-mcq-second-review-evidence-no-keys.json');
const v256=json('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const v252=json('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
const v254=json('quality/unit08/unit08-v254-two-independent-isothermal-and-state-mcq-candidates-no-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const catalog=json('portal/learning-catalog.json'),bank=json('question-bank/manifest.json');
const close=(v,w,tol=0.00001,what='value')=>assert.ok(Number.isFinite(v)&&Math.abs(v-w)<=tol,what+': '+v+' not '+w);
const contrastColorOnWhite=h=>{
 const channels=h.match(/\w\w/g).map(x=>parseInt(x,16)/255);
 const L=channels.map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);
 const luminance=0.2126*L[0]+0.7152*L[1]+0.0722*L[2];
 return 1.05/(0.05+luminance);
};
assert.equal(d.schema,'psn-grade11-unit08-v258-original-pv-figure-mobile-a11y-review');
assert.equal(d.version,'V258');
assert.match(d.status,/HUMAN-VISUAL-APPROVAL-PENDING/);
assert.equal(d.source.originalPublisherSourceSha256,fw.originalTextbook.sha256);
assert.equal(d.source.originalSVGsChanged,false);
assert.deepEqual(d.scope.targets,['mcq:9','mcq:14']);
assert.equal(d.scope.reviewedDiagrams,2);
assert.deepEqual(d.scope.humanViewportsRequestedCssPixels,[360,390,960,1280]);
assert.equal(d.scope.mobileBrowserKeyboardAndScreenreaderInspection,'PENDING-HUMAN');
assert.equal(d.scope.imagesPublishedToStudents,false);
assert.equal(d.findings.length,2);
assert.deepEqual(d.findings.map(f=>f.sourceReviewId),['mcq:9','mcq:14']);
assert.equal(d.preview.teacherOnlyHtml,'quality/unit08/unit08-v258-pv-diagram-teacher-preview.html.template');
assert.deepEqual(d.preview.screenshotArtifactWidths,[360,390,960,1280]);
assert.equal(d.preview.actualScreenReaderTesting,'PENDING-HUMAN');
assert.equal(d.preview.actualBrowserViewportTesting,'PENDING-HUMAN');
const x=d.findings[0],y=d.findings[1];
for(const entry of d.findings){
 const prior=v257.items.find(r=>r.originalReviewId===entry.sourceReviewId);
 const v256row=v256.items.find(r=>r.sourceReviewId===entry.sourceReviewId);
 const hold=v250.sourceHolds.find(r=>r.id===entry.sourceReviewId);
 assert.ok(prior&&v256row&&hold,'Linked, original source-held diagram required');
 assert.equal(v256row.assessment.alignmentClassification,'DIRECT-PROVISIONAL');
 assert.equal(hold.asPrintedScoredEligibility,'BLOCKED');
 assert.equal(entry.candidateId,prior.candidateId);
 assert.equal(entry.figurePath,prior.figureReview.path);
 assert.equal(entry.accessibleSvgMetadata.role,'img');
 assert.equal(entry.accessibleSvgMetadata.ariaLabelledBy,'title desc');
 assert.equal(entry.accessibleSvgMetadata.svgTitlePresent,true);
 assert.equal(entry.accessibleSvgMetadata.svgDescPresent,true);
 assert.equal(entry.accessibleSvgMetadata.independent,true);
 assert.equal(entry.humanVisualAssessment,'PENDING');
 assert.equal(entry.humanScreenreaderAssessment,'PENDING');
 assert.equal(entry.studentScoredFigureRelease,'BLOCKED');
 assert.equal(entry.geometry.graphVisualApproval,'PENDING-HUMAN');
 assert.ok(entry.requiredTeacherActions.length>=4);
 assert.match(entry.mobileReadability,/FAIL-IF-ENTIRE-960PX-FIGURE-SHRUNK-TO-360\/390/);
 const svg=read(entry.figurePath);
 assert.match(svg,/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
 assert.match(svg,/role="img" aria-labelledby="title desc"/);
 assert.match(svg,/<title id="title">/);
 assert.match(svg,/<desc id="desc">/);
 assert.match(svg,/<\/svg>\s*$/);
 assert.ok(!/<script\b|<foreignObject\b|<image[^>]*href="http/i.test(svg),'No remote/script content in teacher review figures');
 assert.match(svg,/P \(Pa\)/);
 assert.match(svg,/V \(m³\)/);
 const [zeroX,zeroY,vw,vh]=entry.intendedViewBox;
 assert.equal(zeroX,0);assert.equal(zeroY,0);assert.equal(vw,960);
 assert.match(svg,new RegExp('viewBox="0 0 960 '+vh+'"'));
 assert.ok(entry.nativeSmallestAnnotationFontPx>=13);
 close(entry.nativeSmallestFontAtWidth360Px,entry.nativeSmallestAnnotationFontPx*360/960,1e-8,'mobile-360 scaled font');
 close(entry.nativeSmallestFontAtWidth390Px,entry.nativeSmallestAnnotationFontPx*390/960,1e-8,'mobile-390 scaled font');
 assert.ok(entry.nativeSmallestFontAtWidth360Px<6);
 assert.equal(entry.accessibleTextEquivalent.rows.length,entry.sourceReviewId==='mcq:9'?3:2);
 assert.match(html,new RegExp('src="figures/'+path.basename(entry.figurePath)+'"'));
 assert.match(html,new RegExp('href="figures/'+path.basename(entry.figurePath)+'"'));
 assert.equal(html.includes('width="960"'),true);
}
assert.deepEqual(x.intendedViewBox,[0,0,960,560]);
const paths=v252.candidates.find(c=>c.candidateId===x.candidateId);
assert.ok(paths);
assert.equal(paths.originalFigure.path,x.figurePath);
assert.equal(x.physicalData.commonDeltaVCubicMetres,2);
const f1=read(x.figurePath);
for(const p of ['M130 440 H855','M130 440 V94','M340 350 H740','M340 260 H740','M340 170 H740','M340 100 V440 M540 100 V440 M740 100 V440','marker-end="url(#path-i-arrow)"','marker-end="url(#path-ii-arrow)"','marker-end="url(#path-iii-arrow)"']){
 assert.ok(f1.includes(p),'Original SVG V252 path/marker absent '+p);
}
const g=x.geometry;
assert.equal(g.axisOriginPixels.x,130);
assert.equal(g.axisOriginPixels.y,440);
assert.deepEqual(g.xPositionsPixels,{v1:340,v2:540,v3:740});
close(g.horizontalScalePxPerCubicMetreBetweenLabeledOneTwoThree,g.xPositionsPixels.v2-g.xPositionsPixels.v1);
close(g.horizontalScalePxPerCubicMetreBetweenLabeledOneTwoThree,g.xPositionsPixels.v3-g.xPositionsPixels.v2);
close(g.xAxisOriginImpliedByLabeledOneTwoThreePx,g.xPositionsPixels.v1-g.horizontalScalePxPerCubicMetreBetweenLabeledOneTwoThree);
close(g.axisVsLinearImpliedZeroDiscrepancyPixels,Math.abs(g.axisOriginPixels.x-g.xAxisOriginImpliedByLabeledOneTwoThreePx));
assert.equal(g.axisVsLinearImpliedZeroDiscrepancyPixels,10);
assert.match(g.consequence,/correct geometrical zero alignment/);
assert.equal(x.humanGeometryCorrection,'PENDING');
assert.deepEqual(g.yPositionsPixels,{zero:440,p100000:350,p200000:260,p300000:170});
const pVals=[100000,200000,300000];
for(const [i,name] of ['I','II','III'].entries()){
 assert.equal(x.physicalData.pressurePascalsByPath[name],pVals[i]);
 assert.equal(x.physicalData.expectedPositiveWorkByJoules[name],pVals[i]*2);
 assert.equal(paths.scienceModel.workByJoules[name],pVals[i]*2);
 const alt=x.accessibleTextEquivalent.rows[i];
 assert.equal(alt.path,name);
 assert.equal(alt.pressurePascals,pVals[i]);
 assert.equal(alt.workByJoules,pVals[i]*2);
}
for(const [k,color] of Object.entries({pathI:'#427ab2',pathII:'#2c887f',pathIII:'#995aa0',axis:'#26394c',footnote:'#64748b'}))
 close(x.colorOnWhiteContrastRatios[k],contrastColorOnWhite(color),0.01,'source contrast '+k);
assert.ok(x.colorOnWhiteContrastRatios.pathII>3 && x.colorOnWhiteContrastRatios.pathII<4.5);
assert.equal(x.nativeSmallestAnnotationFontPx,13);
assert.deepEqual(y.intendedViewBox,[0,0,960,600]);
const f2=read(y.figurePath),isothermal=v254.candidates.find(c=>c.candidateId===y.candidateId);
assert.ok(isothermal);
assert.equal(isothermal.originalIndependentDiagram.path,y.figurePath);
for(const part of ['M380.00 160.00','L630.00 310.00','marker-end="url(#motion)"','PV = constant','T = constant (ideal gas)']){
 assert.ok(f2.includes(part),'Isothermal original SVG missing '+part);
}
const a=y.geometry.pointA,b=y.geometry.pointB;
assert.deepEqual(a,{x:380,y:160});assert.deepEqual(b,{x:630,y:310});
assert.equal(y.geometry.axisOriginPixels.x,130);
assert.equal(y.geometry.axisOriginPixels.y,460);
close((b.x-a.x)/(2-1),y.geometry.xScalePxPerCubicMetre);
close(b.y-a.y,y.geometry.yScalePixelsFor200000Pascals);
const gas=y.physicalData;
assert.equal(gas.fixedAmountIdealGas,true);
close(gas.initial.vCubicMetres*gas.initial.pPascals,gas.pvConstantPascalCubicMetres);
close(gas.final.vCubicMetres*gas.final.pPascals,gas.pvConstantPascalCubicMetres);
close(isothermal.physics.initial.volumeCubicMetres,gas.initial.vCubicMetres);
close(isothermal.physics.final.pressurePascals,gas.final.pPascals);
assert.equal(gas.inferredDeltaInternalEnergyJoules,0);
assert.equal(gas.firstLawHeatIntoEqualsWorkBy,true);
for(const [k,color] of Object.entries({mainCurve:'#1e6285',expansionArrow:'#b68a38',title:'#172f50'}))
 close(y.colorOnWhiteContrastRatios[k],contrastColorOnWhite(color),0.01,'source contrast '+k);
assert.ok(y.colorOnWhiteContrastRatios.expansionArrow>=3);
assert.equal(y.nativeSmallestAnnotationFontPx,14);
for(const [i,c] of ['A','B'].entries()){
 const r=y.accessibleTextEquivalent.rows[i];
 assert.equal(r.point,c);
 assert.equal(r.productPaCubicMetres,gas.pvConstantPascalCubicMetres);
}
// Teacher-only preview: allow native 960px horizontal pan and text equivalents; no remote fetch or scripted control.
assert.match(html,/<!doctype html>/i);
assert.match(html,/<html lang="en">/);
assert.match(html,/<meta name="viewport" content="width=device-width, initial-scale=1">/);
assert.match(html,/overflow-x:\s*auto/);
assert.match(html,/min-width:\s*960px/);
assert.match(html,/max-width:\s*none/);
assert.equal((html.match(/class="diagram-scroll"/g)||[]).length,2);
assert.equal((html.match(/tabindex="0"/g)||[]).length,2);
assert.equal((html.match(/role="region"/g)||[]).length,2);
assert.equal((html.match(/class="data-table"/g)||[]).length,2);
assert.equal((html.match(/<caption>/g)||[]).length,2);
assert.equal((html.match(/<th scope="row">/g)||[]).length,5);
assert.equal((html.match(/<th scope="col">/g)||[]).length,7);
assert.equal((html.match(/<img\s/g)||[]).length,2);
assert.equal((html.match(/ alt="/g)||[]).length,2);
assert.ok(!/<script\b|<iframe\b|https?:\/\/|fetch\(/i.test(html),'Review HTML must be static and offline');
assert.match(html,/Teacher preview, NOT a student test/);
assert.match(html,/10-pixel origin discrepancy/);
assert.match(html,/screen reader/i);
assert.match(html,/student test/i);
for(const term of ['V258','10 pixels','360px','390px','960px','1280px','PENDING','2250','2,250','59','CairoSVG']){
 if(term==='2250')continue;
 assert.ok(guide.toLowerCase().includes(term.toLowerCase()),'Teacher guide missing '+term);
}
assert.equal(d.signoffs.teacherGraphicCorrectness,'PENDING');
assert.equal(d.signoffs.teacherMathAndPhysics,'PENDING');
assert.equal(d.signoffs.independentHumanVisualReview,'PENDING');
assert.equal(d.signoffs.keyboardAndTouchBrowserInspection,'PENDING');
assert.equal(d.signoffs.screenReaderAccessInspection,'PENDING');
assert.equal(d.signoffs.studentPublicationPermission,'HOLD');
assert.equal(d.releaseGate.approvedKeys,0);
assert.equal(d.releaseGate.studentPublishedFigures,0);
assert.equal(d.releaseGate.studentFacingPageChanges,false);
assert.equal(d.releaseGate.unit7And8QuestionBankCount,0);
assert.equal(d.releaseGate.units7And8AssessmentStatus,'not-published');
assert.equal(d.releaseGate.pinnedUnits1To6Mcqs,2250);
assert.equal(d.releaseGate.catalogueResources,59);
assert.equal(d.releaseGate.firebaseOrTeacherRolesChanged,false);
assert.equal(d.releaseGate.studentResultsChanged,false);
assert.equal(d.releaseGate.allPriorTenSourceHoldsPreserved,true);
assert.equal(d.releaseGate.originalPublisherItems9And14Scored,'BLOCKED');
assert.equal(d.releaseGate.independentCandidates9And14Scored,'BLOCKED');
assert.equal(v250.sourceHolds.length,10);
for(const u of [7,8]){
 const x=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===u);
 assert.equal(x.status,'planned');assert.equal(x.questionBankCount,0);
 assert.equal(x.assessmentStatus,'not-published');assert.deepEqual(x.resourceIds,[]);
}
const pinned=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(pinned,[275,206,220,640,349,560]);
assert.equal(pinned.reduce((s,n)=>s+n,0),2250);
assert.equal(catalog.resources.length,59);
console.log('V258 PASS: unchanged two original SVGs; verified P–V points and the 10px zero-offset flag; source colors/contrast and tiny 360/390 shrink risk; teacher-only native-size horizontal-pan and data tables; all student/scoring approvals still blocked.');
