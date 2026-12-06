#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V371: first TEN independently authored draft MCQ correction candidates.
 * Science arithmetic guard only: no publisher answer, human approval or public release. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const packPath='quality/master-progress/v371-u8-p0-first10-independent-correction-drafts.json';
const pack=json(packPath);
const queue=json('quality/master-progress/v370-u8-teacher-science-priority-queue.json');
const guide=read('quality/master-progress/v371-u8-p0-first10-teacher-review.md');
const original=read('quality/master-progress/v370-u8-teacher-science-review-guide.md');
const ledger=json('quality/master-progress/guidebook-source-blocks-v344.json');
const grade=json('question-bank/manifest.json').grades.find(g=>g.grade===11);
const exactIds=[
 'XI-GB-U08-B09-Q007','XI-GB-U08-B09-Q008',
 'XI-GB-U08-B13-Q001','XI-GB-U08-B13-Q002',
 'XI-GB-U08-B14-Q002','XI-GB-U08-B15-Q007',
 'XI-GB-U08-B15-Q012','XI-GB-U08-B17-Q006',
 'XI-GB-U08-B17-Q007','XI-GB-U08-B17-Q011'
];
assert.equal(pack.schemaVersion,1);
assert.equal(pack.batchId,'V371-U08-FIRST10-P0-INDEPENDENT-DRAFTS');
assert.equal(pack.inputReviewQueuePath,'quality/master-progress/v370-u8-teacher-science-priority-queue.json');
assert.equal(pack.sourceBankType,'teacher-only-independent-corrections');
assert.equal(pack.draftCount,10);
assert.equal(pack.corrections.length,10);
assert.equal(pack.sourceIssuePriority,'P0');
assert.equal(pack.firstPassSourceIndexedTotal,318);
assert.equal(pack.residualP0SourceIssuesWithoutDraft,12);
for(const key of ['sourceKeyHumanSignoffCount','independentDraftQualifiedTeacherSignoffCount',
 'officialFbiseItemSummativeMappingCertifiedCount','studentPublicMcqAdditionCount'])
 assert.equal(pack[key],0,key+' must not be granted automatically');
assert.equal(pack.existingGrade11PublicProvisionalMcqCount,2364);
assert.equal(pack.existingUnit8PublicProvisionalMcqCount,60);
assert.ok(pack.requirementsBeforeRelease.length>=5);
assert.ok(pack.requirementsBeforeRelease.some(x=>x.includes('summative theory SLO')));
assert.ok(pack.requirementsBeforeRelease.some(x=>x.includes('NEW student question ID')));
assert.ok(guide.includes('NOT FOR STUDENT OR SCHOOL-SCORED RELEASE'));
assert.ok(guide.includes('UNAPPROVED ORIGINAL TEACHER DRAFTS'));
assert.ok(original.includes('teacher review required'));
assert.equal(queue.queueCount,34);
assert.deepEqual(queue.countByPriority,{P0:22,P1:12});
assert.equal(queue.issues.length,34);
assert.ok(['V371','V372','V373'].includes(queue.secondRoundCorrectionPhase.latestBatch),
 'Historical ten teacher drafts remain valid after subsequent independently audited batches');
