#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V376 — final twelve independently authored Unit8 MCQs, FBISE SLO candidate and
 * all-four-option QC.  AUTOMATED PRELIMINARY CHECK, NOT teacher certification. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const audit=json('quality/master-progress/v376-u8-final12-candidate-review.json');
const guide=read('quality/master-progress/v376-u8-final12-teacher-review.md');
const current=json('quality/master-progress/v373-u8-p1-final12-independent-correction-drafts.json');
const p0a=json('quality/master-progress/v371-u8-p0-first10-independent-correction-drafts.json');
const p0b=json('quality/master-progress/v372-u8-p0-final12-independent-correction-drafts.json');
const first=json('quality/master-progress/v374-u8-first10-fbise-slo-candidate-review.json');
const second=json('quality/master-progress/v375-u8-next12-fbise-slo-option-firstpass.json');
const queue=json('quality/master-progress/v370-u8-teacher-science-priority-queue.json');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
assert.equal(audit.schemaVersion,1);
assert.equal(audit.batchId,'V376-U08-FINAL12-P1-SLO-FOUROPTION-FIRSTPASS');
assert.equal(audit.items.length,12);
assert.equal(current.corrections.length,12);
assert.deepEqual(audit.summary,{
 count:12,directFits:7,partialFits:3,noExplicitMatchingSummativeSlo:2,
 provisionalTeacherReviewCandidates:4,heldForFrameworkOrCognitiveReasons:8,
 namedSloCognitiveMismatches:5,fourOptionAuditsCompleted:12,
 formalApprovedItemMappings:0,humanAnswerSignoffs:0,newStudentReleases:0
});
assert.deepEqual(audit.cumulativeExpectedWithV374V375,{
 preliminaryReviewed:34,teacherReviewCandidates:14,frameworkOrCognitiveHolds:20,
 qualifiedTeacherApprovals:0,studentPublicAdditions:0
});
assert.equal(first.summary.total,10);
assert.equal(second.summary.total,12);
assert.equal(first.summary.candidateForQualifiedTeacherReview+
 second.summary.teacherReviewCandidates+audit.summary.provisionalTeacherReviewCandidates,14);
assert.equal(first.summary.frameworkFitOrCognitiveHolds+
 second.summary.frameworkOrCognitiveHolds+audit.summary.heldForFrameworkOrCognitiveReasons,20);
assert.ok(guide.includes('Teacher-only'));
assert.ok(guide.includes('SLO'));
assert.ok(guide.includes('NOT') || guide.includes('not'));
const sourceIDs=['B13-Q003','B13-Q004','B14-Q001','B15-Q018',
 'S06-Q03','S01-Q03','S10-Q04','S11-Q02',
 'B18-Q014','B17-Q009','S04-Q02','S06-Q04'].map(x=>'XI-GB-U08-'+x);
const answers=['C','C','B','B','C','B','C','B','C','C','B','C'];
const slo=['P-11-C-14','P-11-C-14','P-11-C-15','P-11-C-23',
 'P-11-C-08',null,'P-11-C-23','P-11-C-23',
 'P-11-C-02','P-11-C-22','P-11-C-09',null];
