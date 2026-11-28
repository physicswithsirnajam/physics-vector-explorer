#!/usr/bin/env node
'use strict';
/* V259 source-preserving P–V axis alignment: no teacher approval, no answer key, no scored bank. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const d=json('quality/unit08/unit08-v259-mcq09-proposed-axis-zero-correction-review.json');
const note=read('quality/unit08/unit08-v259-mcq09-axis-correction-teacher-review.md');
const html=read('quality/unit08/unit08-v259-mcq09-before-after-teacher-preview.html.template');
const v258=json('quality/unit08/unit08-v258-pv-diagram-geometry-accessibility-review.json');
const v257=json('quality/unit08/unit08-v257-five-direct-provisional-mcq-second-review-evidence-no-keys.json');
const v256=json('quality/unit08/unit08-v256-ten-candidate-teacher-adjudication-matrix-no-approval.json');
const v252=json('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const fw=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
const close=(v,target,tol=1e-8,label='value')=>assert.ok(Number.isFinite(v)&&Math.abs(v-target)<=tol,label+': '+v+' vs '+target);
const sourcePath='quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg';
const newPath='quality/unit08/figures/unit08-v259-proposed-corrected-three-isobaric-paths-review.svg';
const templatePath='quality/unit08/unit08-v259-mcq09-before-after-teacher-preview.html.template';
assert.equal(d.version,'V259');
assert.equal(d.schema,'psn-grade11-unit08-v259-mcq09-proposed-axis-zero-correction');
assert.equal(d.status,'PROPOSED-NOT-HUMAN-APPROVED');
assert.equal(d.basis.sourceDiagram,sourcePath);
assert.equal(d.basis.newCorrectedVariant,newPath);
assert.equal(d.basis.originalPdfSha256,fw.originalTextbook.sha256);
assert.equal(d.basis.ownerOriginalPublisherImageNeverCopied,true);
assert.equal(d.scope.originalSourceReviewId,'mcq:9');
assert.equal(d.scope.candidateId,'U08-V252-PV-MAX-WORK-01');
for(const k of ['independentlyAuthoredOriginalPreserved','originalSVGUnmodified','publisherOriginalUnmodified','studentReferenceNotRepointed','noTeacherKeyOrScoredBankChange'])assert.equal(d.scope[k],true);
const orig=read(sourcePath),candidate=read(newPath);
const sourceReview=v258.findings.find(x=>x.sourceReviewId==='mcq:9');
assert.ok(sourceReview);
assert.equal(sourceReview.figurePath,sourcePath);
assert.equal(sourceReview.geometry.axisOriginPixels.x,130);
assert.equal(sourceReview.geometry.xAxisOriginImpliedByLabeledOneTwoThreePx,140);
assert.equal(sourceReview.geometry.axisVsLinearImpliedZeroDiscrepancyPixels,10);
assert.equal(v257.items.find(x=>x.originalReviewId==='mcq:9').figureReview.path,sourcePath);
assert.equal(v256.items.find(x=>x.sourceReviewId==='mcq:9').assessment.alignmentClassification,'DIRECT-PROVISIONAL');
assert.equal(v250.sourceHolds.find(x=>x.id==='mcq:9').asPrintedScoredEligibility,'BLOCKED');
const base=v252.candidates.find(x=>x.candidateId===d.scope.candidateId);
assert.ok(base);
assert.equal(base.originalFigure.path,sourcePath);
assert.equal(base.release.studentRelease,'HOLD');
assert.match(orig,/M130 440 H855/);
assert.match(orig,/M130 440 V94/);
assert.match(orig,/M130 170 H811 M130 260 H811 M130 350 H811/);
assert.match(orig,/M122 350 h8 M122 260 h8 M122 170 h8/);
assert.match(orig,/<text x="120" y="470">0<\/text>/);
const edits=[
['<title id="title">Three constant-pressure gas expansions on an original pressure–volume diagram</title>','<title id="title">V259 proposed corrected volume-axis zero: three separate isobaric gas expansions</title>'],
['This is an independently authored teacher-review diagram, not a textbook reproduction.','This is an independently authored V259 coordinate-corrected teacher-review variant, not a textbook reproduction.'],
['M130 170 H811 M130 260 H811 M130 350 H811','M140 170 H811 M140 260 H811 M140 350 H811'],
['M130 440 H855','M140 440 H855'],
['M130 440 V94','M140 440 V94'],
['M122 350 h8 M122 260 h8 M122 170 h8','M132 350 h8 M132 260 h8 M132 170 h8'],
['<text x="120" y="470">0</text>','<text x="133" y="470">0</text>'],
['Original diagram for internal teacher QC • Not copied from the NBF textbook • Not approved for scored use','V259 proposed corrected axis variant • Original V252 preserved • Not approved for scored use']
];
let expected=orig;
for(const [from,to] of edits){
 assert.ok(expected.includes(from),'Original anchor missing: '+from);
 assert.equal(expected.split(from).length,2,'Must only transform original single anchor: '+from);
 expected=expected.replace(from,to);
}
assert.equal(candidate,expected,'V259 candidate must be exactly the eight allowed source-preserving SVG changes, no other plot/text mutations');
assert.match(candidate,/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
assert.match(candidate,/viewBox="0 0 960 560"/);
assert.match(candidate,/role="img" aria-labelledby="title desc"/);
assert.match(candidate,/<title id="title">/);
assert.match(candidate,/<desc id="desc">/);
assert.ok(!/<script\b|<foreignObject\b|<image[^>]*href="http/i.test(candidate));
assert.match(candidate,/M140 440 H855/);
assert.match(candidate,/M140 440 V94/);
assert.match(candidate,/M140 170 H811 M140 260 H811 M140 350 H811/);
assert.match(candidate,/M132 350 h8 M132 260 h8 M132 170 h8/);
assert.match(candidate,/<text x="133" y="470">0<\/text>/);
for(const str of [
'M340 350 H740','M340 260 H740','M340 170 H740',
'M340 100 V440 M540 100 V440 M740 100 V440',
'marker-end="url(#path-i-arrow)"','marker-end="url(#path-ii-arrow)"','marker-end="url(#path-iii-arrow)"',
'P (Pa)','V (m³)','100,000','200,000','300,000'
])assert.ok(candidate.includes(str),'Required unmodified plot value or marker missing: '+str);
assert.equal(d.issue.originalAxisZeroSvgPixelX,130);
assert.equal(d.issue.xPixelsPerCubicMetre,200);
assert.equal(d.issue.impliedCorrectAxisZeroX,140);
assert.equal(d.issue.previousDiscrepancyPixels,10);
assert.equal(d.issue.correctedAxisZeroSvgPixelX,140);
assert.equal(d.issue.correctedDiscrepancyPixels,0);
close(d.issue.originalXTickPositions.v2-d.issue.originalXTickPositions.v1,200);
close(d.issue.originalXTickPositions.v3-d.issue.originalXTickPositions.v2,200);
close(d.issue.originalXTickPositions.v1-200,d.issue.correctedAxisZeroSvgPixelX);
close(d.issue.originalXTickPositions.v1-200-d.issue.originalAxisZeroSvgPixelX,10);
const vol=d.candidateGraph.volumeAxis,pressure=d.candidateGraph.pressureAxis;
assert.equal(vol.zeroX,140);
assert.deepEqual(vol.ticksPixels,{v1:340,v2:540,v3:740});
close(vol.pixelsPerCubicMetre,200);
assert.equal(pressure.zeroY,440);
assert.deepEqual(pressure.ticksY,{p100000:350,p200000:260,p300000:170});
assert.equal(d.candidateGraph.paths.length,3);
for(const [i,label] of ['I','II','III'].entries()){
 const p=d.candidateGraph.paths[i];
 const press=(i+1)*100000;
 assert.equal(p.label,label);
 assert.equal(p.pressurePa,press);
 assert.equal(p.y,350-i*90);
 assert.equal(p.startX,340);
 assert.equal(p.endX,740);
 assert.equal(p.volumeStartCubicMetres,1);
 assert.equal(p.volumeEndCubicMetres,3);
 close(p.workByGasJoules,press*(p.volumeEndCubicMetres-p.volumeStartCubicMetres));
 assert.equal(p.workByGasJoules,base.scienceModel.workByJoules[label]);
}
const sl=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-06');
assert.ok(sl);
assert.equal(sl.assessment,'Summative');
assert.equal(sl.cognitive,'Application');
assert.equal(d.candidateGraph.candidatesPrintedSlo,sl.printedCode);
assert.equal(d.candidateGraph.printedSloType,'Summative');
assert.equal(d.candidateGraph.printedCognitive,'Application');
assert.equal(d.candidateGraph.directTeacherSloAuthorization,'PENDING');
// HTML is only an offline source template, not a new .html public site route.
assert.equal(d.accessibility.htmlTemplate,templatePath);
assert.equal(d.accessibility.reviewArtifactName,'grade11-unit08-v259-mcq09-axis-comparison');
assert.equal(d.accessibility.visualComparisonRasterCount,8);
assert.deepEqual(d.accessibility.screenshotWidthsPx,[360,390,960,1280]);
assert.equal(d.accessibility.nativeWidthScrollWithoutReducingLabels,true);
assert.equal(d.accessibility.figureIsNotPublicAndNotScored,true);
assert.match(html,/<!doctype html>/i);
assert.match(html,/<html lang="en">/);
assert.match(html,/overflow-x:\s*auto/);
assert.match(html,/min-width:\s*960px/);
assert.equal((html.match(/class="diagram-scroll"/g)||[]).length,2);
assert.equal((html.match(/tabindex="0"/g)||[]).length,2);
assert.equal((html.match(/role="region"/g)||[]).length,2);
assert.equal((html.match(/<img\b/g)||[]).length,2);
assert.equal((html.match(/ alt="/g)||[]).length,2);
assert.equal((html.match(/<caption>/g)||[]).length,1);
assert.equal((html.match(/<th scope="row">/g)||[]).length,3);
for(const img of [path.basename(sourcePath),path.basename(newPath)]){
 assert.ok(html.includes('src="figures/'+img+'"'));
 assert.ok(html.includes('href="figures/'+img+'"'));
}
assert.ok(!/<script\b|<iframe\b|https?:\/\/|fetch\(/i.test(html),'Offline teacher template must have no remote/script dependency');
for(const term of ['V259','130','140','340','540','740','PENDING','HOLD','2,250','59','CairoSVG']){
 assert.ok(note.includes(term),'Review guide missing '+term);
}
for(const key of ['independentHumanGraphicReview','teacherPhysicsReview','teacherDiagramLegibilityAndAccessibility','officialSloAndCognitiveMapping','teacherApprovedQuestionAndAnswer'])
 assert.equal(d.decisions[key],'PENDING');
assert.equal(d.decisions.ownerScoredRelease,'HOLD');
assert.equal(d.decisions.proposedGeometryRepairMachineChecked,true);
assert.equal(d.decisions.originalAuthoritativeV252FigureMaintained,true);
assert.equal(d.regression.unchangedOtherNineSourceHolds,true);
assert.equal(d.regression.unchangedV258OriginalSourceGeometryAudit,true);
assert.equal(d.regression.unchangedV254IsothermalFigure,true);
assert.equal(d.regression.unit7And8Statuses,'planned');
assert.equal(d.regression.unit7And8AssessmentStatus,'not-published');
assert.equal(d.regression.unit7And8QuestionBankCount,0);
assert.equal(d.regression.pinnedGrade11Units1to6Mcqs,2250);
assert.equal(d.regression.portalResources,59);
for(const key of ['studentPagesChanged','questionBankImported','firebaseRulesOrAccountsChanged','studentScoresChanged','publisherTextChanged'])assert.equal(d.regression[key],false);
assert.equal(v250.sourceHolds.length,10);
for(const n of [7,8]){
 const unit=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(unit.status,'planned');
 assert.equal(unit.questionBankCount,0);
 assert.equal(unit.assessmentStatus,'not-published');
 assert.deepEqual(unit.resourceIds,[]);
}
const pinned=bank.grades.find(g=>g.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(pinned,[275,206,220,640,349,560]);
assert.equal(pinned.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
const forbidden=['correctOption','approvedAnswerKey','publishedCorrectAnswer','publisherFigure'];
const scan=x=>{if(Array.isArray(x))return x.forEach(scan);if(x&&typeof x==='object'){
 for(const k of forbidden)assert.equal(Object.hasOwn(x,k),false,'Accidental graded key/publisher content: '+k);
 Object.values(x).forEach(scan);
}};scan(d);
console.log('V259 PASS: proposed MCQ9 axis aligns exactly x0=140 from x1/2/3 ticks; only eight permissible SVG textual changes; three work values and untouched V252 source preserved; offline template, teacher approvals and all scored/student gates remain blocked.');
