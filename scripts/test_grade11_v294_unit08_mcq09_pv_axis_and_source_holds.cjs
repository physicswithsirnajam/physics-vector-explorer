#!/usr/bin/env node
'use strict';
// No human signoff or scored answer approved. V294 checks exact existing SVGs and evidence gate lineage only.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),j=p=>JSON.parse(read(p));
const data=j('quality/unit08/unit08-v294-mcq09-original-versus-v252-v259-axis-review-unsigned.json'),r=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),audit=j('quality/unit08/unit08-v238-end-mcq07-12-review-no-keys.json'),v252=j('quality/unit08/unit08-v252-two-independent-pv-and-cop-mcq-candidates-no-keys.json'),v258=j('quality/unit08/unit08-v258-pv-diagram-geometry-accessibility-review.json'),v259=j('quality/unit08/unit08-v259-mcq09-proposed-axis-zero-correction-review.json'),v291=j('quality/unit08/unit08-v291-ten-p0-original-fourteen-candidate-private-evidence-intake-template.json'),v293=j('quality/unit08/unit08-v293-mcq14-source-ideal-gas-figure-v254-human-review-holds.json'),fw=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
assert.equal(data.schema,'psn-grade11-unit08-v294-mcq09-source-v252-v259-work-and-axis-zero-science-a11y-review-unsigned');
assert.equal(data.version,'V294');
assert.equal(data.provenance.originalNbfSha256,fw.originalTextbook.sha256);
for(const k of ['originalNbfPrintedSourcePageFreshlyVisuallyReviewed','officialFBISEFrameworkPdfFreshlyVisuallyReviewed','actualHumanReviewerEvidenceSubmitted'])assert.equal(data.provenance[k],false,k);
assert.equal(data.provenance.noPublisherSourceStemAnswerOrPageImageCopied,true);
assert.deepEqual([data.progress.allOriginalSourceItems,data.progress.allP0OriginalSourceHeld,data.progress.allSeparateIndependentDraftsUnsigned],[50,10,14]);
assert.deepEqual([data.progress.reviewOriginalGateRows,data.progress.reviewCandidateGateRows,data.progress.diagramHumanTasks,data.progress.allHumanGateRows,data.progress.academicAndVisualPending,data.progress.ownerHeld],[7,7,13,27,25,2]);
for(const k of ['certifiedOriginalAnswerKeys','certifiedCandidateKeys','signedIndependentPhysicsVisualReviews','finalDirectFBISESloCognitiveSignoffs','ownerScoredReleases'])assert.equal(data.progress[k],0);
assert.equal(r.items.length,50);
const src=r.items.find(x=>x.id==='mcq:9'),a=audit.items.find(x=>x.sourceNumber==='9'),c=v252.candidates.find(x=>x.candidateId==='U08-V252-PV-MAX-WORK-01');
const official=fw.officialFramework.slos.find(x=>x.printedCode==='P-11-C-06');
assert.ok(src&&a&&c&&official);
assert.equal(src.priority,'P0-ORIGINAL-SOURCE-HOLD');
assert.equal(src.sourceIntegrity.sourceRepairOrExclusionMandatory,true);
assert.equal(data.original.sourceConcern,src.sourceIntegrity.existingSourceReason);
assert.equal(a.reason,src.sourceIntegrity.existingSourceReason);
assert.equal(data.original.sourcePdfFreshlyReopenedV294,false);
assert.equal(data.original.printedSourceUnchanged,true);
assert.equal(data.original.asPrintedAssessment,'P0-BLOCKED');
assert.equal(data.original.sourceTeacherDisposition,null);
assert.equal(data.original.originalCorrectOptionApproved,null);
assert.equal(data.original.ownerScoredRelease,'HOLD');assert.equal(data.original.scored,false);
assert.equal(data.original.provisionalSourceOfficial.code,'P-11-C-06');
assert.equal(data.original.provisionalSourceOfficial.assessment,official.assessment);
assert.equal(data.original.provisionalSourceOfficial.printedCognitive,official.cognitive);
assert.equal(data.original.provisionalSourceOfficial.originalObservedDemand,'Understanding');
assert.equal(data.original.provisionalSourceOfficial.itemLevelTeacherCertified,false);
assert.deepEqual(data.original.gates.map(x=>x.gateId),v291.originalCases.find(x=>x.id==='mcq:9').gateStates.map(x=>x.gateId));
assert.deepEqual(data.original.gates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
assert.equal(data.candidate.candidateId,c.candidateId);
assert.equal(data.candidate.linkedOriginalId,'mcq:9');
assert.equal(data.candidate.candidateStemAndOptionsUnchanged,true);
assert.equal(data.candidate.candidateSvgPreviouslyAuthoredUnchanged,true);
assert.equal(data.candidate.correctedSvgPreviouslyAuthoredUnchanged,true);
assert.equal(data.candidate.currentStudentReferenceRepointed,false);
assert.deepEqual(data.candidate.gates.map(x=>x.gateId),v291.candidateCases.find(x=>x.candidateId===c.candidateId).gateStates.map(x=>x.gateId));
assert.deepEqual(data.candidate.gates.map(x=>x.status),['PENDING','PENDING','PENDING','PENDING','PENDING','PENDING','HOLD']);
for(const item of [...data.original.gates,...data.candidate.gates]){
 assert.ok(item.caseSpecificReviewPrompt.length>60);
 for(const k of ['qualifiedTeacherProofRef','independentReviewerProofRef','fullOfficialTheorySloEvidenceRef','ownerPermissionRef'])assert.equal(item[k],null);
}
for(const pathPart of data.candidate.constrainedPhysics.paths){
 assert.equal(pathPart.endX-pathPart.startX,400);
 assert.equal(pathPart.workByJ,pathPart.pressurePa*2);
 assert.equal(pathPart.workByJ,c.scienceModel.workByJoules[pathPart.path]);
}
assert.equal(data.candidate.constrainedPhysics.deltaV,2);
assert.deepEqual(data.candidate.axisGeometry.original,{axisZeroX:130,impliedLinearZeroX:140,discrepancyPx:10});
assert.deepEqual(data.candidate.axisGeometry.proposed,{axisZeroX:140,impliedLinearZeroX:140,discrepancyPx:0});
assert.deepEqual(data.candidate.axisGeometry.volumeTicks,{oneX:340,twoX:540,threeX:740});
assert.deepEqual(data.candidate.axisGeometry.unchangedIsobarY,[350,260,170]);
assert.deepEqual(data.candidate.axisGeometry.scalePxPerM3,200);
const oldSvg=read('quality/unit08/figures/unit08-v252-original-three-isobaric-paths-review.svg'),newSvg=read('quality/unit08/figures/unit08-v259-proposed-corrected-three-isobaric-paths-review.svg'),html=read('quality/unit08/unit08-v259-mcq09-before-after-teacher-preview.html.template');
function gitBlobSha(s){return crypto.createHash('sha1').update('blob '+Buffer.byteLength(s,'utf8')).update(Buffer.from([0])).update(s).digest('hex');}
assert.equal(gitBlobSha(oldSvg),data.candidate.originalCandidateSvgGitBlobSha1);
assert.equal(gitBlobSha(newSvg),data.candidate.proposedCorrectedSvgGitBlobSha1);
assert.equal(gitBlobSha(html),data.candidate.v259TeacherOnlyComparisonPreviewGitBlobSha1);
for(const svg of [oldSvg,newSvg]){
 assert.match(svg,/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="960" height="560" viewBox="0 0 960 560" role="img" aria-labelledby="title desc">/);
 for(const term of ['<title id="title">','<desc id="desc">','V (m³)','P (Pa)','M340 350 H740','M340 260 H740','M340 170 H740','marker-end="url(#path-i-arrow)"','marker-end="url(#path-ii-arrow)"','marker-end="url(#path-iii-arrow)"'])assert.ok(svg.includes(term),'SVG missing '+term);
 assert.ok(!/<script\b|<foreignObject\b|<image[^>]*href="http/i.test(svg));
}
assert.ok(oldSvg.includes('M130 440 H855')&&oldSvg.includes('M130 440 V94'));
assert.ok(newSvg.includes('M140 440 H855')&&newSvg.includes('M140 440 V94'));
assert.ok(oldSvg.includes('M130 170 H811')&&newSvg.includes('M140 170 H811'));
assert.ok(oldSvg.includes('<text x="120" y="470">0</text>'));
assert.ok(newSvg.includes('<text x="133" y="470">0</text>'));
assert.equal(v259.issue.originalAxisZeroSvgPixelX,130);
assert.equal(v259.issue.impliedCorrectAxisZeroX,140);
assert.equal(v259.issue.previousDiscrepancyPixels,10);
assert.equal(v259.issue.correctedDiscrepancyPixels,0);
assert.equal(v259.basis.newCorrectedVariant,'quality/unit08/figures/unit08-v259-proposed-corrected-three-isobaric-paths-review.svg');
assert.equal(v259.scope.studentReferenceNotRepointed,true);
assert.equal(v259.decisions.independentHumanGraphicReview,'PENDING');
assert.equal(data.candidate.printedCandidateOfficial.code,'P-11-C-06');
assert.equal(data.candidate.printedCandidateOfficial.assessment,official.assessment);
assert.equal(data.candidate.printedCandidateOfficial.printedCognitive,official.cognitive);
assert.equal(data.candidate.printedCandidateOfficial.observedDemand,'Application');
assert.equal(data.candidate.printedCandidateOfficial.itemLevelCertified,false);
assert.equal(data.candidate.teacherApprovedCandidateKey,null);
assert.equal(data.candidate.independentSecondReviewerSigned,false);
assert.equal(data.candidate.ownerScoredRelease,'HOLD');
assert.equal(data.candidate.studentScored,false);
assert.equal(data.candidate.accessibility.nativeMinNoteFontPx,13);
assert.equal(data.candidate.accessibility.shrunkenNoteAt360Px,4.875);
assert.equal(data.candidate.accessibility.shrunkenNoteAt390Px,5.28125);
assert.ok(data.candidate.accessibility.sourceV258GreenPathContrastRatio>4.2);
for(const k of ['actualScreenReaderReviewDone','mobilePanHumanApproved','projectorHumanApproved'])assert.equal(data.candidate.accessibility[k],false);
for(const term of ['class="diagram-scroll"','tabindex="0"','role="region"','960','200,000','400,000','600,000'])assert.ok(html.includes(term),'V259 teacher HTML missing '+term);
assert.equal(data.proposedDiagramVisualChecks.length,13);
for(const item of data.proposedDiagramVisualChecks){
 assert.ok(item.caseSpecificCheck.length>55);
 assert.equal(item.status,'PENDING-HUMAN');
 assert.equal(item.privateEvidenceReference,null);
 assert.equal(item.qualifiedTeacherHumanSignoff,null);
}
function parseCsv(s){const rows=[];let row=[],cell='',quote=false;for(let i=0;i<s.length;i++){const ch=s[i];if(quote){if(ch==='"'){if(s[i+1]==='"'){cell+='"';i++;}else quote=false;}else cell+=ch;}else if(ch==='"')quote=true;else if(ch===','){row.push(cell);cell='';}else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else if(ch!=='\r')cell+=ch;}assert.equal(quote,false);if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const rows=parseCsv(read('quality/unit08/unit08-v294-mcq09-source-candidate-figure-human-approval-gates.csv'));
assert.equal(rows.length,28);
assert.deepEqual(rows[0],["lane","item_id","linked_original_id","printed_source_page","gate_number","gate_id","science_diagram_accessibility_and_slo_review_request","initial_gate_status","source_or_figure_proof_reference_private","qualified_physics_teacher_signature_ref_private","independent_second_reviewer_ref_private","full_actual_official_summative_cognitive_evidence_private","actual_visual_screenreader_browser_review_private","signed_exact_answer_or_exclusion_private","owner_item_scored_release_private"]);
assert.equal(rows.slice(1).filter(x=>x[7]==='HOLD').length,2);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING').length,12);
assert.equal(rows.slice(1).filter(x=>x[7]==='PENDING-HUMAN').length,13);
for(let i=0;i<27;i++){
 const line=rows[i+1];assert.equal(line.length,15);assert.deepEqual(line.slice(8),['','','','','','','']);assert.equal(line[3],'151');
 const g=i<7?data.original.gates[i]:i<14?data.candidate.gates[i-7]:data.proposedDiagramVisualChecks[i-14];
 assert.equal(line[5],i<14?g.gateId:g.gateId);
 assert.equal(line[6],i<14?g.caseSpecificReviewPrompt:g.caseSpecificCheck);
 assert.equal(line[7],i<14?g.status:'PENDING-HUMAN');
}
for(const [k,v] of Object.entries(data.protections))if(typeof v==='boolean')assert.equal(v,true,k);
assert.equal(data.protections.allOwnerScoredReleases,'HOLD');
assert.equal(data.protections.grade11Units7And8Status,'planned');
assert.equal(data.protections.grade11Units7And8AssessmentStatus,'not-published');
assert.equal(data.protections.grade11Units7And8ScoredCount,0);
assert.equal(data.protections.pinnedGrade11Units1to6Mcqs,2250);
assert.equal(data.protections.pinnedLearningResources,59);
assert.deepEqual(bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
assert.equal(v293.progress.ownerScoredReleases,0);
const guide=read('quality/unit08/unit08-v294-mcq09-isobaric-work-axis-correction-teacher-guide.md');
for(const term of ['V294','MCQ9','P-11-C-06','200 kJ','400 kJ','600 kJ','10-pixel','x=140','360','390','960','1280','27 human gate','25 academic/visual PENDING','2 separate owner HOLD','V295','2,250','59'])assert.ok(guide.includes(term),'Guide missing '+term);
console.log('V294 PASS: source original MCQ9 P0; unchanged V252/V259 immutable SVG blobs; 10→0 px axis discrepancy with equal PΔV works; 27 human holds; protected bank/catalog unchanged.');
