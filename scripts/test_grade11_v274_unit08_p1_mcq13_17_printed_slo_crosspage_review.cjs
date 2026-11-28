#!/usr/bin/env node
'use strict';
// V274: original two P1 MCQs source/cognitive review only. This must NEVER
// reclassify anomalous official codes or present an incomplete four-option item.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const text=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(text(p));
const pack=json('quality/unit08/unit08-v274-two-p1-mcq13-17-printed-slo-crosspage-review-no-keys.json');
const guide=text('quality/unit08/unit08-v274-two-p1-mcq13-17-source-slo-teacher-guide.md');
const csv=text('quality/unit08/unit08-v274-two-p1-mcq13-17-human-source-and-slo-review.csv');
const v239=json('quality/unit08/unit08-v239-end-mcq13-18-review-no-keys.json');
const v249=json('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json');
const v264=json('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json');
const v224=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const v273=json('quality/unit08/unit08-v273-two-p1-original-mcq07-08-carnot-slo-cognitive-review-no-keys.json');
const bank=json('question-bank/manifest.json');
const catalog=json('portal/learning-catalog.json');
function csvParse(s){
 const rows=[];let row=[],cell='',quote=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quote){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else quote=false;}else cell+=c;}
  else if(c==='"')quote=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
  else if(c!=='\r')cell+=c;
 }
 assert.equal(quote,false);
 if(row.length||cell){row.push(cell);rows.push(row)}
 return rows;
}
const IDs=['mcq:13','mcq:17'],NUMS=['13','17'],PAGES=[[151],[151,152]];
assert.equal(pack.version,'V274');
assert.equal(pack.schema,'psn-grade11-unit08-v274-p1-original-mcq13-17-slo-printed-code-crosspage-human-held');
assert.equal(pack.provenance.nbfSourceSha256,v224.originalTextbook.sha256);
assert.equal(pack.provenance.originalNbfSourcePdfReopened,false);
assert.equal(pack.provenance.sourceOptionVisualVerificationPerformed,false);
assert.equal(pack.provenance.officialIndependentTeacherApprovalReceived,false);
assert.equal(pack.counts.originalTotal50,50);
assert.equal(pack.counts.originalP1Queue21,21);
assert.deepEqual(pack.counts.earlierP1DeskPackets,['mcq:7','mcq:8']);
assert.deepEqual(v273.counts.originalIds,pack.counts.earlierP1DeskPackets);
assert.deepEqual(pack.counts.newP1Packets,IDs);
assert.equal(pack.counts.cumulativeP1DeskPackets,4);
assert.equal(pack.counts.remainingP1NotYetDedicated,17);
assert.equal(pack.counts.originalP2PreliminarySciencePackets,11);
assert.equal(pack.counts.originalP3PreliminaryStandardPackets,8);
assert.equal(pack.counts.sourceHeldOriginalP0,10);
assert.equal(pack.counts.independentAlternativesUnapproved,14);
assert.equal(pack.counts.teacherApprovedOriginalAnswerKeys,0);
assert.equal(pack.counts.finalTeacherOfficialOriginalItemSloCertified,0);
assert.equal(pack.counts.ownerScoredOriginalPublished,0);
assert.equal(v264.summary.mutuallyExclusivePriorityCounts['P1-SUMMATIVE-SLO-AND-COGNITIVE'],21);
assert.deepEqual(pack.items.map(x=>x.id),IDs);
const v224Thermal=v224.officialFramework.slos.find(x=>x.printedCode==='P-12-C-01');
assert.ok(v224Thermal);
assert.equal(v224Thermal.assessment,'Summative');
assert.equal(v224Thermal.cognitive,'Knowledge');
assert.equal(v224Thermal.frameworkPdfPage,12);
assert.equal(v224Thermal.codeAnomaly.includes('P-11-C-01 is NOT authenticated.'),true);
assert.equal(v224.officialFramework.slos.some(x=>x.printedCode==='P-11-C-01'),false);
for(let i=0;i<2;i++){
 const id=IDs[i],num=NUMS[i],item=pack.items[i];
 const o=v249.entries.find(x=>x.id===id);
 const prior=v239.items.find(x=>x.sourceNumber===num);
 const audit=v264.items.find(x=>x.id===id);
 assert.ok(o&&prior&&audit,id);
 assert.equal(item.originalNumber,num);
 assert.equal(item.originalCategory,'mcq');
 assert.deepEqual(item.originalPrintedPages,PAGES[i]);
 assert.deepEqual(o.printedPages,PAGES[i]);
 assert.deepEqual(prior.printedPages,PAGES[i]);
 assert.equal(item.originalFocus,o.topic);
 assert.equal(item.originalV239SourceReview,'quality/unit08/unit08-v239-end-mcq13-18-review-no-keys.json');
 assert.equal(item.originalV264Priority,'P1-SUMMATIVE-SLO-AND-COGNITIVE');
 assert.equal(audit.teacherQueue,item.originalV264Priority);
 assert.equal(o.publisherStemStatus,'NO-NEW-STEM-DEFECT-IDENTIFIED');
 assert.equal(o.compulsorySourceRepairOrExclusionBeforeSingleKey,false);
 assert.equal(o.compulsorySloOrCognitiveAdjudication,true);
 assert.equal(o.approvedAnswerOrMarkingScheme,false);
 assert.equal(o.studentRelease,'HOLD');
 assert.equal(prior.studentRelease,'HOLD');
 assert.equal(prior.teacherScienceApproval,'PENDING');
 assert.equal(prior.teacherSloApproval,'PENDING');
 assert.equal(prior.candidateOptionPublished,false);
 const source=item.verifiedPublisherSource;
 assert.equal(source.stemStatus,o.publisherStemStatus);
 assert.equal(source.compulsoryOriginalStemRepairRequired,false);
 assert.equal(source.compulsorySloCognitiveReview,true);
 assert.deepEqual(source.originalSourceFlags,o.priorSourceFlags);
 assert.equal(source.originalPageContinuationRequirement,o.presentationCompletenessRequirement);
 assert.equal(source.originalReason,o.sourceReasonReference);
 assert.equal(source.originalStemNotReproduced,true);
 assert.equal(source.allFourOriginalChoicesNotReproduced,true);
 assert.equal(source.originalPublisherPdfFreshlyReopened,false);
 assert.equal(source.actualPublisherPageAndAllOptionsHumanVerified,'PENDING');
 const map=item.officialSourceMapping;
 assert.equal(map.printedCode,o.candidateOfficialPrintedSlo);
 assert.equal(map.printedAssessment,o.candidateOfficialPrintedSlo?'Summative':null);
 assert.equal(map.printedCognitive,o.officialPrintedCognitive);
 assert.equal(map.observedOriginalCognitive,o.observedCognitive);
 assert.equal(map.originalCandidateMatch,o.directSummativeMatch);
 assert.equal(map.cognitiveAndDirectSloCompliance,'PENDING-QUALIFIED-HUMAN-REVIEW');
 assert.equal(map.originalSourceScoredRelease,'HOLD');
 assert.equal(map.officialCodeAutoNormalized,false);
 assert.equal(map.unverifiedAlternativeSloInvented,false);
 const science=item.teacherOnlyEvidence;
 assert.ok(science.core.length>130);
 assert.equal(science.review.length,6);
 assert.ok(science.review.every(t=>t.length>85));
 assert.ok(science.sourceDomainConcern.length>75);
 assert.ok(science.primaryCaution.length>50);
 assert.equal(science.originalFourthOptionSeen,false);
 assert.equal(item.unapprovedSourceDispositionOptions.length,3);
 const h=item.humanReview;
 for(const field of ['exactNbfPublisherPagesAndAllFourOptions','conditionalPhysicsAndScientificAssumptions','officialPrintedSloCodeOrMissingDirectOutcome','itemObservedVsOfficialPrintedCognitive','sourceCompleteOriginalCorrectOptionAndTeacherDisposition'])assert.equal(h[field],'PENDING');
 for(const field of ['reviewer','reviewDate','actualNbfImageEvidence','officialFrameworkEvidence','approvedSourceCorrectOptionAndRubric'])assert.equal(h[field],null);
 assert.equal(h.separateOwnerScoredPublication,'HOLD');
 assert.deepEqual(item.studentPublish,{correctOptionApproved:false,originalStemAltered:false,printedCodeEdited:false,studentQuestionImported:false,teacherAnswerKeyPublished:false,ownerApproved:false});
}
const thirteen=pack.items[0],seventeen=pack.items[1];
assert.equal(thirteen.officialSourceMapping.printedCode,'P-12-C-01');
assert.equal(thirteen.officialSourceMapping.printedAssessment,'Summative');
assert.equal(thirteen.officialSourceMapping.printedCognitive,'Knowledge');
assert.equal(thirteen.officialSourceMapping.observedOriginalCognitive,'Understanding');
assert.equal(thirteen.officialSourceMapping.officialFrameworkPdfPage,12);
assert.equal(thirteen.officialSourceMapping.printedCodeAnomaly,v224Thermal.codeAnomaly);
assert.equal(thirteen.originalPrintedPages.length,1);
assert.match(thirteen.teacherOnlyEvidence.primaryCaution,/P-12-C-01/);
assert.match(thirteen.teacherOnlyEvidence.primaryCaution,/P-11-C-01/);
assert.equal(seventeen.officialSourceMapping.printedCode,null);
assert.equal(seventeen.officialSourceMapping.printedAssessment,null);
assert.equal(seventeen.officialSourceMapping.printedCognitive,null);
assert.equal(seventeen.officialSourceMapping.officialFrameworkPdfPage,null);
assert.equal(seventeen.officialSourceMapping.observedOriginalCognitive,'Understanding');
assert.equal(seventeen.officialSourceMapping.originalCandidateMatch,'NOT-ESTABLISHED');
assert.deepEqual(seventeen.originalPrintedPages,[151,152]);
assert.match(seventeen.verifiedPublisherSource.originalPageContinuationRequirement,/fourth printed answer option continued onto page 152/);
assert.match(seventeen.teacherOnlyEvidence.primaryCaution,/p\.152/);
assert.ok(!v224.officialFramework.slos.some(x=>/thermal expansion/i.test(x.displayShortDescription)));
// Domain physics check is conditional: identical isotropic material, same outer L and uniform ΔT.
const alpha=1.4e-5,L=0.12,deltaT=40;
const deltaOuterSolid=alpha*L*deltaT;
const deltaOuterHollow=alpha*L*deltaT;
assert.equal(deltaOuterSolid,deltaOuterHollow);
assert.ok(deltaOuterSolid>0);
const lines=csvParse(csv);
assert.equal(lines.length,13);
assert.deepEqual(lines[0],[
 'original_item_id','source_pages','official_printed_slo','official_printed_cognitive',
 'original_observed_cognitive','human_gate','original_source_or_official_evidence_needed',
 'review_status','qualified_reviewer','date','actual_nbf_options_stem_evidence',
 'independent_physics_and_cognitive_findings','authentic_official_slo_decision',
 'signed_original_correct_letter_and_rubric','owner_scored_release_evidence'
]);
const gates=['exact_crosspage_original_stem_and_four_options','independent_physics_and_model','authentic_printed_summative_code','cognitive_and_direct_outcome_fit','teacher_original_option_key_and_disposition','separate_owner_scored_release'];
for(const [i,id] of IDs.entries()){
 const rows=lines.slice(1).filter(x=>x[0]===id);
 assert.equal(rows.length,6);
 assert.deepEqual(rows.map(x=>x[5]),gates);
 for(const row of rows){
  assert.equal(row.length,15);
  assert.equal(row[1],i===0?'151':'151;152');
  assert.equal(row[2],i===0?'P-12-C-01':'NO-DIRECT-PRINTED-SLO');
  assert.equal(row[3],i===0?'Knowledge':'NOT-ESTABLISHED');
  assert.equal(row[4],'Understanding');
  assert.ok(row[6].length>90);
  assert.equal(row[7],row[5]==='separate_owner_scored_release'?'HOLD':'PENDING');
  assert.deepEqual(row.slice(8),['','','','','','','']);
 }
}
assert.equal(pack.humanWorksheet,'quality/unit08/unit08-v274-two-p1-mcq13-17-human-source-and-slo-review.csv');
const r=pack.restrictions;
for(const k of ['original50ExercisesRemainUnscored','originalPublisherStemsAndFourOptionsUnmodified','printedP12C01LiteralUnchanged','missingOriginal17DirectSloNotInvented','mcq17FourthOptionSourcePage152HumanHold','noOriginalOptionAnswerLetterOrRubricApproved','noStudentItemImport','tenOriginalSourceHeldRemainBlocked','fourteenIndependentOriginalAlternativesUnapproved','noPortalUiOrNavEdits','noFirebaseAuthOrScoreEdits'])assert.equal(r[k],true);
assert.equal(r.unit7and8Status,'planned');
assert.equal(r.unit7and8AssessmentStatus,'not-published');
assert.equal(r.unit7and8ScoredBankCount,0);
assert.equal(r.pinnedGrade11Unit1to6Mcqs,2250);
assert.equal(r.learningResources,59);
assert.equal(r.ownerStudentScoredPermission,'HOLD');
assert.equal(v264.summary.originalEndExerciseItemCount,50);
assert.equal(v264.summary.originalSourceHeld,10);
assert.equal(v264.summary.historicalIndependentDrafts,14);
const counts=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(counts,[275,206,220,640,349,560]);
assert.equal(counts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){
 const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');
 assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V274','MCQ 13','MCQ 17','P-12-C-01','P-11-C-01','Knowledge','Understanding','p.152','fourth','17 P1','2,250','59','V275'])assert.ok(guide.includes(token),'Guide omitted '+token);
const prohibited=['approvedOriginalAnswerLetter','certifiedOriginalPrintedCognitive','studentPublishedMCQ13','studentPublishedMCQ17','approvedScoredKey'];
function assertNoFabricatedApproval(x){if(Array.isArray(x))return x.forEach(assertNoFabricatedApproval);if(x&&typeof x==='object'){for(const k of prohibited)assert.equal(Object.hasOwn(x,k),false);Object.values(x).forEach(assertNoFabricatedApproval)}}
assertNoFabricatedApproval(pack);
console.log('V274 PASS: literal Grade XI printed P-12-C-01 Knowledge/Understanding hold and source MCQ17 cross-page option D missing direct SLO; 12 unsigned teacher gates; 4/21 P1 drafts; pinned 2250 MCQs/59 portal resources.');
