#!/usr/bin/env node
'use strict';
// V262 teacher-only physics and SLO audit. Green CI does not approve a marking scheme.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const data=json('quality/unit08/unit08-v262-numerical83-84-physics-slo-eligibility-no-approved-solutions.json');
const guide=read('quality/unit08/unit08-v262-numerical83-84-teacher-science-slo-adjudication.md');
const sheet=read('quality/unit08/unit08-v262-two-numerical-teacher-review-worksheet.csv');
const v255=json('quality/unit08/unit08-v255-two-independent-numerical83-84-candidates-no-approved-solutions.json');
const v261=json('quality/unit08/unit08-v261-five-remaining-holds-slo-cognitive-resolution-no-release.json');
const v260=json('quality/unit08/unit08-v260-five-mcq-human-signoff-preparation-no-keys.json');
const v250=json('quality/unit08/unit08-v250-source-hold-remediation-proposals-no-approved-keys.json');
const framework=json('quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json');
const bank=json('question-bank/manifest.json'),catalog=json('portal/learning-catalog.json');
function close(a,b,tol=1e-8){assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,'numeric discrepancy '+a+' versus '+b)}
function parseCSV(s){
 const rows=[];let field='',row=[],quote=false;
 for(let i=0;i<s.length;i++){const c=s[i];if(quote){if(c==='"'){if(s[i+1]==='"'){field+='"';i++}else quote=false;}else field+=c}
 else if(c==='"')quote=true;else if(c===','){row.push(field);field=''}
 else if(c==='\n'){row.push(field);rows.push(row);row=[];field=''}
 else if(c!=='\r')field+=c;}
 assert.equal(quote,false);if(field.length||row.length){row.push(field);rows.push(row)}return rows;
}
assert.equal(data.schema,'psn-grade11-unit08-v262-two-numerical-physics-and-slo-teacher-desk-adjudication');
assert.equal(data.version,'V262');
assert.equal(data.provenance.originalNbfTextbookSha256,framework.originalTextbook.sha256);
assert.equal(data.provenance.originalPdfFreshlyInspectedHere,false);
assert.equal(data.provenance.independentQualifiedSecondReviewerParticipated,false);
assert.equal(data.provenance.teacherItemLevelSloApprovalStillPending,true);
assert.deepEqual(data.scope.sourceHeldItems,['numerical:8.3','numerical:8.4']);
assert.deepEqual(data.scope.originalSourcePages,[153]);
for(const k of ['noOriginalNbfStemOrPrintedAnswerReplaced','originalV255CandidatesRetainedUnmodified','newCandidateIsSeparateUnapprovedDraft','teacherOnlyReviewAndNoFinalMarkingScheme'])assert.equal(data.scope[k],true);
assert.equal(data.scope.newCandidateCount,1);
const a=data.numerical83,b=data.numerical84;
const old83=v255.candidates.find(x=>x.originalReviewId==='numerical:8.3');
const old84=v255.candidates.find(x=>x.originalReviewId==='numerical:8.4');
const source83=v250.sourceHolds.find(x=>x.id==='numerical:8.3');
const source84=v250.sourceHolds.find(x=>x.id==='numerical:8.4');
assert.ok(old83&&old84&&source83&&source84);
assert.equal(a.sourceDefect,source83.originalIssue);
assert.equal(b.originalSourceDefect,source84.originalIssue);
assert.equal(source83.asPrintedScoredEligibility,'BLOCKED');
assert.equal(source84.asPrintedScoredEligibility,'BLOCKED');
assert.equal(a.priorIndependentCandidateId,old83.candidateId);
assert.equal(b.priorIndependentCandidateId,old84.candidateId);
assert.equal(old83.release.studentRelease,'HOLD');
assert.equal(old84.release.studentRelease,'HOLD');
assert.equal(a.previousDraftUnmodified,true);
assert.equal(b.priorCandidateUnmodified,true);
const c=a.scientificDeskCheck,R=c.gasConstantJoulePerMolKelvin,T=c.previousTemperatureKelvin;
close(R,8.31446261815324,1e-12);
close(c.previousAmountMol,old83.given.amountMoles);
close(c.previousVolumeCubicMetres,old83.given.initialVolumeCubicMetres);
close(T,old83.given.initialAbsoluteTemperatureKelvin);
close(c.previousImpliedPressurePa,c.previousAmountMol*R*T/c.previousVolumeCubicMetres,1e-10);
close(c.previousImpliedPressureApproxPa,Number(c.previousImpliedPressurePa.toFixed(2)));
assert.ok(c.previousImpliedPressurePa>20 && c.previousImpliedPressurePa<30);
const oldDelta=old83.given.initialVolumeCubicMetres*old83.given.temperatureIncreaseKelvin/T;
close(c.deltaVolumeCubicMetres,oldDelta,1e-12);
close(old83.privateScientificCheck.deltaVolumeCubicMetres,oldDelta,1e-12);
close(c.finalVolumeCubicMetres,c.previousVolumeCubicMetres+oldDelta,1e-12);
close(c.twoDecimalRoundedDeltaCubicMetres,Number(oldDelta.toFixed(2)));
assert.match(c.constantPressureVolumeEquation,/PV=nRT/);
const draft=a.proposedIndependentRealismImprovement;
assert.equal(draft.candidateId,'U08-V262-INDUSTRIAL-CONSTANT-P-IDEAL-GAS-01');
assert.equal(draft.sourceIndependent,true);
assert.match(draft.relationToV255,/NOT in-place/);
for(const s of ['PV = nRT','100 kPa','100.0 m³','273.15 K','1.00 K','pressure remains constant','two decimal places'])assert.ok(draft.stem.includes(s),'Draft stem lacks '+s);
const m=draft.model;
for(const k of ['idealGas','fixedAmount','freeMovingPiston','constantPressure'])assert.equal(m[k],true);
close(m.initialPressurePa,100000);
close(m.initialVolumeCubicMetres,100);
close(m.initialTemperatureKelvin,273.15);
close(m.deltaTemperatureKelvin,1);
close(m.gasConstantJoulePerMolKelvin,R);
close(m.impliedMoles,m.initialPressurePa*m.initialVolumeCubicMetres/(R*m.initialTemperatureKelvin),1e-9);
close(m.impliedAmountKmoles,m.impliedMoles/1000);
assert.ok(m.impliedAmountKmoles>4&&m.impliedAmountKmoles<5);
close(m.pressureFromImpliedAmountPa,m.initialPressurePa,1e-6);
close(m.newTemperatureKelvin,m.initialTemperatureKelvin+m.deltaTemperatureKelvin);
close(m.initialPVPaCubicMetres,m.initialPressurePa*m.initialVolumeCubicMetres);
close(m.deltaVolumeCubicMetres,m.initialVolumeCubicMetres*m.deltaTemperatureKelvin/m.initialTemperatureKelvin,1e-12);
close(m.finalVolumeCubicMetres,m.initialVolumeCubicMetres+m.deltaVolumeCubicMetres);
close(m.finalPVPaCubicMetres,m.initialPressurePa*m.finalVolumeCubicMetres);
close(m.finalNRTJoule,m.impliedMoles*R*m.newTemperatureKelvin);
close(m.finalPVPaCubicMetres,m.finalNRTJoule);
close(m.twoDecimalRoundedDeltaCubicMetres,Number(m.deltaVolumeCubicMetres.toFixed(2)));
close(m.twoDecimalRoundedDeltaCubicMetres,0.37);
assert.equal(m.formulaSteps.length,4);
assert.match(m.unitCheck,/Pa m³/);
assert.equal(m.intendedCognitive,'Application');
for(const k of ['independentSecondHumanPhysicsReview','exactOriginalOfficialSloItemDirectness','realismAndNotationApproval','studentStemTeacherApproval','approvedWorkedMarkingScheme'])assert.equal(draft.teacherStatus[k],'PENDING');
assert.equal(draft.teacherStatus.ownerScoredRelease,'HOLD');
assert.equal(draft.release.studentScored,'BLOCKED');
for(const k of ['studentUnscoredPublished','teacherApproved','bankImport','approvedAnswerEdition'])assert.equal(draft.release[k],false);
const slos=new Map(framework.officialFramework.slos.map(x=>[x.printedCode,x]));
const s3=slos.get('P-11-C-03'),s9=slos.get('P-11-C-09');
assert.equal(s3.assessment,'Summative');assert.equal(s3.cognitive,'Application');
assert.equal(a.authenticSloReview.directCandidate,s3.printedCode);
assert.equal(a.authenticSloReview.officialStatus,s3.assessment);
assert.equal(a.authenticSloReview.officialCognitive,s3.cognitive);
assert.equal(a.authenticSloReview.officialShortDescription,s3.displayShortDescription);
assert.equal(s9.cognitive,'Understanding');
assert.equal(a.authenticSloReview.itemLevelTeacherDecision,'PENDING');
assert.equal(a.authenticSloReview.independentHumanPeerDecision,'PENDING');
assert.match(a.teacherDisposition,/NOT-APPROVED/);
const cases=b.teacherOnlyPhysicsBranchAudit;
const th=cases.suppliedHotTemperatureKelvin,tc=cases.coldTemperatureKelvin,qh=cases.heatEngineInputAtHotJoules;
close(th,old84.given.hotReservoirKelvin);close(tc,old84.given.coldReservoirKelvin);
close(qh,old84.given.heatAbsorbedFromHotJoules);
assert.ok(th>tc && tc>0);
const eta=1-tc/th;
close(cases.reversibleHeatEngineEfficiency,eta,1e-12);
close(cases.workByEngineJoules,qh*eta);
close(cases.heatRejectedMagnitudeJoules,qh*(1-eta));
close(cases.workByEngineJoules+cases.heatRejectedMagnitudeJoules,qh);
const forward=cases.heatEngineIf600JRejectedAtCold,reverse=cases.reversedRefrigeratorIf600JAbsorbedFromCold;
close(forward.heatRejectedMagnitudeJoules,600);
close(forward.heatAbsorbedFromHotJoules,600*th/tc);
close(forward.workByEngineJoules,forward.heatAbsorbedFromHotJoules-600);
close(forward.workByEngineJoules,300);
close(reverse.heatAbsorbedAtColdJoules,600);
close(reverse.workInputJoules,600*(th/tc-1));
close(reverse.rejectedToHotMagnitudeJoules,600+reverse.workInputJoules);
close(reverse.workInputJoules,300);close(reverse.rejectedToHotMagnitudeJoules,900);
assert.equal(b.release.originalScored,'BLOCKED');
assert.equal(b.release.v255IndependentCandidateScored,'BLOCKED');
assert.equal(b.release.anyNewScoredNumericalPublished,false);
assert.equal(b.release.teacherWorkedSolutionApproved,false);
assert.equal(b.release.ownerPermission,'HOLD');
const law=b.officialSloReview,s23=slos.get('P-11-C-23'),s16=slos.get('P-11-C-16');
assert.equal(law.closestPrintedCarnotLimit,s23.printedCode);
assert.equal(law.carnoutLimitStatus,s23.assessment);
assert.equal(law.carnotLimitCognitive,s23.cognitive);
assert.equal(law.secondaryCarnotWorking,s16.printedCode);
assert.equal(law.secondaryCognitive,s16.cognitive);
assert.equal(law.observedPriorNumericalDemand,'Application');
assert.equal(law.proofOfDirectNumericApplicationOutcome,'NOT-ESTABLISHED');
assert.match(law.improperlyAssignFirstLaw,/P-11-C-08/);
assert.match(law.recommendation,/UNSCORED/);
assert.equal(law.teacherFurtherEvidence,'PENDING');
assert.equal(law.qualifiedSecondScienceReviewer,'PENDING');
assert.deepEqual(v261.heldItems.filter(x=>x.sourceReviewId.startsWith('numerical')).map(x=>x.sourceReviewId),['numerical:8.3','numerical:8.4']);
assert.equal(v260.counts.independentHumanReviewsSigned,0);
assert.equal(data.teacherReviewerWorksheet.path,'quality/unit08/unit08-v262-two-numerical-teacher-review-worksheet.csv');
assert.equal(data.teacherReviewerWorksheet.requiredReviewRowsPerItem,7);
assert.equal(data.teacherReviewerWorksheet.anonymousUnfilled,true);
assert.equal(data.teacherReviewerWorksheet.allHumanEvidenceAbsent,true);
const rows=parseCSV(sheet);
assert.equal(rows.length,15);
assert.deepEqual(rows[0],['source_review_id','candidate_variant','gate_id','human_review_question','source_to_check','status','reviewer_name','reviewed_at','evidence_or_rationale','recommended_disposition']);
const gates=['physics_model','arithmetic_and_units','source_preservation','authentic_summative_slo','teacher_wording_realism','independent_teacher_solution','owner_release_permission'];
for(const [i,id] of ['numerical:8.3','numerical:8.4'].entries()){
 const matches=rows.slice(1).filter(x=>x[0]===id);
 assert.equal(matches.length,7);assert.deepEqual(matches.map(x=>x[2]),gates);
 for(const row of matches){
  assert.equal(row.length,10);
  assert.ok(row[3].length>60);
  assert.deepEqual(row.slice(6),['','','','']);
  assert.equal(row[5],row[2]==='owner_release_permission'?'HOLD':'PENDING');
  assert.equal(row[1],[draft.candidateId,old84.candidateId][i]);
 }
}
assert.equal(v250.sourceHolds.length,10);
assert.equal(data.conservation.original10SourceHeldCasesRemainBlocked,true);
assert.equal(data.conservation.fiveV260DirectMcqsStillPending,true);
assert.equal(data.conservation.twoV261NewConceptMcqsStillUnapproved,true);
assert.equal(data.conservation.unit7And8Statuses,'planned');
assert.equal(data.conservation.unit7And8Assessment,'not-published');
assert.equal(data.conservation.unit7And8QuestionBankCount,0);
assert.equal(data.conservation.pinnedOriginalUnits1To6MCQs,2250);
assert.equal(data.conservation.portalResourceCount,59);
assert.equal(data.conservation.overallOwnerRelease,'HOLD');
for(const k of ['noStudentPageChange','noGradedBankChange','noTeacherKeyChange','noFirebaseOrAuthChange','noUserScoresChanged','noPublisherTextRewritten'])assert.equal(data.conservation[k],true);
const mcqCounts=bank.grades.find(x=>x.grade===11).units.map(x=>x.liveMcqCount);
assert.deepEqual(mcqCounts,[275,206,220,640,349,560]);
assert.equal(mcqCounts.reduce((a,b)=>a+b,0),2250);
assert.equal(catalog.resources.length,59);
for(const id of [7,8]){
 const u=catalog.grades.find(x=>x.grade===11).units.find(x=>x.unit===id);
 assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);assert.deepEqual(u.resourceIds,[]);
}
for(const token of ['V262','8.3','8.4','P-11-C-03','P-11-C-09','P-11-C-23','P-11-C-16','P-11-C-08','0.37','22.71','200 J','300 J','600 J','2,250','59','PENDING'])assert.ok(guide.includes(token),'Missing teacher guide evidence '+token);
function forbid(v){
 if(Array.isArray(v))return v.forEach(forbid);
 if(v&&typeof v==='object'){
  for(const k of ['correctOption','approvedAnswerKey','teacherSignedDate','approvedTeacherMarkingScheme','publishedAnswerLetter'])assert.equal(Object.hasOwn(v,k),false);
  Object.values(v).forEach(forbid);
 }
}
forbid(data);
console.log('V262 PASS: 8.3 ideal gas realism and dimensional checks; 8.4 three Carnot heat-flow scenarios; 14 unsigned human gates; official SLO approval pending; 2250 pinned MCQs and 59 resources preserved.');
