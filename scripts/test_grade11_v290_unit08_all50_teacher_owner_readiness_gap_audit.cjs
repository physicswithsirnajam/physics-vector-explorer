#!/usr/bin/env node
'use strict';
// V290 does NOT issue a teacher/scored approval; it guards exact original, separate candidate, and live bank invariants.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),j=p=>JSON.parse(read(p));
const p=j('quality/unit08/unit08-v290-all50-original-fourteen-candidate-evidence-gaps-no-keys.json'),register=j('quality/unit08/unit08-v284-fifty-original-teacher-consolidated-register-no-keys.json'),old=j('quality/unit08/unit08-v264-fifty-original-exercise-readiness-audit-no-keys.json'),triage=j('quality/unit08/unit08-v249-50-item-teacher-adjudication-no-approved-keys.json'),framework=j('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),p0=j('quality/unit08/unit08-v289-final-p0-numericals83-84-three-independent-review-holds.json');
const bank=j('question-bank/manifest.json'),catalog=j('portal/learning-catalog.json');
const priorities=["P0-ORIGINAL-SOURCE-HOLD","P1-SUMMATIVE-SLO-AND-COGNITIVE","P2-TEACHER-SCIENCE-OR-PRESENTATION","P3-STANDARD-TEACHER-SIGNOFF"];
const cats=['mcq','short','comprehensive','numerical'];
assert.equal(p.schema,'psn-grade11-unit08-v290-all50-original-14-independent-drafts-unsigned-readiness-gap-inventory');
assert.equal(p.version,'V290');
assert.equal(p.provenance.originalNbfSha256,framework.originalTextbook.sha256);
assert.equal(p.provenance.originalPublisherPdfFreshlyVisuallyOpenedInV290,false);
assert.equal(p.provenance.officialFrameworkPdfFreshlyVisuallyOpenedInV290,false);
assert.equal(p.provenance.noOriginalQuestionTextOrPublisherFiguresCopied,true);
assert.equal(p.progress,undefined);
assert.equal(p.originals.length,50);assert.equal(p.independentCandidates.length,14);
assert.equal(register.items.length,50);
assert.equal(old.items.length,50);assert.equal(triage.entries.length,50);
assert.equal(p0.progress.allP0FirstDossierCoverage,10);
const s=p.summary;
assert.equal(s.totalOriginals,50);assert.equal(s.preliminaryOriginalFirstDossiers,50);
assert.deepEqual(s.byCategory,register.progress.originalCategoryCounts);
assert.deepEqual(Object.values(s.byPriority),priorities.map(k=>register.progress.sourcePriorityCounts[k]));
assert.deepEqual(s.byCategory,{mcq:18,short:13,comprehensive:10,numerical:9});
assert.deepEqual(Object.values(s.byPriority),[10,21,11,8]);
assert.equal(s.sourceHeldOriginals,10);
assert.equal(s.noAuthenticatedDirectOriginalSummativeSlo,7);
assert.equal(s.mandatoryScientificSolutionQualification,35);
assert.equal(s.mandatoryAuthenticSloOrCognitiveAdjudication,28);
assert.equal(s.originalSourcePresentationCompletenessTasks,6);
assert.equal(s.uniqueIndependentCandidates,14);
for(const k of ['originalPageReinspectionEvidenceInV290','qualifiedOriginalApprovedKeys','qualifiedItemLevelSourceSloCertifications','ownerOriginalScoredReleases','independentCandidateApprovedKeys','ownerCandidateScoredReleases'])assert.equal(s[k],0);
const expectedCands=[],ids=new Set(),codes=new Map(framework.officialFramework.slos.map(x=>[x.printedCode,x]));
for(let i=0;i<50;i++){
 const o=p.originals[i],r=register.items[i],a=triage.entries.find(x=>x.id===r.id),b=old.items.find(x=>x.id===r.id);
 assert.ok(a&&b,'Missing exact authentic original V249/V264 row');
 assert.equal(o.id,r.id);assert.equal(o.row,r.row);assert.equal(o.category,r.originalCategory);
 assert.equal(o.number,r.originalNumber);assert.deepEqual(o.sourcePages,r.printedNbfPages);
 assert.equal(o.sourceTopic,r.sourceTopic);assert.equal(o.priority,r.priority);
 assert.equal(o.earlierReviewFile,r.priorReviewFile);
 assert.equal(o.sourcePublisherUnmodified,true);
 assert.equal(o.preliminaryDedicatedDeskDossierAvailable,true);
 assert.equal(o.mandatorySourceRepairOrExclusion,r.sourceIntegrity.sourceRepairOrExclusionMandatory);
 assert.equal(o.sourceConcernOrQualification,r.sourceIntegrity.existingSourceReason);
 assert.equal(o.mandatoryTeacherSolutionQualification,r.academicRisk.mandatoryTeacherSolutionQualification);
 assert.equal(o.optionalTeachingNote,r.academicRisk.optionalTeachingNote);
 assert.equal(o.mandatoryAuthenticDirectSloOrCognitiveAdjudication,r.academicRisk.mandatoryDirectSummativeOrCognitiveAdjudication);
 assert.equal(o.presentationCompleteness,r.academicRisk.presentationAndSourcePartCompleteness);
 assert.equal(o.earlierProvisionalOriginalSlo.code,r.academicRisk.candidateAuthenticPrintedCode);
 assert.equal(o.earlierProvisionalOriginalSlo.assessment,r.academicRisk.candidateAuthenticPrintedAssessment);
 assert.equal(o.earlierProvisionalOriginalSlo.printedCognitive,r.academicRisk.candidateAuthenticPrintedCognitive);
 assert.equal(o.earlierProvisionalOriginalSlo.frameworkPdfPage,r.academicRisk.candidateOfficialPdfPage);
 assert.equal(o.earlierProvisionalOriginalSlo.noAuthenticatedDirectSourceOutcome,r.academicRisk.originalDirectSummativeOutcomeNotYetAuthenticated);
 assert.equal(o.earlierProvisionalOriginalSlo.teacherCertified,false);
 assert.equal(o.earlierProvisionalOriginalSlo.observedOriginalCognitive,r.academicRisk.observedOriginalCognitive);
 if(o.earlierProvisionalOriginalSlo.code){const f=codes.get(o.earlierProvisionalOriginalSlo.code);assert.ok(f);assert.equal(f.cognitive,o.earlierProvisionalOriginalSlo.printedCognitive);}
 assert.equal(o.sourceHeld,r.priority===priorities[0]);
 assert.equal(o.sourceExactTextDiagramSubpartsAndAllChoicesVisuallyReopenedInV290,false);
 assert.equal(o.qualifiedOriginalSourceScienceSigned,false);
 assert.equal(o.teacherApprovedOriginalAnswerOrMarkingScheme,false);
 assert.equal(o.independentReviewerSigned,false);
 assert.equal(o.ownerScoredRelease,'HOLD');
 assert.equal(o.studentScored,false);
 assert.ok(Object.values(o.evidenceMissing).every(x=>x===null));
 assert.deepEqual(o.independentAuthoredCandidateIds,r.independentAlternativeDrafts.map(x=>x.candidateId));
 assert.equal(ids.has(o.id),false,'Duplicate original '+o.id);ids.add(o.id);
 for(const alt of r.independentAlternativeDrafts)expectedCands.push({candidateId:alt.candidateId,linkedOriginalId:o.id,sourceReviewFile:alt.reviewFile,priority:o.priority});
}
assert.equal(ids.size,50);
assert.deepEqual(s.missingDirectSummativeOriginalIds,p.originals.filter(x=>x.earlierProvisionalOriginalSlo.noAuthenticatedDirectSourceOutcome).map(x=>x.id));
assert.deepEqual(s.sourceHeldOriginalIds,p.originals.filter(x=>x.sourceHeld).map(x=>x.id));
assert.deepEqual(s.sourcePresentationCheckIds,p.originals.filter(x=>x.presentationCompleteness).map(x=>x.id));
assert.deepEqual(s.sourceHeldOriginalIds,p0.progress.priorP0FirstDossierIds.concat(p0.progress.newlyPreparedP0FirstDossierIds).sort((a,b)=>register.items.find(x=>x.id===a).row-register.items.find(x=>x.id===b).row));
assert.equal(new Set(expectedCands.map(x=>x.candidateId)).size,14);
for(let i=0;i<14;i++){
 const c=p.independentCandidates[i],a=expectedCands[i];
 assert.equal(c.candidateId,a.candidateId);
 assert.equal(c.linkedOriginalId,a.linkedOriginalId);
 assert.equal(c.linkedOriginalPriority,a.priority);
 assert.equal(c.sourceReviewFile,a.sourceReviewFile);
 assert.equal(c.independentAuthoredProposal,true);
 assert.equal(c.sourceOriginalEdited,false);
 assert.equal(c.teacherCertified,false);
 assert.equal(c.candidateSloCognitiveTeacherCertified,false);
 assert.equal(c.secondIndependentReviewerSigned,false);
 assert.equal(c.approvedWorkedAnswerOrKey,false);
 assert.equal(c.ownerScoredRelease,'HOLD');
 assert.equal(c.studentScored,false);
 assert.ok(Object.values(c.humanEvidence).every(x=>x===null));
}
function parseCsv(s){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<s.length;i++){const x=s[i];if(quoted){if(x==='"'){if(s[i+1]==='"'){cell+='"';i++}else quoted=false;}else cell+=x;}else if(x==='"')quoted=true;else if(x===','){row.push(cell);cell='';}else if(x==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else if(x!=='\r')cell+=x;}assert.equal(quoted,false);if(row.length||cell){row.push(cell);rows.push(row)}return rows;}
const oCsv=parseCsv(read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv')),aCsv=parseCsv(read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv'));
assert.equal(oCsv.length,51);assert.equal(aCsv.length,15);
assert.deepEqual(oCsv[0],["source_row","original_id","category","original_number","printed_pages","priority","source_topic","prior_original_review_file","first_dossier","original_source_hold","source_repair_or_exclusion_required","source_science_qualification_required","slo_or_cognitive_review_required","earlier_provisional_original_slo","earlier_printed_assessment","earlier_printed_cognitive","observed_item_cognitive","direct_original_slo_not_established","source_presentation_requirement","linked_independent_candidate_count","original_source_issue_evidence","source_exact_full_text_figure_subparts_human_proof","qualified_teacher_original_science_or_exclusion","independent_second_source_reviewer","official_full_direct_summative_and_cognitive_teacher_proof","teacher_original_answer_rubric_marks","owner_separate_scored_permission","final_teacher_disposition","student_scored_status"]);
assert.deepEqual(aCsv[0],["candidate_id","linked_publisher_original_id","original_priority","original_candidate_source_file","candidate_type","source_original_edited","candidate_teacher_approved","student_release_status","full_candidate_stem_options_or_numerical_parts_verified","source_independence_and_science_second_review","actual_printed_direct_summative_cognitive_teacher_evidence","signed_independent_candidate_key_rubric","qualified_teacher_and_second_reviewer","owner_separate_student_scored_permission","qualified_final_disposition"]);
for(let i=0;i<50;i++){
 const row=oCsv[i+1],o=p.originals[i];
 assert.equal(row.length,29);
 assert.equal(row[1],o.id);
 assert.equal(row[5],o.priority);
 assert.equal(row[8],'FIRST-DOSSIER-ONLY');
 assert.equal(row[9],o.sourceHeld?'SOURCE-HELD':'UNSIGNED');
 assert.deepEqual(row.slice(21,28),['','','','','','','']);
 assert.equal(row[28],'HOLD');
 assert.equal(row[13],o.earlierProvisionalOriginalSlo.code||'NO-AUTHENTICATED-DIRECT-SLO');
}
for(let i=0;i<14;i++){
 const row=aCsv[i+1],a=p.independentCandidates[i];
 assert.equal(row.length,15);
 assert.equal(row[0],a.candidateId);
 assert.equal(row[1],a.linkedOriginalId);
 assert.equal(row[3],a.sourceReviewFile);
 assert.equal(row[5],'NO');assert.equal(row[6],'NO');assert.equal(row[7],'HOLD');
 assert.deepEqual(row.slice(8),['','','','','','','']);
}
for(const [k,v] of Object.entries(p.academicInterpretation))assert.equal(v,true,k);
for(const [k,v] of Object.entries(p.protection))if(typeof v==='boolean')assert.equal(v,true,'Protection '+k);
assert.equal(p.protection.grade11Unit7And8Status,'planned');
assert.equal(p.protection.grade11Unit7And8AssessmentStatus,'not-published');
assert.equal(p.protection.grade11Unit7And8ScoredQuestionCount,0);
assert.equal(p.protection.pinnedGrade11Unit1to6McqCount,2250);
assert.equal(p.protection.pinnedLearningResources,59);
assert.equal(p.protection.ownerRelease,'HOLD');
assert.deepEqual(bank.grades.find(x=>x.grade===11).units.map(u=>u.liveMcqCount),[275,206,220,640,349,560]);
assert.equal(catalog.resources.length,59);
for(const n of [7,8]){const u=catalog.grades.find(g=>g.grade===11).units.find(x=>x.unit===n);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);}
const guide=read('quality/unit08/unit08-v290-all50-unit8-teacher-review-readiness-guide.md');
for(const phrase of ['V290','50/50','10 original','14 independent','35 originals','28 need','6 require','7 source','2,250','59','V291','MCQ','P0',...s.sourceHeldOriginalIds,...s.missingDirectSummativeOriginalIds])assert.ok(guide.includes(phrase),'Guide missing '+phrase);
console.log('V290 PASS: 50 source originals/14 separate unapproved candidates; ten source defects, seven original outcome gaps, 35 solution and 28 SLO review flags, six presentation flags; no scored release; protected 2250 MCQs/59 resources.');