assert.ok(queue.secondRoundCorrectionPhase.teacherDraftsPrepared>=10);
assert.ok(queue.secondRoundCorrectionPhase.highPriorityIssuesStillWithoutIndependentDraft<=12);
assert.ok(queue.secondRoundCorrectionPhase.remainingAllIssuesWithoutIndependentDraft<=24);
assert.equal(queue.secondRoundCorrectionPhase.fullAnswerOptionReviewComplete,false);
assert.equal(queue.secondRoundCorrectionPhase.qualifiedTeacherApprovals,0);
assert.equal(queue.secondRoundCorrectionPhase.publicationsApproved,0);
const labels=['A','B','C','D'],expectedOptions=['B','C','C','B','C','B','B','C','B','A'];
const ids=new Set(),draftIds=new Set();
const seenQueue=new Set();
for(let i=0;i<pack.corrections.length;i++){
 const d=pack.corrections[i],sourceId=exactIds[i],issue=queue.issues.find(x=>x.sourceId===sourceId);
 assert.equal(d.sourceId,sourceId);
 assert.equal(d.sourceIssueId,'XI-U08-QC-'+String(i+1).padStart(3,'0'));
 assert.equal(d.correctionId,'XI-U08-V371-DRAFT-'+String(i+1).padStart(2,'0'));
 assert.ok(!ids.has(sourceId));ids.add(sourceId);
 assert.ok(!draftIds.has(d.correctionId));draftIds.add(d.correctionId);
 assert.ok(issue,'No existing teacher queue record '+sourceId);
 assert.equal(issue.priority,'P0');
 assert.equal(issue.status,'awaiting-qualified-teacher-review');
 assert.equal(issue.independentCorrectionDraftId,d.correctionId);
 assert.equal(issue.independentCorrectionDraftPath,packPath);
 assert.equal(issue.correctionDraftStatus,'teacher-only-draft-not-yet-approved');
 assert.equal(issue.originalPublisherKeyApprovalUnchanged,true);
 assert.equal(issue.qualifiedHumanSignoff,false);
 assert.equal(issue.sourceAnswerScientificallyApproved,false);
 assert.equal(issue.studentPublicationApproved,false);
 assert.equal(issue.officialFbiseSummativeSloCertified,false);
 assert.equal(d.sourceOriginalPrintedPage,issue.printedPages);
 assert.equal(d.originalIssueType,issue.issueType);
 assert.equal(d.originalSourceProblem,issue.scienceProblem);
 assert.equal(d.teacherDraftStatus,'independently-authored-unapproved');
 assert.ok(d.independentCorrectionRationale.length>=70,
  'Each independent draft must describe the original scientific issue clearly');
 assert.ok(d.topic.length>25);
 assert.ok(d.question.stem.length>90,'Independent original stem must be substantive '+sourceId);
 assert.equal(d.question.options.length,4);
 assert.deepEqual(d.question.options.map(o=>o.label),labels);
 assert.equal(new Set(d.question.options.map(o=>o.text)).size,4);
 assert.ok(d.question.options.every(o=>o.text.trim().length>=2),
  'Allow short valid numeric/unit choices such as 0 J and 60% while disallowing blanks');
 assert.equal(d.provisionalScienceAnswer,expectedOptions[i],
  'Independently derived provisional draft answer changed at '+sourceId);
 assert.ok(d.workedTeacherExplanation.length>110);
 assert.equal(d.educationClassification.officialSummativeSloId,null);
 assert.equal(d.educationClassification.officialSloCognitiveLevel,null);
 assert.equal(d.educationClassification.qualifiedTeacherValidated,false);
 const rights=d.copyrightAndStudentRelease;
 for(const key of ['publisherOriginalQuestionCopied','publisherOriginalOptionSetCopied',
  'publisherFigureUsed','studentPublicationApproved','schoolScoredEligibility','cloudResultSaving'])
  assert.equal(rights[key],false,'Student/source rights cannot be granted at '+sourceId);
 assert.equal(rights.publicStudentQuestionId,null);
 assert.equal(d.humanTeacherSignoff,false);
 assert.equal(d.finalTeacherDisposition,null);
 assert.match(d.requiredTeacherDecision,/REWRITE-INDEPENDENTLY/);
 assert.match(d.requiredTeacherDecision,/SLO\/cognitive/);
 assert.ok(guide.includes(d.correctionId));
 assert.ok(guide.includes(sourceId));
 assert.ok(guide.includes(d.question.stem));
 assert.ok(guide.includes(d.workedTeacherExplanation));
 seenQueue.add(issue.issueId);
}
assert.equal(draftIds.size,10);
assert.equal(seenQueue.size,10);
const notDrafted=queue.issues.filter(q=>!seenQueue.has(q.issueId));
assert.equal(notDrafted.length,24);
assert.equal(notDrafted.filter(x=>x.priority==='P0').length,12);
assert.equal(notDrafted.filter(x=>x.priority==='P1').length,12);
for(const issue of notDrafted){
 if(issue.independentCorrectionDraftId){
  assert.ok(issue.priority==='P0'||issue.priority==='P1');
  assert.ok(issue.independentCorrectionDraftId.startsWith(
   issue.priority==='P0'?'XI-U08-V372-DRAFT-':'XI-U08-V373-DRAFT-'),
   'Only separately audited later teacher drafts may be linked');
  assert.equal(issue.correctionDraftStatus,'teacher-only-draft-not-yet-approved');
 }else{
  assert.equal(issue.independentCorrectionDraftId,undefined);
 }
}
assert.ok(queue.issues.filter(x=>x.independentCorrectionDraftId).length>=10,
 'Original first ten linked drafts must remain retained');
