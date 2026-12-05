#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),raw=p=>fs.readFileSync(path.join(root,p),'utf8'),load=p=>JSON.parse(raw(p));
const b=load('quality/master-progress/v399-u9-topic-9-1-third16-original-mcqs-held.json'),r=load('quality/master-progress/v399-u9-topic-9-1-third-batch-and-foundation-qc.json'),reg=load('quality/governance/PHASE_PROGRESS_REGISTER.json');
const lp='question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json',hp='quality/master-progress/v393-u9-16-selected-ai-qc-teacher-hold.json',gp='quality/master-progress/v383-u9-guidebook-first6-visual-mcq-index.json',l=load(lp),h=load(hp),gb=load(gp),prev=r.priorBanks.map(load);
const blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');for(const [p,v] of Object.entries(r.historicalGitBlobLocks))A.equal(blob(raw(((["question-bank/manifest.json","portal/learning-catalog.json","scripts/grade11_unit09_v393_selected_batch.cjs","scripts/audit_grade11_v394_unit9_textbook_exercise.cjs"]).includes(p)?'quality/history/v400-pre-release/'+p:p))),v,'protected record changed: '+p);
const ops={add:(a,b)=>a+b,sub:(a,b)=>a-b,mul:(a,b)=>a*b,div:(a,b)=>a/b,pow:(a,b)=>a**b,sqrt:a=>Math.sqrt(a)};
function calc(x){if(typeof x==='number')return x;if(x[0]==='badrow'){const rows=x[1],k=rows[0][1]/rows[0][0]**2,bad=rows.filter(([a,i])=>Math.abs(i-k*a*a)>1e-8);A.equal(bad.length,1);return bad[0][0]}return ops[x[0]](...x.slice(1).map(calc))}
const qs=b.questions,older=[...l.questions,...h.questions,...prev.flatMap(p=>p.questions)],all=[...older,...qs],fmt=v=>Number(v.toFixed(2)).toString();
A.equal(qs.length,16);A.equal(new Set(all.map(q=>q.id)).size,100);A.deepEqual(qs.map(q=>q.sourceQuestionNumber),Array.from({length:16},(_,i)=>85+i));
A.equal(new Set(qs.map(q=>q.distinctAssessmentTarget)).size,16);A.equal(qs.filter(q=>!q.stimulusSetId).length,12);
for(const q of qs){
 A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text)).size,4);A.equal(q.fourOptionScientificRationales.map(o=>o.optionId).join(''),'ABCD');
 A.deepEqual(q.fourOptionScientificRationales.filter(x=>x.provisionalCorrect).map(x=>x.optionId),[q.correctOptionId]);A.ok(q.fourOptionScientificRationales.every(x=>x.rationale.trim()));
 const n=q.numericCheck,v=calc(n.expression);A.ok(Number.isFinite(v)&&Math.abs(v-n.expectedValue)<1e-8);A.equal(n.optionValues.length,4);A.deepEqual(n.optionValues.map(x=>x.id),['A','B','C','D']);
 A.deepEqual(n.optionValues.filter(x=>Math.abs(x.value-v)<1e-8).map(x=>x.id),[q.correctOptionId]);A.deepEqual(n.optionValues.filter(x=>fmt(x.value)===fmt(v)).map(x=>x.id),[q.correctOptionId]);
 for(const x of n.optionValues)A.equal(q.options.find(o=>o.id===x.id).text,fmt(x.value)+(n.unit==='%'?'%':n.unit?' '+n.unit:''));
 A.ok(!older.some(x=>x.stem===q.stem||x.distinctAssessmentTarget===q.distinctAssessmentTarget));A.deepEqual(q.topicSloCodes,['P-11-D-01']);A.deepEqual(q.sloCodes,[]);A.equal(q.proposedCognitiveLevel,'Application');A.equal(q.cognitiveLevel,'Unspecified');A.equal(q.teacherReviewDecision,'PENDING');
 A.deepEqual(q.sourceEvidence.nbfPrintedPages,[155,156]);A.equal(q.sourceEvidence.frameworkPdfPage,14);
 for(const k of ['active','publicSelfPractice','officialItemLevelCertified','independentHumanTeacherCertified','studentPublishApproved','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[k],false);
}
const table=qs.find(q=>q.sourceQuestionNumber===90);A.deepEqual(table.tableSpec.rows,table.numericCheck.expression[1]);A.equal(calc(table.numericCheck.expression),4);
const set=qs.filter(q=>q.stimulusSetId);A.equal(set.length,4);A.equal(new Set(set.map(q=>q.stimulusSetId)).size,1);A.equal(new Set(set.map(q=>q.stimulusText)).size,1);A.ok(set.every(q=>q.stimulusText&&q.stimulusHtml));
for(const k of 'ABCD')A.equal(qs.filter(q=>q.correctOptionId===k).length,4);
A.deepEqual(qs.filter(q=>!q.targetCreditRecommendation).map(q=>q.sourceQuestionNumber),[93,99]);A.equal(qs.filter(q=>q.targetCreditRecommendation).length,14);
const fr=r.sourcePositions.foundationRows;A.equal(fr.length,8);A.equal(fr.reduce((s,x)=>s+x.optionsInspected,0),32);A.deepEqual(fr.map(x=>x.id),gb.originalQuestionSlotIndex.filter(x=>x.blockId==='INTRO-08').map(x=>x.id));
for(const x of fr){A.equal(x.printedPage,311);A.equal(x.pdfPage,1);A.equal(x.directD01Application,false);A.equal(x.proposedOfficialSlo,null);A.ok(x.scientificOptionAudit&&x.scopeNote);for(const k of ['publisherKeyCertified','rightsCleared','humanApproved','studentPublishApproved'])A.equal(x[k],false);for(const k of ['stem','options','answerKey','correctOptionId'])A.ok(!Object.hasOwn(x,k));}
A.equal(r.sourcePositions.totalGuidebookIndividualAuditCount,21);A.equal(r.summary.previousCredit+14,59);A.equal(r.summary.remaining,21);A.equal(r.summary.topicCandidates,66);
const u=reg.units.find(x=>x.unit===9),t=u.topics.find(x=>x.topicId==='9.1');A.ok(t.qualifiedCreditCount>=59);if(t.revisedTarget){A.equal(t.remainingAfterVerifiedCredit,null);A.equal(t.revisedTarget.planningTargetOriginal,t.targetOriginal);A.ok(t.revisedTarget.evidence&&t.revisedTarget.reason);}else A.equal(t.remainingAfterVerifiedCredit,t.targetOriginal-t.qualifiedCreditCount);A.ok(t.existingOriginalCandidates>=66);A.ok(u.counts.originalDevelopedKnown>=100);A.equal(u.counts.originalHeldKnown,u.counts.originalDevelopedKnown-u.counts.liveProvisional);A.ok(u.counts.scenarioGroupsKnown>=7);A.equal(reg.activePhase,'A');A.ok(reg.activeUnit===9||((reg.activeUnit===10&&reg.continuation.parallelUnit10||reg.activeUnit===7&&/Owner requested Unit7/.test(reg.continuation.priorityException||''))&&reg.units.find(x=>x.unit===9).blockers.length>0),'Unit9 remains tracked during authorized Phase A continuation');A.equal(r.sourcePositions.totalGuidebookIndividualAuditCount,21);A.ok(reg.unit9Evidence.guidebookMcqIndividualAuditCount>=21);
const m=load('question-bank/manifest.json').grades.find(x=>x.grade===11);A.equal(m.currentLiveBrowserPracticeMcqCount,u8Live.subtotal+m.liveEarlyAccessOverlays.reduce((sum,x)=>sum+x.liveMcqCount,0));A.ok(m.liveEarlyAccessOverlays.find(x=>x.unit===9).liveMcqCount>=24);
for(const k of ['studentBankImportAllowed','qualifiedHumanSignoff','studentPublishAuthorized','schoolScoredEligible','cloudResultSaving'])A.equal(b[k],false);
console.log('V399 PASS: 16 held originals, 64 numeric alternatives, table/complete scenario, 8 foundational positions separately audited, 59/80 recommended credits, no release.');