const candidate=new Set([0,1,2,4]);
const totalIssues=new Set(),draftIds=new Set();
assert.equal(p0a.corrections.length,10);
assert.equal(p0b.corrections.length,12);
for(let i=0;i<12;i++){
 const r=audit.items[i],d=current.corrections[i],source=sourceIDs[i];
 assert.equal(r.reviewId,'XI-U08-V376-REVIEW-'+String(i+1).padStart(2,'0'));
 assert.equal(r.independentDraftId,'XI-U08-V373-DRAFT-'+String(i+1).padStart(2,'0'));
 assert.equal(r.independentDraftId,d.correctionId);
 assert.equal(r.originalSourceId,source);
 assert.equal(r.originalSourceId,d.sourceId);
 assert.equal(r.originalSourceIssueId,d.sourceIssueId);
 assert.equal(r.originalSourceIssueId,'XI-U08-QC-'+String(i+23).padStart(3,'0'));
 assert.ok(!totalIssues.has(source));totalIssues.add(source);
 assert.ok(!draftIds.has(r.independentDraftId));draftIds.add(r.independentDraftId);
 assert.equal(r.proposedFrameworkSloId,slo[i]);
 assert.equal(r.provisionalIndependentAnswer,answers[i]);
 assert.equal(r.provisionalIndependentAnswer,d.provisionalScienceAnswer);
 assert.equal(r.officialSloStatus,slo[i]?'Summative':null);
 const meta=slo[i]?audit.frameworkMetadata[slo[i]]:null;
 assert.deepEqual(r.frameworkListedCognitiveLevels,meta?meta.levels:[]);
 assert.equal(r.cognitiveLevelWithinOfficialListing,meta?
  meta.levels.includes(r.itemProposedCognitiveLevel):false);
 assert.equal(r.initialAssessmentRecommendation,candidate.has(i)?
  'teacher-review-candidate':(slo[i]?'hold-framework-fit-or-cognitive':'hold-no-explicit-slo'));
 assert.equal(r.optionReview.length,4);
 assert.deepEqual(r.optionReview.map(o=>o.label),['A','B','C','D']);
 assert.equal(r.optionReview.filter(o=>o.provisionalCorrect).length,1);
 assert.equal(r.optionReview.find(o=>o.provisionalCorrect).label,answers[i]);
 for(let j=0;j<4;j++){
  const o=r.optionReview[j],q=d.question.options[j];
  assert.equal(o.label,q.label);
  assert.equal(o.provisionalCorrect,o.label===d.provisionalScienceAnswer);
  assert.ok(o.scientificReason.length>=24,'Each distractor needs explanatory physics');
 }
 assert.ok(r.scientificPreflight.length>=60);
 assert.ok(r.teacherAction.length>=45);
 assert.equal(r.sourcePublisherOptionReview,'not-reviewed');
 assert.equal(r.optionReviewStatus,'independent-analytical-first-pass-only');
 for(const k of ['officialIndividualSloCertified','qualifiedTeacherAnswerApproved',
  'qualifiedTeacherSloApproved','humanCopyrightClearance','studentPublicationApproved',
  'schoolScoredEligible','cloudResultSaving'])
  assert.equal(r[k],false,'No premature approval: '+k);
 assert.equal(r.studentBankPermanentId,null);
 assert.ok(guide.includes(r.independentDraftId),'Teacher guide must discuss '+r.independentDraftId);
 const qi=queue.issues.find(x=>x.sourceId===source);
 assert.ok(qi,'Original issue missing');
 assert.equal(qi.status,'awaiting-qualified-teacher-review');
 assert.equal(qi.independentCorrectionDraftId,d.correctionId);
 assert.equal(qi.qualifiedHumanSignoff,false);
 assert.equal(qi.sourceAnswerScientificallyApproved,false);
 assert.equal(qi.studentPublicationApproved,false);
}
assert.equal(totalIssues.size,12);
const levels={
 'P-11-C-02':['Understanding'],
 'P-11-C-08':['Knowledge','Understanding','Application'],
 'P-11-C-09':['Understanding'],
 'P-11-C-14':['Understanding'],
 'P-11-C-15':['Understanding'],
 'P-11-C-22':['Understanding'],
 'P-11-C-23':['Knowledge']
};
for(const [id,lev] of Object.entries(levels)){
 assert.deepEqual(audit.frameworkMetadata[id].levels,lev);
 assert.equal(audit.frameworkMetadata[id].form,'Summative');
}
assert.equal(audit.items.filter(x=>x.contentFit==='direct').length,7);
assert.equal(audit.items.filter(x=>x.contentFit==='partial').length,3);
assert.equal(audit.items.filter(x=>x.contentFit==='unlisted').length,2);
assert.deepEqual(audit.items.filter(x=>!x.proposedFrameworkSloId).map(x=>x.independentDraftId),
 ['XI-U08-V373-DRAFT-06','XI-U08-V373-DRAFT-12']);