assert.ok(notDrafted.every(x=>x.status==='awaiting-qualified-teacher-review'));
assert.ok(queue.issues.every(x=>x.qualifiedHumanSignoff===false));
assert.ok(queue.issues.every(x=>x.studentPublicationApproved===false));
assert.ok(queue.issues.every(x=>x.sourceAnswerScientificallyApproved===false));
const near=(got,want,why,tol=1e-11)=>assert.ok(Math.abs(got-want)<=tol,why+': got '+got+' expected '+want);
const [a,b,c,d,e,f,g,h,i,j]=pack.corrections;
assert.equal(a.deterministicPhysicsPreflight,null);
assert.deepEqual(b.deterministicPhysicsPreflight,{deltaUJ:-240,workByJ:240,heatInJ:0,
 model:'closed-system; boundary work only'});
assert.equal(b.deterministicPhysicsPreflight.heatInJ,
 b.deterministicPhysicsPreflight.deltaUJ+b.deterministicPhysicsPreflight.workByJ);
assert.equal(c.deterministicPhysicsPreflight,null);
assert.equal(d.deterministicPhysicsPreflight,null);
assert.equal(e.deterministicPhysicsPreflight.heatInputJ,450);
assert.equal(e.deterministicPhysicsPreflight.workOutJ,450);
assert.equal(e.deterministicPhysicsPreflight.otherNetEffects,false);
assert.equal(e.deterministicPhysicsPreflight.firstLawNumericallySatisfied,true);
assert.equal(e.deterministicPhysicsPreflight.kelvinPlanckForbidden,true);
assert.equal(f.deterministicPhysicsPreflight.hotK,650);
assert.equal(f.deterministicPhysicsPreflight.coldK,260);
near(f.deterministicPhysicsPreflight.efficiency,
 1-f.deterministicPhysicsPreflight.coldK/f.deterministicPhysicsPreflight.hotK,'Carnot eta');
assert.equal(f.deterministicPhysicsPreflight.efficiency,0.6);
assert.ok(f.deterministicPhysicsPreflight.efficiency<1);
assert.equal(g.deterministicPhysicsPreflight.isCyclic,true);
assert.equal(g.deterministicPhysicsPreflight.netDeltaUJ,0);
assert.equal(h.deterministicPhysicsPreflight.temperatureK,300);
assert.equal(h.deterministicPhysicsPreflight.heatIntoGasJ,600);
near(h.deterministicPhysicsPreflight.deltaSystemEntropyJPerK,
 h.deterministicPhysicsPreflight.heatIntoGasJ/h.deterministicPhysicsPreflight.temperatureK,
 'reversible entropy ΔS gas');
assert.equal(h.deterministicPhysicsPreflight.deltaSystemEntropyJPerK,2);
assert.equal(h.deterministicPhysicsPreflight.deltaReservoirEntropyJPerK,-2);
assert.equal(h.deterministicPhysicsPreflight.combinedEntropyChangeJPerK,0);
assert.equal(i.deterministicPhysicsPreflight,null);
assert.equal(j.deterministicPhysicsPreflight.hotK,320);
assert.equal(j.deterministicPhysicsPreflight.coldK,320);
near(j.deterministicPhysicsPreflight.efficiency,
 1-j.deterministicPhysicsPreflight.coldK/j.deterministicPhysicsPreflight.hotK,
 'equal reservoir Carnot bound');
assert.equal(j.deterministicPhysicsPreflight.efficiency,0);
assert.equal(j.deterministicPhysicsPreflight.positiveNetCyclicWorkPossible,false);
const u7=ledger.units.find(x=>x.unit===7),u8=ledger.units.find(x=>x.unit===8);
assert.equal(u7.categoryTally.total,117);
assert.equal(u8.categoryTally.total,201);
assert.equal(u8.blocks.length,18);
assert.equal(u8.scenarioSets.length,13);
for(const sc of u8.scenarioSets){
 assert.equal(sc.groupIntegrity,'intact-four-questions-must-share-one-stimulus');
 assert.equal(sc.portalScenarioMatchStatus,'not-published');
 assert.equal(sc.scienceKeyQcStatus,'pending');
 assert.equal(sc.teacherApprovalStatus,'pending');
}
function csv(line){
 const out=[];let v='',quote=false;
 for(let n=0;n<line.length;n++){
  const ch=line[n];
  if(ch==='"'){if(quote&&line[n+1]==='"'){v+='"';n++}else quote=!quote;}
  else if(ch===','&&!quote){out.push(v);v='';}else v+=ch;
 }
 out.push(v);assert.equal(quote,false);return out;
}
const lines=read('quality/master-progress/guidebook-crosswalk-v344.csv').trimEnd().split('\n');
const header=csv(lines.shift()),ix=Object.fromEntries(header.map((x,k)=>[x,k]));
assert.equal(header.length,15);
const rows=new Map(),totals={u7:0,u8:0,conceptual:0,exact:0,linked:0,keys:0,signoffs:0};
for(const line of lines){
 const row=csv(line),id=row[ix.source_id];
 assert.equal(row.length,15);assert.ok(!rows.has(id));rows.set(id,row);
 assert.equal(row[ix.transcription_status],'visual-indexed');
 totals.conceptual+=Number(row[ix.portal_match_status]==='conceptual-candidate');
 totals.exact+=Number(row[ix.portal_match_status]==='verified-exact');
 totals.linked+=Number(Boolean(row[ix.portal_question_id]));
 totals.keys+=Number(row[ix.answer_qc_status]!=='not-reviewed');
 totals.signoffs+=Number(row[ix.teacher_signoff_status]!=='not-signed');
 if(row[ix.unit]==='7')totals.u7++;
 else{assert.equal(row[ix.unit],'8');totals.u8++;}
}
assert.equal(rows.size,318);
assert.deepEqual(totals,{u7:117,u8:201,conceptual:236,exact:0,linked:0,keys:0,signoffs:0});
for(const issue of queue.issues){
 const row=rows.get(issue.sourceId);assert.ok(row);
 assert.equal(row[ix.answer_qc_status],'not-reviewed');
 assert.equal(row[ix.teacher_signoff_status],'not-signed');
}
const publicFiles=[
 'question-bank/grade-11/unit-08-v326-36-provisional-practice.json',
 'question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json',
 'question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'
],published=new Set();
for(const file of publicFiles)for(const q of json(file).questions){
 assert.ok(!published.has(q.id));
 published.add(q.id);
}
assert.equal(published.size,60);
assert.equal(grade.coreReleasedBankMcqCount,2250);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const p7=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===7),
 p8=grade.provisionalBrowserPracticeAdditions.find(x=>x.unit===8);
assert.equal(p7.liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(p8.liveMcqCount,u8Live.count);
assert.equal(p8.verifiedSharedStimulusCount,0);
assert.equal(p8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(p8.independentTeacherAlternativesHeldCount,14);
for(const p of [p7,p8]){
 assert.equal(p.schoolScoredEligible,false);
 assert.equal(p.cloudResultSaving,false);
 assert.equal(p.individualSloVerifiedCount,0);
 assert.equal(p.officialSummativeCountCertified,0);
}
const dashboard=read('quality/master-progress/dashboard.html');
assert.ok(dashboard.includes('Source count ≠ imported count'));
assert.ok(!/firebaseConfig|initializeApp\(|addDoc\(|setDoc\(|updateDoc\(/.test(dashboard));
console.log('V371 TEACHER-DRAFT QC PASS: ten original independent P0 MCQs with checked numerical cases, 12 P0 and 12 P1 still lacking drafts; zero source-key approval/teacher signoffs/SLO certifications; 318/318 original source visual indices and 2364 public provisional MCQs untouched.');