assert.equal(audit.items.filter(x=>x.proposedFrameworkSloId&&!x.cognitiveLevelWithinOfficialListing).length,5);
const approx=(actual,expected,name,tol=1e-9)=>assert.ok(Math.abs(actual-expected)<=tol,name+': '+actual+' vs '+expected);
const math=audit.mathematicalChecks;
approx(math['V373-04'].eta_before,1-350/600,'Carnot initial');
approx(math['V373-04'].eta_after,1-250/500,'Carnot new');
approx(math['V373-05'].delta_U_J,500,'First Law');
approx(math['V373-06'].average_KE_J,1.5*1.38e-23*308,'Mean molecular kinetic energy',1e-27);
approx(math['V373-07'].Carnot_efficiency,0.4,'Carnot bound');
approx(math['V373-08'].Carnot_efficiency,1-293.15/1073.15,'Theoretical heat-engine bound');
approx(math['V373-10'].deltaS_J_per_K,900/300,'Reversible entropy');
approx(math['V373-11'].V2_L,10*360/300,'Charles');
approx(math['V373-12'].ratio_Tv_over_Tp,5/3,'Temperature-rise ratio');
assert.equal(audit.originalPublisherSourceKeyApprovals,0);
assert.equal(audit.officialItemSloCertifications,0);
assert.equal(audit.qualifiedHumanItemSignoffs,0);
assert.equal(audit.newPublicStudentQuestions,0);
assert.equal(audit.grade11PublicProvisionalBankPreserved,2364);
assert.equal(audit.unit8PublicProvisionalBankPreserved,60);
assert.equal(audit.holds.originalNBFUnit8EndExercises,50);
assert.equal(audit.holds.independentTeacherAlternatives,14);
assert.equal(audit.holds.schoolScoredEligible,false);
assert.equal(audit.holds.cloudResultSaving,false);
assert.equal(queue.issues.length,34);
assert.ok(queue.issues.every(x=>x.independentCorrectionDraftId));
assert.ok(queue.issues.every(x=>x.status==='awaiting-qualified-teacher-review'));
assert.ok(queue.issues.every(x=>!x.studentPublicationApproved&&!x.qualifiedHumanSignoff));
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);assert.equal(u8.categoryTally.total,201);
assert.equal(u8.blocks.length,18);assert.equal(u8.scenarioSets.length,13);
function csv(line){const parts=[];let val='',quote=false;for(let i=0;i<line.length;i++){
 const c=line[i];if(c==='"'){if(quote&&line[i+1]==='"'){val+='"';i++}else quote=!quote;}
 else if(c===','&&!quote){parts.push(val);val='';}else val+=c;
}parts.push(val);assert.equal(quote,false);return parts;}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().replace(/\r/g,'').split('\n');
const header=csv(lines.shift()),ix=Object.fromEntries(header.map((x,i)=>[x,i]));
assert.equal(header.length,15);
const seen=new Set(),counts={u7:0,u8:0,concept:0,exact:0,linked:0,key:0,signed:0};
for(const line of lines){const r=csv(line),id=r[ix.source_id];assert.equal(r.length,15);
 assert.ok(!seen.has(id));seen.add(id);assert.equal(r[ix.transcription_status],'visual-indexed');
 counts.concept+=Number(r[ix.portal_match_status]==='conceptual-candidate');
 counts.exact+=Number(r[ix.portal_match_status]==='verified-exact');
 counts.linked+=Number(Boolean(r[ix.portal_question_id]));
 counts.key+=Number(r[ix.answer_qc_status]!=='not-reviewed');
 counts.signed+=Number(r[ix.teacher_signoff_status]!=='not-signed');
 if(r[ix.unit]==='7')counts.u7++;else{assert.equal(r[ix.unit],'8');counts.u8++;}
}
assert.equal(seen.size,318);
assert.deepEqual(counts,{u7:117,u8:201,concept:236,exact:0,linked:0,key:0,signed:0});
const manifest=grade.provisionalBrowserPracticeAdditions;
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(manifest.find(x=>x.unit===7).liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(manifest.find(x=>x.unit===8).liveMcqCount,u8Live.count);
for(const p of manifest.filter(x=>x.unit===7||x.unit===8)){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
console.log('V376 AUDIT PASS: last 12 independent teacher draft reviews, 48 reasoned answer options, four teacher candidates/eight holds; 34/34 preliminarily checked (14 candidates, 20 holds), zero individual teacher/SLO approval or student releases; original guidebook 318 positions and public 2364 practice questions preserved.');
